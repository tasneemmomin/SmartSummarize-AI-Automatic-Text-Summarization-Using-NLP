import type { SummaryStats } from "./text-stats";

export interface HistoryItem {
  id: string;
  createdAt: number;
  method: "extractive" | "abstractive";
  length: string;
  model: string;
  summary: string;
  inputPreview: string;
  source: string;
  durationMs: number;
  stats: SummaryStats;
}

const KEY = "smartsummarize.history.v1";
const LIMIT = 50;

export function loadHistory(): HistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}
function save(items: HistoryItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items.slice(0, LIMIT)));
}
export function addHistory(item: HistoryItem) {
  save([item, ...loadHistory()]);
}
export function deleteHistory(id: string) {
  save(loadHistory().filter((i) => i.id !== id));
}
export function clearHistory() {
  localStorage.removeItem(KEY);
}
