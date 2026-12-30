import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

/* ---------- 1. TEXT: change words and translations here ---------- */
const TEXT = {
  en: { back: "Back to Dashboard", title: "PCOD Risk Detection", subtitle: "AI-powered assessment for early PCOD screening.", basic: "Basic Health Details", height: "Height (cm)", weight: "Weight (kg)", age: "Age", auto: "Auto from height & weight", menstrual: "Menstrual Details", cycle: "Cycle Length (days)", bleeding: "Bleeding Days", symptoms: "Symptoms (severity sliders)", analyze: "Analyze PCOD Risk", analyzing: "Analyzing...", fill: "Please fill age, height, weight and menstrual details.", result: "Risk Assessment", factors: "Risk factors found", advice: "Recommendations" },
  te: { back: "డాష్‌బోర్డ్‌కు తిరిగి", title: "PCOD ప్రమాద గుర్తింపు", subtitle: "PCOD ముందస్తు పరీక్ష కోసం AI అంచనా", basic: "ఆరోగ్య వివరాలు", height: "ఎత్తు (సెం.మీ)", weight: "బరువు (కిలోలు)", age: "వయసు", auto: "ఎత్తు, బరువు నుండి", menstrual: "మాసిక వివరాలు", cycle: "సైకిల్ వ్యవధి (రోజులు)", bleeding: "రక్తస్రావం రోజులు", symptoms: "లక్షణాల తీవ్రత", analyze: "PCOD విశ్లేషణ", analyzing: "విశ్లేషిస్తోంది...", fill: "దయచేసి అవసరమైన వివరాలు నమోదు చేయండి", result: "ప్రమాద అంచనా", factors: "ప్రమాద కారకాలు", advice: "సూచనలు" },
  hi: { back: "डैशबोर्ड पर वापस", title: "PCOD जोखिम जांच", subtitle: "PCOD की शुरुआती जांच के लिए AI आकलन", basic: "स्वास्थ्य विवरण", height: "ऊंचाई (सेमी)", weight: "वजन (किग्रा)", age: "आयु", auto: "ऊंचाई और वजन से", menstrual: "मासिक विवरण", cycle: "चक्र अवधि (दिन)", bleeding: "रक्तस्राव दिन", symptoms: "लक्षणों की तीव्रता", analyze: "PCOD विश्लेषण", analyzing: "विश्लेषण हो रहा है...", fill: "कृपया सभी आवश्यक विवरण भरें", result: "जोखिम आकलन", factors: "पाए गए जोखिम", advice: "सुझाव" },
};

/* ---------- 2. SYMPTOMS: add or remove sliders here ---------- */
const SYMPTOMS = [
  { id: "irregular_periods", icon: "📅", en: "Irregular periods", te: "అసమాన మాసిక ధర్మం", hi: "अनियमित पीरियड्स" },
  { id: "excessive_hair", icon: "💇‍♀️", en: "Excessive hair growth", te: "అధిక రోమాలు", hi: "अधिक बाल" },
  { id: "acne", icon: "🩹", en: "Acne", te: "మొటిమలు", hi: "मुंहासे" },
  { id: "hair_loss", icon: "😞", en: "Hair loss", te: "జుట్టు రాలడం", hi: "बाल झड़ना" },
  { id: "dark_skin_patches", icon: "🌑", en: "Dark skin patches", te: "చర్మం నల్లబడటం", hi: "त्वचा का काला पड़ना" },
  { id: "mood_swings", icon: "😢", en: "Mood swings", te: "భావోద్వేగ మార్పులు", hi: "मूड स्विंग्स" },
  { id: "fatigue", icon: "😴", en: "Fatigue / Low energy", te: "నీరసం", hi: "थकान" },
  { id: "pelvic_pain", icon: "😫", en: "Pelvic pain", te: "పొత్తికడుపు నొప్పి", hi: "पेल्विक दर्द" },
];

/* ---------- 3. DESIGN: change colours, sizes and spacing here ---------- */
const CSS = `
.an-page{min-height:100vh;padding:12px 24px 40px;background:linear-gradient(135deg,#fde0f3,#f8d7fc 45%,#f3e4ff);font-family:"Segoe UI",Inter,sans-serif;color:#4b5563}
.an-wrap{max-width:1100px;margin:0 auto}
.an-btn{background:#fff;border:1px solid #e9d5f5;border-radius:12px;padding:12px 18px;color:#8e24aa;font-weight:600;cursor:pointer;box-shadow:0 4px 12px #9c27b01a}
.an-head{display:flex;align-items:center;gap:12px;margin:20px 0}
.an-logo{background:#fff;border-radius:10px;padding:8px 12px;box-shadow:0 4px 14px #9c27b02a}
.an-logo img{width:96px;display:block}
.an-title{flex:1}
.an-title h1{margin:0;font-size:30px;font-weight:800;color:#9c27b0}
.an-title p{margin:2px 0 0;font-size:14px}
.an-card{background:#fefaff;border-radius:24px;padding:28px;margin-bottom:18px;box-shadow:0 10px 30px #9c27b014}
.an-card h2{margin:0 0 18px;font-size:16px;font-weight:700}
.an-grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.an-agerow{display:grid;grid-template-columns:1fr 200px;gap:14px;margin-top:18px;align-items:start}
.an-field{display:block;font-size:13px;font-weight:600}
.an-field input{display:block;width:100%;box-sizing:border-box;margin-top:6px;height:45px;padding:0 14px;border:1px solid #d9d3e0;border-radius:14px;background:#fbfbfd;font-size:15px;box-shadow:0 4px 10px #0000000d}
.an-bmi{background:#f6eefc;border:1px solid #e6cff5;border-radius:14px;padding:14px}
.an-bmi b{display:block;font-size:30px;color:#9c27b0;margin:4px 0}
.an-tag{font-size:11px;background:#ece0fb;color:#6b21a8;border-radius:12px;padding:3px 10px;white-space:nowrap}
.an-bmi small{font-size:12px;font-weight:600}
.an-chips{display:flex;flex-wrap:wrap;gap:10px}
.an-chip{display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #e5e0ea;border-radius:24px;padding:9px 14px;font-size:13px;cursor:pointer;box-shadow:0 3px 10px #0000000d}
.an-legend{display:flex;gap:10px;font-size:13px;margin:-8px 0 14px}
.an-dot{display:inline-block;width:13px;height:13px;border-radius:50%;margin-right:5px;vertical-align:-2px}
.common{background:#7e57c2}.moderate{background:#f2b632}.severe{background:#e53945}
.an-grid2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.an-symptom{background:#fff;border-radius:16px;padding:14px;box-shadow:0 6px 18px #6b5b9518}
.an-row{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600}
.an-pct{background:#eaf0ff;color:#2457d6;border-radius:12px;padding:3px 8px}
.an-symptom input{-webkit-appearance:none;appearance:none;width:100%;height:5px;margin:20px 0 6px;border-radius:4px;background:linear-gradient(90deg,#dcb5e4,#b3bcfb);cursor:pointer}
.an-symptom input::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#9c27b0}
.an-symptom input::-moz-range-thumb{width:16px;height:16px;border:0;border-radius:50%;background:#9c27b0}
.an-submit{width:100%;padding:16px;border:0;border-radius:16px;background:linear-gradient(90deg,#9c27b0,#ec4899);color:#fff;font-size:17px;font-weight:700;cursor:pointer;margin-bottom:18px}
.an-error{background:#fee2e2;color:#b91c1c;border-radius:12px;padding:12px 16px;margin-bottom:14px;font-weight:600}
@media(max-width:720px){.an-grid3,.an-grid2,.an-agerow{grid-template-columns:1fr}.an-head{flex-wrap:wrap}.an-title h1{font-size:23px}}
`;

export default function PCODCheck() {
  const navigate = useNavigate();
  const [lang, setLang] = useState(localStorage.getItem("lang") || "en");
  const [form, setForm] = useState({ height: "", weight: "", age: "", cycle_length: "", bleeding_days: "", cycle_regularity: "regular", stress_level: "moderate", sleep_hours: 0, exercise_frequency: "2-3", diet_type: "mixed", symptoms: {} });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const t = TEXT[lang] || TEXT.en;

  const metres = Number(form.height) / 100;
  const bmi = metres > 0 && Number(form.weight) > 0 ? (Number(form.weight) / metres ** 2).toFixed(1) : "0.0";

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const nextLanguage = () => {
    const next = { en: "te", te: "hi", hi: "en" }[lang] || "en";
    localStorage.setItem("lang", next);
    setLang(next);
  };

  const analyze = async () => {
    setResult(null);
    if (!form.height || !form.weight || !form.age || !form.cycle_length || !form.bleeding_days) return setError(t.fill);
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://127.0.0.1:5000/api/pcod/check", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
        body: JSON.stringify({
          ...form,
          height: Number(form.height),
          weight: Number(form.weight),
          age: parseInt(form.age, 10),
          bmi: Number(bmi),
          cycle_length: Number(form.cycle_length),
          bleeding_days: Number(form.bleeding_days),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Server error: ${res.status}`);
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (key, label, step = "1") => (
    <label className="an-field">
      {label}
      <input type="number" min="0" step={step} value={form[key]} onChange={(e) => set(key, e.target.value)} />
    </label>
  );

  const riskColor = { High: "#dc2626", Moderate: "#d97706", Low: "#059669" }[result?.risk_level] || "#9c27b0";

  return (
    <div className="an-page">
      <style>{CSS}</style>
      <div className="an-wrap">
        <button className="an-btn" onClick={() => navigate("/dashboard")}>← {t.back}</button>

        <header className="an-head">
          <div className="an-logo"><img src="/images/qubitedge-badge.png" alt="qubitedge" /></div>
          <div className="an-title">
            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </div>
          <button className="an-btn" onClick={nextLanguage}>🌐 {lang.toUpperCase()}</button>
        </header>

        <section className="an-card">
          <h2>{t.basic}</h2>
          <div className="an-grid2">
            {field("height", t.height)}
            {field("weight", t.weight)}
          </div>
          <div className="an-agerow">
            {field("age", t.age)}
            <div className="an-bmi">
              <small>BMI</small>
              <b>{bmi}</b>
              <span className="an-tag">📊 {t.auto}</span>
            </div>
          </div>
        </section>

        <section className="an-card">
          <h2>{t.menstrual}</h2>
          <div className="an-grid2">
            {field("cycle_length", t.cycle)}
            {field("bleeding_days", t.bleeding)}
          </div>
        </section>

        <section className="an-card">
          <h2>{t.symptoms}</h2>
          <div className="an-grid2">
            {SYMPTOMS.map((s) => {
              const value = form.symptoms[s.id] || 0;
              return (
                <div key={s.id} className="an-symptom">
                  <div className="an-row">
                    <span>{s.icon} {s[lang] || s.en}</span>
                    <span className="an-pct">{value}%</span>
                  </div>
                  <input type="range" min="0" max="100" value={value} aria-label={s.en}
                    onChange={(e) => set("symptoms", { ...form.symptoms, [s.id]: Number(e.target.value) })} />
                </div>
              );
            })}
          </div>
        </section>

        {error && <div className="an-error">⚠️ {error}</div>}
        <button className="an-submit" onClick={analyze} disabled={loading}>
          {loading ? t.analyzing : t.analyze}
        </button>

        {result && (
          <section className="an-card" style={{ border: `2px solid ${riskColor}` }}>
            <h2>{t.result}</h2>
            <p style={{ fontSize: 28, fontWeight: 800, color: riskColor, margin: 0 }}>
              {Math.round(result.risk_score)}% · {result.risk_level}
            </p>
            {result.risk_factors?.length > 0 && (
              <><h2>{t.factors}</h2><ul>{result.risk_factors.map((x) => <li key={x}>{x}</li>)}</ul></>
            )}
            {result.recommendations?.length > 0 && (
              <><h2>{t.advice}</h2><ul>{result.recommendations.map((x) => <li key={x}>{x}</li>)}</ul></>
            )}
            <p style={{ fontSize: 13 }}>{result.medical_note || "Consult a gynecologist for further evaluation."}</p>
          </section>
        )}
      </div>
    </div>
  );
}
