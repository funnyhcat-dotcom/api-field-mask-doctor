const CHECKS = [
  { id: 'feature-scope', points: 8, message: 'Explains sparse fields, field masks, include, or expand feature scope.', test: t => /(sparse fields?|field mask|fields parameter|partial response|include|expand|projection)/i.test(t) },
  { id: 'syntax', points: 10, message: 'Documents exact query syntax.', test: t => /(fields=|field_mask=|fieldMask=|include=|expand=|select=|projection=)/i.test(t) && /(comma|dot notation|bracket|path|query parameter|parameter)/i.test(t) },
  { id: 'allowed-fields', points: 9, message: 'Lists allowed fields or explains discovery.', test: t => /(allowed fields|supported fields|field list|schema|OpenAPI|discover|whitelist|available fields)/i.test(t) },
  { id: 'nested-paths', points: 8, message: 'Explains nested field/path behavior.', test: t => /(nested|dot notation|customer\.email|address\.city|path|subfield|relationship)/i.test(t) },
  { id: 'defaults', points: 8, message: 'States default fields when no mask is provided.', test: t => /(default fields|by default|when fields is omitted|if omitted|default response|standard response)/i.test(t) },
  { id: 'required-fields', points: 7, message: 'Clarifies required/always-returned fields.', test: t => /(always returned|required field|id is always|mandatory|cannot exclude|minimum fields)/i.test(t) },
  { id: 'expand-include', points: 8, message: 'Explains include/expand relationship loading.', test: t => /(expand|include|relationship|embedded|related resource|join|hydrate)/i.test(t) },
  { id: 'validation-errors', points: 9, message: 'Shows invalid field/expand validation errors.', test: t => /(invalid_field|invalid field|invalid_expand|unsupported field|400|422|validation error|bad request)/i.test(t) },
  { id: 'performance', points: 7, message: 'Mentions performance/payload benefits and limits.', test: t => /(performance|payload size|bandwidth|latency|faster|smaller|limit|max|cost)/i.test(t) },
  { id: 'permissions', points: 6, message: 'Explains permission/sensitive field behavior.', test: t => /(permission|authorization|scope|sensitive|PII|secret|redacted|access denied|forbidden)/i.test(t) },
  { id: 'pagination-cache', points: 6, message: 'Mentions pagination/caching consistency.', test: t => /(pagination|cursor|page|cache|ETag|vary|consistent|same fields)/i.test(t) },
  { id: 'examples', points: 9, message: 'Includes concrete request and response examples.', test: t => /(curl|GET\s+\/|https?:\/\/|```json|```http)/i.test(t) && /(fields|include|expand|field_mask|response)/i.test(t) },
  { id: 'sdk-openapi', points: 5, message: 'Mentions SDK/OpenAPI/client behavior.', test: t => /(SDK|client|OpenAPI|generated|typescript|schema)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditFieldMaskDocs(markdown, options = {}) {
  const text = String(markdown || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const warnings = buildWarnings(text);
  return {
    score,
    minScore: options.minScore ?? 80,
    passed: score >= (options.minScore ?? 80),
    earned,
    possible,
    checks,
    warnings,
    recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id))
  };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(fields|field mask|projection)/i.test(text) && !/(allowed|supported|schema|invalid)/i.test(text)) warnings.push('Field-mask docs should list allowed fields or show invalid-field behavior.');
  if (/(expand|include)/i.test(text) && !/(limit|max|performance|depth|nested)/i.test(text)) warnings.push('Expand/include docs should mention depth/limit/performance behavior.');
  if (/cache|ETag/i.test(text) && !/(Vary|fields|query)/i.test(text)) warnings.push('Caching docs should explain whether field parameters affect cache keys.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'feature-scope': 'Explain whether the API supports sparse fields, field masks, include, expand, or projections.',
    syntax: 'Document exact query syntax such as fields=id,name or field_mask=customer.email.',
    'allowed-fields': 'List allowed fields or explain schema/OpenAPI discovery.',
    'nested-paths': 'Explain nested paths, dot notation, and relationship fields.',
    defaults: 'State default fields returned when no mask is provided.',
    'required-fields': 'Clarify fields that are always returned or cannot be excluded.',
    'expand-include': 'Explain include/expand behavior for related resources.',
    'validation-errors': 'Show invalid field/expand errors with status code and message.',
    performance: 'Mention payload/performance benefits and limits/depth caps.',
    permissions: 'Explain authorization behavior for sensitive or unavailable fields.',
    'pagination-cache': 'Tell users to keep fields consistent across pages and note cache behavior.',
    examples: 'Add curl plus JSON request/response examples.',
    'sdk-openapi': 'Mention SDK/OpenAPI/generated-client behavior for fields/expand.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-field-mask-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
