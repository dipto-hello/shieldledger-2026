import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

const PRIMARY_NAV = [
  { to: '/app', label: 'Workspace' },
  { to: '/features', label: 'Features' },
  { to: '/demo-user', label: 'Demo User' },
  { to: '/demo-admin', label: 'Demo Admin' },
  { to: '/admin', label: 'Admin' },
  { to: '/audit', label: 'Audit & Evals' },
  { to: '/pitchdeck', label: 'Pitch Deck' },
];

const SECONDARY_NAV = [
  { to: '/data', label: 'Data & Schema' },
  { to: '/security', label: 'Security' },
  { to: '/architecture', label: 'Architecture' },
  { to: '/presentation', label: 'Presentation' },
  { to: '/documentation', label: 'Documentation' },
  { to: '/prompt', label: 'Boundary Spec' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
      {/* Non-blocking transparency strip */}
      <div className="bg-[#0F172A] text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <p className="leading-snug">
            Synthetic Demo Data &middot; Deterministic Local Sandbox &middot; No login required
          </p>
          <Link
            to="/demo-user"
            className="text-teal-300 hover:text-teal-200 font-medium whitespace-nowrap"
          >
            Security Lead Tour
          </Link>
        </div>
      </div>

      {/* Sticky main header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <BrandMark className="w-7 h-7" />
            <span className="font-display font-bold text-base tracking-tight text-[#0F172A]">
              ShieldLedger
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {PRIMARY_NAV.map((item) => {
              const active =
                item.to === '/app'
                  ? pathname.startsWith('/app')
                  : pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-teal-50 text-[#0F766E]'
                      : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/app"
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-md bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Open Interactive Demo
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-md text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 shadow-md"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Primary</p>
              <div className="grid grid-cols-2 gap-1.5">
                {PRIMARY_NAV.map((item) => {
                  const active =
                    item.to === '/app'
                      ? pathname.startsWith('/app')
                      : pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`px-3 py-2 rounded-md text-sm font-medium border ${
                        active
                          ? 'bg-teal-50 text-[#0F766E] border-teal-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Reference &amp; Docs</p>
              <div className="grid grid-cols-2 gap-1.5">
                {SECONDARY_NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-3 py-2 rounded-md text-sm font-medium border ${
                      pathname === item.to
                        ? 'bg-teal-50 text-[#0F766E] border-teal-200'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 min-w-0 overflow-x-clip w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-2 min-w-0">
              <div className="flex items-center gap-2">
                <BrandMark className="w-6 h-6" />
                <span className="font-display font-bold text-sm text-[#0F172A]">
                  ShieldLedger
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed max-w-md">
                AI SMB cybersecurity compliance copilot mapping one proof across SOC 2,
                ISO 27001, HIPAA, GDPR, CMMC, and cyber insurance. Standards listed are
                design targets only and do not represent formal certification or legal advice.
              </p>
            </div>

            <div className="md:col-span-3 min-w-0">
              <p className="text-xs font-semibold text-[#0F172A] mb-2.5">Workspace</p>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {PRIMARY_NAV.slice(0, 6).map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="hover:text-[#0F766E]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 min-w-0">
              <p className="text-xs font-semibold text-[#0F172A] mb-2.5">
                Governance &amp; Docs
              </p>
              <ul className="grid grid-cols-2 gap-1.5 text-xs text-slate-600">
                {SECONDARY_NAV.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="hover:text-[#0F766E]">
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/pitchdeck" className="hover:text-[#0F766E]">
                    Pitch Deck
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <p>MIT License &middot; All records shown are Synthetic Demo Data.</p>
            <p>All financial figures on /pitchdeck are Projections.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
