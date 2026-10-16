import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  FileText,
  Upload,
  Gauge,
  History,
  Network,
  Wand2,
  GraduationCap,
  FlaskConical,
  Presentation,
  Briefcase,
  ClipboardPaste,
  SlidersHorizontal,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SmartSummarize AI — Automatic Text Summarization Using NLP" },
      {
        name: "description",
        content:
          "Turn long articles, research papers and study notes into clear summaries with TextRank and transformer NLP.",
      },
      { property: "og:title", content: "SmartSummarize AI — Long Text. Clear Ideas. Instantly." },
      {
        property: "og:description",
        content: "Extractive and abstractive summarization for TXT, PDF and DOCX documents.",
      },
    ],
  }),
  component: Home,
});

const FEATURES = [
  { icon: Network, title: "TextRank extraction", body: "Graph-based ranking picks the most central sentences from your text." },
  { icon: Wand2, title: "Abstractive rewriting", body: "A pretrained transformer model rewrites key ideas in fresh, concise language." },
  { icon: Upload, title: "TXT, PDF & DOCX", body: "Drop in documents up to 10 MB — text is extracted right in your browser." },
  { icon: SlidersHorizontal, title: "Three lengths", body: "Short, medium or detailed — each changes the actual summarization behavior." },
  { icon: Gauge, title: "Real statistics", body: "Word and sentence counts, compression ratio and processing time." },
  { icon: History, title: "Private history", body: "Recent summaries are stored only in your browser, never on a server." },
];

const STEPS = [
  { icon: ClipboardPaste, title: "Add your text", body: "Paste, type, pick a sample, or upload a document." },
  { icon: SlidersHorizontal, title: "Choose method & length", body: "Extractive or abstractive; short, medium, or detailed." },
  { icon: CheckCircle2, title: "Review & export", body: "Inspect stats, copy, download TXT or PDF, and revisit later." },
];

const USES = [
  { icon: GraduationCap, title: "Students", body: "Condense chapters and lecture notes into revision-ready summaries." },
  { icon: FlaskConical, title: "Researchers", body: "Skim papers quickly to decide what deserves a full read." },
  { icon: Presentation, title: "Teachers", body: "Prepare reading digests and key-point handouts for classes." },
  { icon: Briefcase, title: "Professionals", body: "Get the gist of reports, briefs and long email threads." },
];

function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-glow" />
        <div className="pointer-events-none absolute inset-0 grid-dots [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-accent-foreground">
              <span className="size-1.5 rounded-full bg-violet" /> NLP-powered summarization
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.1] text-foreground sm:text-5xl">
              Long Text. <span className="text-brand">Clear Ideas.</span> Instantly.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Transform lengthy articles, research papers, documents, and study notes into concise,
              meaningful summaries using Natural Language Processing.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/summarize"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lift transition hover:-translate-y-0.5"
              >
                Start Summarizing <ArrowRight className="size-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-lg border bg-background px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-secondary"
              >
                Explore Features
              </a>
            </div>
          </div>
          <WorkspacePreview />
        </div>
      </section>

      <section id="features" className="scroll-mt-20 border-t bg-muted">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <SectionHead eyebrow="Features" title="Everything you need to digest long text" />
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-background p-6 transition hover:bg-violet-soft/40">
                <f.icon className="size-5 text-violet" />
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHead eyebrow="How it works" title="Three steps to a clear summary" />
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-brand text-sm font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <s.icon className="size-5 text-muted-foreground" />
              </div>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y bg-navy text-navy-foreground">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-soft/70">Two approaches</p>
          <h2 className="mt-2 text-3xl font-bold">Extractive vs Abstractive</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Compare
              icon={Network}
              title="Extractive (TextRank)"
              points={[
                "Selects the most important original sentences",
                "Builds a sentence-similarity graph and ranks with PageRank",
                "Fast, transparent, and faithful to the source wording",
                "Can feel less fluent between selected sentences",
              ]}
            />
            <Compare
              icon={Wand2}
              title="Abstractive (Transformer)"
              points={[
                "Generates new sentences that paraphrase the content",
                "Uses a pretrained large language model",
                "Fluent, compact, reads like a human summary",
                "May occasionally misstate details — always verify",
              ]}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHead eyebrow="Use cases" title="Built for people who read a lot" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {USES.map((u) => (
            <div key={u.title} className="surface p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
              <span className="grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground">
                <u.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-semibold">{u.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{u.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-col items-center justify-between gap-6 rounded-2xl bg-brand p-10 text-primary-foreground md:flex-row">
          <div>
            <h3 className="text-2xl font-bold">Ready to read less and understand more?</h3>
            <p className="mt-1 text-primary-foreground/80">Paste your first document — no sign-up needed.</p>
          </div>
          <Link
            to="/summarize"
            className="inline-flex items-center gap-2 rounded-lg bg-background px-5 py-3 text-sm font-semibold text-foreground transition hover:opacity-90"
          >
            Start Summarizing <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-violet">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold">{title}</h2>
    </div>
  );
}

function Compare({ icon: Icon, title, points }: { icon: typeof Network; title: string; points: string[] }) {
  return (
    <div className="rounded-2xl border border-navy-foreground/10 bg-navy-foreground/5 p-6">
      <Icon className="size-6 text-violet-soft" />
      <h3 className="mt-4 text-xl font-semibold">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm text-navy-foreground/80">
        {points.map((p) => (
          <li key={p} className="flex gap-2">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-violet-soft" /> {p}
          </li>
        ))}
      </ul>
    </div>
  );
}

function WorkspacePreview() {
  return (
    <div className="surface overflow-hidden shadow-lift" aria-hidden>
      <div className="flex items-center gap-1.5 border-b bg-muted px-4 py-3">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="ml-3 text-xs text-muted-foreground">Summarizer workspace</span>
      </div>
      <div className="grid gap-px bg-border sm:grid-cols-2">
        <div className="space-y-2 bg-background p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <FileText className="size-3.5" /> research-paper.pdf · 2,418 words
          </div>
          {[100, 92, 96, 70, 88, 94, 60].map((w, i) => (
            <div key={i} className="h-2 rounded bg-secondary" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="space-y-3 bg-background p-5">
          <div className="flex gap-2">
            <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">TextRank</span>
            <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium">Medium</span>
          </div>
          {[95, 88, 76].map((w, i) => (
            <div key={i} className="h-2 rounded bg-violet/30" style={{ width: `${w}%` }} />
          ))}
          <div className="grid grid-cols-3 gap-2 pt-2">
            {[
              ["Compression", "—"],
              ["Sentences", "—"],
              ["Time", "—"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-md bg-muted p-2">
                <div className="text-[10px] text-muted-foreground">{k}</div>
                <div className="text-sm font-semibold">{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
