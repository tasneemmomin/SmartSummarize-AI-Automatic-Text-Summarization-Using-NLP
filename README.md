<div align="center">

# SmartSummarize AI

### Automatic Text Summarization Using NLP

*Long Text. Clear Ideas. Instantly.*

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TanStack](https://img.shields.io/badge/TanStack_Start-FF4154?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

![TextRank](https://img.shields.io/badge/NLP-TextRank-7C3AED?style=for-the-badge)
![pdf.js](https://img.shields.io/badge/PDF-pdf.js-B30B00?style=for-the-badge)
![Mammoth](https://img.shields.io/badge/DOCX-Mammoth-2B579A?style=for-the-badge)
![jsPDF](https://img.shields.io/badge/Export-jsPDF-F59E0B?style=for-the-badge)

**[Live Demo](https://pixel-craft-sum.lovable.app)**

</div>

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

