// Survey answers from /survey -> one new row in the team's Google Sheet.
// The browser can't post to Google directly (CORS, and the sheet's token must
// stay secret), so it posts here and this route forwards to the Apps Script
// web app. Setup: docs/survey/README.md.
//
//   SURVEY_SHEET_URL    the Apps Script web app URL (.../exec)
//   SURVEY_SHEET_TOKEN  the same secret saved in the script's properties
import { COLUMNS, susScore } from "@/app/survey/questions";

const MAX_BODY = 50_000; // bytes - a full survey is a few KB
const MAX_TEXT = 3000;   // characters per answer

function clean(v) {
  if (Array.isArray(v)) return v.map(String).join(", ").slice(0, MAX_TEXT);
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") return v.trim().slice(0, MAX_TEXT);
  return "";
}

export async function POST(request) {
  const url = process.env.SURVEY_SHEET_URL;
  const token = process.env.SURVEY_SHEET_TOKEN;
  if (!url || !token) return Response.json({ error: "not_configured" }, { status: 503 });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return Response.json({ error: "too_large" }, { status: 413 });
  let answers;
  try { answers = JSON.parse(raw).answers; } catch { answers = null; }
  if (!answers || typeof answers !== "object") return Response.json({ error: "bad_request" }, { status: 400 });

  // Only known questions reach the sheet, in survey order.
  const row = [
    { title: "תאריך", value: new Date().toISOString() },
    { title: "ציון SUS", value: susScore(answers) ?? "" },
    ...COLUMNS.map((c) => ({ title: c.title, value: clean(answers[c.key]) })),
  ];

  try {
    // Apps Script answers a POST with a redirect to the result; fetch follows it.
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ token, row }),
      redirect: "follow",
    });
    const out = await res.json().catch(() => null);
    if (!res.ok || !out?.ok) {
      console.error("survey: sheet refused the row", res.status, out);
      return Response.json({ error: "sheet_error" }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch (err) {
    console.error("survey: could not reach the sheet", err);
    return Response.json({ error: "sheet_unreachable" }, { status: 502 });
  }
}
