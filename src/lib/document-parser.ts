export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ACCEPT = ".txt,.pdf,.docx";

export class DocumentError extends Error {}

export async function extractText(file: File): Promise<string> {
  const ext = file.name.toLowerCase().split(".").pop();
  if (!["txt", "pdf", "docx"].includes(ext ?? ""))
    throw new DocumentError("Unsupported file type. Please upload a TXT, PDF, or DOCX file.");
  if (file.size > MAX_FILE_BYTES) throw new DocumentError("File is larger than 10 MB.");
  if (file.size === 0) throw new DocumentError("The file is empty.");

  let text = "";
  try {
    if (ext === "txt") text = await file.text();
    else if (ext === "docx") {
      const mammoth = await import("mammoth");
      const res = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      text = res.value;
    } else {
      const pdfjs = await import("pdfjs-dist");
      const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
      const pages: string[] = [];
      for (let p = 1; p <= doc.numPages; p++) {
        const page = await doc.getPage(p);
        const content = await page.getTextContent();
        pages.push(content.items.map((i) => ("str" in i ? i.str : "")).join(" "));
      }
      text = pages.join("\n\n");
    }
  } catch (e) {
    if (e instanceof DocumentError) throw e;
    throw new DocumentError("We couldn't read this file. It may be corrupted or password-protected.");
  }
  text = text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (text.length < 20)
    throw new DocumentError(
      ext === "pdf"
        ? "No readable text found. This PDF may be scanned images — try a text-based PDF."
        : "No readable text found in this file.",
    );
  return text;
}
