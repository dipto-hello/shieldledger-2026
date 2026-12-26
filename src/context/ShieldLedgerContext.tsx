import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AuditDecision,
  AuditEvent,
  CompliancePosture,
  Control,
  EvidenceItem,
  ExtractedEvidenceJson,
  Framework,
  FrameworkCode,
  PolicyDraft,
  PolicySettings,
  WorkspaceRole,
} from '../types/domain';
import {
  DEFAULT_POLICY_SETTINGS,
  INITIAL_AUDIT_EVENTS,
  INITIAL_CONTROLS,
  INITIAL_EVIDENCE,
  INITIAL_FRAMEWORKS,
} from '../data/seed';
import { RULE_MAP } from '../data/rules';
import { evaluateCompliancePosture } from '../engine/scoring';
import {
  validateAuditApproval,
  validateEvidenceSubmission,
  validatePolicySettings,
  type EvidenceSubmissionInput,
} from '../engine/validator';
import { runAgentBPolicyDraft } from '../ai/harness';
import {
  clearPolicySettings,
  loadPolicySettings,
  savePolicySettings,
} from '../lib/storage';

interface ActionOutcome {
  ok: boolean;
  message: string;
  ruleIds?: string[];
  recordId?: string;
  httpStatus?: number;
}

interface ShieldLedgerContextValue {
  frameworks: Framework[];
  controls: Control[];
  evidenceItems: EvidenceItem[];
  policyDrafts: PolicyDraft[];
  auditEvents: AuditEvent[];
  settings: PolicySettings;
  posture: CompliancePosture;
  resetVersion: number;
  onboardingDismissed: boolean;
  dismissOnboarding: () => void;
  toggleFramework: (code: FrameworkCode) => void;
  createEvidenceRecord: (
    input: EvidenceSubmissionInput,
    extracted?: ExtractedEvidenceJson | null,
    statusOverride?: 'Draft_Evidence' | 'Pending_Review'
  ) => ActionOutcome;
  approveEvidenceItem: (evidenceId: string) => ActionOutcome;
  rejectEvidenceItem: (evidenceId: string, reason: string) => ActionOutcome;
  generatePolicyDraft: (policyType: string, frameworkCodes: FrameworkCode[]) => PolicyDraft;
  approvePolicyDraft: (draftId: string) => ActionOutcome;
  saveSettings: (nextSettings: PolicySettings) => ActionOutcome;
  resetDemoState: () => void;
  wipeLocalMemory: () => void;
  recordAuditEvent: (entry: {
    actor_role: WorkspaceRole;
    action: string;
    target_id: string;
    rule_id: string;
    input_summary: string;
    decision: AuditDecision;
    outcome: string;
  }) => void;
}

const ShieldLedgerContext = createContext<ShieldLedgerContextValue | null>(null);

function makeTimestamp(): string {
  return new Date().toISOString();
}

export function ShieldLedgerProvider({ children }: { children: ReactNode }) {
  const [frameworks, setFrameworks] = useState<Framework[]>(() =>
    INITIAL_FRAMEWORKS.map((f) => ({ ...f }))
  );
  const [controls, setControls] = useState<Control[]>(() =>
    INITIAL_CONTROLS.map((c) => ({ ...c, framework_codes: [...c.framework_codes] }))
  );
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>(() =>
    INITIAL_EVIDENCE.map((ev) => ({
      ...ev,
      rule_ids: [...ev.rule_ids],
      warnings: [...ev.warnings],
    }))
  );
  const [policyDrafts, setPolicyDrafts] = useState<PolicyDraft[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(() =>
    INITIAL_AUDIT_EVENTS.map((a) => ({ ...a }))
  );
  const [settings, setSettings] = useState<PolicySettings>(() => loadPolicySettings());
  const [resetVersion, setResetVersion] = useState<number>(0);
  const [onboardingDismissed, setOnboardingDismissed] = useState<boolean>(false);

  const posture = useMemo(
    () => evaluateCompliancePosture(controls, evidenceItems, frameworks, settings),
    [controls, evidenceItems, frameworks, settings]
  );

  const recordAuditEvent = useCallback(
    (entry: {
      actor_role: WorkspaceRole;
      action: string;
      target_id: string;
      rule_id: string;
      input_summary: string;
      decision: AuditDecision;
      outcome: string;
    }) => {
      setAuditEvents((prev) => {
        const nextNum = 101 + prev.length;
        const event: AuditEvent = {
          id: `AUD-${nextNum}`,
          timestamp: makeTimestamp(),
          actor_role: entry.actor_role,
          action: entry.action,
          target_id: entry.target_id,
          rule_id: entry.rule_id,
          input_summary: entry.input_summary.slice(0, 500),
          decision: entry.decision,
          outcome: entry.outcome,
        };
        return [event, ...prev];
      });
    },
    []
  );

  const toggleFramework = useCallback(
    (code: FrameworkCode) => {
      setFrameworks((prev) =>
        prev.map((f) =>
          f.code === code ? { ...f, enabled: !f.enabled, updated_at: makeTimestamp() } : f
        )
      );
      recordAuditEvent({
        actor_role: 'Compliance_Lead',
        action: 'Framework Scope Toggled',
        target_id: code,
        rule_id: 'R-08',
        input_summary: `Toggled framework ${code} active scope`,
        decision: 'ConfigUpdated',
        outcome: `Updated active scope flag for ${code}.`,
      });
    },
    [recordAuditEvent]
  );

  const createEvidenceRecord = useCallback(
    (
      input: EvidenceSubmissionInput,
      extracted: ExtractedEvidenceJson | null = null,
      statusOverride?: 'Draft_Evidence' | 'Pending_Review'
    ): ActionOutcome => {
      const control = controls.find((c) => c.id === input.controlId);
      const validation = validateEvidenceSubmission(input, evidenceItems, control);

      if (!validation.allowed) {
        recordAuditEvent({
          actor_role: 'Control_Owner',
          action: validation.quarantined
            ? 'Prompt Injection Quarantined'
            : validation.httpStatus === 409
              ? 'Duplicate Evidence Blocked'
              : 'Evidence Submission Rejected',
          target_id: input.controlId,
          rule_id: validation.ruleIds.join(', ') || 'R-09',
          input_summary: input.title.slice(0, 120) || 'Invalid submission',
          decision: 'Blocked',
          outcome: validation.reason,
        });
        return {
          ok: false,
          message: validation.reason,
          ruleIds: validation.ruleIds,
          httpStatus: validation.httpStatus,
        };
      }

      const nextIdNum = 101 + evidenceItems.length;
      const newId = `EV-${nextIdNum}`;
      const ageDays =
        typeof input.ageDays === 'number'
          ? Math.max(0, Math.round(input.ageDays))
          : input.collectedDate
            ? Math.max(0, Math.round((new Date('2026-12-26').getTime() - new Date(input.collectedDate).getTime()) / 86400000))
            : 0;

      const resolvedStatus =
        validation.unknownFields.length > 0
          ? 'Draft_Evidence'
          : statusOverride ?? 'Pending_Review';

      const mappedRuleIds =
        extracted?.rule_ids && extracted.rule_ids.length > 0
          ? extracted.rule_ids
          : control
            ? [control.rule_id]
            : [];

      const newRecord: EvidenceItem = {
        id: newId,
        control_id: input.controlId,
        title: input.title.trim(),
        source_type: input.sourceType.trim() || 'Manual Upload',
        raw_snippet: input.rawSnippet.trim(),
        collected_date: input.collectedDate || null,
        owner_name: input.ownerName?.trim() || null,
        fingerprint_hash: validation.fingerprintHash,
        age_days: ageDays,
        status: resolvedStatus,
        extracted_json: extracted,
        rule_ids: mappedRuleIds,
        warnings: validation.warnings,
        synthetic_label: 'Synthetic Demo Data',
      };

      setEvidenceItems((prev) => [newRecord, ...prev]);

      const fwCount = control ? control.framework_codes.length : mappedRuleIds.length;
      recordAuditEvent({
        actor_role: 'Control_Owner',
        action: 'Evidence Created',
        target_id: newId,
        rule_id: mappedRuleIds.join(', ') || 'R-01',
        input_summary: `${newRecord.title} (${newRecord.fingerprint_hash})`,
        decision: 'Allowed',
        outcome: `Created as ${resolvedStatus}, mapped across ${fwCount} framework(s).`,
      });

      return {
        ok: true,
        recordId: newId,
        httpStatus: 200,
        ruleIds: mappedRuleIds,
        message: `Created ${newId} (${resolvedStatus}) mapped to ${fwCount} framework(s) with freshness countdown ${settings.freshnessWindowDays - ageDays}d.`,
      };
    },
    [controls, evidenceItems, recordAuditEvent, settings.freshnessWindowDays]
  );

  const approveEvidenceItem = useCallback(
    (evidenceId: string): ActionOutcome => {
      const item = evidenceItems.find((e) => e.id === evidenceId);
      if (!item) {
        return { ok: false, message: `Evidence ${evidenceId} not found.` };
      }
      const control = controls.find((c) => c.id === item.control_id);
      if (!control) {
        return { ok: false, message: `Linked control ${item.control_id} not found.` };
      }

      const gate = validateAuditApproval(item, control, settings);
      if (!gate.allowed) {
        recordAuditEvent({
          actor_role: 'Compliance_Lead',
          action: 'Audit Approval Refused',
          target_id: item.id,
          rule_id: gate.ruleIds.join(', '),
          input_summary: `${item.title} (status=${item.status}, age=${item.age_days}d)`,
          decision: 'Blocked',
          outcome: gate.reason,
        });
        return {
          ok: false,
          message: gate.reason,
          ruleIds: gate.ruleIds,
          recordId: item.id,
        };
      }

      setEvidenceItems((prev) =>
        prev.map((ev) =>
          ev.id === item.id ? { ...ev, status: 'Audit_Ready', warnings: [] } : ev
        )
      );
      setControls((prev) =>
        prev.map((c) =>
          c.id === control.id
            ? { ...c, status: 'Audit_Ready', updated_at: makeTimestamp() }
            : c
        )
      );

      recordAuditEvent({
        actor_role: 'Compliance_Lead',
        action: 'Evidence Approved for Audit Package',
        target_id: item.id,
        rule_id: control.rule_id,
        input_summary: `${item.title} (${item.age_days}d <= ${settings.freshnessWindowDays}d)`,
        decision: 'Approved',
        outcome: `Transitioned Pending_Review -> Audit_Ready. Control ${control.id} (${RULE_MAP[control.rule_id]?.title ?? control.rule_id}) verified.`,
      });

      return {
        ok: true,
        recordId: item.id,
        ruleIds: gate.ruleIds,
        message: `${item.id} approved for Audit Package (Pending_Review -> Audit_Ready). Readiness and SPRS updated live.`,
      };
    },
    [controls, evidenceItems, recordAuditEvent, settings]
  );

  const rejectEvidenceItem = useCallback(
    (evidenceId: string, reason: string): ActionOutcome => {
      const item = evidenceItems.find((e) => e.id === evidenceId);
      if (!item) return { ok: false, message: `Evidence ${evidenceId} not found.` };
      const control = controls.find((c) => c.id === item.control_id);
      if (!control) return { ok: false, message: `Control ${item.control_id} not found.` };

      const cleanReason = reason.trim() || 'Insufficient proof provided for audit package.';
      setEvidenceItems((prev) =>
        prev.map((ev) =>
          ev.id === item.id
            ? { ...ev, status: 'Rejected_Gap', warnings: [cleanReason, ...ev.warnings] }
            : ev
        )
      );
      if (control.status === 'Pending_Review') {
        setControls((prev) =>
          prev.map((c) =>
            c.id === control.id ? { ...c, status: 'Rejected_Gap', updated_at: makeTimestamp() } : c
          )
        );
      }

      recordAuditEvent({
        actor_role: 'Compliance_Lead',
        action: 'Evidence Rejected as Gap',
        target_id: item.id,
        rule_id: control.rule_id,
        input_summary: `${item.title}`,
        decision: 'Rejected',
        outcome: cleanReason,
      });

      return {
        ok: true,
        recordId: item.id,
        message: `${item.id} marked Rejected_Gap and logged to /audit.`,
      };
    },
    [controls, evidenceItems, recordAuditEvent]
  );

  const generatePolicyDraft = useCallback(
    (policyType: string, frameworkCodes: FrameworkCode[]): PolicyDraft => {
      const draftBody = runAgentBPolicyDraft(
        policyType,
        frameworkCodes,
        posture,
        controls,
        settings
      );
      const nextNum = policyDrafts.length + 1;
      const draft: PolicyDraft = {
        ...draftBody,
        id: `POL-${String(nextNum).padStart(3, '0')}`,
        version: nextNum,
        updated_at: makeTimestamp(),
      };
      setPolicyDrafts((prev) => [draft, ...prev]);

      recordAuditEvent({
        actor_role: 'Compliance_Lead',
        action: 'Policy Draft Generated',
        target_id: draft.id,
        rule_id: draft.cited_rule_ids.join(', '),
        input_summary: `${policyType} for [${frameworkCodes.join(', ')}]`,
        decision: 'Allowed',
        outcome: 'Generated Draft policy in read-only advisor mode; awaiting human sign-off.',
      });

      return draft;
    },
    [controls, policyDrafts.length, posture, recordAuditEvent, settings]
  );

  const approvePolicyDraft = useCallback(
    (draftId: string): ActionOutcome => {
      const draft = policyDrafts.find((d) => d.id === draftId);
      if (!draft) return { ok: false, message: `Policy ${draftId} not found.` };

      setPolicyDrafts((prev) =>
        prev.map((d) =>
          d.id === draftId ? { ...d, status: 'Approved', updated_at: makeTimestamp() } : d
        )
      );

      recordAuditEvent({
        actor_role: 'Compliance_Lead',
        action: 'Policy Draft Approved',
        target_id: draftId,
        rule_id: draft.cited_rule_ids.join(', '),
        input_summary: `${draft.policy_type} v${draft.version}`,
        decision: 'Approved',
        outcome: 'Human Compliance Lead sign-off recorded (Draft -> Approved).',
      });

      return {
        ok: true,
        recordId: draftId,
        message: `${draftId} approved with human sign-off.`,
      };
    },
    [policyDrafts, recordAuditEvent]
  );

  const saveSettings = useCallback(
    (nextSettings: PolicySettings): ActionOutcome => {
      const check = validatePolicySettings(nextSettings);
      if (!check.valid) {
        return { ok: false, message: check.errors.join(' ') };
      }

      const normalized: PolicySettings = {
        freshnessWindowDays: Math.round(nextSettings.freshnessWindowDays),
        edrThresholdPct: Math.round(nextSettings.edrThresholdPct),
        disabledRuleIds: [...new Set(nextSettings.disabledRuleIds)].sort(),
      };

      setSettings(normalized);
      savePolicySettings(normalized);

      recordAuditEvent({
        actor_role: 'Compliance_Lead',
        action: 'Admin Policy Saved',
        target_id: 'SETTINGS',
        rule_id: 'R-09',
        input_summary: `Freshness=${normalized.freshnessWindowDays}d, EDR=${normalized.edrThresholdPct}%, Disabled=[${normalized.disabledRuleIds.join(',') || 'none'}]`,
        decision: 'ConfigUpdated',
        outcome: 'Saved policy thresholds to localStorage and recalculated posture live.',
      });

      return {
        ok: true,
        message: `Saved policy: ${normalized.freshnessWindowDays}d freshness window, ${normalized.edrThresholdPct}% EDR threshold, ${12 - normalized.disabledRuleIds.length}/12 active rules.`,
      };
    },
    [recordAuditEvent]
  );

  const resetDemoState = useCallback(() => {
    clearPolicySettings();
    const defaults: PolicySettings = {
      ...DEFAULT_POLICY_SETTINGS,
      disabledRuleIds: [],
    };
    setSettings(defaults);
    setFrameworks(INITIAL_FRAMEWORKS.map((f) => ({ ...f })));
    setControls(
      INITIAL_CONTROLS.map((c) => ({ ...c, framework_codes: [...c.framework_codes] }))
    );
    setEvidenceItems(
      INITIAL_EVIDENCE.map((ev) => ({
        ...ev,
        rule_ids: [...ev.rule_ids],
        warnings: [...ev.warnings],
      }))
    );
    setPolicyDrafts([]);
    setOnboardingDismissed(false);
    setResetVersion((v) => v + 1);

    setAuditEvents([
      {
        id: `AUD-${101 + INITIAL_AUDIT_EVENTS.length}`,
        timestamp: makeTimestamp(),
        actor_role: 'Compliance_Lead',
        action: 'Demo State Reset',
        target_id: 'WORKSPACE',
        rule_id: 'R-09',
        input_summary: 'Cleared localStorage and restored 14 synthetic records + 90d window',
        decision: 'ConfigUpdated',
        outcome: 'Demo state reset to synthetic baseline (90d freshness, 95% EDR, 12/12 rules).',
      },
      ...INITIAL_AUDIT_EVENTS.map((a) => ({ ...a })),
    ]);
  }, []);

  const wipeLocalMemory = useCallback(() => {
    clearPolicySettings();
    setSettings({ ...DEFAULT_POLICY_SETTINGS, disabledRuleIds: [] });
    setResetVersion((v) => v + 1);
    recordAuditEvent({
      actor_role: 'Compliance_Lead',
      action: 'Local Storage Wiped',
      target_id: 'LOCAL_STORAGE',
      rule_id: 'R-09',
      input_summary: 'Removed persisted shieldledger_policy_settings_v1 key',
      decision: 'ConfigUpdated',
      outcome: 'Browser localStorage wiped and defaults restored (90d freshness, 95% EDR).',
    });
  }, [recordAuditEvent]);

  const dismissOnboarding = useCallback(() => {
    setOnboardingDismissed(true);
  }, []);

  const value = useMemo<ShieldLedgerContextValue>(
    () => ({
      frameworks,
      controls,
      evidenceItems,
      policyDrafts,
      auditEvents,
      settings,
      posture,
      resetVersion,
      onboardingDismissed,
      dismissOnboarding,
      toggleFramework,
      createEvidenceRecord,
      approveEvidenceItem,
      rejectEvidenceItem,
      generatePolicyDraft,
      approvePolicyDraft,
      saveSettings,
      resetDemoState,
      wipeLocalMemory,
      recordAuditEvent,
    }),
    [
      frameworks,
      controls,
      evidenceItems,
      policyDrafts,
      auditEvents,
      settings,
      posture,
      resetVersion,
      onboardingDismissed,
      dismissOnboarding,
      toggleFramework,
      createEvidenceRecord,
      approveEvidenceItem,
      rejectEvidenceItem,
      generatePolicyDraft,
      approvePolicyDraft,
      saveSettings,
      resetDemoState,
      wipeLocalMemory,
      recordAuditEvent,
    ]
  );

  return (
    <ShieldLedgerContext.Provider value={value}>{children}</ShieldLedgerContext.Provider>
  );
}

export function useShieldLedger(): ShieldLedgerContextValue {
  const ctx = useContext(ShieldLedgerContext);
  if (!ctx) {
    throw new Error('useShieldLedger must be used inside ShieldLedgerProvider');
  }
  return ctx;
}
