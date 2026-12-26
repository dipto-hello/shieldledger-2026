import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto py-16 text-center space-y-4">
      <p className="font-mono text-sm font-semibold text-[#BE123C]">HTTP 404</p>
      <h1 className="text-3xl font-extrabold text-[#0F172A]">Route not found</h1>
      <p className="text-sm text-slate-600 leading-relaxed">
        The path you requested is not part of ShieldLedger. Jump back into the landing page,
        interactive workspace, or feature checklist below.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Back Home
        </Link>
        <Link
          to="/app"
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#0F172A] hover:bg-slate-50"
        >
          Open /app
        </Link>
        <Link
          to="/features"
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#0F766E] hover:bg-slate-50"
        >
          View /features
        </Link>
      </div>
    </div>
  );
}
