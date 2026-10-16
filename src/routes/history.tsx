import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy, Download, Trash2, ChevronDown, History as HistoryIcon, ShieldCheck } from "lucide-react";
import { loadHistory, deleteHistory, clearHistory, type HistoryItem } from "@/lib/history";
import { downloadTxt } from "@/lib/export";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — SmartSummarize AI" },
      { name: "description", content: "Revisit, copy, download or delete your recent summaries, stored privately in your browser." },
      { property: "og:title", content: "Summary History — SmartSummarize AI" },
      { property: "og:description", content: "Your recent summaries, saved locally in the browser." },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => setItems(loadHistory()), []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">History</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 text-success" /> Saved only in this browser — not synced to the cloud.
          </p>
        </div>
        {!!items?.length && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/5">
                <Trash2 className="size-4" /> Clear all
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear entire history?</AlertDialogTitle>
                <AlertDialogDescription>This permanently removes all {items.length} saved summaries from this browser.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => { clearHistory(); setItems([]); toast.success("History cleared"); }}>
                  Clear history
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {items && items.length === 0 && (
        <div className="surface mt-8 flex flex-col items-center gap-3 p-12 text-center">
          <HistoryIcon className="size-7 text-violet" />
          <p className="font-medium">No summaries yet</p>
          <p className="text-sm text-muted-foreground">Summaries you generate will show up here.</p>
          <Link to="/summarize" className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            Start Summarizing
          </Link>
        </div>
      )}

      <ul className="mt-8 space-y-3">
        {items?.map((it) => {
          const isOpen = open === it.id;
          return (
            <li key={it.id} className="surface overflow-hidden">
              <button onClick={() => setOpen(isOpen ? null : it.id)} className="flex w-full items-start gap-4 p-4 text-left hover:bg-muted" aria-expanded={isOpen}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-accent px-1.5 py-0.5 font-medium capitalize text-accent-foreground">{it.method}</span>
                    <span className="rounded bg-secondary px-1.5 py-0.5 font-medium capitalize">{it.length}</span>
                    <span className="text-muted-foreground">{new Date(it.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-medium">{it.source}</p>
                  {!isOpen && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{it.summary}</p>}
                </div>
                <ChevronDown className={`mt-1 size-4 shrink-0 transition ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && (
                <div className="border-t p-4">
                  <p className="whitespace-pre-line text-sm leading-relaxed">{it.summary}</p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {it.stats.originalWords} → {it.stats.summaryWords} words · {it.stats.compression}% compression · {(it.durationMs / 1000).toFixed(2)}s · {it.model}
                  </p>
                </div>
              )}
              <div className="flex gap-1 border-t bg-muted px-4 py-2">
                <Act icon={Copy} label="Copy" onClick={async () => { await navigator.clipboard.writeText(it.summary); toast.success("Copied"); }} />
                <Act icon={Download} label="Download" onClick={() => downloadTxt(it.summary, `summary-${it.id.slice(0, 6)}.txt`)} />
                <Act icon={Trash2} label="Delete" onClick={() => { deleteHistory(it.id); setItems(loadHistory()); }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Act({ icon: Icon, label, onClick }: { icon: typeof Copy; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:bg-background hover:text-foreground">
      <Icon className="size-3.5" /> {label}
    </button>
  );
}
