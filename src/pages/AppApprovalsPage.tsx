import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, XCircle, CheckCircle2 } from 'lucide-react';
import { AppSubNav } from '../components/AppSubNav';
import { StatusBadge } from '../components/StatusBadge';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import { computeFreshness } from '../engine/deadlines';
import { RULE_MAP } from '../data/rules';

export function AppApprovalsPage() {
  const {
    evidenceItems,
    controls,
    posture,
    settings,
    approveEvidenceItem,
    rejectEvidenceItem,
  } = useShieldLedger();

  const [selectedId, setSelectedId] = useState<string>('EV-104');
  const [rejectReason, setRejectReason] = useState('');
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
    ruleIds?: string[];
  } | null>(null);

  const selectedItem =
    evidenceItems.find((e) => e.id === selectedId) ?? evidenceItems[0];
  const selectedControl = controls.find((c) => c.id === selectedItem?.control_id);
  const selectedFreshness = selectedItem
    ? computeFreshness(selectedItem.age_days, settings.freshnessWindowDays)
    : null;

  const isStaleOrBlocked =
    selectedItem?.status === 'Stale_Expired' ||
    (selectedFreshness !== null && selectedFreshness.status === 'Stale_Expired') ||
    selectedItem?.collected_date === null ||
    selectedItem?.owner_name === null;

  const handleApprove = () => {
    if (!selectedItem) return;
    const outcome = approveEvidenceItem(selectedItem.id);
    setFeedback(outcome);
  };

  const handleReject = () => {
    if (!selectedItem) return;
    const outcome = rejectEvidenceItem(selectedItem.id, rejectReason);
    setFeedback(outcome);
    setRejectReason('');
  };

  // Prioritize EV-104 and EV-109 near the top of the queue for instant access
  const sortedQueue = [...evidenceItems].sort((a, b) => {
    const priority = (id: string) =>
      id === 'EV-104' ? 0 : id === 'EV-109' ? 1 : id === 'EV-110' ? 2 : id === 'EV-111' ? 3 : 4;
    return priority(a.id) - priority(b.id);
  });

  return (
    <div>
      <AppSubNav />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Human Approval Gate
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            F4 &amp; F5: No AI agent can transition evidence to <code className="font-mono text-xs">Audit_Ready</code>. Explicit human click required.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-2 text-xs tabular-nums flex items-center gap-4">
          <span>
            SPRS: <strong className="text-[#0F172A]">{posture.sprsScore}/110</strong>
          </span>
          <span>
            Readiness: <strong className="text-[#0F172A]">{posture.readinessPct}</strong> ({posture.verifiedWeight}/{posture.totalScopedWeight})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left queue */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden min-w-0">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
            Evidence Review Queue ({sortedQueue.length})
          </div>
          <div className="divide-y divide-slate-200 max-h-[560px] overflow-y-auto">
            {sortedQueue.map((ev) => {
              const active = ev.id === selectedItem?.id;
              const f = computeFreshness(ev.age_days, settings.freshnessWindowDays);
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(ev.id);
                    setFeedback(null);
                  }}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                    active ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#0F172A]">
                      {ev.id} &middot; {ev.rule_ids.join(', ')}
                    </span>
                    <StatusBadge label={ev.status} />
                  </div>
                  <p className="text-sm font-medium text-[#0F172A] mt-1 line-clamp-1">
                    {ev.title}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                    age {ev.age_days}d / {settings.freshnessWindowDays}d ({f.daysRemaining}d left)
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right inspector */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 min-w-0">
          {selectedItem && (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-[#0F766E]">
                    {selectedItem.id} &middot; {selectedItem.control_id} &middot;{' '}
                    {selectedItem.synthetic_label}
                  </p>
                  <h2 className="text-xl font-bold text-[#0F172A] mt-1">
                    {selectedItem.title}
                  </h2>
                </div>
                <StatusBadge label={selectedItem.status} />
              </div>

              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <dt className="text-slate-500">Collected Date</dt>
                  <dd className="font-mono font-semibold text-[#0F172A] mt-0.5">
                    {selectedItem.collected_date ?? <span className="text-[#BE123C]">null</span>}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Owner</dt>
                  <dd className="font-semibold text-[#0F172A] mt-0.5">
                    {selectedItem.owner_name ?? <span className="text-[#BE123C] font-mono">null</span>}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Evidence Age</dt>
                  <dd
                    className={`font-mono font-semibold tabular-nums mt-0.5 ${
                      selectedFreshness && selectedFreshness.daysRemaining < 0
                        ? 'text-[#BE123C]'
                        : 'text-[#0F172A]'
                    }`}
                  >
                    {selectedItem.age_days}d / {settings.freshnessWindowDays}d
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">SPRS Weight</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#0F172A] mt-0.5">
                    {selectedControl?.sprs_weight ?? 0}
                    {selectedControl?.is_knockout ? ' (KO)' : ''}
                  </dd>
                </div>
              </dl>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                <p className="text-xs font-semibold text-slate-700">Raw Evidence Snippet</p>
                <p className="text-xs font-mono text-slate-800 leading-relaxed">
                  {selectedItem.raw_snippet}
                </p>
                {selectedControl && (
                  <p className="text-[11px] text-slate-600 pt-2 border-t border-slate-200">
                    {RULE_MAP[selectedControl.rule_id]?.citation_text}
                  </p>
                )}
              </div>

              {selectedItem.warnings.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-[#B45309] space-y-1">
                  {selectedItem.warnings.map((w, idx) => (
                    <p key={idx} className="flex items-start gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </p>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleApprove}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    isStaleOrBlocked
                      ? 'bg-[#BE123C] text-white hover:bg-rose-800'
                      : 'bg-[#0F766E] text-white hover:bg-teal-800'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {isStaleOrBlocked ? 'Attempt Audit Approval' : 'Approve for Audit Package'}
                </button>
              </div>

              {selectedItem.status === 'Pending_Review' && (
                <div className="pt-4 border-t border-slate-200 space-y-2">
                  <label htmlFor="reject-reason" className="block text-xs font-semibold text-slate-700">
                    Optional Rejection Reason
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id="reject-reason"
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Missing key rotation timestamp..."
                      className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleReject}
                      className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
                    >
                      Reject as Gap
                    </button>
                  </div>
                </div>
              )}

              {feedback && (
                <div
                  role="alert"
                  className={`rounded-lg border p-4 text-sm space-y-1 ${
                    feedback.ok
                      ? 'bg-teal-50 border-teal-200 text-[#0F766E]'
                      : 'bg-rose-50 border-rose-200 text-[#BE123C]'
                  }`}
                >
                  <div className="flex items-start gap-2 font-semibold">
                    {feedback.ok ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{feedback.message}</span>
                  </div>
                  <p className="text-xs pl-6">
                    Audit entry recorded in{' '}
                    <Link to="/audit" className="underline font-medium">
                      /audit
                    </Link>
                    {feedback.ruleIds && feedback.ruleIds.length > 0
                      ? ` citing ${feedback.ruleIds.join(', ')}.`
                      : '.'}
                  </p>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
