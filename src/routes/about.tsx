import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About the Project — SmartSummarize AI" },
      { name: "description", content: "Project overview, NLP background, TextRank, transformer summarization, architecture and limitations." },
      { property: "og:title", content: "About SmartSummarize AI" },
      { property: "og:description", content: "How automatic text summarization works: TextRank and transformers." },
    ],
  }),
  component: About,
});

const FLOW = ["User Input", "Document Text Extraction", "NLP Processing", "Selected Summarization Method", "Summary Statistics", "Final Summary"];

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  { title: "Project overview", body: "SmartSummarize AI is a web application that automatically condenses long text into short, meaningful summaries. It supports pasted text and TXT, PDF and DOCX documents, and offers both extractive and abstractive summarization." },
  { title: "Problem statement", body: "Students, researchers and professionals face more reading than they have time for. Manually summarizing long documents is slow and inconsistent. An automatic tool can surface the key ideas quickly so readers can decide where to focus." },
  { title: "Objectives", body: <ul className="list-disc space-y-1 pl-5"><li>Implement a genuine graph-based extractive summarizer (TextRank).</li><li>Provide abstractive summarization with a pretrained transformer model.</li><li>Extract text from common document formats.</li><li>Report transparent statistics: word/sentence counts, compression and timing.</li><li>Deliver an accessible, responsive interface with private local history.</li></ul> },
  { title: "What is NLP?", body: "Natural Language Processing is a field of artificial intelligence concerned with enabling computers to read, understand and generate human language — combining linguistics, statistics and machine learning." },
  { title: "Automatic text summarization", body: "Summarization produces a shorter version of a text that preserves its most important information. Approaches fall into two families: extractive and abstractive." },
  { title: "Extractive vs abstractive", body: "Extractive methods select and join the most important original sentences — faithful but sometimes choppy. Abstractive methods generate new sentences that paraphrase the content — fluent and compact, but they can occasionally introduce inaccuracies." },
  { title: "The TextRank algorithm", body: <ol className="list-decimal space-y-1 pl-5"><li>Segment text into sentences.</li><li>Normalize: lowercase, strip punctuation, remove stop-words, light stemming.</li><li>Compute cosine similarity between each pair of sentence term vectors.</li><li>Build a weighted graph where sentences are nodes and similarities are edges.</li><li>Run PageRank (damping 0.85) to score each sentence's importance.</li><li>Select the top 15% / 30% / 50% of sentences (short / medium / detailed).</li><li>Restore original order to keep the summary readable.</li></ol> },
  { title: "Transformer-based summarization", body: "Transformers use self-attention to model relationships between all words in a passage. Pretrained on vast text corpora, they can generate coherent summaries. In this app, abstractive mode sends text securely to a hosted pretrained language model (GPT-family) with instructions that differ per length option, and the actual model name is shown with each result." },
  { title: "Technology stack", body: "React 19, TanStack Start, Vite and Tailwind CSS on the frontend; TypeScript server functions on the backend; pdf.js and Mammoth for document extraction; jsPDF for exports; Lucide icons. TextRank runs fully in the browser." },
  { title: "Applications & limitations", body: "Useful for study revision, literature triage, reading digests and report briefings. Limitations: scanned PDFs without a text layer cannot be read; extractive summaries can lack transitions; abstractive output may omit or misstate details; very long inputs are capped at 10,000 words." },
];

function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-violet">About the project</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Automatic Text Summarization Using NLP</h1>
      <p className="mt-4 text-lg text-muted-foreground">An academic project exploring how machines can read long text and distil its essential ideas.</p>

      <section className="surface mt-10 p-6">
        <h2 className="text-lg font-semibold">System architecture</h2>
        <ol className="mt-5 flex flex-col items-stretch gap-2 md:flex-row md:items-center">
          {FLOW.map((s, i) => (
            <li key={s} className="flex flex-col items-center gap-2 md:flex-1 md:flex-row">
              <span className={`w-full rounded-lg px-3 py-3 text-center text-xs font-semibold ${i === 0 || i === FLOW.length - 1 ? "bg-brand text-primary-foreground" : "bg-accent text-accent-foreground"}`}>
                {s}
              </span>
              {i < FLOW.length - 1 && <ArrowRight className="size-4 shrink-0 rotate-90 text-muted-foreground md:rotate-0" />}
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-10 divide-y border-y">
        {SECTIONS.map((s) => (
          <section key={s.title} className="grid gap-2 py-6 md:grid-cols-[220px_1fr] md:gap-8">
            <h2 className="text-base font-semibold">{s.title}</h2>
            <div className="text-sm leading-relaxed text-muted-foreground">{s.body}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
