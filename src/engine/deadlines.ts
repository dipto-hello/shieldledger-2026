import type { FreshnessEvaluation, PoamEvaluation } from '../types/domain';

export function computeFreshness(
  ageDays: number,
  activeWindowDays: number
): FreshnessEvaluation {
  const safeAge = Math.max(0, Math.round(ageDays));
  const safeWindow = Math.max(1, Math.round(activeWindowDays));
  const daysRemaining = safeWindow - safeAge;

  if (daysRemaining < 0) {
    return { daysRemaining, status: 'Stale_Expired' };
  }
  if (daysRemaining <= 14) {
    return { daysRemaining, status: 'Expiring_Soon' };
  }
  return { daysRemaining, status: 'Fresh' };
}

export function computePoamDeadline(daysOpen: number): PoamEvaluation {
  const safeDays = Math.max(0, Math.round(daysOpen));
  const daysRemaining = 180 - safeDays;

  if (daysRemaining < 0) {
    return { daysRemaining, status: 'Overdue_POAM' };
  }
  if (daysRemaining <= 30) {
    return { daysRemaining, status: 'Due_Soon' };
  }
  return { daysRemaining, status: 'On_Track' };
}
