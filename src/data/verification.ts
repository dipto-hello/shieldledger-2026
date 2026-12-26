import type { VerificationSnapshot } from '../types/domain';

export const VERIFICATION_SNAPSHOT: VerificationSnapshot = {
  status: 'Pre-Deploy',
  verifiedAt: '2026-12-26T17:02:49+06:00',
  liveUrl: 'https://shieldledger-2026.vercel.app',
  repoUrl: 'https://github.com/dipto-hello/shieldledger-2026',
  buildStatus: 'Pending first build',
  vitestSummary: 'Pending test run',
  evalSummary: '10 runnable cases (E1–E10)',
  ssoProtection: 'Pending deploy verification',
  httpChecksSummary: 'Pending live route check',
  browserPassA: 'Pending desktop F1–F6 verification',
  browserPassB: 'Pending F7–F10 + mobile verification',
  mobileOverflowCheck: 'Pending 390×844 audit',
  consoleErrors: 0,
  notes: [
    'All sample compliance records are Synthetic Demo Data for DhakaCloud Payroll Ltd.',
    'All Y1–Y5 revenue figures are Projections; zero real customers or revenue are claimed.',
  ],
};
