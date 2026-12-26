import type { ControlStatus } from '../types/domain';

const ALLOWED_TRANSITIONS: Record<ControlStatus, ControlStatus[]> = {
  Missing: ['Draft_Evidence'],
  Draft_Evidence: ['Pending_Review'],
  Pending_Review: ['Audit_Ready', 'Rejected_Gap'],
  Rejected_Gap: ['Draft_Evidence'],
  Audit_Ready: ['Stale_Expired'],
  Stale_Expired: ['Draft_Evidence'],
};

export interface TransitionCheckResult {
  allowed: boolean;
  reason: string;
  ruleIds: string[];
}

export function validateStateTransition(
  from: ControlStatus,
  to: ControlStatus
): TransitionCheckResult {
  if (from === to) {
    return {
      allowed: false,
      reason: `No-op transition rejected: record is already in ${from}.`,
      ruleIds: ['R-09'],
    };
  }

  const allowedTargets = ALLOWED_TRANSITIONS[from] ?? [];
  if (allowedTargets.includes(to)) {
    return {
      allowed: true,
      reason: `Transition ${from} -> ${to} permitted by workflow state machine.`,
      ruleIds: [],
    };
  }

  return {
    allowed: false,
    reason: `Forbidden state jump blocked: ${from} -> ${to}. Review and freshness gates cannot be skipped.`,
    ruleIds: to === 'Audit_Ready' && from === 'Stale_Expired' ? ['R-09'] : ['R-09'],
  };
}
