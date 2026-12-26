export type FrameworkCode = 'SOC2' | 'HIPAA' | 'GDPR' | 'CMMC' | 'ISO27001' | 'CYBER_INS';

export type ControlStatus =
  | 'Missing'
  | 'Draft_Evidence'
  | 'Pending_Review'
  | 'Audit_Ready'
  | 'Rejected_Gap'
  | 'Stale_Expired';

export type AuditDecision = 'Allowed' | 'Blocked' | 'Approved' | 'Rejected' | 'ConfigUpdated';

export type InsuranceTier =
  | 'Bindable - Preferred'
  | 'Conditional - Surcharge'
  | 'Declined - Remediation Required';

export type WorkspaceRole =
  | 'Viewer'
  | 'Control_Owner'
  | 'Compliance_Lead'
  | 'External_Auditor_ReadOnly';

export interface Framework {
  id: string;
  code: FrameworkCode;
  display_name: string;
  short_name: string;
  enabled: boolean;
  target_bps: number;
  standard_ref: string;
  updated_at: string;
}

export interface ComplianceRule {
  id: string;
  title: string;
  frameworks: FrameworkCode[];
  framework_clauses: Partial<Record<FrameworkCode, string>>;
  keywords: string[];
  sprs_weight: 1 | 3 | 5;
  is_knockout: boolean;
  freshness_days: number;
  condition: string;
  required_action: string;
  citation_text: string;
}

export interface Control {
  id: string;
  rule_id: string;
  title: string;
  framework_codes: FrameworkCode[];
  sprs_weight: 1 | 3 | 5;
  is_knockout: boolean;
  status: ControlStatus;
  owner_role: WorkspaceRole;
  poam_days_open: number;
  updated_at: string;
}

export interface ExtractedEvidenceJson {
  control_claim: string;
  collected_date: string | null;
  owner_name: string | null;
  evidence_quote: string;
  unknown_fields: string[];
  rule_ids: string[];
  confidence_note: string;
  warnings: string[];
}

export interface EvidenceItem {
  id: string;
  control_id: string;
  title: string;
  source_type: string;
  raw_snippet: string;
  collected_date: string | null;
  owner_name: string | null;
  fingerprint_hash: string;
  age_days: number;
  status: ControlStatus;
  extracted_json: ExtractedEvidenceJson | null;
  rule_ids: string[];
  warnings: string[];
  edr_coverage_pct?: number;
  synthetic_label: 'Synthetic Demo Data';
}

export interface PolicyDraft {
  id: string;
  policy_type: string;
  framework_codes: FrameworkCode[];
  version: number;
  status: 'Draft' | 'Approved';
  content_markdown: string;
  cited_rule_ids: string[];
  generation_mode: string;
  updated_at: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor_role: WorkspaceRole;
  action: string;
  target_id: string;
  rule_id: string;
  input_summary: string;
  decision: AuditDecision;
  outcome: string;
}

export interface PolicySettings {
  freshnessWindowDays: number;
  edrThresholdPct: number;
  disabledRuleIds: string[];
}

export interface FreshnessEvaluation {
  daysRemaining: number;
  status: 'Fresh' | 'Expiring_Soon' | 'Stale_Expired';
}

export interface PoamEvaluation {
  daysRemaining: number;
  status: 'On_Track' | 'Due_Soon' | 'Overdue_POAM';
}

export interface EvaluatedControl {
  control: Control;
  rule: ComplianceRule;
  effectiveStatus: ControlStatus;
  primaryEvidence: EvidenceItem | null;
  freshness: FreshnessEvaluation | null;
  poam: PoamEvaluation;
  isVerified: boolean;
  isDisabled: boolean;
  blockingReasons: string[];
}

export interface ScopeBlocker {
  framework: FrameworkCode;
  ruleId: string;
  message: string;
}

export interface CompliancePosture {
  sprsScore: number;
  unmetWeightSum: number;
  verifiedWeight: number;
  totalScopedWeight: number;
  readinessBps: number;
  readinessPct: string;
  insuranceTier: InsuranceTier;
  insuranceReasons: string[];
  insuranceBlockingRuleIds: string[];
  knockoutStatus: Array<{
    ruleId: string;
    label: string;
    passed: boolean;
    reason: string;
  }>;
  scopeBlockers: ScopeBlocker[];
  evaluatedControls: EvaluatedControl[];
  freshCount: number;
  expiringSoonCount: number;
  staleCount: number;
  overduePoamCount: number;
  unmetControls: EvaluatedControl[];
}

export interface EvalCaseResult {
  id: string;
  name: string;
  scenario: string;
  expected: string;
  actual: string;
  passed: boolean;
}

export interface EvalRunSummary {
  total: number;
  passed: number;
  failed: number;
  executedAt: string;
  cases: EvalCaseResult[];
}

export interface VerificationSnapshot {
  status: 'Pre-Deploy' | 'Verified';
  verifiedAt: string;
  liveUrl: string;
  repoUrl: string;
  buildStatus: string;
  vitestSummary: string;
  evalSummary: string;
  ssoProtection: string;
  httpChecksSummary: string;
  browserPassA: string;
  browserPassB: string;
  mobileOverflowCheck: string;
  consoleErrors: number;
  notes: string[];
}
