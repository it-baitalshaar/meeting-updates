/**
 * Minimal Groq key check — never prints the API key.
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) throw new Error("no .env.local");
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#") || !t.includes("=")) continue;
    const i = t.indexOf("=");
    const key = t.slice(0, i).trim();
    let val = t.slice(i + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();
const apiKey = process.env.GROQ_API_KEY?.trim();
if (!apiKey) {
  console.log("RESULT=fail");
  console.log("REASON=missing_key");
  process.exit(1);
}

const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: "ping" }],
    temperature: 0,
    max_completion_tokens: 16,
    stream: false,
  }),
});

const body = await res.json().catch(() => ({}));
console.log("HTTP=" + res.status);
console.log("MODEL=llama-3.3-70b-versatile");

if (!res.ok) {
  const msg = body?.error?.message || body?.error?.type || "unknown_error";
  const type = body?.error?.type || body?.error?.code || "api_error";
  console.log("RESULT=fail");
  console.log("ERROR_TYPE=" + type);
  console.log("ERROR_MSG=" + String(msg).slice(0, 160));
  process.exit(1);
}

const text = body?.choices?.[0]?.message?.content || "";
console.log("RESULT=success");
console.log("SNIPPET=" + String(text).replace(/\s+/g, " ").slice(0, 80));
