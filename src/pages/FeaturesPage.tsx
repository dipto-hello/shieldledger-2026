import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';

export interface FeatureRow {
  code: string;
  title: string;
  where: string;
  doAction: string;
  seeOutcome: string;
  status: 'Built' | 'Not built';
}

export const FEATURE_ROWS: FeatureRow[] = [
  {
    code: 'F1',
    title: 'Evidence Intake & Crosswalk',
    where: '/app',
    doAction: 'Click "Load Sample Okta MFA Export" + "Create Evidence Record"',
    seeOutcome: 'Synthetic Demo Data row mapped to 5 frameworks w/ freshness countdown',
    status: 'Built',
  },
  {
    code: 'F2',
    title: 'AI Extraction & Rule Cite',
    where: '/app/intake',
    doAction: 'Select "AWS KMS Encryption & Restore Log" + "Analyze Evidence"',
    seeOutcome: 'Typed JSON w/ quotes, null unknowns, fallback badge, R-02/R-05',
    status: 'Built',
  },
  {
    code: 'F3',
    title: 'SPRS, Readiness & Insurance',
    where: '/app/readiness',
    doAction: 'Click "Load Worked Baseline Scenario" + "Recalculate Scores"',
    seeOutcome: 'SPRS 101/110, 77.5% (31/40), Declined citing R-05',
    status: 'Built',
  },
  {
    code: 'F4',
    title: 'Human Approval Gate',
    where: '/app/approvals',
    doAction: 'Select EV-104 + "Approve for Audit Package"',
    seeOutcome: 'Pending_Review -> Audit_Ready, readiness updates, /audit entry',
    status: 'Built',
  },
  {
    code: 'F5',
    title: 'Stale Knock-Out Guard',
    where: '/app/approvals',
    doAction: 'Select 140d backup EV-109 + "Attempt Audit Approval"',
    seeOutcome: 'Refusal citing R-05/R-09 (140d>90d); state unchanged',
    status: 'Built',
  },
  {
    code: 'F6',
    title: 'Filter & Policy Drafter',
    where: '/app/policies',
    doAction: 'Filter "HIPAA + Cyber Insurance" + "Generate Access Control Policy"',
    seeOutcome: 'Live gap count + policy citing R-01/R-08 w/ sign-off banner',
    status: 'Built',
  },
  {
    code: 'F7',
    title: 'Admin Threshold & Reset Sync',
    where: '/admin',
    doAction: 'Freshness 90->60d, "Save Policy", edit, "Reset Demo State"',
    seeOutcome: 'Counts update live, Reset restores 90d globally + inputs, /audit logs',
    status: 'Built',
  },
  {
    code: 'F8',
    title: '10-Case AI Self-Eval',
    where: '/audit',
    doAction: 'Click "Run All 10 Evaluation Cases"',
    seeOutcome: 'E1–E10 expected vs actual, injection block, pass/fail totals',
    status: 'Built',
  },
  {
    code: 'F9',
    title: 'US$100M Projection & Global',
    where: '/pitchdeck',
    doAction: 'Switch Local / National / Global tabs + inspect table',
    seeOutcome: 'Y1–Y5 Projection = US$100M + BD/US/DE/UK plans',
    status: 'Built',
  },
  {
    code: 'F10',
    title: 'Schema, Lineage & Export',
    where: '/data',
    doAction: 'Click "Export Synthetic JSON" + review schema/lineage',
    seeOutcome: 'JSON downloads beside docs/schema.sql, lineage, retention, wipe',
    status: 'Built',
  },
];

export function FeaturesPage() {
  const builtCount = FEATURE_ROWS.filter((r) => r.status === 'Built').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Feature Verification Matrix (F1–F10)
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Every workflow runs offline in the browser on synthetic data (&lt;20s logged out).
            Click any action link below to jump straight into the live route.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5 flex items-center gap-3 self-start sm:self-center">
          <span className="text-xs text-slate-500">Status</span>
          <span className="font-mono text-sm font-bold text-[#0F766E] tabular-nums">
            {builtCount} / {FEATURE_ROWS.length} Built
          </span>
        </div>
      </div>

      <div className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Feature</th>
                <th className="py-3 px-4 whitespace-nowrap">Where</th>
                <th className="py-3 px-4 min-w-[220px]">Do</th>
                <th className="py-3 px-4 min-w-[220px]">See</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Launch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {FEATURE_ROWS.map((row) => (
                <tr key={row.code} className="hover:bg-slate-50/70 align-top">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="font-mono text-xs font-semibold text-[#0F766E] mr-1.5">
                      {row.code}.
                    </span>
                    <span className="font-semibold text-[#0F172A]">{row.title}</span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                    {row.where}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700 leading-relaxed">
                    {row.doAction}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 leading-relaxed">
                    {row.seeOutcome}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge label={row.status} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-right">
                    <Link
                      to={row.where}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-xs font-medium text-[#0F172A] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors"
                    >
                      Run / Open {row.code}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
