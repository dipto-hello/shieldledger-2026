import { Link, useLocation } from 'react-router-dom';
import { X, Layers, Sparkles, Calculator, ShieldCheck, FileText } from 'lucide-react';
import { useShieldLedger } from '../context/ShieldLedgerContext';

const APP_TABS = [
  { to: '/app', label: 'Evidence & Crosswalk', icon: Layers, exact: true },
  { to: '/app/intake', label: 'AI Intake', icon: Sparkles, exact: false },
  { to: '/app/readiness', label: 'SPRS & Readiness', icon: Calculator, exact: false },
  { to: '/app/approvals', label: 'Approval Gate', icon: ShieldCheck, exact: false },
  { to: '/app/policies', label: 'Policy Drafter', icon: FileText, exact: false },
];

export function AppSubNav() {
  const { pathname } = useLocation();
  const { onboardingDismissed, dismissOnboarding, posture, settings } = useShieldLedger();

  return (
    <div className="space-y-4 mb-6">
      {!onboardingDismissed && (
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-700 leading-relaxed min-w-0">
            <span className="font-semibold text-[#0F172A]">Quick workflow: </span>
            <span>1. Ingest & crosswalk evidence in </span>
            <Link to="/app" className="text-[#0F766E] font-medium hover:underline">
              /app
            </Link>
            <span> &rarr; 2. Verify SPRS ({posture.sprsScore}/110) &amp; {settings.freshnessWindowDays}d freshness in </span>
            <Link to="/app/readiness" className="text-[#0F766E] font-medium hover:underline">
              Readiness
            </Link>
            <span> &rarr; 3. Approve or block proofs in </span>
            <Link to="/app/approvals" className="text-[#0F766E] font-medium hover:underline">
              Approval Gate
            </Link>
            .
          </div>
          <button
            type="button"
            onClick={dismissOnboarding}
            aria-label="Dismiss quick workflow banner"
            className="self-start sm:self-center p-1 text-slate-500 hover:text-slate-900 rounded cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <nav
        aria-label="Workspace navigation"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200"
      >
        {APP_TABS.map((tab) => {
          const isActive = tab.exact
            ? pathname === tab.to
            : pathname.startsWith(tab.to);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors shrink-0 ${
                isActive
                  ? 'border-[#0F766E] text-[#0F766E]'
                  : 'border-transparent text-slate-600 hover:text-[#0F172A] hover:border-slate-300'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
