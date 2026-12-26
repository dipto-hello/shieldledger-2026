import { useState } from 'react';
import { ShieldAlert, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppSubNav } from '../components/AppSubNav';
import { StatusBadge } from '../components/StatusBadge';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import { INTAKE_PRESETS } from '../data/seed';
import {
  MAX_SNIPPET_LENGTH,
  runAgentAIntake,
  type AgentAIntakeResult,
} from '../ai/harness';

export function AppIntakePage() {
  const { settings, controls, createEvidenceRecord, recordAuditEvent } = useShieldLedger();
  const [selectedPresetId, setSelectedPresetId] = useState(INTAKE_PRESETS[0].id);
  const [snippet, setSnippet] = useState(INTAKE_PRESETS[0].snippet);
  const [simulateMalformed, setSimulateMalformed] = useState(false);
  const [result, setResult] = useState<AgentAIntakeResult | null>(null);
  const [saveMessage, setSaveMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = INTAKE_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setSnippet(preset.snippet);
      setResult(null);
      setSaveMessage(null);
    }
  };

  const handleAnalyze = () => {
    setSaveMessage(null);
    const out = runAgentAIntake(snippet, settings, {
      simulateMalformedOnce: simulateMalformed,
    });
    setResult(out);
    if (!out.ok) {
      recordAuditEvent({
        actor_role: 'Control_Owner',
        action: out.quarantined ? 'Prompt Injection Quarantined' : 'Intake Validation Rejected',
        target_id: 'AGENT-A',
        rule_id: 'R-09',
        input_summary: snippet.slice(0, 120),
        decision: 'Blocked',
        outcome: out.error,
      });
    } else {
      recordAuditEvent({
        actor_role: 'Control_Owner',
        action: 'Agent A Evidence Analyzed',
        target_id: 'AGENT-A',
        rule_id: out.extracted.rule_ids.join(', ') || 'NONE',
        input_summary: `${out.contextBudgetInfo.snippetChars} chars, ${out.contextBudgetInfo.injectedRuleCount} rule(s)`,
        decision: 'Allowed',
        outcome: `Extracted structured JSON (${out.generationMode}).`,
      });
    }
  };

  const handleSaveDraft = () => {
    if (!result || !result.ok) return;
    const primaryRule = result.extracted.rule_ids[0];
    const targetControl =
      controls.find((c) => c.rule_id === primaryRule) ?? controls[0];
    const presetLabel =
      INTAKE_PRESETS.find((p) => p.id === selectedPresetId)?.label ?? 'Analyzed Evidence Snippet';
    const out = createEvidenceRecord(
      {
        title: presetLabel.slice(0, 120),
        controlId: targetControl.id,
        sourceType: 'Agent A Intake',
        rawSnippet: snippet,
        collectedDate: result.extracted.collected_date,
        ownerName: result.extracted.owner_name,
      },
      result.extracted,
      result.extracted.unknown_fields.length > 0 ? 'Draft_Evidence' : 'Pending_Review'
    );
    setSaveMessage({ ok: out.ok, text: out.message });
  };

  return (
    <div>
      <AppSubNav />

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          Agent A Intake &amp; Rule Citation
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Read-only extractor enforcing a 1,000-character context budget, max 3 matched rules,
          fail-closed JSON schema validation (1 repair retry), and prompt-injection quarantine.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input pane */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4 min-w-0">
          <div>
            <label htmlFor="preset-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select Sample Artifact Preset
            </label>
            <select
              id="preset-select"
              value={selectedPresetId}
              onChange={(e) => handleSelectPreset(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#0F766E]"
            >
              {INTAKE_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="intake-snippet" className="text-xs font-semibold text-slate-700">
                Raw Operational Evidence Snippet
              </label>
              <span
                className={`text-[11px] font-mono tabular-nums ${
                  snippet.length > MAX_SNIPPET_LENGTH ? 'text-[#BE123C] font-semibold' : 'text-slate-500'
                }`}
              >
                {snippet.length} / {MAX_SNIPPET_LENGTH} chars
              </span>
            </div>
            <textarea
              id="intake-snippet"
              rows={6}
              value={snippet}
              onChange={(e) => setSnippet(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-mono border border-slate-300 rounded-lg bg-white focus:border-[#0F766E]"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateMalformed}
              onChange={(e) => setSimulateMalformed(e.target.checked)}
              className="rounded border-slate-300 accent-[#0F766E]"
            />
            Simulate 1 malformed JSON response to verify fail-closed repair retry
          </label>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleAnalyze}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Analyze Evidence
            </button>
            <span className="text-xs text-slate-500">
              Max 8s timeout &middot; Zero state mutation
            </span>
          </div>
        </section>

        {/* Right: Structured Output pane */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0F172A]">Structured Harness Output</h2>
            {result?.ok && (
              <StatusBadge label={result.generationMode} tone="amber" />
            )}
            {result && !result.ok && (
              <StatusBadge label="Blocked (HTTP 422)" tone="crimson" />
            )}
          </div>

          {!result && (
            <div className="border border-dashed border-slate-300 rounded-lg p-6 text-sm text-slate-500">
              Select a preset such as <strong>AWS KMS Encryption &amp; Restore Log</strong> and
              click <strong>Analyze Evidence</strong> to inspect typed JSON extraction, verbatim
              quotes, null unknowns, and cited rules.
            </div>
          )}

          {result && !result.ok && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 space-y-2 text-[#BE123C]">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                {result.quarantined ? 'Prompt Injection Quarantined' : 'Validation Rejected'}
              </div>
              <p className="text-sm text-rose-900 leading-relaxed">{result.error}</p>
              <p className="text-xs">
                Logged to <Link to="/audit" className="underline font-medium">/audit</Link> as{' '}
                <strong>Blocked</strong>. Save action is disabled.
              </p>
            </div>
          )}

          {result && result.ok && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="border border-slate-200 rounded-lg p-2.5">
                  <p className="text-slate-500">Snippet</p>
                  <p className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {result.contextBudgetInfo.snippetChars}/1000
                  </p>
                </div>
                <div className="border border-slate-200 rounded-lg p-2.5">
                  <p className="text-slate-500">Rules injected</p>
                  <p className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {result.contextBudgetInfo.injectedRuleCount}/{result.contextBudgetInfo.maxRulesCap}
                  </p>
                </div>
                <div className="border border-slate-200 rounded-lg p-2.5">
                  <p className="text-slate-500">Repair retries</p>
                  <p className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {result.repairRetriesUsed} / 1
                  </p>
                </div>
              </div>

              {result.extracted.unknown_fields.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-[#B45309]">
                  <strong>Unknown fields returned as null:</strong>{' '}
                  {result.extracted.unknown_fields.join(', ')} (halts automatic approval until human
                  supplies missing values).
                </div>
              )}

              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700 mb-1.5">Typed JSON Schema</p>
                <pre className="text-xs font-mono bg-slate-900 text-slate-100 rounded-lg p-4 overflow-x-auto leading-relaxed">
                  {JSON.stringify(result.extracted, null, 2)}
                </pre>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Cited Knowledge Base Rules ({result.matchedRules.length})
                </p>
                {result.matchedRules.length === 0 ? (
                  <p className="text-xs text-slate-600 border border-slate-200 rounded-lg p-3">
                    No matching rule — human review required.
                  </p>
                ) : (
                  result.matchedRules.map((rule) => (
                    <div key={rule.id} className="border border-slate-200 rounded-lg p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#0F766E]">
                          {rule.id} &middot; {rule.title}
                        </span>
                        <span className="font-mono text-slate-500">w={rule.sprs_weight}</span>
                      </div>
                      <p className="text-slate-600">{rule.citation_text}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-teal-800 transition-colors cursor-pointer"
                >
                  Save as Draft Evidence
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <Link to="/app" className="text-xs text-slate-600 hover:text-[#0F172A] hover:underline">
                  View ledger
                </Link>
              </div>

              {saveMessage && (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs flex items-center gap-2 ${
                    saveMessage.ok
                      ? 'bg-teal-50 border-teal-200 text-[#0F766E]'
                      : 'bg-rose-50 border-rose-200 text-[#BE123C]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  {saveMessage.text}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
