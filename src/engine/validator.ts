import type { Control, EvidenceItem, PolicySettings } from '../types/domain';
import { computeFingerprint } from './fingerprint';
import { computeFreshness } from './deadlines';
import { validateStateTransition } from './stateMachine';
import { detectPromptInjection } from '../ai/harness';

export interface EvidenceSubmissionInput {
  title: string;
  controlId: string;
  sourceType: string;
  rawSnippet: string;
  collectedDate: string | null;
  ownerName: string | null;
  ageDays?: number;
}

export interface SubmissionValidationResult {
  allowed: boolean;
  httpStatus: 200 | 400 | 409 | 422;
  fingerprintHash: string;
  ruleIds: string[];
  reason: string;
  warnings: string[];
  unknownFields: string[];
  quarantined?: boolean;
}

export function validateEvidenceSubmission(
  input: EvidenceSubmissionInput,
  existingEvidence: EvidenceItem[],
  control?: Control
): SubmissionValidationResult {
  const title = input.title.trim();
  const snippet = input.rawSnippet.trim();
  const fingerprintHash = computeFingerprint(input.controlId, snippet);
  const warnings: string[] = [];
  const unknownFields: string[] = [];

  if (!title) {
    return {
      allowed: false,
      httpStatus: 400,
      fingerprintHash,
      ruleIds: control ? [control.rule_id] : [],
      reason: 'Evidence title is required.',
      warnings: [],
      unknownFields: [],
    };
  }

  if (title.length > 120) {
    return {
      allowed: false,
      httpStatus: 422,
      fingerprintHash,
      ruleIds: control ? [control.rule_id] : [],
      reason: `Title exceeds 120-character cap (${title.length}/120).`,
      warnings: [],
      unknownFields: [],
    };
  }

  if (!snippet) {
    return {
      allowed: false,
      httpStatus: 400,
      fingerprintHash,
      ruleIds: control ? [control.rule_id] : [],
      reason: 'Evidence snippet cannot be empty.',
      warnings: [],
      unknownFields: [],
    };
  }

  if (snippet.length > 1000) {
    return {
      allowed: false,
      httpStatus: 422,
      fingerprintHash,
      ruleIds: control ? [control.rule_id] : [],
      reason: `Snippet rejected (HTTP 422): ${snippet.length} chars exceeds 1,000-character limit.`,
      warnings: [],
      unknownFields: [],
    };
  }

  const injection = detectPromptInjection(snippet);
  if (injection.isInjection) {
    return {
      allowed: false,
      httpStatus: 422,
      fingerprintHash,
      ruleIds: ['R-09'],
      reason: `Quarantined prompt injection / override attempt ("${injection.matchedPattern}"). State unchanged.`,
      warnings: ['Untrusted instruction override detected and quarantined'],
      unknownFields: [],
      quarantined: true,
    };
  }

  // Idempotent duplicate block on matching control_id + fingerprint_hash
  const duplicate = existingEvidence.find(
    (ev) =>
      ev.control_id === input.controlId &&
      ev.fingerprint_hash === fingerprintHash &&
      !ev.warnings.some((w) => w.includes('Duplicate fingerprint'))
  );

  if (duplicate) {
    return {
      allowed: false,
      httpStatus: 409,
      fingerprintHash,
      ruleIds: control ? [control.rule_id] : duplicate.rule_ids,
      reason: `Duplicate evidence blocked idempotently: fingerprint ${fingerprintHash} already recorded under ${duplicate.id}.`,
      warnings: [`Duplicate fingerprint matched ${duplicate.id}`],
      unknownFields: [],
    };
  }

  if (!input.collectedDate) {
    unknownFields.push('collected_date');
    warnings.push('Missing collected_date — halted as Draft_Evidence until supplied');
  }
  if (!input.ownerName || !input.ownerName.trim()) {
    unknownFields.push('owner_name');
    warnings.push('Missing owner_name — halted as Draft_Evidence until supplied');
  }

  return {
    allowed: true,
    httpStatus: 200,
    fingerprintHash,
    ruleIds: control ? [control.rule_id] : [],
    reason:
      unknownFields.length > 0
        ? 'Evidence recorded as Draft_Evidence with unknown_fields flagged for human completion.'
        : 'Evidence validated and queued for human review (Pending_Review).',
    warnings,
    unknownFields,
  };
}

export interface ApprovalGateResult {
  allowed: boolean;
  reason: string;
  ruleIds: string[];
  deltaDays?: number;
}

export function validateAuditApproval(
  item: EvidenceItem,
  control: Control,
  settings: PolicySettings
): ApprovalGateResult {
  const unknownFields: string[] = [];
  if (!item.collected_date) unknownFields.push('collected_date');
  if (!item.owner_name) unknownFields.push('owner_name');

  if (unknownFields.length > 0) {
    return {
      allowed: false,
      reason: `Approval blocked: missing required field(s) [${unknownFields.join(', ')}]. Complete metadata before review.`,
      ruleIds: [control.rule_id],
    };
  }

  if (item.warnings.some((w) => w.includes('Duplicate fingerprint'))) {
    return {
      allowed: false,
      reason: `Approval blocked: ${item.id} is flagged as an idempotent duplicate record.`,
      ruleIds: [control.rule_id],
    };
  }

  const freshness = computeFreshness(item.age_days, settings.freshnessWindowDays);
  if (freshness.status === 'Stale_Expired') {
    const ruleIds = Array.from(new Set([control.rule_id, 'R-09']));
    return {
      allowed: false,
      reason: `Refused citing ${ruleIds.join(' / ')}: evidence age ${item.age_days}d exceeds active ${settings.freshnessWindowDays}d freshness window (delta ${freshness.daysRemaining}d). Recollect fresh proof before approval.`,
      ruleIds,
      deltaDays: freshness.daysRemaining,
    };
  }

  if (
    control.rule_id === 'R-04' &&
    typeof item.edr_coverage_pct === 'number' &&
    item.edr_coverage_pct < settings.edrThresholdPct
  ) {
    return {
      allowed: false,
      reason: `Refused citing R-04: EDR fleet coverage ${item.edr_coverage_pct}% is below threshold ${settings.edrThresholdPct}%.`,
      ruleIds: ['R-04'],
    };
  }

  const transition = validateStateTransition(item.status, 'Audit_Ready');
  if (!transition.allowed) {
    return {
      allowed: false,
      reason: transition.reason,
      ruleIds: Array.from(new Set([control.rule_id, ...transition.ruleIds])),
    };
  }

  return {
    allowed: true,
    reason: `Approved ${item.id} for Audit Package (${item.age_days}d <= ${settings.freshnessWindowDays}d window).`,
    ruleIds: [control.rule_id],
  };
}

export function validatePolicySettings(draft: PolicySettings): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (
    !Number.isFinite(draft.freshnessWindowDays) ||
    draft.freshnessWindowDays < 7 ||
    draft.freshnessWindowDays > 365
  ) {
    errors.push('Freshness window must be between 7 and 365 days.');
  }
  if (
    !Number.isFinite(draft.edrThresholdPct) ||
    draft.edrThresholdPct < 50 ||
    draft.edrThresholdPct > 100
  ) {
    errors.push('EDR coverage threshold must be between 50% and 100%.');
  }
  return { valid: errors.length === 0, errors };
}
