import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  Upload,
  X,
  Loader2,
  Copy,
  Download,
  RefreshCw,
  FileText,
  Network,
  Wand2,
  Sparkles,
  AlertCircle,
  Info,
} from "lucide-react";
import { textRankSummarize, type SummaryLength } from "@/lib/textrank";
import { computeStats, countWords, type SummaryStats } from "@/lib/text-stats";
import { extractText, ACCEPT, DocumentError } from "@/lib/document-parser";
import { abstractiveSummarize } from "@/lib/summarize.functions";
import { addHistory } from "@/lib/history";
import { downloadTxt, downloadPdf } from "@/lib/export";
import { SAMPLES } from "@/lib/samples";

export const Route = createFileRoute("/summarize")({
  head: () => ({
    meta: [
      { title: "Summarizer — SmartSummarize AI" },
      { name: "description", content: "Paste text or upload a TXT, PDF or DOCX file and generate an extractive or abstractive summary." },
      { property: "og:title", content: "Summarizer — SmartSummarize AI" },
      { property: "og:description", content: "Generate TextRank or transformer summaries with real statistics." },
    ],
  }),
  component: Summarizer,
});

type Method = "extractive" | "abstractive";
const MAX_WORDS = 10000;
const MIN_WORDS = 30;

interface Result {
  summary: string;
  stats: SummaryStats;
  method: Method;
  length: SummaryLength;
  model: string;
  durationMs: number;
}

function Summarizer() {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [method, setMethod] = useState<Method>("extractive");
  const [length, setLength] = useState<SummaryLength>("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abstractive = useServerFn(abstractiveSummarize);

  const words = countWords(text);

  async function handleFile(file: File) {
    setFileError(null);
    setParsing(true);
    try {
      const t = await extractText(file);
      setText(t);
      setFileName(file.name);
      toast.success(`Extracted ${countWords(t).toLocaleString()} words from ${file.name}`);
    } catch (e) {
      setFileError(e instanceof DocumentError ? e.message : "Could not read this file.");
      setFileName(null);
    } finally {
      setParsing(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function reset() {
    setText("");
    setFileName(null);
    setFileError(null);
    setResult(null);
    setError(null);
  }

  async function generate() {
    if (loading) return;
    setError(null);
    if (words < MIN_WORDS) return setError(`Please enter at least ${MIN_WORDS} words (currently ${words}).`);
    if (words > MAX_WORDS) return setError(`Text is too long — maximum ${MAX_WORDS.toLocaleString()} words.`);
    setLoading(true);
    const start = performance.now();
    try {
      let summary: string;
      let model: string;
      if (method === "extractive") {
        summary = textRankSummarize(text, length).summary;
        model = "TextRank (cosine similarity + PageRank)";
      } else {
        const res = await abstractive({ data: { text, length } });
        if (!res.ok) throw new Error(res.error);
        summary = res.summary;
        model = res.model;
      }
      const durationMs = Math.round(performance.now() - start);
      const r: Result = { summary, stats: computeStats(text, summary), method, length, model, durationMs };
      setResult(r);
      addHistory({
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        method,
        length,
        model,
        summary,
        durationMs,
        stats: r.stats,
        source: fileName ?? "Pasted text",
        inputPreview: text.slice(0, 200),
      });
    } catch (e) {
      setError(
        e instanceof Error
          ? `${e.message}${method === "abstractive" ? " You can still use Extractive mode." : ""}`
          : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    if (!result) return;
    await navigator.clipboard.writeText(result.summary);
    toast.success("Summary copied");
  }

  const meta = result
    ? `${result.method} · ${result.length} · ${result.model} · ${new Date().toLocaleString()}`
    : "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Summarizer</h1>
        <p className="mt-1 text-sm text-muted-foreground">Paste text or upload a document, choose a method, and generate.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* INPUT */}
        <section className="surface flex flex-col" aria-label="Input">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Input text</h2>
            <div className="flex items-center gap-2">
              <select
                aria-label="Load sample text"
                className="h-8 rounded-md border bg-background px-2 text-xs"
                value=""
                onChange={(e) => {
                  const s = SAMPLES[Number(e.target.value)];
                  if (s) {
                    setText(s.text);
                    setFileName(null);
                    setFileError(null);
                  }
                }}
              >
                <option value="">Sample text…</option>
                {SAMPLES.map((s, i) => (
                  <option key={s.label} value={i}>{s.label}</option>
                ))}
              </select>
              <button
                onClick={reset}
                disabled={!text && !result}
                className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-40"
              >
                <X className="size-3.5" /> Clear
              </button>
            </div>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type your article, paper, or notes here…"
            className="min-h-[320px] flex-1 resize-y bg-transparent p-4 text-sm leading-relaxed outline-none placeholder:text-muted-foreground"
            aria-label="Text to summarize"
          />
          <div className="flex justify-between border-t px-4 py-2 text-xs text-muted-foreground">
            <span className={words > MAX_WORDS ? "text-destructive" : ""}>
              {words.toLocaleString()} words · {text.length.toLocaleString()} characters
            </span>
            <span>Max {MAX_WORDS.toLocaleString()} words</span>
          </div>

          <div className="p-4 pt-0">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const f = e.dataTransfer.files[0];
                if (f) handleFile(f);
              }}
              className={`mt-4 flex flex-col items-center gap-2 rounded-lg border-2 border-dashed p-5 text-center transition ${
                dragging ? "border-violet bg-violet-soft" : "border-border"
              }`}
            >
              {parsing ? (
                <Loader2 className="size-5 animate-spin text-violet" />
              ) : (
                <Upload className="size-5 text-muted-foreground" />
              )}
              <p className="text-sm">
                {parsing ? "Extracting text…" : "Drag & drop a file, or "}
                {!parsing && (
                  <button className="font-semibold text-violet hover:underline" onClick={() => inputRef.current?.click()}>
                    browse
                  </button>
                )}
              </p>
              <p className="text-xs text-muted-foreground">TXT, PDF, DOCX · up to 10 MB</p>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>
            {fileName && (
              <div className="mt-3 flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-xs text-accent-foreground">
                <FileText className="size-4" />
                <span className="truncate font-medium">{fileName}</span>
                <span className="ml-auto shrink-0">{words.toLocaleString()} words extracted</span>
              </div>
            )}
            {fileError && <ErrorNote>{fileError}</ErrorNote>}
          </div>
        </section>

        {/* CONTROLS + OUTPUT */}
        <div className="flex flex-col gap-6">
          <section className="surface space-y-4 p-4" aria-label="Settings">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Method</p>
              <div className="grid grid-cols-2 gap-2">
                <MethodBtn active={method === "extractive"} onClick={() => setMethod("extractive")} icon={Network} title="Extractive" sub="TextRank" />
                <MethodBtn active={method === "abstractive"} onClick={() => setMethod("abstractive")} icon={Wand2} title="Abstractive" sub="Transformer model" />
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Length</p>
              <div className="inline-flex rounded-lg bg-secondary p-1" role="radiogroup">
                {(["short", "medium", "detailed"] as const).map((l) => (
                  <button
                    key={l}
                    role="radio"
                    aria-checked={length === l}
                    onClick={() => setLength(l)}
                    className={`rounded-md px-4 py-1.5 text-sm font-medium capitalize transition ${
                      length === l ? "bg-background text-foreground shadow-card" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={generate}
              disabled={loading || parsing || !text.trim()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lift transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              {loading ? "Generating summary…" : "Generate Summary"}
            </button>
            {error && <ErrorNote>{error}</ErrorNote>}
          </section>

          <section className="surface flex flex-1 flex-col" aria-label="Summary" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
              <h2 className="text-sm font-semibold">Summary</h2>
              {result && (
                <div className="flex flex-wrap gap-1">
                  <IconBtn onClick={copy} icon={Copy} label="Copy" />
                  <IconBtn onClick={() => downloadTxt(`${result.summary}\n\n— ${meta}`)} icon={Download} label="TXT" />
                  <IconBtn onClick={() => downloadPdf(result.summary, meta)} icon={Download} label="PDF" />
                  <IconBtn onClick={generate} icon={RefreshCw} label="Regenerate" disabled={loading} />
                </div>
              )}
            </div>
            {loading && !result ? (
              <div className="space-y-2.5 p-5">
                {[100, 94, 98, 80, 90].map((w, i) => (
                  <div key={i} className="h-3 animate-pulse rounded bg-secondary" style={{ width: `${w}%` }} />
                ))}
              </div>
            ) : result ? (
              <div className={`flex flex-1 flex-col ${loading ? "opacity-50" : ""}`}>
                <p className="whitespace-pre-line p-5 text-sm leading-relaxed">{result.summary}</p>
                <div className="mt-auto grid grid-cols-2 gap-px border-t bg-border sm:grid-cols-4">
                  <Stat k="Original words" v={result.stats.originalWords.toLocaleString()} />
                  <Stat k="Summary words" v={result.stats.summaryWords.toLocaleString()} />
                  <Stat k="Sentences" v={`${result.stats.originalSentences} → ${result.stats.summarySentences}`} />
                  <Stat k="Compression" v={`${result.stats.compression}%`} />
                  <Stat k="Time" v={`${(result.durationMs / 1000).toFixed(2)}s`} />
                  <Stat k="Method" v={result.method} />
                  <div className="col-span-2 bg-background px-4 py-3">
                    <div className="text-[11px] text-muted-foreground">Model</div>
                    <div className="truncate text-sm font-semibold">{result.model}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-10 text-center">
                <Sparkles className="size-6 text-violet" />
                <p className="text-sm font-medium">Your summary will appear here</p>
                <p className="max-w-xs text-xs text-muted-foreground">Add at least {MIN_WORDS} words of text, then press Generate Summary.</p>
              </div>
            )}
            <p className="flex items-start gap-2 border-t px-4 py-3 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              Generated summaries may omit or misstate details. Check them against the original content.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="mt-3 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
      <AlertCircle className="mt-0.5 size-4 shrink-0" /> {children}
    </div>
  );
}

function MethodBtn({ active, onClick, icon: Icon, title, sub }: { active: boolean; onClick: () => void; icon: typeof Network; title: string; sub: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-3 rounded-lg border p-3 text-left transition ${
        active ? "border-violet bg-violet-soft" : "hover:bg-secondary"
      }`}
    >
      <Icon className={`size-5 ${active ? "text-violet" : "text-muted-foreground"}`} />
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-muted-foreground">{sub}</span>
      </span>
    </button>
  );
}

function IconBtn({ onClick, icon: Icon, label, disabled }: { onClick: () => void; icon: typeof Copy; label: string; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition hover:bg-secondary disabled:opacity-40"
    >
      <Icon className="size-3.5" /> {label}
    </button>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="bg-background px-4 py-3">
      <div className="text-[11px] text-muted-foreground">{k}</div>
      <div className="text-sm font-semibold capitalize">{v}</div>
    </div>
  );
}
