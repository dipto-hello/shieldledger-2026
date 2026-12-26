import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Square, RotateCcw, ArrowRight } from 'lucide-react';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import { StatusBadge } from '../components/StatusBadge';
import { DEMO_ORG_NAME } from '../data/seed';

const JOURNEY_STEPS = [
  {
    id: 'step-1',
    title: 'Ingest & crosswalk Okta MFA export',
    route: '/app',
    description: 'Load sample MFA export and verify 5-framework mapping with freshness countdown.',
  },
  {
    id: 'step-2',
    title: 'Run Agent A extraction & rule citation',
    route: '/app/intake',
    description: 'Select AWS KMS Encryption & Restore Log and inspect typed JSON + fallback badge.',
  },
  {
    id: 'step-3',
    title: 'Verify SPRS 101/110 & insurance knock-outs',
    route: '/app/readiness',
    description: 'Load Worked Baseline Scenario and confirm 77.5% (31/40) and Declined citing R-05.',
  },
  {
    id: 'step-4',
    title: 'Approve fresh EV-104 & refuse stale EV-109',
    route: '/app/approvals',
    description: 'Confirm human click gate transitions EV-104 while blocking 140d backup EV-109.',
  },
  {
    id: 'step-5',
    title: 'Filter HIPAA + Cyber Insurance & draft policy',
    route: '/app/policies',
    description: 'Generate Access Control Policy citing R-01/R-08 with sign-off required banner.',
  },
  {
    id: 'step-6',
    title: 'Inspect audit log & run E1–E10 evals',
    route: '/audit',
    description: 'Review recorded Approved/Blocked decisions and run the 10-case self-evaluation suite.',
  },
];

export function DemoUserPage() {
  const { posture, resetDemoState, settings } = useShieldLedger();
  const [checked, setChecked] = useState<string[]>([]);
  const [resetNote, setResetNote] = useState(false);

  const toggle = (id: string) => {
    setChecked((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleReset = () => {
    resetDemoState();
    setChecked([]);
    setResetNote(true);
    window.setTimeout(() => setResetNote(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#B45309]">
        <strong>Demo Scope:</strong> {DEMO_ORG_NAME}. Zero real PII, credentials, or live cloud
        polling. All interactions stay in browser memory and <code className="font-mono">localStorage</code>.
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Security Lead Guided Journey
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Walk through the full end-to-end compliance workflow logged out in under two minutes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/app"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-slate-800"
          >
            Start at /app
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {resetNote && (
        <p className="text-xs text-[#0F766E] bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
          Synthetic demo workspace reset to 14 baseline records and 90d freshness window.
        </p>
      )}

      <div className="grid grid-cols-3 gap-4 bg-white border border-slate-200 rounded-xl p-4 text-center sm:text-left">
        <div>
          <p className="text-xs text-slate-500">Current SPRS</p>
          <p className="text-xl font-bold text-[#0F172A] tabular-nums">{posture.sprsScore}/110</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Readiness</p>
          <p className="text-xl font-bold text-[#0F172A] tabular-nums">{posture.readinessPct}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Freshness Window</p>
          <p className="text-xl font-bold text-[#0F172A] tabular-nums">{settings.freshnessWindowDays}d</p>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
        <div className="px-5 py-3 bg-slate-50 flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Interactive Walkthrough Checklist</span>
          <span className="font-mono tabular-nums">
            {checked.length} / {JOURNEY_STEPS.length} complete
          </span>
        </div>
        {JOURNEY_STEPS.map((step, index) => {
          const isDone = checked.includes(step.id);
          return (
            <div key={step.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => toggle(step.id)}
                  aria-label={`Mark ${step.title} ${isDone ? 'incomplete' : 'complete'}`}
                  className="mt-0.5 text-[#0F766E] cursor-pointer shrink-0"
                >
                  {isDone ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
                </button>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold ${isDone ? 'text-slate-500 line-through' : 'text-[#0F172A]'}`}>
                    {index + 1}. {step.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{step.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                <StatusBadge label={isDone ? 'Done' : step.route} tone={isDone ? 'teal' : 'slate'} />
                <Link
                  to={step.route}
                  className="px-3 py-1.5 rounded-md border border-slate-300 text-xs font-medium text-[#0F172A] hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  Open
                </Link>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
