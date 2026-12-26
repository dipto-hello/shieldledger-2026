import { useEffect, useState, type FormEvent } from 'react';
import { Save, RotateCcw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import { COMPLIANCE_RULES } from '../data/rules';
import { inspectRawStorage } from '../lib/storage';
import { StatusBadge } from '../components/StatusBadge';

export function AdminPage() {
  const { settings, posture, resetVersion, saveSettings, resetDemoState } = useShieldLedger();

  const [freshnessInput, setFreshnessInput] = useState<string>(
    String(settings.freshnessWindowDays)
  );
  const [edrInput, setEdrInput] = useState<string>(String(settings.edrThresholdPct));
  const [disabledRules, setDisabledRules] = useState<string[]>([...settings.disabledRuleIds]);
  const [banner, setBanner] = useState<{ ok: boolean; message: string } | null>(null);

  // Sync local draft inputs whenever global settings reset (Save -> Modify -> Reset guarantee)
  useEffect(() => {
    setFreshnessInput(String(settings.freshnessWindowDays));
    setEdrInput(String(settings.edrThresholdPct));
    setDisabledRules([...settings.disabledRuleIds]);
  }, [settings, resetVersion]);

  const rawStorage = inspectRawStorage();

  const toggleRule = (ruleId: string) => {
    setDisabledRules((prev) =>
      prev.includes(ruleId) ? prev.filter((id) => id !== ruleId) : [...prev, ruleId]
    );
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const out = saveSettings({
      freshnessWindowDays: Number(freshnessInput),
      edrThresholdPct: Number(edrInput),
      disabledRuleIds: disabledRules,
    });
    setBanner({ ok: out.ok, message: out.message });
  };

  const handleReset = () => {
    resetDemoState();
    setFreshnessInput('90');
    setEdrInput('95');
    setDisabledRules([]);
    setBanner({
      ok: true,
      message: 'Demo state reset globally and local form inputs restored to 90d freshness, 95% EDR, 12/12 active rules.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Admin Policy &amp; Threshold Controls
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            F7: Saved policy settings persist in browser <code className="font-mono text-xs">localStorage</code> and recompute freshness counts globally.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-300 bg-rose-50 text-[#BE123C] text-sm font-semibold hover:bg-rose-100 transition-colors cursor-pointer self-start sm:self-center"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Demo State
        </button>
      </div>

      {/* Live Posture Impact Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Active Freshness Window</p>
          <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums mt-1">
            {settings.freshnessWindowDays}d
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Fresh Evidence</p>
          <p className="text-2xl font-extrabold text-[#0F766E] tabular-nums mt-1">
            {posture.freshCount}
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

      {banner && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm flex items-start gap-2.5 ${
            banner.ok
              ? 'bg-teal-50 border-teal-200 text-[#0F766E]'
              : 'bg-rose-50 border-rose-200 text-[#BE123C]'
          }`}
        >
          {banner.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div>
            <span>{banner.message}</span>{' '}
            <Link to="/audit" className="underline font-medium">
              View /audit log
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Threshold inputs */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-bold text-[#0F172A]">Global Thresholds</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
            <div>
              <label htmlFor="freshness-days" className="block text-xs font-semibold text-slate-700 mb-1">
                Freshness Window (days, 7–365)
              </label>
              <input
                id="freshness-days"
                type="number"
                min={7}
                max={365}
                value={freshnessInput}
                onChange={(e) => setFreshnessInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Lower from 90 to 60d to watch EV-103 (80d) and EV-108 (68d) flip to Stale_Expired.
              </p>
            </div>
            <div>
              <label htmlFor="edr-threshold" className="block text-xs font-semibold text-slate-700 mb-1">
                EDR Fleet Coverage Floor (%, 50–100)
              </label>
              <input
                id="edr-threshold"
                type="number"
                min={50}
                max={100}
                value={edrInput}
                onChange={(e) => setEdrInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                EV-102 reports 97% coverage. Raising floor to 98% triggers knock-out R-04 failure.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Policy
            </button>
            <span className="text-xs text-slate-500">
              Human gate #3: edits take effect globally only after clicking Save Policy.
            </span>
          </div>
        </section>

        {/* Rule toggles */}
        <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A]">
              Knowledge Base Rule Toggles (R-01 to R-12)
            </h2>
            <span className="font-mono text-xs text-slate-600 tabular-nums">
              {12 - disabledRules.length} / 12 enabled
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Rule</th>
                  <th className="py-3 px-4">Control Title</th>
                  <th className="py-3 px-4 whitespace-nowrap">Weight</th>
                  <th className="py-3 px-4 whitespace-nowrap">Type</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {COMPLIANCE_RULES.map((rule) => {
                  const enabled = !disabledRules.includes(rule.id);
                  return (
                    <tr key={rule.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F172A]">
                        {rule.id}
                      </td>
                      <td className="py-3 px-4 text-sm text-[#0F172A] min-w-[200px]">
                        {rule.title}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">
                        {rule.sprs_weight}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge
                          label={rule.is_knockout ? 'Knock-Out' : 'Standard'}
                          tone={rule.is_knockout ? 'crimson' : 'slate'}
                        />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enabled}
                            onChange={() => toggleRule(rule.id)}
                            className="accent-[#0F766E] w-4 h-4 rounded"
                          />
                          {enabled ? 'Enabled' : 'Disabled'}
                        </label>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </form>

      {/* LocalStorage Memory Inspector */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#0F172A]">Local Memory Inspector</h2>
          <span className="font-mono text-[11px] text-slate-500">
            Key: {rawStorage.key} ({rawStorage.persistedInBrowser ? 'localStorage' : 'in-memory fallback'})
          </span>
        </div>
        <pre className="text-xs font-mono bg-slate-900 text-slate-100 rounded-lg p-3.5 overflow-x-auto">
          {rawStorage.raw ?? 'null (using defaults: 90d freshness, 95% EDR, 12/12 active rules)'}
        </pre>
        <p className="text-[11px] text-slate-500">
          Only saved policy settings are persisted. Untrusted raw evidence snippets are never
          stored as instructions. Inspect or wipe at{' '}
          <Link to="/data" className="text-[#0F766E] hover:underline">
            /data
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
