import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Sparkles, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { AppSubNav } from '../components/AppSubNav';
import { StatusBadge } from '../components/StatusBadge';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import { DEMO_ORG_NAME, F1_SAMPLE_OKTA_MFA } from '../data/seed';
import { computeFreshness } from '../engine/deadlines';
import { RULE_MAP } from '../data/rules';

export function AppWorkspacePage() {
  const {
    controls,
    evidenceItems,
    posture,
    settings,
    createEvidenceRecord,
  } = useShieldLedger();

  const [title, setTitle] = useState('');
  const [controlId, setControlId] = useState('CTRL-01');
  const [sourceType, setSourceType] = useState('IdP JSON Export');
  const [collectedDate, setCollectedDate] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [rawSnippet, setRawSnippet] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleLoadSample = () => {
    setTitle(F1_SAMPLE_OKTA_MFA.title);
    setControlId(F1_SAMPLE_OKTA_MFA.controlId);
    setSourceType(F1_SAMPLE_OKTA_MFA.sourceType);
    setCollectedDate(F1_SAMPLE_OKTA_MFA.collectedDate);
    setOwnerName(F1_SAMPLE_OKTA_MFA.ownerName);
    setRawSnippet(F1_SAMPLE_OKTA_MFA.rawSnippet);
    setFeedback({
      ok: true,
      message: 'Loaded fresh Okta MFA export sample. Click "Create Evidence Record" to crosswalk across 5 frameworks.',
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const outcome = createEvidenceRecord({
      title,
      controlId,
      sourceType,
      rawSnippet,
      collectedDate: collectedDate || null,
      ownerName: ownerName || null,
    });
    setFeedback({ ok: outcome.ok, message: outcome.message });
  };

  const selectedControl = controls.find((c) => c.id === controlId);

  return (
    <div>
      <AppSubNav />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Evidence Intake &amp; Crosswalk
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {DEMO_ORG_NAME} &middot; Active freshness window: {settings.freshnessWindowDays} days
          </p>
        </div>
        <StatusBadge label="Synthetic Demo Data" tone="slate" />
      </div>

      {/* Live KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Live SPRS Score</p>
          <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums mt-1">
            {posture.sprsScore}
            <span className="text-xs font-medium text-slate-500"> / 110</span>
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Readiness</p>
          <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums mt-1">
            {posture.readinessPct}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {posture.verifiedWeight}/{posture.totalScopedWeight} weight
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Expiring Soon (&le;14d)</p>
          <p className="text-2xl font-extrabold text-[#B45309] tabular-nums mt-1">
            {posture.expiringSoonCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Stale / Expired</p>
          <p className="text-2xl font-extrabold text-[#BE123C] tabular-nums mt-1">
            {posture.staleCount}
          </p>
        </div>
      </div>

      {/* F1 Intake Form */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Create Crosswalked Evidence Record</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              F1 flow: duplicate fingerprints on the same control are blocked idempotently.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-teal-300 bg-teal-50 text-[#0F766E] text-xs font-semibold hover:bg-teal-100 transition-colors cursor-pointer self-start sm:self-center"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Load Sample Okta MFA Export
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5">
              <label htmlFor="ev-title" className="block text-xs font-semibold text-slate-700 mb-1">
                Evidence Title (&le;120 chars)
              </label>
              <input
                id="ev-title"
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Okta Production MFA Policy Export"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#0F766E]"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="ev-control" className="block text-xs font-semibold text-slate-700 mb-1">
                Control &amp; Rule
              </label>
              <select
                id="ev-control"
                value={controlId}
                onChange={(e) => setControlId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#0F766E]"
              >
                {controls.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.rule_id} &middot; {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="ev-source" className="block text-xs font-semibold text-slate-700 mb-1">
                Source Type
              </label>
              <input
                id="ev-source"
                type="text"
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3">
              <label htmlFor="ev-date" className="block text-xs font-semibold text-slate-700 mb-1">
                Collected Date (ISO)
              </label>
              <input
                id="ev-date"
                type="date"
                value={collectedDate}
                onChange={(e) => setCollectedDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#0F766E]"
              />
            </div>
            <div className="md:col-span-4">
              <label htmlFor="ev-owner" className="block text-xs font-semibold text-slate-700 mb-1">
                Owner Name
              </label>
              <input
                id="ev-owner"
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g., Nadia Rahman"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#0F766E]"
              />
            </div>
            <div className="md:col-span-5 flex items-end">
              <p className="text-xs text-slate-500 leading-relaxed">
                Maps to:{' '}
                <span className="font-medium text-[#0F172A]">
                  {selectedControl?.framework_codes.join(', ') ?? 'SOC2'}
                </span>{' '}
                ({selectedControl ? RULE_MAP[selectedControl.rule_id]?.frameworks.length : 0} frameworks)
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="ev-snippet" className="block text-xs font-semibold text-slate-700">
                Raw Evidence Snippet (&le;1,000 chars)
              </label>
              <span className="text-[11px] font-mono tabular-nums text-slate-500">
                {rawSnippet.length} / 1000
              </span>
            </div>
            <textarea
              id="ev-snippet"
              rows={3}
              value={rawSnippet}
              onChange={(e) => setRawSnippet(e.target.value)}
              placeholder="Paste raw log excerpt, policy setting, or export summary..."
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white focus:border-[#0F766E]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Evidence Record
            </button>
            <Link
              to="/app/intake"
              className="text-xs font-medium text-[#0F766E] hover:underline"
            >
              Run Agent A Extraction (/app/intake)
            </Link>
          </div>
        </form>

        {feedback && (
          <div
            role="status"
            className={`mt-4 rounded-lg border px-4 py-3 text-sm flex items-start gap-2.5 ${
              feedback.ok
                ? 'bg-teal-50 border-teal-200 text-[#0F766E]'
                : 'bg-rose-50 border-rose-200 text-[#BE123C]'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </section>

      {/* Evidence Ledger Table */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Evidence Ledger ({evidenceItems.length} records)
            </h2>
            <p className="text-xs text-slate-500">
              Every row is labeled Synthetic Demo Data with deterministic freshness countdowns.
            </p>
          </div>
          <Link to="/app/approvals" className="text-xs font-medium text-[#0F766E] hover:underline">
            Review queue in /app/approvals
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">ID</th>
                <th className="py-3 px-4">Evidence Title &amp; Tag</th>
                <th className="py-3 px-4 whitespace-nowrap">Rule</th>
                <th className="py-3 px-4">Mapped Frameworks</th>
                <th className="py-3 px-4 whitespace-nowrap">Freshness</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 whitespace-nowrap">Owner / Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {evidenceItems.map((ev) => {
                const ctrl = controls.find((c) => c.id === ev.control_id);
                const frameworks = ctrl?.framework_codes ?? [];
                const freshness = computeFreshness(ev.age_days, settings.freshnessWindowDays);
                return (
                  <tr key={ev.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                      {ev.id}
                    </td>
                    <td className="py-3 px-4 min-w-[220px]">
                      <p className="font-medium text-[#0F172A]">{ev.title}</p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          {ev.synthetic_label}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">
                          {ev.fingerprint_hash}
                        </span>
                      </div>
                      {ev.warnings.length > 0 && (
                        <p className="text-[11px] text-[#B45309] mt-1 inline-flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                          {ev.warnings[0]}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                      {ev.rule_ids.join(', ')}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {frameworks.map((fw) => (
                          <span
                            key={fw}
                            className="text-[10px] font-medium px-1.5 py-0.5 rounded border border-teal-200 bg-teal-50 text-[#0F766E] whitespace-nowrap"
                          >
                            {fw}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap tabular-nums">
                      {ev.status === 'Missing' ? (
                        <span className="text-xs text-slate-400">No artifact</span>
                      ) : (
                        <div className="space-y-1">
                          <StatusBadge label={freshness.status} />
                          <p className="text-[11px] font-mono text-slate-600">
                            {freshness.daysRemaining >= 0
                              ? `${freshness.daysRemaining}d left`
                              : `${freshness.daysRemaining}d overdue`}
                          </p>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge label={ev.status} />
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      <p>{ev.owner_name ?? <span className="text-[#BE123C] font-mono">null</span>}</p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {ev.collected_date ?? <span className="text-[#BE123C]">null</span>}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
