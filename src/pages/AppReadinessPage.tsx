import { useMemo, useState } from 'react';
import { RefreshCw, ShieldCheck, XCircle, AlertTriangle } from 'lucide-react';
import { AppSubNav } from '../components/AppSubNav';
import { StatusBadge } from '../components/StatusBadge';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import {
  buildStaleKnockoutExample,
  buildWorkedBaselineScenario,
} from '../data/seed';
import { evaluateCompliancePosture } from '../engine/scoring';

type ScenarioMode = 'live' | 'baseline' | 'stale-knockout';

export function AppReadinessPage() {
  const { frameworks, settings, posture: livePosture } = useShieldLedger();
  const [mode, setMode] = useState<ScenarioMode>('live');
  const [recalcCount, setRecalcCount] = useState(0);

  const activePosture = useMemo(() => {
    if (mode === 'baseline') {
      const { controls, evidence } = buildWorkedBaselineScenario();
      return evaluateCompliancePosture(controls, evidence, frameworks, settings);
    }
    if (mode === 'stale-knockout') {
      const { controls, evidence } = buildStaleKnockoutExample();
      return evaluateCompliancePosture(controls, evidence, frameworks, settings);
    }
    return livePosture;
    // recalcCount forces explicit recalculation confirmation for interactive feedback
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, frameworks, settings, livePosture, recalcCount]);

  return (
    <div>
      <AppSubNav />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            SPRS, Readiness &amp; Cyber Insurance Gate
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Deterministic integer/basis-point math in <code className="font-mono text-xs">src/engine/scoring.ts</code>. Zero AI scoring.
          </p>
        </div>
        <StatusBadge
          label={
            mode === 'baseline'
              ? 'Worked Baseline Scenario'
              : mode === 'stale-knockout'
                ? 'Stale Knock-Out Case (87.5%)'
                : 'Live Workspace State'
          }
          tone={mode === 'live' ? 'teal' : 'amber'}
        />
      </div>

      {/* Scenario toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setMode('baseline')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            mode === 'baseline'
              ? 'bg-[#0F172A] text-white border-[#0F172A]'
              : 'bg-white text-[#0F172A] border-slate-300 hover:bg-slate-50'
          }`}
        >
          Load Worked Baseline Scenario
        </button>
        <button
          type="button"
          onClick={() => setRecalcCount((n) => n + 1)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-teal-300 bg-teal-50 text-[#0F766E] hover:bg-teal-100 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Recalculate Scores
        </button>
        <button
          type="button"
          onClick={() => setMode('stale-knockout')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            mode === 'stale-knockout'
              ? 'bg-[#BE123C] text-white border-[#BE123C]'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          Load 87.5% + Stale R-05 Edge Case
        </button>
        <button
          type="button"
          onClick={() => setMode('live')}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            mode === 'live'
              ? 'bg-slate-100 text-[#0F172A] border-slate-400'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Use Live Workspace
        </button>
        {recalcCount > 0 && (
          <span className="text-xs text-[#0F766E] font-mono ml-auto">
            Recalculated #{recalcCount}
          </span>
        )}
      </div>

      {/* Primary deterministic readout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Rule 1 &middot; NIST 800-171 SPRS</p>
          <p className="text-3xl font-extrabold text-[#0F172A] tabular-nums mt-1">
            {activePosture.sprsScore}
            <span className="text-base font-medium text-slate-500"> / 110</span>
          </p>
          <p className="text-xs text-slate-600 font-mono mt-2 tabular-nums">
            clamp(110 - {activePosture.unmetWeightSum}, -203, 110)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Rule 2 &middot; Weighted Readiness</p>
          <p className="text-3xl font-extrabold text-[#0F172A] tabular-nums mt-1">
            {activePosture.readinessPct}
          </p>
          <p className="text-xs text-slate-600 font-mono mt-2 tabular-nums">
            {activePosture.verifiedWeight} / {activePosture.totalScopedWeight} &middot;{' '}
            {activePosture.readinessBps} bps
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Rule 3 &middot; Cyber Insurance Tier</p>
          <div className="mt-2">
            <StatusBadge label={activePosture.insuranceTier} />
          </div>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            {activePosture.insuranceBlockingRuleIds.length > 0
              ? `Blocking rules: ${activePosture.insuranceBlockingRuleIds.join(', ')}`
              : 'All 3 knock-outs passed & fresh.'}
          </p>
        </div>
      </div>

      {/* Knock-outs & Scope blockers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-3 min-w-0">
          <h2 className="text-base font-bold text-[#0F172A]">Knock-Out Gate Evaluation</h2>
          <div className="divide-y divide-slate-200">
            {activePosture.knockoutStatus.map((ko) => (
              <div key={ko.ruleId} className="py-3 flex items-start justify-between gap-4">
                <div className="flex items-start gap-2.5 min-w-0">
                  {ko.passed ? (
                    <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#BE123C] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {ko.ruleId} &middot; {ko.label}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">{ko.reason}</p>
                  </div>
                </div>
                <StatusBadge
                  label={ko.passed ? 'PASS' : 'Blocked'}
                  tone={ko.passed ? 'teal' : 'crimson'}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3 min-w-0">
          <h2 className="text-base font-bold text-[#0F172A]">Framework Scope Blockers</h2>
          {activePosture.scopeBlockers.length === 0 ? (
            <p className="text-sm text-[#0F766E] bg-teal-50 border border-teal-200 rounded-lg p-3">
              No HIPAA/GDPR scope blockers active in this scenario.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {activePosture.scopeBlockers.map((sb, i) => (
                <li
                  key={`${sb.framework}-${sb.ruleId}-${i}`}
                  className="text-xs text-rose-900 bg-rose-50 border border-rose-200 rounded-lg p-3 flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 text-[#BE123C] shrink-0 mt-0.5" />
                  <span>{sb.message}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-200">
            Note: Worked baseline scenario is non-destructive so EV-104 stays Pending_Review for
            Approval Gate testing.
          </p>
        </section>
      </div>

      {/* 12-Control Deterministic Table */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-[#0F172A]">
            Control Ledger ({activePosture.evaluatedControls.length} controls, total weight 40)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Rule</th>
                <th className="py-3 px-4">Control</th>
                <th className="py-3 px-4">Frameworks</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Weight</th>
                <th className="py-3 px-4 whitespace-nowrap">Effective Status</th>
                <th className="py-3 px-4 whitespace-nowrap">Freshness</th>
                <th className="py-3 px-4 whitespace-nowrap">POA&amp;M (180d)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {activePosture.evaluatedControls.map((ec) => (
                <tr key={ec.control.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                    {ec.control.rule_id}
                    {ec.control.is_knockout && (
                      <span className="ml-1.5 text-[10px] text-[#BE123C]">KO</span>
                    )}
                  </td>
                  <td className="py-3 px-4 min-w-[200px]">
                    <p className="font-medium text-[#0F172A]">{ec.control.title}</p>
                    {ec.isDisabled && (
                      <span className="text-[11px] text-slate-500">Disabled in /admin</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {ec.control.framework_codes.join(', ')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                    {ec.control.sprs_weight}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusBadge label={ec.effectiveStatus} />
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                    {ec.freshness
                      ? `${ec.freshness.daysRemaining}d (${ec.primaryEvidence?.age_days}d age)`
                      : '—'}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {ec.control.poam_days_open > 0 ? (
                      <div className="space-y-0.5">
                        <StatusBadge label={ec.poam.status} />
                        <p className="text-[11px] font-mono tabular-nums text-slate-600">
                          {ec.poam.daysRemaining}d left
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Closed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
