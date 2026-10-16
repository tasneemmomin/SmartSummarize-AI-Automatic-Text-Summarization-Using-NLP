export function downloadTxt(text: string, name = "summary.txt") {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadPdf(summary: string, meta: string, name = "summary.pdf") {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("SmartSummarize AI — Summary", 48, 60);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(meta, 48, 80);
  doc.setFontSize(11);
  const lines = doc.splitTextToSize(summary, 500);
  let y = 110;
  for (const line of lines) {
    if (y > 790) {
      doc.addPage();
      y = 60;
    }
    doc.text(line, 48, y);
    y += 16;
  }
  doc.save(name);
}
