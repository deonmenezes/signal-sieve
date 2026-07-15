const STOP_WORDS = new Set([
  'about', 'after', 'again', 'also', 'because', 'before', 'being', 'from', 'have', 'into',
  'just', 'should', 'that', 'their', 'there', 'these', 'they', 'this', 'those', 'with', 'would',
  'your', 'what', 'when', 'where', 'which', 'while', 'will', 'the', 'and', 'for', 'are', 'but'
]);

const NOISE_PATTERNS = [
  /^(debug|trace|verbose)\b/i,
  /^\s*at\s+\S+\s+\(.+\)$/,
  /^(generated|updated|last modified)[:\s]/i,
  /^[-=_*]{5,}$/
];

const DECISION_PATTERNS = [
  /\b(must|never|required|constraint|acceptance criteria)\b/i,
  /\b(error|failed|failure|exception|root cause)\b/i,
  /\b(decided|decision|goal|expected|actual)\b/i
];

export function extractTerms(task) {
  return [...new Set((task.toLowerCase().match(/[a-z0-9][a-z0-9_-]{2,}/g) || [])
    .filter((term) => !STOP_WORDS.has(term)))];
}

export function splitContext(context) {
  const normalized = context.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const paragraphs = normalized.split(/\n\s*\n+/).map((part) => part.trim()).filter(Boolean);
  if (paragraphs.length > 1) return paragraphs;

  const lines = normalized.split('\n').filter((line) => line.trim());
  if (lines.length <= 6) return [normalized];

  const blocks = [];
  for (let index = 0; index < lines.length; index += 5) blocks.push(lines.slice(index, index + 5).join('\n'));
  return blocks;
}

export function estimateTokens(text) {
  return Math.max(1, Math.ceil(text.length / 4));
}

function occurrences(text, term) {
  return text.toLowerCase().split(term).length - 1;
}

export function scoreBlock(text, terms, index, total) {
  const lines = text.split('\n');
  const lower = text.toLowerCase();
  const matchingTerms = terms.filter((term) => lower.includes(term));
  const termHits = matchingTerms.reduce((sum, term) => sum + occurrences(text, term), 0);
  const decisionHits = DECISION_PATTERNS.filter((pattern) => pattern.test(text)).length;
  const noiseLines = lines.filter((line) => NOISE_PATTERNS.some((pattern) => pattern.test(line))).length;
  const duplicateLines = lines.length - new Set(lines.map((line) => line.trim())).size;

  let score = 18;
  score += Math.min(48, matchingTerms.length * 14 + termHits * 3);
  score += decisionHits * 9;
  if (index === 0) score += 5;
  if (total > 1 && index === total - 1) score += 3;
  score -= noiseLines * 9;
  score -= duplicateLines * 7;
  if (text.length > 1800) score -= 8;
  score = Math.max(0, Math.min(100, score));

  let lane = score >= 52 ? 'keep' : score >= 24 ? 'cache' : 'evict';
  if (!terms.length && decisionHits > 0) lane = 'keep';

  const reasons = [];
  if (matchingTerms.length) reasons.push(`Matches ${matchingTerms.slice(0, 3).join(', ')}`);
  if (decisionHits) reasons.push('Contains a constraint, decision, or failure cue');
  if (noiseLines) reasons.push(`${noiseLines} likely diagnostic-noise line${noiseLines > 1 ? 's' : ''}`);
  if (duplicateLines) reasons.push('Repeats lines already in this block');
  if (!reasons.length) reasons.push(lane === 'cache' ? 'Useful background; no direct task match' : 'Low task overlap');

  return { score, lane, reasons, matchingTerms };
}

export function analyzeContext(task, context) {
  const terms = extractTerms(task);
  const parts = splitContext(context);
  return parts.map((text, index) => ({
    id: `block-${index + 1}`,
    text,
    tokens: estimateTokens(text),
    ...scoreBlock(text, terms, index, parts.length)
  }));
}

export function summarize(blocks) {
  const lanes = { keep: 0, cache: 0, evict: 0 };
  const tokens = { all: 0, keep: 0 };
  for (const block of blocks) {
    lanes[block.lane] += 1;
    tokens.all += block.tokens;
    if (block.lane === 'keep') tokens.keep += block.tokens;
  }
  const reduction = tokens.all ? Math.round((1 - tokens.keep / tokens.all) * 100) : 0;
  return { lanes, tokens, reduction };
}

export function buildExport(task, blocks) {
  const kept = blocks.filter((block) => block.lane === 'keep');
  return [
    '# Working set', '', `Task: ${task.trim()}`, '',
    ...kept.flatMap((block, index) => [`## Context ${index + 1}`, '', block.text, '']),
    '---', `Signal Sieve kept ${kept.length} of ${blocks.length} blocks. Review before use.`
  ].join('\n');
}
