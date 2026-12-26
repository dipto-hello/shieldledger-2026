import { useState } from 'react';
import { Play, ShieldCheck, Filter } from 'lucide-react';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import { StatusBadge } from '../components/StatusBadge';
import { runAllEvalCases } from '../evals/suite';
import { VERIFICATION_SNAPSHOT } from '../data/verification';
import type { AuditDecision, EvalRunSummary } from '../types/domain';

const FILTERS: Array<'All' | AuditDecision> = [
  'All',
  'Allowed',
  'Blocked',
  'Approved',
  'Rejected',
  'ConfigUpdated',
];

export function AuditPage() {
  const { auditEvents, recordAuditEvent } = useShieldLedger();
  const [decisionFilter, setDecisionFilter] = useState<'All' | AuditDecision>('All');
  const [evalSummary, setEvalSummary] = useState<EvalRunSummary | null>(null);

  const handleRunEvals = () => {
    const summary = runAllEvalCases();
    setEvalSummary(summary);
    recordAuditEvent({
      actor_role: 'Compliance_Lead',
      action: 'Self-Evaluation Suite Executed',
      target_id: 'EVAL-E1-E10',
      rule_id: 'R-01..R-12',
      input_summary: `Executed ${summary.total} deterministic & AI harness checks`,
      decision: summary.failed === 0 ? 'Allowed' : 'Blocked',
      outcome: `Result: ${summary.passed}/${summary.total} passed, ${summary.failed} failed.`,
    });
  };

  const filteredEvents =
    decisionFilter === 'All'
      ? auditEvents
      : auditEvents.filter((ev) => ev.decision === decisionFilter);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          Audit Log &amp; 10-Case AI Self-Evaluation
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          F8: Execute E1–E10 deterministic and AI harness cases directly in the browser, inspect
          expected vs actual outputs, and filter recorded human/guard decisions.
        </p>
      </div>

      {/* E1-E10 Self-Eval Suite */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Deterministic &amp; Harness Self-Eval Suite (E1–E10)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Includes worked SPRS baseline, stale backup refusal, duplicate block, zero-match fallback, and prompt-injection quarantine.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {evalSummary && (
              <span className="font-mono text-xs font-bold tabular-nums text-[#0F766E]">
                {evalSummary.passed} / {evalSummary.total} Passed ({evalSummary.failed} Failed)
              </span>
            )}
            <button
              type="button"
              onClick={handleRunEvals}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              Run All 10 Evaluation Cases
            </button>
          </div>
        </div>

        {evalSummary ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Case ID</th>
                  <th className="py-3 px-4 min-w-[160px]">Scenario</th>
                  <th className="py-3 px-4 min-w-[200px]">Expected</th>
                  <th className="py-3 px-4 min-w-[220px]">Actual</th>
                  <th className="py-3 px-4 whitespace-nowrap">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {evalSummary.cases.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3 px-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                      {c.id}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{c.scenario}</td>
                    <td className="py-3 px-4 text-slate-600">{c.expected}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-800">{c.actual}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge label={c.passed ? 'PASS' : 'FAIL'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-sm text-slate-500">
            Click <strong>Run All 10 Evaluation Cases</strong> above to evaluate E1–E10 live against{' '}
            <code className="font-mono text-xs">src/engine/</code> and{' '}
            <code className="font-mono text-xs">src/ai/harness.ts</code>.
          </div>
        )}
      </section>

      {/* Filterable Audit Event Ledger */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Audit Events ({filteredEvents.length})
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setDecisionFilter(f)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer transition-colors ${
                  decisionFilter === f
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Event</th>
                <th className="py-3 px-4 whitespace-nowrap">Timestamp</th>
                <th className="py-3 px-4 whitespace-nowrap">Actor</th>
                <th className="py-3 px-4 whitespace-nowrap">Action &amp; Target</th>
                <th className="py-3 px-4 whitespace-nowrap">Rule</th>
                <th className="py-3 px-4 whitespace-nowrap">Decision</th>
                <th className="py-3 px-4 min-w-[220px]">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50/70 align-top">
                  <td className="py-3 px-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                    {ev.id}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {ev.timestamp.replace('T', ' ').slice(0, 19)}Z
                  </td>
                  <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{ev.actor_role}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="font-medium text-[#0F172A]">{ev.action}</p>
                    <p className="font-mono text-[11px] text-slate-500">{ev.target_id}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-[#0F766E] whitespace-nowrap">
                    {ev.rule_id}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusBadge label={ev.decision} />
                  </td>
                  <td className="py-3 px-4 text-slate-600 leading-relaxed">{ev.outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Verification Snapshot */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0F766E]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Live Verification Snapshot ({VERIFICATION_SNAPSHOT.status})
            </h2>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Updated: {VERIFICATION_SNAPSHOT.verifiedAt}
          </span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="border border-slate-200 rounded-lg p-3">
            <dt className="text-slate-500">Build</dt>
            <dd className="font-semibold text-[#0F172A] mt-0.5">{VERIFICATION_SNAPSHOT.buildStatus}</dd>
          </div>
          <div className="border border-slate-200 rounded-lg p-3">
            <dt className="text-slate-500">Vitest Suite</dt>
            <dd className="font-semibold text-[#0F172A] mt-0.5">{VERIFICATION_SNAPSHOT.vitestSummary}</dd>
          </div>
          <div className="border border-slate-200 rounded-lg p-3">
            <dt className="text-slate-500">HTTP Route Check</dt>
            <dd className="font-semibold text-[#0F172A] mt-0.5">{VERIFICATION_SNAPSHOT.httpChecksSummary}</dd>
          </div>
          <div className="border border-slate-200 rounded-lg p-3">
            <dt className="text-slate-500">SSO Protection</dt>
            <dd className="font-semibold text-[#0F172A] mt-0.5">{VERIFICATION_SNAPSHOT.ssoProtection}</dd>
          </div>
          <div className="border border-slate-200 rounded-lg p-3">
            <dt className="text-slate-500">Browser Pass A (1440×950)</dt>
            <dd className="font-semibold text-[#0F172A] mt-0.5">{VERIFICATION_SNAPSHOT.browserPassA}</dd>
          </div>
          <div className="border border-slate-200 rounded-lg p-3">
            <dt className="text-slate-500">Browser Pass B + Mobile</dt>
            <dd className="font-semibold text-[#0F172A] mt-0.5">{VERIFICATION_SNAPSHOT.browserPassB}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
