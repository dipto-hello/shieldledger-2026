import { useMemo, useState } from 'react';
import { FileText, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { AppSubNav } from '../components/AppSubNav';
import { StatusBadge } from '../components/StatusBadge';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import { FRAMEWORK_LABELS } from '../data/rules';
import type { FrameworkCode } from '../types/domain';

const ALL_FRAMEWORKS: FrameworkCode[] = [
  'SOC2',
  'ISO27001',
  'HIPAA',
  'GDPR',
  'CMMC',
  'CYBER_INS',
];

const POLICY_TYPES = [
  'Access Control Policy',
  'Backup & Recovery Policy',
  'Incident Response & 72h Breach Policy',
  'Vendor BAA & DPA Policy',
];

export function AppPoliciesPage() {
  const { posture, policyDrafts, generatePolicyDraft, approvePolicyDraft } = useShieldLedger();
  const [selectedFrameworks, setSelectedFrameworks] = useState<FrameworkCode[]>([
    'SOC2',
    'CYBER_INS',
  ]);
  const [policyType, setPolicyType] = useState<string>(POLICY_TYPES[0]);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const toggleFrameworkSelection = (code: FrameworkCode) => {
    setSelectedFrameworks((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((f) => f !== code)
          : prev
        : [...prev, code]
    );
  };

  const applyHipaaCyberFilter = () => {
    setSelectedFrameworks(['HIPAA', 'CYBER_INS']);
    setPolicyType('Access Control Policy');
    setNotice('Filtered live gap count to HIPAA + Cyber Insurance.');
  };

  const filteredGaps = useMemo(
    () =>
      posture.unmetControls.filter((ec) =>
        ec.control.framework_codes.some((code) => selectedFrameworks.includes(code))
      ),
    [posture.unmetControls, selectedFrameworks]
  );

  const handleGenerate = () => {
    const draft = generatePolicyDraft(policyType, selectedFrameworks);
    setActiveDraftId(draft.id);
    setNotice(`Generated ${draft.id} (${draft.policy_type}) in Draft mode citing ${draft.cited_rule_ids.join(', ')}.`);
  };

  const handleApproveDraft = (draftId: string) => {
    const out = approvePolicyDraft(draftId);
    setNotice(out.message);
  };

  const activeDraft =
    policyDrafts.find((d) => d.id === activeDraftId) ?? policyDrafts[0] ?? null;

  return (
    <div>
      <AppSubNav />

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          Framework Filter &amp; Agent B Policy Drafter
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          F6: Filter live gaps by framework combination and generate rule-cited policy drafts in
          read-only advisor mode. Human sign-off required before approval.
        </p>
      </div>

      {/* Filter & generator bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#0F172A]">Scope Frameworks</h2>
            <p className="text-xs text-slate-500">
              Live gap count updates automatically from workspace control states.
            </p>
          </div>
          <button
            type="button"
            onClick={applyHipaaCyberFilter}
            className="px-3.5 py-2 rounded-lg border border-teal-300 bg-teal-50 text-[#0F766E] text-xs font-semibold hover:bg-teal-100 cursor-pointer"
          >
            HIPAA + Cyber Insurance
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {ALL_FRAMEWORKS.map((code) => {
            const checked = selectedFrameworks.includes(code);
            return (
              <label
                key={code}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                  checked
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleFrameworkSelection(code)}
                  className="sr-only"
                />
                {FRAMEWORK_LABELS[code]}
              </label>
            );
          })}
        </div>

        {/* Live gap readout */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">Live Gap Count for Selected Scope</p>
            <p className="text-xl font-extrabold text-[#0F172A] tabular-nums">
              {filteredGaps.length} active gap{filteredGaps.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {filteredGaps.map((g) => (
              <span
                key={g.control.id}
                className="font-mono text-[11px] px-2 py-0.5 rounded bg-rose-50 text-[#BE123C] border border-rose-200"
              >
                {g.control.rule_id}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end gap-3 pt-1">
          <div className="flex-1 min-w-0">
            <label htmlFor="policy-type" className="block text-xs font-semibold text-slate-700 mb-1">
              Policy Template
            </label>
            <select
              id="policy-type"
              value={policyType}
              onChange={(e) => setPolicyType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {POLICY_TYPES.map((pt) => (
                <option key={pt} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <FileText className="w-4 h-4" />
            Generate {policyType}
          </button>
        </div>

        {notice && (
          <p className="text-xs text-[#0F766E] bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
            {notice}
          </p>
        )}
      </section>

      {/* Draft viewer */}
      {activeDraft ? (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <p className="font-mono text-xs text-slate-500">
                {activeDraft.id} &middot; v{activeDraft.version} &middot;{' '}
                {activeDraft.framework_codes.join(' + ')}
              </p>
              <h2 className="text-xl font-bold text-[#0F172A] mt-0.5">
                {activeDraft.policy_type}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={activeDraft.generation_mode} tone="amber" />
              <StatusBadge label={activeDraft.status} />
            </div>
          </div>

          {activeDraft.status === 'Draft' ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#B45309]">
              <div className="flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Human Sign-Off Required:</strong> Agent B cannot publish policies or mark
                  controls Audit_Ready. Review cited rules below before approving.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleApproveDraft(activeDraft.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F766E] text-white font-semibold hover:bg-teal-800 cursor-pointer shrink-0 self-start sm:self-center"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Approve Policy Draft
              </button>
            </div>
          ) : (
            <div className="rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs text-[#0F766E] font-medium">
              Approved with human Compliance Lead sign-off.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 font-medium">Cited rules:</span>
            {activeDraft.cited_rule_ids.map((id) => (
              <span
                key={id}
                className="font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-[#0F766E] border border-teal-200"
              >
                {id}
              </span>
            ))}
          </div>

          <pre className="text-xs sm:text-sm font-mono whitespace-pre-wrap bg-slate-50 border border-slate-200 rounded-lg p-4 sm:p-5 text-slate-800 leading-relaxed overflow-x-auto">
            {activeDraft.content_markdown}
          </pre>
        </section>
      ) : (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
          Select frameworks above (e.g. click <strong>HIPAA + Cyber Insurance</strong>) and click{' '}
          <strong>Generate Access Control Policy</strong> to inspect a rule-cited draft.
        </div>
      )}
    </div>
  );
}
