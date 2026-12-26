import { ShieldCheck, Lock, Scale } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';

const HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff', purpose: 'Prevents MIME-type sniffing of scripts and stylesheets.' },
  { key: 'X-Frame-Options', value: 'DENY', purpose: 'Blocks clickjacking by denying iframe embedding.' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin', purpose: 'Limits referrer path leakage on cross-origin navigation.' },
];

const RBAC_ROLES = [
  { role: 'Viewer', demo: 'Public browser session', prod: 'Read dashboards, scores, and policy summaries via OIDC/SSO + RLS' },
  { role: 'Control_Owner', demo: 'Simulated in /app', prod: 'Submit Draft/Pending evidence for owned controls only' },
  { role: 'Compliance_Lead', demo: 'Simulated in /app/approvals & /admin', prod: 'Approve Audit_Ready, approve policy drafts, update thresholds' },
  { role: 'External_Auditor_ReadOnly', demo: 'Planned only', prod: 'Time-boxed read-only view of frozen audit packages & append-only log' },
];

export function SecurityPage() {
  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          Security Controls &amp; Responsible AI
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Separates what is live in this public browser sandbox from the planned multi-tenant
          cloud backend defined in <code className="font-mono text-xs">docs/schema.sql</code>.
        </p>
      </div>

      {/* HTTP Security Headers */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#0F766E]" />
          <h2 className="text-base font-bold text-[#0F172A]">Shipped HTTP Security Headers (vercel.json)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Header</th>
                <th className="py-3 px-4 whitespace-nowrap">Value</th>
                <th className="py-3 px-4">Protection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {HEADERS.map((h) => (
                <tr key={h.key}>
                  <td className="py-3 px-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">{h.key}</td>
                  <td className="py-3 px-4 font-mono text-[#0F766E] whitespace-nowrap">{h.value}</td>
                  <td className="py-3 px-4 text-slate-600 min-w-[220px]">{h.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Demo vs Planned RBAC */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
            <h2 className="text-base font-bold text-[#0F172A]">Access Model: Demo vs Planned RBAC</h2>
          </div>
          <StatusBadge label="OIDC/SSO + Postgres RLS Planned" tone="amber" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Role</th>
                <th className="py-3 px-4 whitespace-nowrap">Browser Demo</th>
                <th className="py-3 px-4">Planned Production Permission</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {RBAC_ROLES.map((r) => (
                <tr key={r.role}>
                  <td className="py-3 px-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">{r.role}</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{r.demo}</td>
                  <td className="py-3 px-4 text-slate-700 min-w-[220px]">{r.prod}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Input bounds & XSS hygiene */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
          <h2 className="text-base font-bold text-[#0F172A]">Input Bounds &amp; XSS Hygiene</h2>
          <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed list-disc list-inside">
            <li>Evidence snippet cap: <strong>&le;1,000 characters</strong> (HTTP 422 on overflow).</li>
            <li>Evidence title cap: <strong>&le;120 characters</strong>.</li>
            <li>Freshness window bounded <strong>7–365 days</strong>; EDR floor bounded <strong>50–100%</strong>.</li>
            <li>Duplicate <code className="font-mono">control_id + fingerprint_hash</code> blocked idempotently (HTTP 409).</li>
            <li>Prompt overrides &amp; <code className="font-mono">&lt;script&gt;</code> strings quarantined and logged Blocked.</li>
            <li>React default output escaping used everywhere; zero <code className="font-mono">dangerouslySetInnerHTML</code>.</li>
            <li>Zero hardcoded passwords, zero <code className="font-mono">VITE_*</code> secrets (server-env only in prod).</li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#0F766E]" />
            <h2 className="text-base font-bold text-[#0F172A]">Responsible AI &amp; Honest Limits</h2>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed list-disc list-inside">
            <li>
              <strong>Bias mitigation:</strong> US cloud defaults (AWS/Okta/CrowdStrike) can
              disadvantage emerging-market SMBs running self-hosted or regional stacks. Mitigated
              with compensating-control notes and human Compliance Lead review.
            </li>
            <li>
              <strong>Explainability:</strong> Every extraction cites verbatim{' '}
              <code className="font-mono">evidence_quote</code>, matched <code className="font-mono">R-XX</code> IDs, and explicit{' '}
              <code className="font-mono">null</code> / <code className="font-mono">unknown_fields[]</code>.
            </li>
            <li>
              <strong>Human oversight:</strong> Explicit clicks required for Audit_Ready approval,
              policy approval, /admin Save, and local wipe/reset.
            </li>
            <li>
              <strong>Known limits:</strong> No live cloud polling, no legal advice, no 100%
              extraction accuracy claim, and no formal SOC 2, ISO 27001, HIPAA, GDPR, or C3PAO certification.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
