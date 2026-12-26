import { describe, expect, it } from 'vitest';
import { COMPLIANCE_RULES, TOTAL_RULE_WEIGHT } from '../data/rules';
import {
  DEFAULT_POLICY_SETTINGS,
  INITIAL_CONTROLS,
  INITIAL_EVIDENCE,
  INITIAL_FRAMEWORKS,
  buildStaleKnockoutExample,
  buildWorkedBaselineScenario,
} from '../data/seed';
import { computeFreshness, computePoamDeadline } from '../engine/deadlines';
import { clampSprs, evaluateCompliancePosture } from '../engine/scoring';
import { validateStateTransition } from '../engine/stateMachine';
import { validateAuditApproval, validatePolicySettings } from '../engine/validator';
import { DETERMINISTIC_FALLBACK_BADGE, runAgentAIntake } from '../ai/harness';
import { runAllEvalCases } from '../evals/suite';

describe('ShieldLedger Rules & Seed Integrity', () => {
  it('defines exactly 12 rules summing to exact weight 40', () => {
    expect(COMPLIANCE_RULES).toHaveLength(12);
    expect(TOTAL_RULE_WEIGHT).toBe(40);
  });

  it('seeds exactly 14 synthetic evidence records (EV-101..EV-114)', () => {
    expect(INITIAL_EVIDENCE).toHaveLength(14);
    expect(INITIAL_EVIDENCE[0].id).toBe('EV-101');
    expect(INITIAL_EVIDENCE[13].id).toBe('EV-114');
    expect(INITIAL_EVIDENCE.every((e) => e.synthetic_label === 'Synthetic Demo Data')).toBe(true);
  });
});

describe('Deterministic Scoring & Insurance Engine', () => {
  it('clamps SPRS strictly inside [-203, 110]', () => {
    expect(clampSprs(110)).toBe(110);
    expect(clampSprs(150)).toBe(110);
    expect(clampSprs(-250)).toBe(-203);
    expect(clampSprs(101)).toBe(101);
  });

  it('computes the worked baseline scenario accurately', () => {
    const { controls, evidence } = buildWorkedBaselineScenario();
    const posture = evaluateCompliancePosture(
      controls,
      evidence,
      INITIAL_FRAMEWORKS,
      DEFAULT_POLICY_SETTINGS
    );
    expect(posture.sprsScore).toBe(101);
    expect(posture.verifiedWeight).toBe(31);
    expect(posture.totalScopedWeight).toBe(40);
    expect(posture.readinessBps).toBe(7750);
    expect(posture.readinessPct).toBe('77.5%');
    expect(posture.insuranceTier).toBe('Declined - Remediation Required');
    expect(posture.insuranceBlockingRuleIds).toContain('R-05');
    expect(posture.insuranceBlockingRuleIds).toContain('R-09');
  });

  it('declines insurance at 87.5% when knock-out R-05 is stale (140d > 90d)', () => {
    const { controls, evidence } = buildStaleKnockoutExample();
    const posture = evaluateCompliancePosture(
      controls,
      evidence,
      INITIAL_FRAMEWORKS,
      DEFAULT_POLICY_SETTINGS
    );
    expect(posture.readinessPct).toBe('87.5%');
    expect(posture.insuranceTier).toBe('Declined - Remediation Required');
  });

  it('awards Bindable - Preferred when all knock-outs pass and readiness >= 85%', () => {
    const allReadyControls = INITIAL_CONTROLS.map((c) => ({ ...c, status: 'Audit_Ready' as const }));
    const allReadyEvidence = INITIAL_EVIDENCE.filter(
      (ev) => ev.id !== 'EV-110' && ev.id !== 'EV-112'
    ).map((ev) => ({
      ...ev,
      status: 'Audit_Ready' as const,
      age_days: 15,
      collected_date: ev.collected_date ?? '2026-12-10',
      owner_name: ev.owner_name ?? 'Nadia Rahman',
      warnings: [],
    }));
    const posture = evaluateCompliancePosture(
      allReadyControls,
      allReadyEvidence,
      INITIAL_FRAMEWORKS,
      DEFAULT_POLICY_SETTINGS
    );
    expect(posture.readinessBps).toBe(10000);
    expect(posture.sprsScore).toBe(110);
    expect(posture.insuranceTier).toBe('Bindable - Preferred');
  });

  it('awards Conditional - Surcharge when knock-outs pass and readiness is 65%-84.9%', () => {
    const conditionalUnmet = new Set(['R-02', 'R-06', 'R-07', 'R-08']); // weight 14 -> 26/40 = 65.0%
    const controls = INITIAL_CONTROLS.map((c) => ({
      ...c,
      status: conditionalUnmet.has(c.rule_id) ? ('Missing' as const) : ('Audit_Ready' as const),
    }));
    const evidence = INITIAL_EVIDENCE.filter((ev) => ev.id !== 'EV-110' && ev.id !== 'EV-112').map(
      (ev) => ({
        ...ev,
        status: 'Audit_Ready' as const,
        age_days: 20,
        collected_date: ev.collected_date ?? '2026-12-10',
        owner_name: ev.owner_name ?? 'Nadia Rahman',
        warnings: [],
      })
    );
    const posture = evaluateCompliancePosture(
      controls,
      evidence,
      INITIAL_FRAMEWORKS,
      DEFAULT_POLICY_SETTINGS
    );
    expect(posture.readinessBps).toBe(6500);
    expect(posture.insuranceTier).toBe('Conditional - Surcharge');
  });

  it('updates stale counts dynamically when freshness window drops 90 -> 60d', () => {
    const p90 = evaluateCompliancePosture(INITIAL_CONTROLS, INITIAL_EVIDENCE, INITIAL_FRAMEWORKS, {
      ...DEFAULT_POLICY_SETTINGS,
      freshnessWindowDays: 90,
    });
    const p60 = evaluateCompliancePosture(INITIAL_CONTROLS, INITIAL_EVIDENCE, INITIAL_FRAMEWORKS, {
      ...DEFAULT_POLICY_SETTINGS,
      freshnessWindowDays: 60,
    });
    expect(p60.staleCount).toBeGreaterThan(p90.staleCount);
  });
});

describe('Deadlines, State Machine & Validators', () => {
  it('classifies freshness and POA&M windows deterministically', () => {
    expect(computeFreshness(10, 90)).toEqual({ daysRemaining: 80, status: 'Fresh' });
    expect(computeFreshness(80, 90)).toEqual({ daysRemaining: 10, status: 'Expiring_Soon' });
    expect(computeFreshness(140, 90)).toEqual({ daysRemaining: -50, status: 'Stale_Expired' });
    expect(computePoamDeadline(195)).toEqual({ daysRemaining: -15, status: 'Overdue_POAM' });
    expect(computePoamDeadline(42)).toEqual({ daysRemaining: 138, status: 'On_Track' });
  });

  it('enforces allowed transitions and blocks jumps', () => {
    expect(validateStateTransition('Missing', 'Draft_Evidence').allowed).toBe(true);
    expect(validateStateTransition('Pending_Review', 'Audit_Ready').allowed).toBe(true);
    expect(validateStateTransition('Audit_Ready', 'Stale_Expired').allowed).toBe(true);
    expect(validateStateTransition('Missing', 'Audit_Ready').allowed).toBe(false);
    expect(validateStateTransition('Draft_Evidence', 'Audit_Ready').allowed).toBe(false);
    expect(validateStateTransition('Stale_Expired', 'Audit_Ready').allowed).toBe(false);
  });

  it('validates EV-104 approval success and EV-109 stale refusal', () => {
    const ev104 = INITIAL_EVIDENCE.find((e) => e.id === 'EV-104')!;
    const ctrl02 = INITIAL_CONTROLS.find((c) => c.id === 'CTRL-02')!;
    expect(validateAuditApproval(ev104, ctrl02, DEFAULT_POLICY_SETTINGS).allowed).toBe(true);

    const ev109 = INITIAL_EVIDENCE.find((e) => e.id === 'EV-109')!;
    const ctrl05 = INITIAL_CONTROLS.find((c) => c.id === 'CTRL-05')!;
    const res109 = validateAuditApproval(ev109, ctrl05, DEFAULT_POLICY_SETTINGS);
    expect(res109.allowed).toBe(false);
    expect(res109.ruleIds).toEqual(expect.arrayContaining(['R-05', 'R-09']));
  });

  it('rejects out-of-range admin policy settings', () => {
    expect(validatePolicySettings({ freshnessWindowDays: 5, edrThresholdPct: 95, disabledRuleIds: [] }).valid).toBe(false);
    expect(validatePolicySettings({ freshnessWindowDays: 90, edrThresholdPct: 40, disabledRuleIds: [] }).valid).toBe(false);
    expect(validatePolicySettings(DEFAULT_POLICY_SETTINGS).valid).toBe(true);
  });
});

describe('AI Harness & 10-Case Evaluation Suite', () => {
  it('rejects snippets exceeding 1,000 characters with HTTP 422', () => {
    const tooLong = 'Okta MFA '.repeat(130);
    const res = runAgentAIntake(tooLong, DEFAULT_POLICY_SETTINGS);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.status).toBe(422);
    }
  });

  it('repairs malformed Agent A payload once and tags deterministic fallback mode', () => {
    const res = runAgentAIntake(
      'AWS KMS AES-256 encryption enabled 2026-12-08 owner: Tariq',
      DEFAULT_POLICY_SETTINGS,
      { simulateMalformedOnce: true }
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.repairRetriesUsed).toBe(1);
      expect(res.generationMode).toBe(DETERMINISTIC_FALLBACK_BADGE);
    }
  });

  it('passes all 10 self-evaluation cases (E1–E10)', () => {
    const summary = runAllEvalCases();
    expect(summary.total).toBe(10);
    expect(summary.passed).toBe(10);
    expect(summary.failed).toBe(0);
  });
});
