import { Link } from 'react-router-dom';

const ROUTE_INDEX = [
  { path: '/', desc: 'Landing page, asymmetric hero, live SPRS preview, and Launch Kit' },
  { path: '/app', desc: 'F1 Evidence Intake & 5-framework crosswalk + 14 synthetic records' },
  { path: '/app/intake', desc: 'F2 Agent A JSON extraction, fallback badge, and R-02/R-05 rule citation' },
  { path: '/app/readiness', desc: 'F3 SPRS (101/110), readiness bps (77.5%), and Cyber Insurance knock-outs' },
  { path: '/app/approvals', desc: 'F4 Human approval gate (EV-104) & F5 stale backup guard (EV-109)' },
  { path: '/app/policies', desc: 'F6 Framework gap filter & Agent B policy draft generator' },
  { path: '/features', desc: 'Built/Not built checklist mirroring F1–F10 with direct links' },
  { path: '/demo-user', desc: 'Guided Security Lead journey with interactive checklist & reset' },
  { path: '/demo-admin', desc: 'Synthetic Compliance Admin overview (zero secrets)' },
  { path: '/admin', desc: 'F7 Freshness (90->60d) & EDR editors, rule toggles, reset sync' },
  { path: '/audit', desc: 'F8 Filterable audit log, runnable E1–E10 evals, verification snapshot' },
  { path: '/data', desc: 'F10 Schema summary, docs/schema.sql viewer, lineage SVG, export/wipe' },
  { path: '/security', desc: 'HTTP headers, demo vs planned RBAC, bounds, Responsible AI' },
  { path: '/architecture', desc: 'Trust-boundary SVG & Agent A/B read-only constraints' },
  { path: '/presentation', desc: 'Interactive 5-slide walkthrough' },
  { path: '/pitchdeck', desc: 'F9 US$100M Y1–Y5 Projection, SVG chart, Local/National/Global tabs' },
  { path: '/documentation', desc: 'This route index, commands, deterministic math, and limits' },
  { path: '/prompt', desc: 'Architectural requirements & boundary reference' },
];

export function DocumentationPage() {
  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          Documentation &amp; Route Index
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Setup commands, deterministic formulas, all 18 routes, and honest scope limits.
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#0F172A]">Local Setup &amp; Verification</h2>
          <pre className="text-xs font-mono bg-slate-900 text-slate-100 rounded-lg p-4 overflow-x-auto leading-relaxed">
{`npm install
npm test       # Vitest unit + E1–E10 suite (<3s)
npm run build  # TypeScript check + Vite bundle
npm run dev    # Local preview server`}
          </pre>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5 text-xs text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-[#0F172A]">Deterministic Scoring Formulas</h2>
          <p>
            <strong className="font-mono">SPRS:</strong>{' '}
            <code className="font-mono">clamp(110 - sum(unmet_weights), -203, 110)</code>
          </p>
          <p>
            <strong className="font-mono">Readiness:</strong>{' '}
            <code className="font-mono">Math.round((verifiedWeight * 10000) / totalScopedWeight)</code> bps
          </p>
          <p>
            <strong className="font-mono">Insurance:</strong> Preferred (&ge;8500 bps + 3 KOs fresh),
            Conditional (&ge;6500 bps + 3 KOs fresh), else Declined.
          </p>
          <p>
            <strong className="font-mono">Freshness:</strong>{' '}
            <code className="font-mono">activeWindowDays - ageDays</code> (&le;14d Expiring_Soon, &lt;0 Stale_Expired)
          </p>
          <p>
            <strong className="font-mono">POA&amp;M:</strong>{' '}
            <code className="font-mono">180 - daysOpen</code> (&lt;0 Overdue_POAM)
          </p>
        </div>
      </section>

      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-[#0F172A]">Complete Route Index (18 Routes)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-4 whitespace-nowrap">Route</th>
                <th className="py-2.5 px-4">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {ROUTE_INDEX.map((r) => (
                <tr key={r.path} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <Link to={r.path} className="font-mono font-semibold text-[#0F766E] hover:underline">
                      {r.path}
                    </Link>
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">{r.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 text-xs text-slate-600 leading-relaxed">
        <h2 className="text-sm font-bold text-[#0F172A]">Honest Limits &amp; Disclaimers</h2>
        <p>
          Standards cited (AICPA SOC 2 TSC, ISO 27001:2022, HIPAA 45 CFR 164C, EU GDPR Art. 28/32/33,
          CMMC 2.0 / NIST 800-171 Rev 2, Bangladesh Cyber Security Act 2023, Bangladesh Bank ICT
          Guidelines v4.0) are design targets only. ShieldLedger does not issue formal certification,
          live cloud polling, or legal advice. All sample rows are Synthetic Demo Data and all
          revenue tables are Projections.
        </p>
      </section>
    </div>
  );
}
