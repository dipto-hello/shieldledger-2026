import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, ShieldCheck, AlertTriangle, XCircle } from 'lucide-react';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import { COMPLIANCE_RULES } from '../data/rules';
import { StatusBadge } from '../components/StatusBadge';

const LAUNCH_POST =
  "SMB teams lose weeks copying MFA, backup & encryption proof across SOC 2, ISO 27001, HIPAA, GDPR, CMMC & cyber-insurance sheets. Try ShieldLedger's no-login sandbox: NIST SPRS math, knock-outs & rule-cited policies.";

const WORKFLOW_STEPS = [
  { step: '1', label: 'Scope Frameworks', detail: 'SOC 2, ISO 27001, HIPAA, GDPR, CMMC, Cyber Ins' },
  { step: '2', label: 'Ingest & Crosswalk', detail: '1 proof mapped across up to 5 frameworks' },
  { step: '3', label: 'Freshness & SPRS', detail: 'Pure TS weights, 90d gate & knock-outs' },
  { step: '4', label: 'Policies & POA&M', detail: 'Rule-cited drafts & 180d CMMC tracking' },
  { step: '5', label: 'Approval Gate', detail: 'Human click required before Audit_Ready' },
];

export function HomePage() {
  const { posture, settings, evidenceItems } = useShieldLedger();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(LAUNCH_POST);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-14">
      {/* Asymmetric 2-column hero anchored by live Readiness Ledger Preview (zero eyebrow above H1) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pt-2">
        <div className="lg:col-span-7 space-y-6 min-w-0">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] leading-[1.08] max-w-2xl">
            Stop duplicating compliance proof across six spreadsheets.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
            Map one piece of operational evidence across SOC 2, ISO 27001, HIPAA, GDPR, CMMC,
            and cyber insurance with deterministic readiness math and human approval. Built for
            15–80 person B2B SaaS and IT-export SMBs without a full-time CISO.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
            >
              Open Interactive Demo
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/demo-user"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-[#0F172A] text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Security Lead Tour
            </Link>
            <Link
              to="/features"
              className="inline-flex items-center px-3 py-2.5 text-sm font-medium text-[#0F766E] hover:underline"
            >
              Inspect F1–F10 Checklist
            </Link>
            <Link
              to="/pitchdeck"
              className="inline-flex items-center px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-[#0F172A]"
            >
              US$100M Projection
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 max-w-xl">
            <div>
              <p className="text-xs text-slate-500">Target triage</p>
              <p className="text-lg font-bold text-[#0F172A] tabular-nums">&lt;3h / cycle</p>
              <p className="text-[11px] text-slate-500">Hypothesis vs 18h</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Rule weights</p>
              <p className="text-lg font-bold text-[#0F172A] tabular-nums">12 rules &middot; 40</p>
              <p className="text-[11px] text-slate-500">R-01 to R-12</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Seeded records</p>
              <p className="text-lg font-bold text-[#0F172A] tabular-nums">{evidenceItems.length} proofs</p>
              <p className="text-[11px] text-slate-500">Synthetic Demo Data</p>
            </div>
          </div>
        </div>

        {/* Live Artifact Preview Panel */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden min-w-0">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
            <div>
              <p className="text-xs font-semibold text-[#0F172A]">
                Live Readiness &amp; SPRS Ledger
              </p>
              <p className="text-[11px] text-slate-500">
                DhakaCloud Payroll Ltd (Synthetic Demo Data)
              </p>
            </div>
            <StatusBadge label="Synthetic" tone="slate" />
          </div>

          <div className="p-5 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-lg p-3.5">
                <p className="text-xs text-slate-500">NIST SPRS Score</p>
                <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                  {posture.sprsScore}
                  <span className="text-sm font-medium text-slate-500"> / 110</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  110 &minus; {posture.unmetWeightSum} unmet weight
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-3.5">
                <p className="text-xs text-slate-500">Readiness (bps)</p>
                <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                  {posture.readinessPct}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  {posture.verifiedWeight}/{posture.totalScopedWeight} &middot; {posture.readinessBps} bps
                </p>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Cyber Insurance Gate</p>
                <p className="text-sm font-semibold text-[#0F172A] mt-0.5">
                  {posture.insuranceTier}
                </p>
              </div>
              <StatusBadge label={posture.insuranceTier} />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                Knock-Out Controls (Active freshness: {settings.freshnessWindowDays}d)
              </p>
              {posture.knockoutStatus.map((ko) => (
                <div
                  key={ko.ruleId}
                  className="flex items-start justify-between gap-3 py-2 border-t border-slate-100 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {ko.passed ? (
                      <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#BE123C] shrink-0" />
                    )}
                    <span className="font-medium text-[#0F172A] truncate">
                      {ko.ruleId} {ko.label}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-[11px] shrink-0 ${
                      ko.passed ? 'text-[#0F766E]' : 'text-[#BE123C]'
                    }`}
                  >
                    {ko.passed ? 'READY' : 'BLOCKED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600 tabular-nums">
                <AlertTriangle className="w-3.5 h-3.5 text-[#B45309]" />
                {posture.expiringSoonCount} expiring &middot; {posture.staleCount} stale
              </span>
              <Link to="/app/readiness" className="text-[#0F766E] font-medium hover:underline">
                Open calculator
              </Link>
            </div>
          </div>
        </aside>
      </section>

      {/* 5-step workflow strip */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="text-xl font-bold text-[#0F172A]">Five-stage compliance ledger</h2>
          <p className="text-sm text-slate-600">
            AI extracts claims and drafts policies; pure TypeScript computes every score and gate.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border border-slate-200 rounded-xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden">
          {WORKFLOW_STEPS.map((item) => (
            <div key={item.step} className="p-4 min-w-0">
              <p className="font-mono text-xs text-[#0F766E] font-semibold">0{item.step}</p>
              <p className="text-sm font-semibold text-[#0F172A] mt-1">{item.label}</p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Crosswalk preview table */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="text-xl font-bold text-[#0F172A]">
            One proof, six frameworks (R-01 to R-12 sample)
          </h2>
          <Link to="/app" className="text-sm font-medium text-[#0F766E] hover:underline">
            Ingest evidence in /app
          </Link>
        </div>
        <div className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Rule</th>
                  <th className="py-3 px-4">Control</th>
                  <th className="py-3 px-4 whitespace-nowrap">Mapped Clauses</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Weight</th>
                  <th className="py-3 px-4 whitespace-nowrap">Gate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {COMPLIANCE_RULES.slice(0, 6).map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                      {rule.id}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0F172A]">{rule.title}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{rule.citation_text}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#0F172A]">
                      {rule.sprs_weight}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {rule.is_knockout ? (
                        <StatusBadge label="Knock-Out" tone="crimson" />
                      ) : (
                        <StatusBadge label="Standard" tone="slate" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Interactive Launch & Marketing Kit */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Launch &amp; Distribution Kit</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Positioning copy for Dhaka export-IT SMB founders selling into the US and EU.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0F766E]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Launch Post
                </>
              )}
            </button>
          </div>
          <blockquote className="border border-slate-200 bg-slate-50 rounded-lg p-4 text-sm text-slate-700 leading-relaxed">
            {LAUNCH_POST}
          </blockquote>
          <p className="text-xs text-slate-600 leading-relaxed">
            Problem context (illustrative): 4–6 spreadsheet sweeps per year burn roughly
            140–220 engineering hours per cycle and US$18k–$45k in deal delays, consultants,
            or declined cyber-insurance quotes.
          </p>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 min-w-0">
          <h3 className="text-base font-bold text-[#0F172A]">Three-channel first-100 plan</h3>
          <ol className="space-y-3 text-sm text-slate-700 leading-relaxed list-decimal list-inside">
            <li>
              <span className="font-medium text-[#0F172A]">MSP/vCISO &amp; broker checkups:</span>{' '}
              co-branded readiness diagnostics.
            </li>
            <li>
              <span className="font-medium text-[#0F172A]">BASIS Dhaka &amp; SaaS cohorts:</span>{' '}
              live workshops targeting 40 export-IT CTOs in weeks 1–4.
            </li>
            <li>
              <span className="font-medium text-[#0F172A]">Open-source checklists &amp; SEO:</span>{' '}
              feeding technical teams directly into this no-login sandbox.
            </li>
          </ol>
          <p className="text-xs text-slate-500 pt-2 border-t border-slate-200">
            Weeks 5–12 target: sign 5 vCISO firms and 2 brokers (10–15 SMBs each) alongside
            sandbox conversions toward 100 paying workspaces (Projection).
          </p>
        </div>
      </section>
    </div>
  );
}
