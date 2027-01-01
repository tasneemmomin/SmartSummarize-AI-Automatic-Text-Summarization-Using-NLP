# SmartSummarize AI

**Automatic Text Summarization Using NLP**

SmartSummarize AI turns long articles, research papers, documents and study notes into short summaries, using TextRank (extractive) or a pretrained language model (abstractive).

**Live demo:** https://pixel-craft-sum.lovable.app

![Home page](docs/screenshots/home.png)

## Problem Statement

Students, researchers and professionals often have more to read than they have time for, and summarizing by hand is slow and inconsistent. This project surfaces the key ideas quickly.

## Features

- Extractive summarization with TextRank, running in the browser
- Abstractive summarization with a hosted language model
- Short, medium and detailed lengths
- Paste text, use a sample, or upload TXT, PDF and DOCX files (up to 10 MB)
- Word and sentence counts, compression ratio and processing time
- Copy, or download as TXT or PDF
- Summary history (last 50) stored in browser local storage

![Features](docs/screenshots/features.png)

## How It Works

1. Add your text.
2. Choose a method and length.
3. Review and export the summary.

![How it works](docs/screenshots/how-it-works.png)

## Summarizer

Example: the medium extractive summary reduced 241 words to 70 (14 sentences to 4, 71% compression).

![Summarizer page](docs/screenshots/summarizer.png)

## Methodology

### Extractive (TextRank)

1. Split the text into sentences.
2. Lowercase, remove punctuation and stop words, and apply light stemming.
3. Compute cosine similarity between sentence term-frequency vectors.
4. Build a weighted sentence graph and run PageRank (damping 0.85).
5. Keep about 15% (short), 30% (medium) or 50% (detailed) of sentences, with a minimum of 1, 2 or 3.
6. Restore the original sentence order.

### Abstractive

A server function sends the text to the Lovable AI Gateway (model `openai/gpt-6-astra`) with length-specific instructions. The input limit is 60,000 characters.

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | React 19, TanStack Start and Router, TypeScript |
| Styling | Tailwind CSS 4, Radix UI, Lucide icons |
| Document parsing | pdf.js, Mammoth |
| Export | jsPDF |
| Testing | Vitest, Testing Library |
| Build | Vite |

## Project Structure

```
src/
├── routes/          # Home, Summarizer, History, About
├── components/      # Layout and UI components
├── lib/
│   ├── textrank.ts             # Extractive algorithm
│   ├── summarize.functions.ts  # Abstractive server function
│   ├── document-parser.ts      # TXT, PDF, DOCX extraction
│   ├── export.ts               # TXT and PDF download
│   └── history.ts              # Local history
└── test/            # Test setup and routing tests
```

## Getting Started

Requires a recent Node.js release (22.12 or later) and npm.

```bash
git clone <your-repository-url>
cd <repository-folder>
npm install
npm run dev
```

Open the address shown in the terminal.

Abstractive mode needs a `LOVABLE_API_KEY` environment variable on the server. Without it, use Extractive mode. Never commit this key.

### Other commands

```bash
npm run test    # run tests
npm run build   # production build
```

## User Use Cases

- **Students:** revision notes from chapters and lectures
- **Researchers:** quick screening of papers
- **Teachers:** reading digests and handouts
- **Professionals:** the gist of reports and emails

![Use cases](docs/screenshots/use-cases.png)

## Limitations

- Scanned PDFs without a text layer cannot be read.
- Extractive summaries may lack smooth transitions.
- Abstractive summaries may omit or misstate details, so verify them.
- Text normalization is designed for English.

## Privacy

History stays in your browser. Extractive mode processes text locally, while abstractive mode sends the text to an external AI service.

## Future Scope

- Multilingual summarization
- OCR for scanned PDFs
- ROUGE-based quality evaluation

## Author

Tasneem Momin

*Built with [Lovable](https://lovable.dev) as a student NLP project.*
