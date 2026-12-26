import type { VerificationSnapshot } from '../types/domain';

export const VERIFICATION_SNAPSHOT: VerificationSnapshot = {
  status: 'Verified',
  verifiedAt: '2026-12-26T17:22:00+06:00',
  liveUrl: 'https://shieldledger-2026.vercel.app',
  repoUrl: 'https://github.com/dipto-hello/shieldledger-2026',
  buildStatus: 'tsc --noEmit && vite build passed (0 errors)',
  vitestSummary: '15 / 15 passed (includes 10/10 E1–E10 evals)',
  evalSummary: '10 / 10 passed live on /audit (0 failed)',
  ssoProtection: 'Disabled (ssoProtection: null)',
  httpChecksSummary: '21 / 21 HTTP 200 (18 routes + 3 built assets + security headers)',
  browserPassA: 'PASS — /, /features (10/10 Built), F1–F6 verified logged out',
  browserPassB: 'PASS — F7–F10, 7 secondary routes, 404, reset sync verified',
  mobileOverflowCheck: 'PASS — 390×844 drawer + zero horizontal overflow across checked routes',
  consoleErrors: 0,
  notes: [
    'GitHub Actions CI run 51939955496 completed with status success on main.',
    'All sample compliance records are Synthetic Demo Data for DhakaCloud Payroll Ltd.',
    'All Y1–Y5 revenue figures are Projections; zero real customers or revenue are claimed.',
  ],
};
