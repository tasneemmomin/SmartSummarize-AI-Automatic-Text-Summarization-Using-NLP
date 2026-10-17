import { splitSentences } from "./text-stats";

export type SummaryLength = "short" | "medium" | "detailed";

const STOPWORDS = new Set(
  "a an and are as at be been but by can could did do does for from had has have he her his i if in into is it its may me might my no not of on or our she should so than that the their them then there these they this those to was we were what when where which while who will with would you your also about after all any because before being between both each few more most other over same some such through under until up very just only own".split(
    " ",
  ),
);

export function normalize(sentence: string): string[] {
  return sentence
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^['-]+|['-]+$/g, ""))
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .map((w) => w.replace(/(ing|ed|ly|es|s)$/, "") || w);
}

/** Cosine similarity of term-frequency vectors. */
export function similarity(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const fa = new Map<string, number>();
  const fb = new Map<string, number>();
  for (const w of a) fa.set(w, (fa.get(w) ?? 0) + 1);
  for (const w of b) fb.set(w, (fb.get(w) ?? 0) + 1);
  let dot = 0;
  for (const [w, c] of fa) dot += c * (fb.get(w) ?? 0);
  if (dot === 0) return 0;
  const na = Math.sqrt([...fa.values()].reduce((s, v) => s + v * v, 0));
  const nb = Math.sqrt([...fb.values()].reduce((s, v) => s + v * v, 0));
  return dot / (na * nb);
}

/** PageRank over a weighted sentence graph. */
export function pagerank(matrix: number[][], damping = 0.85, iterations = 100, tol = 1e-6) {
  const n = matrix.length;
  const outSum = matrix.map((row) => row.reduce((s, v) => s + v, 0));
  let scores = new Array(n).fill(1 / n);
  for (let it = 0; it < iterations; it++) {
    const next = new Array(n).fill((1 - damping) / n);
    for (let j = 0; j < n; j++) {
      if (outSum[j] === 0) {
        for (let i = 0; i < n; i++) next[i] += (damping * scores[j]) / n;
        continue;
      }
      for (let i = 0; i < n; i++) {
        const w = matrix[j]![i]!;
        if (w) next[i] += (damping * scores[j] * w) / outSum[j]!;
      }
    }
    const delta = next.reduce((s, v, i) => s + Math.abs(v - scores[i]), 0);
    scores = next;
    if (delta < tol) break;
  }
  return scores;
}

export const LENGTH_RATIO: Record<SummaryLength, number> = {
  short: 0.15,
  medium: 0.3,
  detailed: 0.5,
};

export function targetSentenceCount(total: number, length: SummaryLength): number {
  const min = { short: 1, medium: 2, detailed: 3 }[length];
  return Math.min(total, Math.max(min, Math.round(total * LENGTH_RATIO[length])));
}

export interface ExtractiveResult {
  summary: string;
  selected: number[];
  scores: number[];
}

export function textRankSummarize(text: string, length: SummaryLength): ExtractiveResult {
  const sentences = splitSentences(text);
  if (sentences.length <= 1) return { summary: sentences.join(" "), selected: [0], scores: [1] };
  const tokens = sentences.map(normalize);
  const n = sentences.length;
  const matrix = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const s = similarity(tokens[i]!, tokens[j]!);
      matrix[i]![j] = s;
      matrix[j]![i] = s;
    }
  const scores = pagerank(matrix);
  const k = targetSentenceCount(n, length);
  const selected = scores
    .map((s, i) => ({ s, i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, k)
    .map((x) => x.i)
    .sort((a, b) => a - b); // restore original order
  return { summary: selected.map((i) => sentences[i]).join(" "), selected, scores };
}
