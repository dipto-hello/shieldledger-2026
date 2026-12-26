import type {
  CompliancePosture,
  Control,
  ControlStatus,
  EvaluatedControl,
  EvidenceItem,
  Framework,
  InsuranceTier,
  PolicySettings,
  ScopeBlocker,
} from '../types/domain';
import { COMPLIANCE_RULES, RULE_MAP } from '../data/rules';
import { computeFreshness, computePoamDeadline } from './deadlines';

export function clampSprs(score: number): number {
  return Math.max(-203, Math.min(110, Math.round(score)));
}

export function formatReadinessPct(readinessBps: number): string {
  return `${(readinessBps / 100).toFixed(1)}%`;
}

function selectPrimaryEvidence(
  controlId: string,
  evidenceItems: EvidenceItem[]
): EvidenceItem | null {
  const candidates = evidenceItems.filter(
    (ev) => ev.control_id === controlId && !ev.warnings.some((w) => w.includes('Duplicate fingerprint'))
  );
  if (candidates.length === 0) return null;

  const rank: Record<ControlStatus, number> = {
    Audit_Ready: 5,
    Pending_Review: 4,
    Stale_Expired: 3,
    Draft_Evidence: 2,
    Rejected_Gap: 1,
    Missing: 0,
  };

  return [...candidates].sort((a, b) => {
    const rDiff = rank[b.status] - rank[a.status];
    if (rDiff !== 0) return rDiff;
    return a.age_days - b.age_days;
  })[0];
}

export function evaluateCompliancePosture(
  controls: Control[],
  evidenceItems: EvidenceItem[],
  frameworks: Framework[],
  settings: PolicySettings
): CompliancePosture {
  const disabledSet = new Set(settings.disabledRuleIds);
  const enabledFrameworkCodes = new Set(
    frameworks.filter((f) => f.enabled).map((f) => f.code)
  );

  let freshCount = 0;
  let expiringSoonCount = 0;
  let staleCount = 0;
  let overduePoamCount = 0;

  // Track evidence-level freshness counts across all non-missing items for /admin live updates
  for (const item of evidenceItems) {
    if (item.status === 'Missing') continue;
    const f = computeFreshness(item.age_days, settings.freshnessWindowDays);
    if (f.status === 'Stale_Expired') {
      staleCount += 1;
    } else if (f.status === 'Expiring_Soon') {
      expiringSoonCount += 1;
    } else {
      freshCount += 1;
    }
  }

  const evaluatedControls: EvaluatedControl[] = controls.map((control) => {
    const rule = RULE_MAP[control.rule_id] ?? COMPLIANCE_RULES[0];
    const primaryEvidence = selectPrimaryEvidence(control.id, evidenceItems);
    const isDisabled = disabledSet.has(control.rule_id);
    const blockingReasons: string[] = [];

    let effectiveStatus: ControlStatus = control.status;
    let freshness = primaryEvidence
      ? computeFreshness(primaryEvidence.age_days, settings.freshnessWindowDays)
      : null;

    if (control.status === 'Audit_Ready') {
      if (!primaryEvidence) {
        effectiveStatus = 'Missing';
        blockingReasons.push(`${control.rule_id} has no linked evidence artifact.`);
      } else {
        if (primaryEvidence.collected_date === null || primaryEvidence.owner_name === null) {
          effectiveStatus = 'Draft_Evidence';
          blockingReasons.push(`${control.rule_id} missing required collected_date or owner_name.`);
        } else if (freshness && freshness.status === 'Stale_Expired') {
          effectiveStatus = 'Stale_Expired';
          blockingReasons.push(
            `${control.rule_id} evidence aged ${primaryEvidence.age_days}d > ${settings.freshnessWindowDays}d active window (delta ${freshness.daysRemaining}d) — R-09.`
          );
        }
        if (
          control.rule_id === 'R-04' &&
          typeof primaryEvidence.edr_coverage_pct === 'number' &&
          primaryEvidence.edr_coverage_pct < settings.edrThresholdPct
        ) {
          effectiveStatus = 'Rejected_Gap';
          blockingReasons.push(
            `R-04 EDR coverage ${primaryEvidence.edr_coverage_pct}% is below active threshold ${settings.edrThresholdPct}%.`
          );
        }
      }
    } else if (control.status === 'Stale_Expired' && primaryEvidence && freshness) {
      blockingReasons.push(
        `${control.rule_id} evidence aged ${primaryEvidence.age_days}d > ${settings.freshnessWindowDays}d window (delta ${freshness.daysRemaining}d) — R-09.`
      );
    } else {
      blockingReasons.push(`${control.rule_id} status is ${control.status} (requires human-approved Audit_Ready).`);
    }

    const poam = computePoamDeadline(control.poam_days_open);
    if (effectiveStatus !== 'Audit_Ready' && poam.status === 'Overdue_POAM') {
      overduePoamCount += 1;
    }

    const isVerified = !isDisabled && effectiveStatus === 'Audit_Ready';

    return {
      control,
      rule,
      effectiveStatus,
      primaryEvidence,
      freshness,
      poam,
      isVerified,
      isDisabled,
      blockingReasons,
    };
  });

  const scopedControls = evaluatedControls.filter((ec) => !ec.isDisabled);
  const totalScopedWeight = scopedControls.reduce((sum, ec) => sum + ec.control.sprs_weight, 0);
  const verifiedWeight = scopedControls
    .filter((ec) => ec.isVerified)
    .reduce((sum, ec) => sum + ec.control.sprs_weight, 0);
  const unmetControls = scopedControls.filter((ec) => !ec.isVerified);
  const unmetWeightSum = unmetControls.reduce((sum, ec) => sum + ec.control.sprs_weight, 0);

  // Rule 1: SPRS = clamp(110 - sum(unmet_weights), -203, 110)
  const sprsScore = clampSprs(110 - unmetWeightSum);

  // Rule 2: Readiness in integer basis points
  const readinessBps =
    totalScopedWeight === 0 ? 0 : Math.round((verifiedWeight * 10000) / totalScopedWeight);
  const readinessPct = formatReadinessPct(readinessBps);

  // Rule 3: Cyber Insurance Knock-Outs (R-01 MFA, R-04 EDR >= threshold, R-05 Immutable Backups)
  const knockoutIds = ['R-01', 'R-04', 'R-05'];
  const knockoutLabels: Record<string, string> = {
    'R-01': 'Phishing-Resistant MFA',
    'R-04': `EDR >= ${settings.edrThresholdPct}% Coverage`,
    'R-05': 'Immutable Offline Backups',
  };

  const knockoutStatus = knockoutIds.map((ruleId) => {
    const ec = evaluatedControls.find((item) => item.control.rule_id === ruleId);
    if (!ec) {
      return { ruleId, label: knockoutLabels[ruleId], passed: false, reason: 'Control missing.' };
    }
    if (ec.isDisabled) {
      return {
        ruleId,
        label: knockoutLabels[ruleId],
        passed: false,
        reason: `${ruleId} is disabled in /admin; knock-out cannot pass while disabled.`,
      };
    }
    if (ec.isVerified) {
      return {
        ruleId,
        label: knockoutLabels[ruleId],
        passed: true,
        reason: ec.primaryEvidence
          ? `Audit_Ready (${ec.primaryEvidence.age_days}d <= ${settings.freshnessWindowDays}d)`
          : 'Audit_Ready',
      };
    }
    return {
      ruleId,
      label: knockoutLabels[ruleId],
      passed: false,
      reason: ec.blockingReasons[0] ?? `${ruleId} not Audit_Ready`,
    };
  });

  const failedKnockouts = knockoutStatus.filter((k) => !k.passed);
  const insuranceBlockingRuleIds = new Set<string>();
  const insuranceReasons: string[] = [];

  for (const fk of failedKnockouts) {
    insuranceBlockingRuleIds.add(fk.ruleId);
    insuranceReasons.push(`${fk.ruleId} (${fk.label}): ${fk.reason}`);
    if (fk.reason.includes('R-09') || fk.reason.includes('aged')) {
      insuranceBlockingRuleIds.add('R-09');
    }
  }

  let insuranceTier: InsuranceTier;
  if (failedKnockouts.length === 0 && readinessBps >= 8500) {
    insuranceTier = 'Bindable - Preferred';
    insuranceReasons.push('All 3 knock-outs are Audit_Ready & fresh, and readiness >= 85.0%.');
  } else if (failedKnockouts.length === 0 && readinessBps >= 6500) {
    insuranceTier = 'Conditional - Surcharge';
    insuranceReasons.push('All 3 knock-outs passed, but readiness is between 65.0% and 84.9%.');
  } else {
    insuranceTier = 'Declined - Remediation Required';
    if (failedKnockouts.length === 0 && readinessBps < 6500) {
      insuranceReasons.push(`Readiness ${readinessPct} is below minimum 65.0% threshold.`);
    }
  }

  // Scope blockers: HIPAA or GDPR without R-08 or R-02
  const scopeBlockers: ScopeBlocker[] = [];
  const r08 = evaluatedControls.find((ec) => ec.control.rule_id === 'R-08');
  const r02 = evaluatedControls.find((ec) => ec.control.rule_id === 'R-02');

  if (enabledFrameworkCodes.has('HIPAA')) {
    if (!r08 || !r08.isVerified) {
      scopeBlockers.push({
        framework: 'HIPAA',
        ruleId: 'R-08',
        message: 'HIPAA scope blocker: executed subprocessor BAA required (R-08).',
      });
    }
    if (!r02 || !r02.isVerified) {
      scopeBlockers.push({
        framework: 'HIPAA',
        ruleId: 'R-02',
        message: 'HIPAA scope blocker: AES-256 / TLS 1.2+ encryption must be Audit_Ready (R-02).',
      });
    }
  }

  if (enabledFrameworkCodes.has('GDPR')) {
    if (!r08 || !r08.isVerified) {
      scopeBlockers.push({
        framework: 'GDPR',
        ruleId: 'R-08',
        message: 'GDPR scope blocker: executed DPA & subprocessor registry required (R-08).',
      });
    }
    if (!r02 || !r02.isVerified) {
      scopeBlockers.push({
        framework: 'GDPR',
        ruleId: 'R-02',
        message: 'GDPR scope blocker: Art. 32 encryption proof must be Audit_Ready (R-02).',
      });
    }
  }

  return {
    sprsScore,
    unmetWeightSum,
    verifiedWeight,
    totalScopedWeight,
    readinessBps,
    readinessPct,
    insuranceTier,
    insuranceReasons,
    insuranceBlockingRuleIds: Array.from(insuranceBlockingRuleIds),
    knockoutStatus,
    scopeBlockers,
    evaluatedControls,
    freshCount,
    expiringSoonCount,
    staleCount,
    overduePoamCount,
    unmetControls,
  };
}
