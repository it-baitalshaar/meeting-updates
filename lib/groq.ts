const CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
export const CHAT_MODEL = "llama-3.3-70b-versatile";

const DEFAULT_PROMPT = `You are an assistant that turns meeting notes into clear, editable meeting-update text.

From the text below, produce:
- Summary (2–4 sentences)
- Decisions
- Next actions (with owners if mentioned)
- Open issues

Omit empty sections. Use short bullet points. Keep names, amounts, and dates accurate. Do not invent facts.
Return plain text only (no markdown code fences).`;

export async function groqSummarize(
  apiKey: string,
  text: string,
  prompt: string = DEFAULT_PROMPT
): Promise<string> {
  const userContent = `${prompt}

---
TEXT:
${text}`;

  const res = await fetch(CHAT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages: [{ role: "user", content: userContent }],
      temperature: 1,
      max_completion_tokens: 2048,
      top_p: 1,
      stream: false,
    }),
  });

  const json = (await res.json().catch(() => ({}))) as {
    choices?: { message?: { content?: string } }[];
    error?: { message?: string };
  };

  if (!res.ok) {
    throw new Error(json.error?.message || `Summarization failed (${res.status})`);
  }

  return String(json.choices?.[0]?.message?.content || "").trim();
}

export const DECISION_SUMMARY_PROMPT = `You are an assistant that tightens meeting decision notes for a business IT tracker.

Rewrite the text into a clear decision statement suitable for a "Decision" field:
- 1–4 short paragraphs or bullets
- What was decided, any constraints, and next owners if mentioned
- Keep names, amounts, and dates accurate
- Do not invent facts
Return plain text only.`;
