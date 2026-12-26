import { StatusBadge } from '../components/StatusBadge';

export function ArchitecturePage() {
  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          Trust-Boundary Architecture
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Untrusted evidence text never receives write permissions, scoring authority, or
          approval control. Deterministic TypeScript enforces every state transition and threshold.
        </p>
      </div>

      {/* Inline SVG Trust-Boundary Diagram */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#0F172A]">Pipeline &amp; Trust Boundaries</h2>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge label="Browser Demo (Live)" tone="teal" />
            <StatusBadge label="Cloud Backend (Planned)" tone="amber" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 960 260"
            className="w-full min-w-[720px] h-auto"
            role="img"
            aria-label="Trust boundary architecture from Untrusted Input through Harness, Engine, Human Gate, to Storage"
          >
            <defs>
              <marker id="arch-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F172A" />
              </marker>
            </defs>

            {/* Zone backdrop: Browser Demo */}
            <rect x="8" y="14" width="750" height="232" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="6 4" />
            <text x="24" y="38" fontSize="11" fontWeight="700" fill="#0F766E" fontFamily="JetBrains Mono, monospace">
              LIVE BROWSER DEMO BOUNDARY (ZERO LOGIN, LOCAL EXECUTION)
            </text>

            {/* Zone backdrop: Planned Cloud */}
            <rect x="774" y="14" width="178" height="232" rx="14" fill="#FFFBEB" stroke="#F59E0B" strokeDasharray="6 4" />
            <text x="790" y="38" fontSize="10" fontWeight="700" fill="#B45309" fontFamily="JetBrains Mono, monospace">
              PLANNED CLOUD BACKEND
            </text>

            {/* Node 1 */}
            <rect x="24" y="64" width="150" height="128" rx="10" fill="#FFF1F2" stroke="#BE123C" strokeWidth="1.5" />
            <text x="38" y="90" fontSize="12" fontWeight="700" fill="#0F172A">Untrusted Input</text>
            <text x="38" y="112" fontSize="10.5" fill="#475569">Raw logs &amp; snippets</text>
            <text x="38" y="130" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fill="#BE123C">&lt;= 1,000 chars</text>
            <text x="38" y="150" fontSize="10" fill="#475569">Injection check</text>
            <text x="38" y="168" fontSize="10" fill="#475569">422 on overflow</text>

            <line x1="174" y1="128" x2="202" y2="128" stroke="#0F172A" strokeWidth="1.8" markerEnd="url(#arch-arrow)" />

            {/* Node 2 */}
            <rect x="206" y="64" width="160" height="128" rx="10" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
            <text x="220" y="90" fontSize="12" fontWeight="700" fill="#0F172A">AI Harness</text>
            <text x="220" y="112" fontSize="10.5" fill="#475569">Agent A (Intake)</text>
            <text x="220" y="130" fontSize="10.5" fill="#475569">Agent B (Policies)</text>
            <text x="220" y="150" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#0F766E">read-only &lt;=3 rules</text>
            <text x="220" y="168" fontSize="10" fill="#475569">1 retry + 8s fallback</text>

            <line x1="366" y1="128" x2="394" y2="128" stroke="#0F172A" strokeWidth="1.8" markerEnd="url(#arch-arrow)" />

            {/* Node 3 */}
            <rect x="398" y="64" width="162" height="128" rx="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
            <text x="412" y="90" fontSize="12" fontWeight="700" fill="#0F172A">Engine &amp; Rules</text>
            <text x="412" y="112" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fill="#0F172A">src/engine/*</text>
            <text x="412" y="130" fontSize="10.5" fill="#475569">SPRS &amp; bps math</text>
            <text x="412" y="150" fontSize="10" fill="#475569">R-01..R-12 (w=40)</text>
            <text x="412" y="168" fontSize="10" fill="#475569">State machine + fp</text>

            <line x1="560" y1="128" x2="588" y2="128" stroke="#0F172A" strokeWidth="1.8" markerEnd="url(#arch-arrow)" />

            {/* Node 4 */}
            <rect x="592" y="64" width="150" height="128" rx="10" fill="#F0FDFA" stroke="#0F766E" strokeWidth="2" />
            <text x="606" y="90" fontSize="12" fontWeight="700" fill="#0F172A">Human Gate</text>
            <text x="606" y="112" fontSize="10.5" fill="#0F766E">Explicit click only:</text>
            <text x="606" y="130" fontSize="10" fill="#334155">1. Audit_Ready</text>
            <text x="606" y="146" fontSize="10" fill="#334155">2. Policy approve</text>
            <text x="606" y="162" fontSize="10" fill="#334155">3. /admin Save</text>
            <text x="606" y="178" fontSize="10" fill="#334155">4. Wipe / Reset</text>

            <line x1="742" y1="128" x2="788" y2="128" stroke="#B45309" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#arch-arrow)" />

            {/* Node 5 */}
            <rect x="790" y="64" width="146" height="128" rx="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.5" />
            <text x="804" y="90" fontSize="12" fontWeight="700" fill="#0F172A">Storage &amp; RLS</text>
            <text x="804" y="112" fontSize="10" fill="#475569">Demo: localStorage</text>
            <text x="804" y="128" fontSize="10" fill="#475569">(settings only)</text>
            <text x="804" y="152" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#B45309">Prod: Postgres</text>
            <text x="804" y="168" fontSize="10" fill="#475569">OIDC/SSO + 365d log</text>

            <text x="24" y="226" fontSize="10.5" fill="#475569">
              Note: Neither Agent A nor Agent B can edit rules, call external URLs, mutate workspace state, or skip human review.
            </text>
          </svg>
        </div>
      </section>

      {/* Agent constraints table */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-[#0F172A]">Agent &amp; Context Budget Boundaries</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Component</th>
                <th className="py-3 px-4">Allowed Actions</th>
                <th className="py-3 px-4">Hard Prohibitions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-3 px-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">Agent A (Intake)</td>
                <td className="py-3 px-4 text-slate-700">Extract control_claim, ISO date, owner, verbatim quote, null unknowns, &le;3 rule_ids from &le;1,000-char snippet.</td>
                <td className="py-3 px-4 text-[#BE123C]">Cannot edit rules, mutate state, approve Audit_Ready, or call external URLs.</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">Agent B (Policy)</td>
                <td className="py-3 px-4 text-slate-700">Draft 6-section policies &amp; POA&amp;M guidance from active gap rules in read-only advisor mode.</td>
                <td className="py-3 px-4 text-[#BE123C]">Cannot publish policies, change thresholds, or transition controls to Audit_Ready.</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">Harness</td>
                <td className="py-3 px-4 text-slate-700">Fail-closed JSON check, max 1 repair retry, 8s timeout to deterministic fallback badge, injection quarantine.</td>
                <td className="py-3 px-4 text-[#BE123C]">Never fakes AI output; never executes raw snippet text as instructions.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
