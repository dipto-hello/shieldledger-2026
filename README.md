# ShieldLedger

[![CI](https://github.com/dipto-hello/shieldledger-2026/actions/workflows/ci.yml/badge.svg)](https://github.com/dipto-hello/shieldledger-2026/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0F766E.svg)](LICENSE)
[![Stack](https://img.shields.io/badge/Stack-React%2019%20%7C%20TypeScript%20%7C%20Tailwind%20v4-0F172A.svg)](package.json)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-shieldledger--2026.vercel.app-0F766E.svg)](https://shieldledger-2026.vercel.app)

ShieldLedger maps one piece of operational evidence across SOC 2, ISO 27001, HIPAA, GDPR, CMMC, and cyber insurance. It targets technical founders and CTOs at 15 to 80 person B2B SaaS and IT-export SMBs operating without a full-time CISO.

Live demo: https://shieldledger-2026.vercel.app

## Architecture

Raw operational logs are untrusted input. Read-only extraction agents parse claims and draft policies inside a 1,000-character context budget, and pure TypeScript modules compute every score, countdown, and approval block.

```mermaid
flowchart LR
  Input["Untrusted Input (<=1,000 chars)"] --> Harness["AI Harness (Agent A / Agent B, read-only)"]
  Harness --> Engine["Deterministic Engine (SPRS, bps, R-01..R-12)"]
  Engine --> Gate["Human Approval Gate (4 explicit click actions)"]
  Gate --> Store["Browser localStorage (Settings) / Planned Postgres RLS"]
  Gate --> Audit["Append-Only Audit Log (/audit)"]
```

## Feature Matrix (F1–F10)

Every workflow runs logged out in under 20 seconds on synthetic data.

| ID | Feature | Route | Try it live | Outcome |
| --- | --- | --- | --- | --- |
| F1 | Evidence Intake & Crosswalk | `/app` | [Open /app](https://shieldledger-2026.vercel.app/app) | Load sample Okta MFA export and map one record across 5 frameworks with freshness countdown. |
| F2 | AI Extraction & Rule Cite | `/app/intake` | [Open /app/intake](https://shieldledger-2026.vercel.app/app/intake) | Analyze AWS KMS Encryption & Restore Log to inspect typed JSON, verbatim quotes, null unknowns, fallback badge, and R-02/R-05 citations. |
| F3 | SPRS, Readiness & Insurance | `/app/readiness` | [Open /app/readiness](https://shieldledger-2026.vercel.app/app/readiness) | Load Worked Baseline Scenario to verify SPRS 101/110, 77.5% (31/40), and Declined citing R-05. |
| F4 | Human Approval Gate | `/app/approvals` | [Open /app/approvals](https://shieldledger-2026.vercel.app/app/approvals) | Approve fresh EV-104 to move Pending_Review to Audit_Ready and update readiness live. |
| F5 | Stale Knock-Out Guard | `/app/approvals` | [Open /app/approvals](https://shieldledger-2026.vercel.app/app/approvals) | Attempt approval on 140d backup EV-109 and verify refusal citing R-05 and R-09 with state unchanged. |
| F6 | Filter & Policy Drafter | `/app/policies` | [Open /app/policies](https://shieldledger-2026.vercel.app/app/policies) | Filter HIPAA + Cyber Insurance and generate Access Control Policy citing R-01/R-08 with sign-off banner. |
| F7 | Admin Threshold & Reset Sync | `/admin` | [Open /admin](https://shieldledger-2026.vercel.app/admin) | Lower freshness 90d to 60d, save, modify, and reset to verify both counts and inputs return to 90d. |
| F8 | 10-Case AI Self-Eval | `/audit` | [Open /audit](https://shieldledger-2026.vercel.app/audit) | Run E1 to E10 live, inspect expected vs actual outputs, and confirm prompt-injection quarantine. |
| F9 | US$100M Projection & Global | `/pitchdeck` | [Open /pitchdeck](https://shieldledger-2026.vercel.app/pitchdeck) | Switch Local, National, and Global tabs and inspect Y1 to Y5 revenue Projection table totaling US$100M. |
| F10 | Schema, Lineage & Export | `/data` | [Open /data](https://shieldledger-2026.vercel.app/data) | Download synthetic JSON beside `docs/schema.sql`, lineage diagram, retention notes, and wipe control. |

## Deterministic Scoring Formulas

All math lives inside `src/engine/` using integer weights summing to `40` across `R-01` through `R-12`.

- SPRS (NIST 800-171 Rev 2): `clamp(110 - sum(unmet_weights), -203, 110)`. Baseline unmet weights `R-05 (5) + R-07 (3) + R-11 (1) = 9`, giving `101/110`.
- Readiness (basis points): `Math.round((verifiedWeight * 10000) / totalScopedWeight)`. Baseline `31/40 = 7750 bps = 77.5%`.
- Cyber Insurance Gate:
  - `Bindable - Preferred`: `>= 8500 bps` and all 3 knock-outs (`R-01`, `R-04`, `R-05`) Audit_Ready and fresh.
  - `Conditional - Surcharge`: `>= 6500 bps` and all 3 knock-outs Audit_Ready and fresh.
  - `Declined - Remediation Required`: any knock-out missing, below threshold, or stale (cites `R-09`).
- Deadlines: `freshnessDaysRemaining = activeWindowDays - ageDays` (`<= 14d` Expiring_Soon, `< 0` Stale_Expired); `poamDaysRemaining = 180 - daysOpen` (`< 0` Overdue_POAM).

## Local Development & Tests

```bash
npm install
npm test       # Vitest unit tests + E1-E10 self-eval suite
npm run build  # TypeScript type check + Vite production build
npm run dev    # Start local dev server
```

## Project Structure

```text
.
├── .github/workflows/ci.yml   # CI running npm ci, npm test, npm run build
├── docs/schema.sql            # PostgreSQL + Row-Level Security blueprint
├── public/_redirects          # SPA fallback rule
├── public/favicon.svg         # ShieldLedger SVG mark
├── src/
│   ├── ai/harness.ts          # Read-only Agent A/B harness, injection guard, fallback
│   ├── components/            # Layout, ErrorBoundary, AppSubNav, StatusBadge, BrandMark
│   ├── context/               # Global state store and human-gate actions
│   ├── data/                  # R-01..R-12 rules, 14 synthetic records, verification snapshot
│   ├── engine/                # Pure TS scoring, deadlines, state machine, fingerprint, validator
│   ├── evals/suite.ts         # Runnable E1-E10 evaluation suite
│   ├── lib/storage.ts         # Safe localStorage persistence for policy settings only
│   ├── pages/                 # 14 public routes, 4 /app/* sub-routes, and 404 recovery
│   └── __tests__/engine.test.ts
├── vercel.json                # SPA rewrite + security headers
└── LICENSE                    # MIT License
```

## Disclaimers

- All seeded compliance items (`EV-101` to `EV-114`) are **Synthetic Demo Data** for DhakaCloud Payroll Ltd, a fictional organization.
- All pricing, unit economics, customer counts, and Y1 to Y5 revenue figures on `/pitchdeck` are planning **Projections**, not real customers or revenue.
- Referenced frameworks (AICPA SOC 2 TSC, ISO 27001:2022 Annex A, HIPAA 45 CFR 164C, EU GDPR Art. 28/32/33, CMMC 2.0 / NIST 800-171 Rev 2, Bangladesh Cyber Security Act 2023, Bangladesh Bank ICT Guidelines v4.0) are design targets. ShieldLedger does not grant formal certification, live cloud polling, or legal advice.
