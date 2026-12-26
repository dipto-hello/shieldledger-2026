import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';

const SLIDES = [
  {
    id: 'problem',
    title: 'Problem: Six Frameworks, Repeated Proof',
    subtitle: '15–80 person B2B SaaS & IT-export SMBs without a full-time CISO (launch: Dhaka selling US/EU).',
    points: [
      'Deals and cyber-insurance renewals stall without SOC 2, ISO 27001, HIPAA, GDPR, or CMMC evidence.',
      '4–6 spreadsheet sweeps per year burn ~140–220 engineering hours per cycle (illustrative).',
      'US$18k–$45k lost annually to consultant retainers, delayed deals, or declined insurance quotes (illustrative).',
    ],
    ctaLabel: 'Open Live Workspace',
    ctaTo: '/app',
  },
  {
    id: 'solution',
    title: 'Solution: Crosswalk Once, Compute Deterministically',
    subtitle: 'AI extracts messy evidence into typed JSON; pure TypeScript calculates scores and gates.',
    points: [
      '1 operational proof maps simultaneously across SOC 2, ISO 27001, HIPAA, GDPR, CMMC, and cyber insurance.',
      'Exact SPRS integer math (110 minus unmet weights) and basis-point readiness prevent hallucinated scores.',
      'Stale backups (140d > 90d), missing owners, duplicate fingerprints, and prompt injections fail closed.',
    ],
    ctaLabel: 'Test F1–F10 Features',
    ctaTo: '/features',
  },
  {
    id: 'demos',
    title: 'Interactive Demo Flows (<20s Logged Out)',
    subtitle: 'Zero login wall. Explore every claim on live synthetic data for DhakaCloud Payroll Ltd.',
    points: [
      'F1–F2: Ingest Okta MFA crosswalk (/app) & analyze AWS KMS log with typed JSON (/app/intake).',
      'F3–F5: Worked baseline 101/110 & 77.5% (/app/readiness), approve EV-104 & block stale EV-109 (/app/approvals).',
      'F6–F8: Filter HIPAA + Cyber Insurance policy draft (/app/policies), threshold reset (/admin), E1–E10 evals (/audit).',
    ],
    ctaLabel: 'Launch Security Lead Tour',
    ctaTo: '/demo-user',
  },
  {
    id: 'architecture',
    title: 'Trust-Boundary Architecture',
    subtitle: 'Untrusted Input -> Harness -> Deterministic Engine -> Human Gate -> Storage.',
    points: [
      'Agent A (Intake) and Agent B (Policy Advisor) run read-only within <=3 matched rules and <=1,000 chars.',
      'Fail-closed schema check, max 1 repair retry, 8s timeout to deterministic fallback badge.',
      '4 mandatory human click gates: Audit_Ready, Policy approval, /admin Save, and wipe/reset.',
    ],
    ctaLabel: 'Inspect Architecture SVG',
    ctaTo: '/architecture',
  },
  {
    id: 'path',
    title: '5-Year Path: US$100M ARR (Projection)',
    subtitle: 'Starting with 50 Dhaka export-IT SMBs expanding through Bangladesh into US, Germany, and UK.',
    points: [
      'Year 1 (Projection): US$900K ARR (120 Starter, 25 Growth, 3 MSP Partners).',
      'Year 3 (Projection): US$22M ARR via vCISO, broker, and BASIS Dhaka partner channels.',
      'Year 5 (Projection): US$100M ARR (7,000 Starter = $28M, 4,000 Growth = $48M, 600 MSP = $24M).',
    ],
    ctaLabel: 'View Full Pitch Deck',
    ctaTo: '/pitchdeck',
  },
];

export function PresentationPage() {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Product Walkthrough
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Interactive 5-slide overview linking straight into working routes.
          </p>
        </div>
        <StatusBadge label={`Slide ${index + 1} / ${SLIDES.length}`} tone="slate" />
      </div>

      {/* Slide selector pills */}
      <div className="flex flex-wrap gap-2">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setIndex(i)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer transition-colors ${
              i === index
                ? 'bg-[#0F172A] text-white border-[#0F172A]'
                : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {i + 1}. {s.title.split(':')[0]}
          </button>
        ))}
      </div>

      {/* Active slide canvas */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-6 min-h-[340px] flex flex-col justify-between">
        <div className="space-y-4">
          <p className="font-mono text-xs font-semibold text-[#0F766E]">
            0{index + 1} / 0{SLIDES.length}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            {slide.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            {slide.subtitle}
          </p>
          <ul className="space-y-2.5 text-sm text-slate-800 list-disc list-inside pt-2">
            {slide.points.map((pt) => (
              <li key={pt} className="leading-relaxed">
                {pt}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-[#0F172A] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <button
              type="button"
              disabled={index === SLIDES.length - 1}
              onClick={() => setIndex((i) => Math.min(SLIDES.length - 1, i + 1))}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-[#0F172A] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <Link
            to={slide.ctaTo}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-teal-800"
          >
            {slide.ctaLabel}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
