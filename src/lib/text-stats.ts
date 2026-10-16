export function splitSentences(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  // Split on . ! ? followed by space + capital/quote/digit; avoid common abbreviations.
  const abbrev = /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|e\.g|i\.e|Fig|No|U\.S)\.$/i;
  const parts: string[] = [];
  let buf = "";
  const tokens = clean.split(/(?<=[.!?]["')\]]?)\s+(?=["'(\[]?[A-Z0-9])/);
  for (const t of tokens) {
    buf = buf ? `${buf} ${t}` : t;
    if (!abbrev.test(buf)) {
      parts.push(buf.trim());
      buf = "";
    }
  }
  if (buf.trim()) parts.push(buf.trim());
  return parts.filter((s) => s.length > 0);
}

export function countWords(text: string): number {
  const m = text.trim().match(/\S+/g);
  return m ? m.length : 0;
}

export interface SummaryStats {
  originalWords: number;
  summaryWords: number;
  originalSentences: number;
  summarySentences: number;
  compression: number; // percent reduction
}

export function computeStats(original: string, summary: string): SummaryStats {
  const originalWords = countWords(original);
  const summaryWords = countWords(summary);
  return {
    originalWords,
    summaryWords,
    originalSentences: splitSentences(original).length,
    summarySentences: splitSentences(summary).length,
    compression:
      originalWords === 0 ? 0 : Math.max(0, Math.round((1 - summaryWords / originalWords) * 100)),
  };
}
