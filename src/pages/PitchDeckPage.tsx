import { useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';

type RegionTab = 'Local' | 'National' | 'Global';

const REVENUE_ROWS = [
  {
    year: 'Year 1',
    starterCount: 120,
    starterArr: 'US$480K',
    growthCount: 25,
    growthArr: 'US$300K',
    mspCount: 3,
    mspArr: 'US$120K',
    total: 'US$900K',
    totalNum: 0.9,
  },
  {
    year: 'Year 2',
    starterCount: 600,
    starterArr: 'US$2.4M',
    growthCount: 180,
    growthArr: 'US$2.16M',
    mspCount: 26,
    mspArr: 'US$1.04M',
    total: 'US$5.6M',
    totalNum: 5.6,
  },
  {
    year: 'Year 3',
    starterCount: 2000,
    starterArr: 'US$8M',
    growthCount: 800,
    growthArr: 'US$9.6M',
    mspCount: 110,
    mspArr: 'US$4.4M',
    total: 'US$22M',
    totalNum: 22,
  },
  {
    year: 'Year 4',
    starterCount: 4500,
    starterArr: 'US$18M',
    growthCount: 2000,
    growthArr: 'US$24M',
    mspCount: 300,
    mspArr: 'US$12M',
    total: 'US$54M',
    totalNum: 54,
  },
  {
    year: 'Year 5',
    starterCount: 7000,
    starterArr: 'US$28M',
    growthCount: 4000,
    growthArr: 'US$48M',
    mspCount: 600,
    mspArr: 'US$24M',
    total: 'US$100M',
    totalNum: 100,
  },
];

export function PitchDeckPage() {
  const [regionTab, setRegionTab] = useState<RegionTab>('Local');

  return (
    <div className="space-y-8">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#B45309]">
        <strong>Projection Disclaimer:</strong> Every financial figure, customer count, ARR line,
        and expansion timeline below is a planning <strong>Projection</strong>. Zero real paying
        customers or revenue are claimed.
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            US$100M 5-Year Business Model &amp; Global Expansion
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            F9: Serving export software houses, SaaS, fintech, healthtech SMBs (15–80 staff),
            and MSSP / vCISO partners from Dhaka to global regulated markets.
          </p>
        </div>
        <StatusBadge label="Projection Only" tone="amber" />
      </div>

      {/* Pricing & Unit Economics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A]">Starter SMB</h2>
            <StatusBadge label="Projection" tone="slate" />
          </div>
          <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
            US$4,000<span className="text-xs font-normal text-slate-500"> / yr</span>
          </p>
          <p className="text-xs text-slate-600">1 framework + cyber insurance knock-outs</p>
          <p className="text-xs font-mono text-slate-500 pt-2 border-t border-slate-100 tabular-nums">
            Cost-to-serve: US$720/yr
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A]">Growth SMB</h2>
            <StatusBadge label="Projection" tone="slate" />
          </div>
          <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
            US$12,000<span className="text-xs font-normal text-slate-500"> / yr</span>
          </p>
          <p className="text-xs text-slate-600">All 6 frameworks + automated gap tracking</p>
          <p className="text-xs font-mono text-slate-500 pt-2 border-t border-slate-100 tabular-nums">
            Cost-to-serve: US$1,800/yr
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A]">MSP / vCISO Partner</h2>
            <StatusBadge label="Projection" tone="slate" />
          </div>
          <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
            US$40,000<span className="text-xs font-normal text-slate-500"> / yr</span>
          </p>
          <p className="text-xs text-slate-600">15 isolated SMB workspaces + partner templates</p>
          <p className="text-xs font-mono text-slate-500 pt-2 border-t border-slate-100 tabular-nums">
            Cost-to-serve: US$6,400/yr
          </p>
        </div>
      </section>

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap gap-6 text-xs text-slate-700">
        <span>
          Gross Margin (Projection): <strong className="text-[#0F172A] tabular-nums">~84% at scale</strong>
        </span>
        <span>
          Blended CAC (Projection): <strong className="text-[#0F172A] tabular-nums">US$2,400</strong>
        </span>
        <span>
          Partner-Led Payback (Projection): <strong className="text-[#0F172A] tabular-nums">6–9 months</strong>
        </span>
        <span>
          Key Risks: <strong className="text-[#0F172A]">post-audit churn, auditor competition, regulatory drift</strong>
        </span>
      </div>

      {/* Gridlined SVG ARR Chart + Y1-Y5 Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 min-w-0 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#0F172A]">ARR Growth Curve (Projection)</h2>
          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 420 240"
              className="w-full min-w-[320px] h-auto"
              role="img"
              aria-label="Bar chart of projected ARR from Year 1 ($0.9M) to Year 5 ($100M)"
            >
              {[0, 25, 50, 75, 100].map((val) => {
                const y = 195 - (val / 100) * 160;
                return (
                  <g key={val}>
                    <line
                      x1="46"
                      y1={y}
                      x2="404"
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray={val === 0 ? undefined : '3 3'}
                    />
                    <text
                      x="38"
                      y={y + 4}
                      fontSize="10"
                      textAnchor="end"
                      fill="#64748B"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      ${val}M
                    </text>
                  </g>
                );
              })}

              {REVENUE_ROWS.map((row, i) => {
                const barW = 46;
                const x = 64 + i * 68;
                const barH = Math.max(4, (row.totalNum / 100) * 160);
                const y = 195 - barH;
                return (
                  <g key={row.year}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx={4}
                      fill={i === 4 ? '#0F766E' : '#0F172A'}
                    />
                    <text
                      x={x + barW / 2}
                      y={y - 6}
                      fontSize="10"
                      fontWeight="600"
                      textAnchor="middle"
                      fill="#0F172A"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {row.total.replace('US$', '')}
                    </text>
                    <text
                      x={x + barW / 2}
                      y="216"
                      fontSize="11"
                      textAnchor="middle"
                      fill="#475569"
                    >
                      Y{i + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <p className="text-[11px] text-slate-500">All bars represent projected annual recurring revenue (ARR).</p>
        </div>

        <div className="lg:col-span-7 min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-[#0F172A]">
              Y1–Y5 Revenue Progression Table (Projection)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Year</th>
                  <th className="py-3 px-4 whitespace-nowrap">Starter ($4K)</th>
                  <th className="py-3 px-4 whitespace-nowrap">Growth ($12K)</th>
                  <th className="py-3 px-4 whitespace-nowrap">MSP ($40K)</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Total ARR (Projection)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {REVENUE_ROWS.map((row) => (
                  <tr key={row.year} className={row.year === 'Year 5' ? 'bg-teal-50/50 font-semibold' : ''}>
                    <td className="py-3 px-4 whitespace-nowrap text-[#0F172A] font-semibold">
                      {row.year}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-700">
                      {row.starterCount.toLocaleString()} &rarr; {row.starterArr}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-700">
                      {row.growthCount.toLocaleString()} &rarr; {row.growthArr}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-700">
                      {row.mspCount.toLocaleString()} &rarr; {row.mspArr}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap font-mono font-bold text-[#0F766E]">
                      {row.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 py-3 text-[11px] text-slate-500 border-t border-slate-200">
            Year 5 check: US$28M (7,000 Starter) + US$48M (4,000 Growth) + US$24M (600 MSP) = US$100M ARR (Projection).
          </p>
        </div>
      </section>

      {/* Local / National / Global Expansion Tabs */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#0F172A]">
            Expansion Plan: Local to Global (Projection)
          </h2>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 self-start">
            {(['Local', 'National', 'Global'] as RegionTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRegionTab(tab)}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  regionTab === tab
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {regionTab === 'Local' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="border border-slate-200 rounded-lg p-4 space-y-1.5">
              <p className="font-semibold text-[#0F172A]">Dhaka Export-IT Hubs</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                First 50 export-IT SMBs across Banani, Mohakhali, Uttara, and Karwan Bazar
                selling B2B SaaS or engineering services into US and EU buyers.
              </p>
            </div>
            <div className="border border-slate-200 rounded-lg p-4 space-y-1.5">
              <p className="font-semibold text-[#0F172A]">Language, Currency &amp; Infra</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                English with Bangla workflow hints, low-bandwidth Android 4G SPA design,
                Bangladesh Cyber Security Act 2023 alignment target.
              </p>
            </div>
          </div>
        )}

        {regionTab === 'National' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="border border-slate-200 rounded-lg p-4 space-y-1.5">
              <p className="font-semibold text-[#0F172A]">Chattogram, Sylhet &amp; Rajshahi</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Expand beyond Dhaka to regional BPO, fintech, and healthtech SMBs needing
                repeatable vendor security questionnaires and audit evidence tracking.
              </p>
            </div>
            <div className="border border-slate-200 rounded-lg p-4 space-y-1.5">
              <p className="font-semibold text-[#0F172A]">Payments &amp; Regulatory Target</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                BDT/USD billing via SSLCommerz, bKash business, and cards; aligned with
                Bangladesh Bank ICT Guidelines v4.0 design targets.
              </p>
            </div>
          </div>
        )}

        {regionTab === 'Global' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-slate-200 rounded-lg p-4 space-y-1.5">
              <p className="text-sm font-bold text-[#0F172A]">United States</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Language/Currency:</strong> EN &middot; USD (Stripe / ACH)
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Law/Frameworks:</strong> SOC 2, HIPAA, CMMC SPRS
              </p>
              <p className="text-xs font-mono text-[#0F766E]">us-east-1 DB + KMS + BAA</p>
            </div>
            <div className="border border-slate-200 rounded-lg p-4 space-y-1.5">
              <p className="text-sm font-bold text-[#0F172A]">Germany (EU)</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Language/Currency:</strong> DE / EN &middot; EUR (SEPA / VAT)
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Law/Frameworks:</strong> GDPR, NIS2, ISO 27001
              </p>
              <p className="text-xs font-mono text-[#0F766E]">eu-central-1 DB + KMS + SCCs</p>
            </div>
            <div className="border border-slate-200 rounded-lg p-4 space-y-1.5">
              <p className="text-sm font-bold text-[#0F172A]">United Kingdom</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Language/Currency:</strong> UK EN &middot; GBP (Faster Payments)
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Law/Frameworks:</strong> UK GDPR, Cyber Essentials Plus
              </p>
              <p className="text-xs font-mono text-[#0F766E]">eu-west-2 DB + KMS</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
