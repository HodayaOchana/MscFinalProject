"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "./questions";

// One section per screen. Answers are kept as a draft in this browser until sent.
const DRAFT = "bb-survey-draft";

function Chips({ value, options, multi, max, onChange }) {
  const cur = value ?? (multi ? [] : null);
  function pick(o) {
    if (!multi) return onChange(cur === o ? null : o);
    if (cur.includes(o)) return onChange(cur.filter((x) => x !== o));
    if (max && cur.length >= max) return;
    onChange([...cur, o]);
  }
  return (
    <div className="sv-chips" role="group">
      {options.map((o) => (
        <button key={o} type="button" className="sv-chip" aria-pressed={multi ? cur.includes(o) : cur === o} onClick={() => pick(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

function Scale({ value, n, from = 1, ends, nps, onChange }) {
  const nums = Array.from({ length: n }, (_, i) => i + from);
  return (
    <div>
      <div className={`sv-dots${nps ? " sv-nps" : ""}`} style={{ "--n": n }} role="radiogroup">
        {nums.map((i) => (
          <button key={i} type="button" role="radio" className="sv-dot" aria-checked={value === i} onClick={() => onChange(value === i ? null : i)}>
            {i}
          </button>
        ))}
      </div>
      <div className="sv-ends"><span>{ends[0]}</span><span>{ends[1]}</span></div>
    </div>
  );
}

function Text({ id, value, onChange, short, placeholder = "כתוב/כתבי כאן…" }) {
  const Tag = short ? "input" : "textarea";
  return <Tag id={`sv-${id}`} className="field" value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

function Question({ q, index, answers, set, missing }) {
  const a = (k) => answers[k];
  const s = (k) => (v) => set(k, v);
  if (q.showIf && answers[q.showIf[0]] !== q.showIf[1]) return null;

  if (q.type === "task") {
    return (
      <div className="card sv-q" data-q={q.id}>
        <div className="sv-task"><span className="sv-task-n">{index + 1}</span><div className="sv-qt">{q.t}</div></div>
        <div className="sv-sub"><span>הצלחתי?</span><Chips value={a(q.id + "_ok")} options={["כן", "חלקית", "לא"]} onChange={s(q.id + "_ok")} /></div>
        <div className="sv-sub"><span>כמה קל היה?</span><Scale value={a(q.id + "_ease")} n={5} ends={["קשה מאוד", "קל מאוד"]} onChange={s(q.id + "_ease")} /></div>
        <div className="sv-sub"><label htmlFor={`sv-${q.id}_note`}>הערות (לא חובה)</label><Text id={q.id + "_note"} short placeholder="מה קרה?" value={a(q.id + "_note")} onChange={s(q.id + "_note")} /></div>
      </div>
    );
  }
  if (q.type === "rec") {
    return (
      <div className="card sv-q" data-q={q.id}>
        <div className="sv-qt">{q.t}</div>
        <div className="sv-sub"><label htmlFor={`sv-${q.id}_title`}>שם הספר</label><Text id={q.id + "_title"} short placeholder="שם הספר שהומלץ" value={a(q.id + "_title")} onChange={s(q.id + "_title")} /></div>
        <div className="sv-sub"><span>כמה מתאים לטעם שלך?</span><Scale value={a(q.id + "_fit")} n={5} ends={["בכלל לא", "מאוד"]} onChange={s(q.id + "_fit")} /></div>
        <div className="sv-sub"><span>היית קורא/ת אותו?</span><Chips value={a(q.id + "_read")} options={["כן", "אולי", "לא"]} onChange={s(q.id + "_read")} /></div>
        <div className="sv-sub"><span>הכרת אותו כבר?</span><Chips value={a(q.id + "_known")} options={["כן", "לא"]} onChange={s(q.id + "_known")} /></div>
      </div>
    );
  }
  return (
    <div className={`card sv-q${missing ? " miss" : ""}`} data-q={q.id}>
      <div className="sv-qt">
        <span className="sv-num">{index + 1}.</span>{q.t}
        {missing && <span className="sv-miss-note"> · חסרה תשובה</span>}
        {q.hint && <small>{q.hint}</small>}
      </div>
      {q.type === "single" && <Chips value={a(q.id)} options={q.o} onChange={s(q.id)} />}
      {q.type === "multi" && <Chips value={a(q.id)} options={q.o} multi max={q.max} onChange={s(q.id)} />}
      {q.type === "scale" && <Scale value={a(q.id)} n={q.n} ends={q.ends} onChange={s(q.id)} />}
      {q.type === "nps" && <Scale value={a(q.id)} n={11} from={0} nps ends={["בכלל לא סביר", "בטוח שאמליץ"]} onChange={s(q.id)} />}
      {q.type === "text" && <Text id={q.id} value={a(q.id)} onChange={s(q.id)} />}
    </div>
  );
}

// The answers as plain lines - a fallback the participant can copy and send us.
function asText(answers) {
  return SECTIONS.flatMap((sec) => sec.qs || []).flatMap((q) => {
    const keys = q.type === "task" ? ["_ok", "_ease", "_note"] : q.type === "rec" ? ["_title", "_fit", "_read", "_known"] : [""];
    const vals = keys.map((k) => answers[q.id + k]).filter((v) => v != null && v !== "" && !(Array.isArray(v) && !v.length));
    return vals.length ? [`${q.t}: ${vals.map((v) => (Array.isArray(v) ? v.join(", ") : v)).join(" | ")}`] : [];
  }).join("\n");
}

export default function SurveyForm({ logo }) {
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [missing, setMissing] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const [savedNote, setSavedNote] = useState(false);
  const loaded = useRef(false);
  const noteTimer = useRef(null);

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT) || "null");
      if (d) { setAnswers(d.answers || {}); setStep(d.step || 0); } // eslint-disable-line react-hooks/set-state-in-effect
    } catch {}
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current || status === "sent") return;
    try { localStorage.setItem(DRAFT, JSON.stringify({ answers, step })); } catch {}
  }, [answers, step, status]);

  function set(key, value) {
    setAnswers((a) => ({ ...a, [key]: value }));
    setMissing((m) => m.filter((k) => k !== key));
    setSavedNote(true);
    clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => setSavedNote(false), 1400);
  }

  const missingIn = (sec) => (sec.qs || []).filter((q) => q.req && answers[q.id] == null).map((q) => q.id);

  function flag(ids) {
    setMissing(ids);
    requestAnimationFrame(() => document.querySelector(`[data-q="${ids[0]}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }

  function go(i) {
    if (i > step) {
      const miss = missingIn(SECTIONS[step]);
      if (miss.length) return flag(miss);
    }
    setStep(Math.max(0, Math.min(SECTIONS.length - 1, i)));
    setMissing([]);
    window.scrollTo({ top: 0 });
  }

  async function submit() {
    const at = SECTIONS.findIndex((sec) => missingIn(sec).length);
    if (at !== -1) { setStep(at); return flag(missingIn(SECTIONS[at])); }
    setStatus("sending");
    try {
      const res = await fetch("/api/survey", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers }) });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      try { localStorage.removeItem(DRAFT); } catch {}
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent" || status === "failed") {
    return (
      <main className="sv-main">
        <div className="sv-done">
          {status === "sent" ? (
            <>
              <div className="big">תודה רבה!</div>
              <p className="sv-lead">התשובות נשלחו. הן יעזרו לנו לשפר את BookBridge.</p>
            </>
          ) : (
            <FailedSend answers={answers} onRetry={submit} onBack={() => setStatus("idle")} />
          )}
        </div>
      </main>
    );
  }

  const sec = SECTIONS[step];
  const last = step === SECTIONS.length - 1;
  return (
    <>
      <header className="sv-top">
        <div className="sv-top-in">
          <div className="sv-brand">{logo}<span>{step + 1} מתוך {SECTIONS.length}</span></div>
          <div className="sv-bar"><i style={{ width: `${(step / (SECTIONS.length - 1)) * 100}%` }} /></div>
          <nav className="sv-steps" aria-label="חלקי הסקר">
            {SECTIONS.map((x, i) => (
              <button key={x.id} type="button" className={i === step ? "on" : i < step ? "done" : ""} onClick={() => go(i)}>{x.short}</button>
            ))}
          </nav>
        </div>
      </header>

      <main className="sv-main">
        {sec.id === "intro" ? (
          <>
            <div className="sv-head">
              <span className="eyebrow">סקר משתמשים</span>
              <h1>תודה שבאת לעזור לנו</h1>
              <p className="sv-lead">BookBridge ממליצה על ספרים לפי הטעם שלך. בסקר הזה נבדוק כמה נוח להשתמש באתר, עד כמה ההמלצות מתאימות לך, ומה כדאי לשפר.</p>
            </div>
            <ul className="sv-facts">
              <li className="card"><b>כ-30 דקות</b>15 דקות באתר ו-15 דקות שאלון</li>
              <li className="card"><b>9 חלקים</b>רוב השאלות הן לחיצה אחת</li>
              <li className="card"><b>בלי שם</b>לא נבקש פרטים מזהים</li>
              <li className="card"><b>אין תשובה נכונה</b>בודקים את האתר, לא אותך</li>
            </ul>
            <div className="sv-note">
              פתח/י את <a href="/" target="_blank" rel="noopener">BookBridge</a> בלשונית נוספת. בחלק ב יש משימות קצרות לבצע בו, ואחר כך עונים על השאלות.
              אפשר לחזור לחלקים קודמים בכל שלב, והתשובות נשמרות כטיוטה בדפדפן עד השליחה.
            </div>
          </>
        ) : (
          <>
            <div className="sv-head">
              <span className="eyebrow">{sec.eyebrow}</span>
              <h2>{sec.title}</h2>
              {sec.lead && <p className="sv-lead">{sec.lead}</p>}
            </div>
            {sec.qs.map((q, i) => (
              <Question key={q.id} q={q} index={i} answers={answers} set={set} missing={missing.includes(q.id)} />
            ))}
          </>
        )}
      </main>

      <div className="sv-nav">
        <div className="sv-nav-in">
          <button type="button" className="btn btn-outline" disabled={step === 0} onClick={() => go(step - 1)}>הקודם</button>
          <span className="sv-saved" aria-live="polite">{savedNote ? "נשמר כטיוטה" : ""}</span>
          <button type="button" className="btn btn-primary" disabled={status === "sending"} onClick={() => (last ? submit() : go(step + 1))}>
            {step === 0 ? "מתחילים" : last ? (status === "sending" ? "שולח…" : "שליחת הסקר") : "הבא"}
          </button>
        </div>
      </div>
    </>
  );
}

function FailedSend({ answers, onRetry, onBack }) {
  const [copied, setCopied] = useState("");
  const text = asText(answers);
  async function copy() {
    try { await navigator.clipboard.writeText(text); setCopied("הועתק"); }
    catch { setCopied("ההעתקה נחסמה. סמנו את הטקסט והעתיקו ידנית"); }
  }
  return (
    <>
      <div className="big">התשובות לא נשלחו</div>
      <p className="sv-lead">משהו השתבש בשליחה. התשובות עדיין שמורות בדפדפן. אפשר לנסות שוב, או להעתיק אותן ולשלוח לנו בוואטסאפ.</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button type="button" className="btn btn-primary" onClick={onRetry}>לנסות שוב</button>
        <button type="button" className="btn btn-dark" onClick={copy}>{copied || "העתקת התשובות"}</button>
        <button type="button" className="btn btn-outline" onClick={onBack}>חזרה לסקר</button>
      </div>
      <pre className="field sv-copy">{text}</pre>
    </>
  );
}
