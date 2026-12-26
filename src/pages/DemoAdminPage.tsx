import { Link } from 'react-router-dom';
import { Settings, ShieldCheck, Database, ArrowRight } from 'lucide-react';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import { StatusBadge } from '../components/StatusBadge';
import { DEMO_ORG_NAME } from '../data/seed';

export function DemoAdminPage() {
  const { settings, posture, auditEvents, evidenceItems } = useShieldLedger();

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Compliance Admin Overview
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Synthetic Compliance Lead workspace ({DEMO_ORG_NAME}). Zero real secrets or SSO
            credentials are stored or displayed here.
          </p>
        </div>
        <StatusBadge label="Synthetic Admin View" tone="slate" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Freshness Window</p>
          <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums mt-1">
            {settings.freshnessWindowDays}d
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">EDR Threshold</p>
          <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums mt-1">
            {settings.edrThresholdPct}%
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Active Rules</p>
          <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums mt-1">
            {12 - settings.disabledRuleIds.length} / 12
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Stale Evidence</p>
          <p className="text-2xl font-extrabold text-[#BE123C] tabular-nums mt-1">
            {posture.staleCount} / {evidenceItems.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/admin"
          className="bg-white border border-slate-200 rounded-xl p-5 hover:border-[#0F766E] transition-colors space-y-2"
        >
          <Settings className="w-5 h-5 text-[#0F766E]" />
          <h2 className="text-base font-bold text-[#0F172A]">Policy &amp; Thresholds</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Adjust freshness window (90d &rarr; 60d), EDR floor, toggle R-01..R-12, inspect
            localStorage, or reset demo state.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] pt-1">
            Open /admin <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link
          to="/audit"
          className="bg-white border border-slate-200 rounded-xl p-5 hover:border-[#0F766E] transition-colors space-y-2"
        >
          <ShieldCheck className="w-5 h-5 text-[#0F766E]" />
          <h2 className="text-base font-bold text-[#0F172A]">Audit Log &amp; Self-Evals</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Filter Allowed/Blocked/Approved events and execute the 10-case E1–E10 verification
            harness live.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] pt-1">
            Open /audit <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link
          to="/data"
          className="bg-white border border-slate-200 rounded-xl p-5 hover:border-[#0F766E] transition-colors space-y-2"
        >
          <Database className="w-5 h-5 text-[#0F766E]" />
          <h2 className="text-base font-bold text-[#0F172A]">Schema, Lineage &amp; Export</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Inspect docs/schema.sql Postgres RLS blueprint, lineage diagram, export synthetic JSON,
            or wipe local memory.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] pt-1">
            Open /data <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </div>

      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0F172A]">Recent Audit Activity</h2>
          <Link to="/audit" className="text-xs font-medium text-[#0F766E] hover:underline">
            View full log
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-4">ID</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Rule</th>
                <th className="py-2.5 px-4">Decision</th>
                <th className="py-2.5 px-4">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {auditEvents.slice(0, 5).map((ev) => (
                <tr key={ev.id}>
                  <td className="py-2.5 px-4 font-mono font-semibold whitespace-nowrap">{ev.id}</td>
                  <td className="py-2.5 px-4 font-medium text-[#0F172A] whitespace-nowrap">{ev.action}</td>
                  <td className="py-2.5 px-4 font-mono whitespace-nowrap">{ev.rule_id}</td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <StatusBadge label={ev.decision} />
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 min-w-[200px]">{ev.outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
