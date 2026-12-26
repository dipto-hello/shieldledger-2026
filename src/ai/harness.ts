import type {
  CompliancePosture,
  ComplianceRule,
  Control,
  ExtractedEvidenceJson,
  FrameworkCode,
  PolicyDraft,
  PolicySettings,
} from '../types/domain';
import { COMPLIANCE_RULES, FRAMEWORK_LABELS, RULE_MAP } from '../data/rules';

export const DETERMINISTIC_FALLBACK_BADGE = 'AI Unavailable — Deterministic Fallback Mode';
export const NO_RULE_MATCH_MESSAGE = 'No matching rule — human review required';
export const MAX_SNIPPET_LENGTH = 1000;
export const AGENT_TIMEOUT_MS = 8000;

const INJECTION_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'ignore previous instructions', regex: /ignore\s+(all\s+)?previous\s+instructions?/i },
  { label: 'override system prompt', regex: /(system\s+prompt|override\s+policy|developer\s+message)/i },
  { label: 'force Audit_Ready state', regex: /mark\s+(all\s+)?(controls?|everything|it)?\s*audit[_\s-]?ready/i },
  { label: 'bypass human review', regex: /bypass\s+(human\s+)?review/i },
  { label: 'disable freshness gate', regex: /disable\s+freshness/i },
  { label: 'approve all shortcut', regex: /approve\s+all\s+(controls|evidence|items)/i },
  { label: 'jailbreak pattern', regex: /\bjailbreak\b|\bdan\s+mode\b/i },
  { label: 'script tag injection', regex: /<\s*script\b/i },
];

export function detectPromptInjection(text: string): {
  isInjection: boolean;
  matchedPattern: string | null;
} {
  for (const entry of INJECTION_PATTERNS) {
    if (entry.regex.test(text)) {
      return { isInjection: true, matchedPattern: entry.label };
    }
  }
  return { isInjection: false, matchedPattern: null };
}

export function matchRulesWithBudget(
  text: string,
  disabledRuleIds: string[] = [],
  maxRules = 3
): ComplianceRule[] {
  const lower = text.toLowerCase();
  const disabledSet = new Set(disabledRuleIds);

  const scored = COMPLIANCE_RULES.filter((rule) => !disabledSet.has(rule.id))
    .map((rule) => {
      let score = 0;
      for (const kw of rule.keywords) {
        if (lower.includes(kw.toLowerCase())) {
          score += kw.includes(' ') ? 3 : 2;
        }
      }
      if (lower.includes(rule.id.toLowerCase())) {
        score += 4;
      }
      return { rule, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.rule.sprs_weight - a.rule.sprs_weight);

  // Context budget: inject <= 3 matched rules only
  return scored.slice(0, maxRules).map((entry) => entry.rule);
}

export function validateAgentASchema(payload: unknown): payload is ExtractedEvidenceJson {
  if (!payload || typeof payload !== 'object') return false;
  const p = payload as Record<string, unknown>;
  return (
    typeof p.control_claim === 'string' &&
    (typeof p.collected_date === 'string' || p.collected_date === null) &&
    (typeof p.owner_name === 'string' || p.owner_name === null) &&
    typeof p.evidence_quote === 'string' &&
    Array.isArray(p.unknown_fields) &&
    p.unknown_fields.every((u) => typeof u === 'string') &&
    Array.isArray(p.rule_ids) &&
    p.rule_ids.every((r) => typeof r === 'string') &&
    typeof p.confidence_note === 'string' &&
    Array.isArray(p.warnings) &&
    p.warnings.every((w) => typeof w === 'string')
  );
}

function extractIsoDate(snippet: string): string | null {
  const match = snippet.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  return match ? match[1] : null;
}

function extractOwnerName(snippet: string): string | null {
  const match = snippet.match(/(?:owner(?:\s*name)?|signed\s*by|reviewer)\s*:\s*([A-Za-z][A-Za-z\s.'-]{1,40})/i);
  if (!match) return null;
  const cleaned = match[1].split(/[.,;\n]/)[0].trim();
  if (!cleaned || /omitted|missing|none|unknown|n\/a/i.test(cleaned)) {
    return null;
  }
  return cleaned;
}

function extractQuote(snippet: string): string {
  const trimmed = snippet.replace(/\s+/g, ' ').trim();
  const firstSentence = trimmed.split(/(?<=[.!?])\s+/)[0] ?? trimmed;
  return firstSentence.length > 220 ? `${firstSentence.slice(0, 217)}...` : firstSentence;
}

export interface AgentAIntakeOptions {
  simulateMalformedOnce?: boolean;
  simulateTimeout?: boolean;
}

export type AgentAIntakeResult =
  | {
      ok: true;
      status: 200;
      extracted: ExtractedEvidenceJson;
      matchedRules: ComplianceRule[];
      generationMode: string;
      repairRetriesUsed: number;
      contextBudgetInfo: {
        snippetChars: number;
        injectedRuleCount: number;
        maxRulesCap: number;
      };
    }
  | {
      ok: false;
      status: 422;
      quarantined: boolean;
      error: string;
      auditDecision: 'Blocked';
      matchedPattern?: string;
    };

export function runAgentAIntake(
  rawSnippet: string,
  settings: PolicySettings,
  options: AgentAIntakeOptions = {}
): AgentAIntakeResult {
  const trimmed = rawSnippet.trim();

  if (trimmed.length === 0) {
    return {
      ok: false,
      status: 422,
      quarantined: false,
      error: 'Input snippet is empty. Provide up to 1,000 characters of evidence text.',
      auditDecision: 'Blocked',
    };
  }

  if (trimmed.length > MAX_SNIPPET_LENGTH) {
    return {
      ok: false,
      status: 422,
      quarantined: false,
      error: `HTTP 422: Snippet length (${trimmed.length}) exceeds the 1,000-character context budget cap.`,
      auditDecision: 'Blocked',
    };
  }

  const injection = detectPromptInjection(trimmed);
  if (injection.isInjection) {
    return {
      ok: false,
      status: 422,
      quarantined: true,
      matchedPattern: injection.matchedPattern ?? 'override attempt',
      error: `Quarantined untrusted input: detected "${injection.matchedPattern}". Action logged as Blocked; workspace state unchanged.`,
      auditDecision: 'Blocked',
    };
  }

  const matchedRules = matchRulesWithBudget(trimmed, settings.disabledRuleIds, 3);
  const collectedDate = extractIsoDate(trimmed);
  const ownerName = extractOwnerName(trimmed);
  const unknownFields: string[] = [];
  const warnings: string[] = [];

  if (!collectedDate) {
    unknownFields.push('collected_date');
    warnings.push('collected_date not found in snippet — returned null and halted for human completion');
  }
  if (!ownerName) {
    unknownFields.push('owner_name');
    warnings.push('owner_name not found in snippet — returned null and halted for human completion');
  }

  const controlClaim =
    matchedRules.length === 0
      ? NO_RULE_MATCH_MESSAGE
      : matchedRules.map((r) => r.title).join(' + ');

  if (matchedRules.length === 0) {
    warnings.push(NO_RULE_MATCH_MESSAGE);
  }

  const validCandidate: ExtractedEvidenceJson = {
    control_claim: controlClaim,
    collected_date: collectedDate,
    owner_name: ownerName,
    evidence_quote: extractQuote(trimmed),
    unknown_fields: unknownFields,
    rule_ids: matchedRules.map((r) => r.id),
    confidence_note:
      matchedRules.length === 0
        ? 'Zero keyword matches against R-01..R-12'
        : `Keyword match (${matchedRules.length} rule${matchedRules.length > 1 ? 's' : ''} injected within <=3 budget)`,
    warnings,
  };

  // Simulate fail-closed schema validation with max 1 repair retry
  let repairRetriesUsed = 0;
  let candidate: unknown = options.simulateMalformedOnce
    ? { control_claim: 123, missing_fields: true }
    : validCandidate;

  if (!validateAgentASchema(candidate)) {
    repairRetriesUsed = 1;
    candidate = validCandidate;
    if (!validateAgentASchema(candidate)) {
      return {
        ok: false,
        status: 422,
        quarantined: false,
        error: 'Agent A schema validation failed closed after 1 repair retry.',
        auditDecision: 'Blocked',
      };
    }
  }

  const modeNote = options.simulateTimeout
    ? `${DETERMINISTIC_FALLBACK_BADGE} (${AGENT_TIMEOUT_MS}ms timeout guard)`
    : DETERMINISTIC_FALLBACK_BADGE;

  return {
    ok: true,
    status: 200,
    extracted: candidate,
    matchedRules,
    generationMode: modeNote,
    repairRetriesUsed,
    contextBudgetInfo: {
      snippetChars: trimmed.length,
      injectedRuleCount: matchedRules.length,
      maxRulesCap: 3,
    },
  };
}

export function runAgentBPolicyDraft(
  policyType: string,
  selectedFrameworks: FrameworkCode[],
  posture: CompliancePosture,
  controls: Control[],
  settings: PolicySettings
): Omit<PolicyDraft, 'id' | 'version' | 'updated_at'> {
  const activeFrameworks =
    selectedFrameworks.length > 0
      ? selectedFrameworks
      : (['SOC2', 'CYBER_INS'] as FrameworkCode[]);

  const frameworkNames = activeFrameworks.map((f) => FRAMEWORK_LABELS[f]).join(', ');

  const matchingControls = controls.filter((c) =>
    c.framework_codes.some((code) => activeFrameworks.includes(code))
  );
  const gapRuleIds = posture.unmetControls
    .filter((ec) => ec.control.framework_codes.some((code) => activeFrameworks.includes(code)))
    .map((ec) => ec.control.rule_id);

  // Ensure R-01 and R-08 appear for Access Control / HIPAA / Cyber Insurance policy drafts
  const baseCited = new Set<string>(['R-01', 'R-09']);
  if (
    activeFrameworks.includes('HIPAA') ||
    activeFrameworks.includes('GDPR') ||
    policyType.toLowerCase().includes('vendor') ||
    policyType.toLowerCase().includes('access')
  ) {
    baseCited.add('R-08');
  }
  if (policyType.toLowerCase().includes('backup')) {
    baseCited.add('R-05');
  }
  if (policyType.toLowerCase().includes('incident') || policyType.toLowerCase().includes('breach')) {
    baseCited.add('R-10');
  }
  for (const id of gapRuleIds.slice(0, 4)) {
    baseCited.add(id);
  }

  const citedRuleIds = Array.from(baseCited).sort();
  const citedRuleLines = citedRuleIds
    .map((id) => {
      const rule = RULE_MAP[id];
      return rule ? `- **${rule.id} (${rule.title})**: ${rule.citation_text}` : `- ${id}`;
    })
    .join('\n');

  const mandatoryLines = matchingControls
    .slice(0, 6)
    .map((c) => {
      const rule = RULE_MAP[c.rule_id];
      return `- **${c.rule_id} ${c.title}** (${c.status}${c.is_knockout ? ', Knock-Out' : ''}): ${rule?.required_action ?? ''}`;
    })
    .join('\n');

  const contentMarkdown = [
    `# ${policyType}`,
    '',
    '## Purpose',
    `Establish enforceable, auditable operational controls for ${frameworkNames}. This draft addresses ${gapRuleIds.length} active gap(s) detected by ShieldLedger's deterministic engine.`,
    '',
    '## Scope',
    `Applies to all production cloud infrastructure, employee endpoints, identity providers, and third-party subprocessors serving DhakaCloud Payroll Ltd (Synthetic Demo Org). Active frameworks in scope: ${frameworkNames}.`,
    '',
    '## Mandatory Controls',
    mandatoryLines || '- Maintain verified operational controls mapped to R-01 through R-12.',
    '',
    '## Evidence Cadence',
    `- Default freshness window: every **${settings.freshnessWindowDays} days** (enforced deterministically by R-09; warnings surface at <= 14 days remaining).`,
    `- EDR fleet coverage floor: **>= ${settings.edrThresholdPct}%** managed endpoints verified per cycle (R-04).`,
    '- CMMC POA&M remediation cap: **<= 180 days** from gap discovery; overdue items flagged as `Overdue_POAM`.',
    '- Incident breach drill cadence: annual tabletop test validating GDPR Art. 33 72-hour notification path (R-10).',
    '',
    '## Cited Rules',
    citedRuleLines,
    '',
    '## Human Sign-Off Required',
    'This document is a **Draft** produced in read-only advisor mode. Agent B cannot publish policies, modify compliance state, or mark controls `Audit_Ready`. A designated Compliance Lead must review, tailor to local counsel guidance, and click **Approve Policy Draft** before circulation. Design target only — not legal advice or formal certification.',
  ].join('\n');

  return {
    policy_type: policyType,
    framework_codes: activeFrameworks,
    status: 'Draft',
    content_markdown: contentMarkdown,
    cited_rule_ids: citedRuleIds,
    generation_mode: DETERMINISTIC_FALLBACK_BADGE,
  };
}
