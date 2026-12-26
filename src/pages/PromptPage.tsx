import { COMPLIANCE_RULES, TOTAL_RULE_WEIGHT } from '../data/rules';

export function PromptPage() {
  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          Architectural Requirements &amp; Boundary Reference
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Concise reference of the domain invariants, knowledge base weights, harness limits, and
          security boundaries that govern ShieldLedger.
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-base font-bold text-[#0F172A]">Target User &amp; Problem Scope</h2>
          <p className="leading-relaxed">
            Primary user: Technical Founders / CTOs at 15–80 person B2B SaaS and IT-export SMBs
            without a CISO (initial market: Dhaka selling US/EU, desktop + Android 4G). Secondary:
            Compliance Ops Lead.
          </p>
          <p className="leading-relaxed">
            Hypothesis (not yet field-measured): reduce triage cycle time from ~18h to &lt;3h
            while deterministically blocking stale, duplicate, and unapproved records.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-base font-bold text-[#0F172A]">Strict State Machine &amp; Gates</h2>
          <p className="font-mono text-[11px] bg-slate-50 border border-slate-200 rounded p-2.5">
            Missing -&gt; Draft_Evidence -&gt; Pending_Review -&gt; Audit_Ready
            <br />
            Pending_Review -&gt; Rejected_Gap -&gt; Draft_Evidence
            <br />
            Audit_Ready -&gt; Stale_Expired -&gt; Draft_Evidence
          </p>
          <p className="leading-relaxed">
            No AI component may skip review, invent missing dates/owners, override R-09 freshness,
            or alter workspace scores.
          </p>
        </div>
      </section>

      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0F172A]">
            Typed Knowledge Base Rules (R-01..R-12)
          </h2>
          <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
            Total Weight = {TOTAL_RULE_WEIGHT}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-4 whitespace-nowrap">Rule</th>
                <th className="py-2.5 px-4">Title</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Weight</th>
                <th className="py-2.5 px-4">Condition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {COMPLIANCE_RULES.map((rule) => (
                <tr key={rule.id}>
                  <td className="py-2.5 px-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                    {rule.id}
                    {rule.is_knockout ? ' (KO)' : ''}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-[#0F172A] whitespace-nowrap">
                    {rule.title}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums">{rule.sprs_weight}</td>
                  <td className="py-2.5 px-4 text-slate-600 min-w-[240px]">{rule.condition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
