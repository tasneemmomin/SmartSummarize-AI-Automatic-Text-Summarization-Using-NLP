import { createServerFn } from "@tanstack/react-start";

export const ABSTRACTIVE_MODEL = "openai/gpt-6-astra";
const MAX_CHARS = 60000;

const GUIDE = {
  short: "2-3 sentences capturing only the core idea",
  medium: "one paragraph of roughly 5-7 sentences covering the main points",
  detailed: "2-3 paragraphs covering all key points, arguments and conclusions",
} as const;

export const abstractiveSummarize = createServerFn({ method: "POST" })
  .inputValidator((input: { text: string; length: "short" | "medium" | "detailed" }) => {
    if (typeof input?.text !== "string" || input.text.trim().length < 50)
      throw new Error("Please provide at least 50 characters of text.");
    if (input.text.length > MAX_CHARS) throw new Error("Text is too long (max 60,000 characters).");
    if (!["short", "medium", "detailed"].includes(input.length)) throw new Error("Invalid length.");
    return input;
  })
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { ok: false as const, error: "The AI summarization service is not configured." };

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: ABSTRACTIVE_MODEL,
        stream: true,
        store: false,
        reasoning: { effort: "low" },
        instructions: `You are an abstractive summarization engine. Rewrite the user's text as a faithful summary in your own words: ${GUIDE[data.length]}. Use only information present in the text. Output plain prose only — no headings, bullets, preamble or commentary.`,
        input: data.text,
      }),
    });

    if (!res.ok || !res.body) {
      const msg =
        res.status === 429
          ? "The AI service is busy. Please wait a moment and try again."
          : res.status === 402
            ? "AI credits are exhausted for this workspace. Use Extractive mode or add credits."
            : `The AI service returned an error (${res.status}).`;
      return { ok: false as const, error: msg };
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    let out = "";
    let failure: string | null = null;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, idx).trim();
        buf = buf.slice(idx + 1);
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload);
          if (ev.type === "response.output_text.delta") out += ev.delta ?? "";
          else if (ev.type === "response.failed" || ev.type === "error")
            failure = ev.response?.error?.message ?? ev.message ?? "Generation failed.";
          else if (ev.type === "response.refusal.delta") failure = "The model declined to summarize this text.";
        } catch {
          /* partial frame */
        }
      }
    }
    if (failure) return { ok: false as const, error: failure };
    if (!out.trim()) return { ok: false as const, error: "The model returned an empty summary." };
    return { ok: true as const, summary: out.trim(), model: ABSTRACTIVE_MODEL };
  });
