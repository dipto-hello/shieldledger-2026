import { useState } from 'react';
import { Download, Trash2, Copy, Check, CheckCircle2 } from 'lucide-react';
import { useShieldLedger } from '../context/ShieldLedgerContext';
import schemaSql from '../../docs/schema.sql?raw';

const TABLES = [
  { name: 'frameworks', fields: 'id, code, display_name, enabled, target_bps, updated_at' },
  { name: 'controls', fields: 'id, rule_id (FK), title, framework_codes[], sprs_weight (1|3|5), is_knockout, status, owner_role, poam_days_open, updated_at' },
  { name: 'evidence_items', fields: 'id, control_id (FK), title, source_type, raw_snippet (<=1000), collected_date (ISO|null), owner_name (str|null), fingerprint_hash, age_days, status, extracted_json, rule_ids[], warnings[]' },
  { name: 'policy_drafts', fields: 'id, policy_type, framework_codes[], version, status (Draft|Approved), content_markdown, cited_rule_ids[], generation_mode, updated_at' },
  { name: 'audit_events', fields: 'id, timestamp, actor_role, action, target_id, rule_id, input_summary, decision, outcome (append-only)' },
];

export function DataPage() {
  const {
    frameworks,
    controls,
    evidenceItems,
    policyDrafts,
    auditEvents,
    settings,
    wipeLocalMemory,
    recordAuditEvent,
  } = useShieldLedger();
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      dataClassification: 'Synthetic Demo Data — zero real PII or secrets',
      settings,
      frameworks,
      controls,
      evidence_items: evidenceItems,
      policy_drafts: policyDrafts,
      audit_events: auditEvents,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'shieldledger-synthetic-export.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    recordAuditEvent({
      actor_role: 'Compliance_Lead',
      action: 'Synthetic JSON Exported',
      target_id: 'EXPORT',
      rule_id: 'R-09',
      input_summary: `Downloaded ${evidenceItems.length} synthetic evidence rows and ${auditEvents.length} audit events`,
      decision: 'Allowed',
      outcome: 'shieldledger-synthetic-export.json downloaded locally.',
    });
    setNotice('Downloaded shieldledger-synthetic-export.json.');
  };

  const handleWipe = () => {
    wipeLocalMemory();
    setNotice('Local browser storage wiped (shieldledger_policy_settings_v1 removed) and defaults restored.');
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(schemaSql);
    } catch {
      // ignore clipboard errors in headless browsers
    }
    setCopiedSql(true);
    window.setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Schema, Lineage, Residency &amp; Export
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            F10: Inspect the PostgreSQL + RLS blueprint (<code className="font-mono text-xs">docs/schema.sql</code>), trace evidence lineage, export synthetic JSON, or wipe persisted settings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Synthetic JSON
          </button>
          <button
            type="button"
            onClick={handleWipe}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-rose-300 bg-rose-50 text-[#BE123C] text-sm font-semibold hover:bg-rose-100 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Wipe Local Storage
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm text-[#0F766E] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Inline SVG Lineage Diagram */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Data Lineage Chain (keyed by <code className="font-mono text-sm">fingerprint_hash</code>)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Every evidence snippet moves through deterministic validation before human approval.
          </p>
        </div>
        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 920 130"
            className="w-full min-w-[680px] h-auto"
            role="img"
            aria-label="Data lineage from raw snippet to immutable audit event"
          >
            <defs>
              <marker
                id="lineage-arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E" />
              </marker>
            </defs>
            {[
              { x: 10, title: '1. Raw Snippet', sub: '<=1,000 chars', sub2: 'untrusted input' },
              { x: 196, title: '2. Agent A JSON', sub: 'read-only extract', sub2: 'null unknowns' },
              { x: 382, title: '3. Validator', sub: 'fingerprint_hash', sub2: 'R-01..R-12 & 90d' },
              { x: 568, title: '4. Human Gate', sub: 'explicit click', sub2: 'Audit_Ready only' },
              { x: 754, title: '5. Audit Event', sub: 'append-only log', sub2: '365d target' },
            ].map((node, i) => (
              <g key={node.title}>
                <rect
                  x={node.x}
                  y={20}
                  width={156}
                  height={88}
                  rx={10}
                  fill={i === 3 ? '#F0FDFA' : '#FFFFFF'}
                  stroke={i === 3 ? '#0F766E' : '#CBD5E1'}
                  strokeWidth={i === 3 ? 2 : 1.5}
                />
                <text x={node.x + 14} y={48} fontSize="13" fontWeight="700" fill="#0F172A">
                  {node.title}
                </text>
                <text x={node.x + 14} y={70} fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#0F766E">
                  {node.sub}
                </text>
                <text x={node.x + 14} y={90} fontSize="11" fill="#475569">
                  {node.sub2}
                </text>
                {i < 4 && (
                  <line
                    x1={node.x + 156}
                    y1={64}
                    x2={node.x + 184}
                    y2={64}
                    stroke="#0F766E"
                    strokeWidth="2"
                    markerEnd="url(#lineage-arrow)"
                  />
                )}
              </g>
            ))}
          </svg>
        </div>
      </section>

      {/* Provenance, Sovereignty & Retention */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h2 className="text-base font-bold text-[#0F172A]">Logical Schema (5 Tables)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-2.5 px-4 whitespace-nowrap">Table</th>
                  <th className="py-2.5 px-4">Columns</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {TABLES.map((t) => (
                  <tr key={t.name} className="align-top">
                    <td className="py-2.5 px-4 font-mono font-semibold text-[#0F766E] whitespace-nowrap">
                      {t.name}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-slate-700 leading-relaxed">
                      {t.fields}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3 min-w-0">
          <h2 className="text-base font-bold text-[#0F172A]">Provenance, Residency &amp; Retention</h2>
          <dl className="space-y-3 text-xs">
            <div className="border-b border-slate-100 pb-2.5">
              <dt className="font-semibold text-[#0F172A]">Provenance</dt>
              <dd className="text-slate-600 mt-0.5">
                100% synthetic records for DhakaCloud Payroll Ltd. Zero real PII, NIDs, SSNs, medical records, or keys.
              </dd>
            </div>
            <div className="border-b border-slate-100 pb-2.5">
              <dt className="font-semibold text-[#0F172A]">Residency &amp; Sovereignty</dt>
              <dd className="text-slate-600 mt-0.5">
                Demo runs locally in browser <code className="font-mono">localStorage</code>. Planned production region is configurable/unknown per tenant (<code className="font-mono">us-east-1</code>, <code className="font-mono">eu-central-1</code>, <code className="font-mono">eu-west-2</code>).
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0F172A]">Retention Policy</dt>
              <dd className="text-slate-600 mt-0.5">
                Browser demo persists policy thresholds only until wiped. Production target enforces 365-day immutable append-only audit log retention via DB trigger.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* docs/schema.sql viewer */}
      <section className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#0F172A] font-mono">docs/schema.sql (PostgreSQL + RLS Blueprint)</h2>
          <button
            type="button"
            onClick={handleCopySql}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-[#0F172A] hover:bg-slate-50 cursor-pointer"
          >
            {copiedSql ? <Check className="w-3.5 h-3.5 text-[#0F766E]" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedSql ? 'Copied' : 'Copy SQL'}
          </button>
        </div>
        <pre className="text-[11px] font-mono bg-slate-900 text-slate-100 p-4 overflow-x-auto max-h-[420px] leading-relaxed">
          {schemaSql}
        </pre>
      </section>
    </div>
  );
}
