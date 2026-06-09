import { useState, useEffect } from "react";

// ═══════════════════════════════════════════════════════════
// COLOR SYSTEM
// ═══════════════════════════════════════════════════════════
function hexToRgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return {
    r: parseInt(h.slice(0, 2), 16) || 99,
    g: parseInt(h.slice(2, 4), 16) || 102,
    b: parseInt(h.slice(4, 6), 16) || 241,
  };
}
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (mx === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}
function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return "#" + [f(0), f(8), f(4)].map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, "0")).join("");
}
function buildPalette(hex) {
  const safe = hex.startsWith("#") ? hex : "#" + hex;
  try {
    const { r, g, b } = hexToRgb(safe);
    const { h, s, l } = rgbToHsl(r, g, b);
    const warm = h < 60 || h > 300;
    return {
      P: safe,
      PL: hslToHex(h, Math.max(40, Math.min(s, 72)), Math.min(l + 24, 82)),
      PD: hslToHex(h, Math.min(s + 15, 95), Math.max(l - 30, 10)),
      LBG: warm ? "#FAF8F5" : "#F5F7FA",
      LBR: warm ? "#EDE9E2" : "#E4E8EF",
      DBG: warm ? "#1A1918" : "#0F172A",
    };
  } catch {
    return { P: "#6366F1", PL: "#A5B4FC", PD: "#3730A3", LBG: "#F5F7FA", LBR: "#E4E8EF", DBG: "#0F172A" };
  }
}

// ═══════════════════════════════════════════════════════════
// FONT REGISTRY
// ═══════════════════════════════════════════════════════════
const FONTS = {
  editorial: { id: "editorial", label: "Editorial / Premium", hf: "Playfair Display", bf: "DM Sans", q: "Playfair+Display:wght@600;700&family=DM+Sans:wght@400;500;600" },
  modern:    { id: "modern",    label: "Modern / Clean",      hf: "Plus Jakarta Sans", bf: "Plus Jakarta Sans", q: "Plus+Jakarta+Sans:wght@400;500;600;700" },
  warm:      { id: "warm",      label: "Warm / Approachable", hf: "Lora",              bf: "Nunito Sans",       q: "Lora:wght@400;600;700&family=Nunito+Sans:wght@400;600" },
  technical: { id: "technical", label: "Technical / Sharp",   hf: "Space Grotesk",     bf: "Space Grotesk",     q: "Space+Grotesk:wght@400;500;600;700" },
  bold:      { id: "bold",      label: "Bold / Expressive",   hf: "Fraunces",          bf: "Outfit",            q: "Fraunces:wght@600;700&family=Outfit:wght@400;500;600" },
  classic:   { id: "classic",   label: "Classic / Trustworthy", hf: "Libre Baskerville", bf: "Work Sans",       q: "Libre+Baskerville:wght@400;700&family=Work+Sans:wght@400;500;600" },
  rounded:   { id: "rounded",   label: "Rounded / Friendly",  hf: "Bricolage Grotesque", bf: "Bricolage Grotesque", q: "Bricolage+Grotesque:wght@400;500;600;700" },
};

// ═══════════════════════════════════════════════════════════
// SLIDE PRIMITIVES
// ═══════════════════════════════════════════════════════════
function ProgressBar({ idx, tot, C, light }) {
  const pct = ((idx + 1) / tot) * 100;
  return (
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "10px 28px 16px", display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, height: 3, borderRadius: 2, background: light ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.15)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: light ? C.P : "#fff", borderRadius: 2 }} />
      </div>
      <span style={{ fontSize: 10, fontWeight: 500, color: light ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.4)", minWidth: 24, fontFamily: "system-ui" }}>
        {idx + 1}/{tot}
      </span>
    </div>
  );
}

function SwipeArrow({ light }) {
  return (
    <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 44, display: "flex", alignItems: "center", justifyContent: "flex-end", background: light ? "linear-gradient(to left,rgba(0,0,0,0.04),transparent)" : "linear-gradient(to left,rgba(255,255,255,0.05),transparent)", pointerEvents: "none" }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 10 }}>
        <polyline points="9,6 15,12 9,18" stroke={light ? "rgba(0,0,0,0.25)" : "rgba(255,255,255,0.35)"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function STag({ children, C, light }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: light ? C.P : C.PL }}>{children}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SLIDE TYPES
// ═══════════════════════════════════════════════════════════
function HeroSlide({ s, C, F, idx, tot, brand }) {
  return (
    <div style={{ width: 420, height: 525, position: "relative", overflow: "hidden", flexShrink: 0, background: C.LBG, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 36px 52px", fontFamily: F.bf }}>
      <div style={{ position: "absolute", top: -80, right: -80, width: 260, height: 260, borderRadius: "50%", background: C.P, opacity: 0.05 }} />
      <div style={{ position: "absolute", top: 32, left: 36, width: 42, height: 42, borderRadius: 11, background: C.P, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: F.hf, fontWeight: 700, fontSize: 19 }}>
        {(brand || "B").charAt(0).toUpperCase()}
      </div>
      <STag C={C} light>{s.tag || "NEW"}</STag>
      <h1 style={{ fontFamily: F.hf, fontSize: 30, fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.5px", margin: "0 0 14px", color: "#1A1918" }}>{s.headline}</h1>
      <p style={{ fontSize: 13, lineHeight: 1.55, color: "#6B6560", margin: 0, maxWidth: 300 }}>{s.subtext}</p>
      <SwipeArrow light />
      <ProgressBar idx={idx} tot={tot} C={C} light />
    </div>
  );
}

function ProblemSlide({ s, C, F, idx, tot }) {
  return (
    <div style={{ width: 420, height: 525, position: "relative", overflow: "hidden", flexShrink: 0, background: C.DBG, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 36px 52px", fontFamily: F.bf }}>
      <div style={{ position: "absolute", top: -40, right: -40, width: 180, height: 180, borderRadius: "50%", background: C.P, opacity: 0.05 }} />
      <STag C={C}>{s.tag || "THE PROBLEM"}</STag>
      <h2 style={{ fontFamily: F.hf, fontSize: 26, fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.3px", margin: "0 0 16px", color: "#fff" }}>{s.headline}</h2>
      {s.pills?.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
          {s.pills.map((p, i) => (
            <span key={i} style={{ fontSize: 11, padding: "5px 12px", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, color: "#6B6560", textDecoration: "line-through" }}>{p}</span>
          ))}
        </div>
      )}
      <p style={{ fontSize: 13, lineHeight: 1.55, color: "rgba(255,255,255,0.45)", margin: 0 }}>{s.subtext}</p>
      <SwipeArrow />
      <ProgressBar idx={idx} tot={tot} C={C} />
    </div>
  );
}

function SolutionSlide({ s, C, F, idx, tot }) {
  const g = `linear-gradient(165deg,${C.PD} 0%,${C.P} 55%,${C.PL} 100%)`;
  return (
    <div style={{ width: 420, height: 525, position: "relative", overflow: "hidden", flexShrink: 0, background: g, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 36px 52px", fontFamily: F.bf }}>
      <STag C={C}>{s.tag || "THE SOLUTION"}</STag>
      <h2 style={{ fontFamily: F.hf, fontSize: 26, fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.3px", margin: "0 0 16px", color: "#fff" }}>{s.headline}</h2>
      {s.quote && (
        <div style={{ padding: "14px 16px", background: "rgba(0,0,0,0.2)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", color: "rgba(255,255,255,0.4)", marginBottom: 8 }}>KEY INSIGHT</div>
          <p style={{ fontSize: 14, color: "#fff", fontStyle: "italic", margin: 0, lineHeight: 1.5 }}>"{s.quote}"</p>
        </div>
      )}
      <SwipeArrow />
      <ProgressBar idx={idx} tot={tot} C={C} />
    </div>
  );
}

function FeaturesSlide({ s, C, F, idx, tot }) {
  const feats = (s.features || []).slice(0, 4);
  return (
    <div style={{ width: 420, height: 525, position: "relative", overflow: "hidden", flexShrink: 0, background: C.LBG, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 36px 52px", fontFamily: F.bf }}>
      <STag C={C} light>{s.tag || "WHAT YOU GET"}</STag>
      <h2 style={{ fontFamily: F.hf, fontSize: 22, fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.3px", margin: "0 0 14px", color: "#1A1918" }}>{s.headline}</h2>
      {feats.map((f, i) => (
        <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "8px 0", borderBottom: i < feats.length - 1 ? `1px solid ${C.LBR}` : "none" }}>
          <span style={{ color: C.P, fontSize: 14, minWidth: 20, marginTop: 1 }}>{f.icon || "✦"}</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#1A1918", marginBottom: 2 }}>{f.label}</div>
            <div style={{ fontSize: 11, color: "#8A8580", lineHeight: 1.4 }}>{f.description}</div>
          </div>
        </div>
      ))}
      <SwipeArrow light />
      <ProgressBar idx={idx} tot={tot} C={C} light />
    </div>
  );
}

function DetailsSlide({ s, C, F, idx, tot }) {
  return (
    <div style={{ width: 420, height: 525, position: "relative", overflow: "hidden", flexShrink: 0, background: C.DBG, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 36px 52px", fontFamily: F.bf }}>
      {s.tags?.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
          {s.tags.map((t, i) => (
            <span key={i} style={{ fontSize: 10, padding: "4px 10px", background: "rgba(255,255,255,0.07)", borderRadius: 20, color: C.PL }}>{t}</span>
          ))}
        </div>
      )}
      <h2 style={{ fontFamily: F.hf, fontSize: 26, fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.3px", margin: "0 0 12px", color: "#fff" }}>{s.headline}</h2>
      <p style={{ fontSize: 13, lineHeight: 1.55, color: "rgba(255,255,255,0.45)", margin: "0 0 16px" }}>{s.subtext}</p>
      {s.stats?.length > 0 && (
        <div style={{ display: "flex", gap: 28 }}>
          {s.stats.slice(0, 3).map((st, i) => (
            <div key={i}>
              <div style={{ fontFamily: F.hf, fontSize: 26, fontWeight: 700, color: C.PL, lineHeight: 1 }}>{st.number}</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginTop: 4 }}>{st.label}</div>
            </div>
          ))}
        </div>
      )}
      <SwipeArrow />
      <ProgressBar idx={idx} tot={tot} C={C} />
    </div>
  );
}

function HowToSlide({ s, C, F, idx, tot }) {
  const steps = (s.steps || []).slice(0, 3);
  return (
    <div style={{ width: 420, height: 525, position: "relative", overflow: "hidden", flexShrink: 0, background: C.LBG, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 36px 52px", fontFamily: F.bf }}>
      <STag C={C} light>{s.tag || "HOW IT WORKS"}</STag>
      <h2 style={{ fontFamily: F.hf, fontSize: 22, fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.3px", margin: "0 0 14px", color: "#1A1918" }}>{s.headline}</h2>
      {steps.map((st, i) => (
        <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: "9px 0", borderBottom: i < steps.length - 1 ? `1px solid ${C.LBR}` : "none" }}>
          <span style={{ fontFamily: F.hf, fontSize: 22, fontWeight: 300, color: C.P, minWidth: 32, lineHeight: 1 }}>{st.number || String(i + 1).padStart(2, "0")}</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#1A1918", marginBottom: 2 }}>{st.title}</div>
            <div style={{ fontSize: 11, color: "#8A8580", lineHeight: 1.4 }}>{st.description}</div>
          </div>
        </div>
      ))}
      <SwipeArrow light />
      <ProgressBar idx={idx} tot={tot} C={C} light />
    </div>
  );
}

function CTASlide({ s, C, F, idx, tot, brand, handle }) {
  const g = `linear-gradient(165deg,${C.PD} 0%,${C.P} 55%,${C.PL} 100%)`;
  return (
    <div style={{ width: 420, height: 525, position: "relative", overflow: "hidden", flexShrink: 0, background: g, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 36px 52px", fontFamily: F.bf, textAlign: "center" }}>
      <div style={{ width: 52, height: 52, borderRadius: 15, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20, color: "#fff", fontFamily: F.hf, fontWeight: 700, fontSize: 24 }}>
        {(brand || "B").charAt(0).toUpperCase()}
      </div>
      <h2 style={{ fontFamily: F.hf, fontSize: 28, fontWeight: 700, lineHeight: 1.12, letterSpacing: "-0.4px", margin: "0 0 12px", color: "#fff" }}>{s.headline}</h2>
      <p style={{ fontSize: 13, lineHeight: 1.5, color: "rgba(255,255,255,0.6)", margin: "0 0 24px", maxWidth: 280 }}>{s.subtext}</p>
      <div style={{ display: "inline-flex", alignItems: "center", padding: "12px 28px", background: C.LBG, color: C.PD, fontWeight: 600, fontSize: 13, borderRadius: 28, cursor: "pointer" }}>
        {s.cta || `Follow @${handle}`}
      </div>
      {handle && <p style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", margin: "14px 0 0" }}>@{handle}</p>}
      <ProgressBar idx={idx} tot={tot} C={C} />
    </div>
  );
}

const SLIDE_MAP = { hero: HeroSlide, problem: ProblemSlide, solution: SolutionSlide, features: FeaturesSlide, details: DetailsSlide, howto: HowToSlide, cta: CTASlide };

// ═══════════════════════════════════════════════════════════
// INSTAGRAM FRAME
// ═══════════════════════════════════════════════════════════
function IGFrame({ slides, brand, C, F }) {
  const [cur, setCur] = useState(0);
  const tot = slides.length;
  return (
    <div style={{ width: 420, background: "#fff", borderRadius: 14, boxShadow: "0 24px 64px rgba(0,0,0,0.25)", overflow: "hidden", fontFamily: "system-ui,sans-serif" }}>
      {/* Header */}
      <div style={{ padding: "11px 14px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #F0F0F0" }}>
        <div style={{ width: 34, height: 34, borderRadius: "50%", background: `linear-gradient(135deg,${C.P},${C.PD})`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>
          {brand.brandName.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#0A0A0A" }}>@{brand.handle}</div>
          <div style={{ fontSize: 11, color: "#8A8A8A" }}>Sponsored</div>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="5" cy="12" r="1.5" fill="#666" /><circle cx="12" cy="12" r="1.5" fill="#666" /><circle cx="19" cy="12" r="1.5" fill="#666" /></svg>
        </div>
      </div>
      {/* Carousel */}
      <div style={{ width: 420, height: 525, overflow: "hidden", position: "relative" }}>
        <div style={{ display: "flex", transform: `translateX(${-cur * 420}px)`, transition: "transform 0.35s cubic-bezier(0.25,0.46,0.45,0.94)" }}>
          {slides.map((slide, i) => {
            const Comp = SLIDE_MAP[slide.type] || HeroSlide;
            return <Comp key={i} s={slide} C={C} F={F} idx={i} tot={tot} brand={brand.brandName} handle={brand.handle} />;
          })}
        </div>
      </div>
      {/* Actions */}
      <div style={{ padding: "10px 14px 4px", display: "flex", alignItems: "center", gap: 14 }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
        <div style={{ marginLeft: "auto" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
        </div>
      </div>
      {/* Dots */}
      <div style={{ display: "flex", justifyContent: "center", gap: 5, padding: "6px 0" }}>
        {slides.map((_, i) => (
          <div key={i} onClick={() => setCur(i)} style={{ width: i === cur ? 16 : 6, height: 6, borderRadius: 3, background: i === cur ? C.P : "#DBDBDB", cursor: "pointer", transition: "all 0.25s" }} />
        ))}
      </div>
      {/* Caption */}
      <div style={{ padding: "4px 14px 10px" }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#0A0A0A" }}>@{brand.handle} </span>
        <span style={{ fontSize: 13, color: "#0A0A0A" }}>{slides[0]?.headline}</span>
        <div style={{ fontSize: 11, color: "#8A8A8A", marginTop: 4 }}>2 minutes ago</div>
      </div>
      {/* Nav */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, padding: "8px 14px 16px", borderTop: "1px solid #F4F4F4" }}>
        <button onClick={() => setCur(Math.max(0, cur - 1))} disabled={cur === 0} style={{ padding: "8px 20px", borderRadius: 8, border: "1px solid #E4E8EF", background: cur === 0 ? "#F4F4F4" : "#fff", color: cur === 0 ? "#BCBCBC" : "#0A0A0A", fontSize: 13, fontWeight: 500, cursor: cur === 0 ? "not-allowed" : "pointer" }}>← Prev</button>
        <span style={{ fontSize: 12, color: "#8A8A8A" }}>{cur + 1} / {tot}</span>
        <button onClick={() => setCur(Math.min(tot - 1, cur + 1))} disabled={cur === tot - 1} style={{ padding: "8px 20px", borderRadius: 8, border: "none", background: cur === tot - 1 ? "#F4F4F4" : C.P, color: cur === tot - 1 ? "#BCBCBC" : "#fff", fontSize: 13, fontWeight: 500, cursor: cur === tot - 1 ? "not-allowed" : "pointer" }}>Next →</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// BRAND FORM
// ═══════════════════════════════════════════════════════════
const STEPS = [
  { key: "topic",        q: "What's this carousel about?",        ph: "e.g. How I automated my Instagram posting with AI", type: "text" },
  { key: "brandName",    q: "Brand or creator name",              ph: "e.g. Durgesh Dev",    type: "text" },
  { key: "handle",       q: "Instagram handle (no @)",            ph: "e.g. durgesh.dev",    type: "text" },
  { key: "primaryColor", q: "Primary brand color",                ph: "#6366F1",             type: "color" },
  { key: "fontStyle",    q: "Font vibe?",    type: "select", opts: Object.values(FONTS).map((f) => ({ v: f.id, l: f.label + " — " + f.hf })) },
  { key: "tone",         q: "Content tone?", type: "select", opts: [{ v: "professional", l: "🎯 Professional" }, { v: "casual", l: "😊 Casual" }, { v: "bold", l: "⚡ Bold" }, { v: "minimal", l: "◻ Minimal" }, { v: "playful", l: "🎉 Playful" }] },
];

const inputStyle = { width: "100%", padding: "14px 18px", fontSize: 15, background: "#161618", border: "1px solid #2A2A2C", borderRadius: 10, color: "#F5F5F5", outline: "none", boxSizing: "border-box", fontFamily: "system-ui", transition: "border-color 0.2s" };

function BrandForm({ onDone }) {
  const [step, setStep] = useState(0);
  const [vals, setVals] = useState({ topic: "", brandName: "", handle: "", primaryColor: "#6366F1", fontStyle: "modern", tone: "professional" });
  const [txt, setTxt] = useState("");
  const [err, setErr] = useState("");
  const cur = STEPS[step];
  const pct = (step / STEPS.length) * 100;

  const advance = (newVals) => {
    if (step < STEPS.length - 1) { setStep((s) => s + 1); setTxt(""); setErr(""); }
    else onDone(newVals);
  };

  const handleNext = () => {
    if (cur.type === "select") return;
    const val = cur.key === "primaryColor" ? vals.primaryColor : txt.trim();
    if (!val) { setErr("This field is required"); return; }
    const nv = { ...vals, [cur.key]: val };
    setVals(nv);
    advance(nv);
  };

  const handleSelect = (v) => {
    const nv = { ...vals, [cur.key]: v };
    setVals(nv);
    advance(nv);
  };

  const previewPalette = buildPalette(vals.primaryColor);

  return (
    <div style={{ minHeight: "100vh", background: "#0D0D0F", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "system-ui,sans-serif", padding: "24px" }}>
      {/* Progress */}
      <div style={{ width: "100%", maxWidth: 520, marginBottom: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: "#6B6B6B" }}>Step {step + 1} of {STEPS.length}</span>
          <span style={{ fontSize: 12, color: "#6B6B6B" }}>{Math.round(pct)}%</span>
        </div>
        <div style={{ height: 3, background: "#2A2A2C", borderRadius: 2 }}>
          <div style={{ height: "100%", width: `${pct}%`, background: "#6366F1", borderRadius: 2, transition: "width 0.4s" }} />
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: 520 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: "#6366F1", marginBottom: 14 }}>
          {String(step + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}
        </div>
        <h2 style={{ fontSize: 26, fontWeight: 700, color: "#F5F5F5", margin: "0 0 24px", lineHeight: 1.2 }}>{cur.q}</h2>

        {cur.type === "text" && (
          <div>
            <input value={txt} onChange={(e) => { setTxt(e.target.value); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && handleNext()} placeholder={cur.ph} autoFocus style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#6366F1")} onBlur={(e) => (e.target.style.borderColor = "#2A2A2C")} />
            {err && <p style={{ fontSize: 12, color: "#EF4444", margin: "8px 0 0" }}>{err}</p>}
            <button onClick={handleNext} style={{ marginTop: 16, padding: "13px 28px", background: "#6366F1", color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              Continue →
            </button>
          </div>
        )}

        {cur.type === "color" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
              <input type="color" value={vals.primaryColor} onChange={(e) => setVals((v) => ({ ...v, primaryColor: e.target.value }))}
                style={{ width: 52, height: 52, border: "none", borderRadius: 10, cursor: "pointer", background: "none", padding: 0 }} />
              <input value={vals.primaryColor} onChange={(e) => { const v = e.target.value; if (/^#[0-9a-fA-F]{0,6}$/.test(v)) setVals((vv) => ({ ...vv, primaryColor: v })); }}
                placeholder="#6366F1" style={{ ...inputStyle, fontFamily: "monospace", flex: 1 }}
                onFocus={(e) => (e.target.style.borderColor = "#6366F1")} onBlur={(e) => (e.target.style.borderColor = "#2A2A2C")} />
            </div>
            <div style={{ height: 6, borderRadius: 3, background: `linear-gradient(90deg,${previewPalette.PD},${previewPalette.P},${previewPalette.PL})`, marginBottom: 16 }} />
            <button onClick={handleNext} style={{ padding: "13px 28px", background: "#6366F1", color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              Use this color →
            </button>
          </div>
        )}

        {cur.type === "select" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {cur.opts.map((opt) => (
              <button key={opt.v} onClick={() => handleSelect(opt.v)}
                style={{ padding: "14px 16px", background: "#161618", border: "1px solid #2A2A2C", borderRadius: 10, color: "#E5E5E5", fontSize: 13, fontWeight: 500, cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#6366F1"; e.currentTarget.style.background = "#1A1A2E"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#2A2A2C"; e.currentTarget.style.background = "#161618"; }}>
                {opt.l}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// GENERATING SCREEN
// ═══════════════════════════════════════════════════════════
function GeneratingScreen({ brand }) {
  const msgs = ["Analyzing your brand...", "Building slide narrative...", "Crafting hooks and headlines...", "Designing color system...", "Writing feature copy...", "Adding final polish..."];
  const [mi, setMi] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setMi((i) => (i + 1) % msgs.length), 900);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ minHeight: "100vh", background: "#0D0D0F", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "system-ui" }}>
      <style>{`@keyframes shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(200%)}}`}</style>
      <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#6366F1,#A855F7)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28, fontSize: 28 }}>✨</div>
      <h2 style={{ fontSize: 22, fontWeight: 700, color: "#F5F5F5", margin: "0 0 10px" }}>Building {brand.brandName}'s Carousel</h2>
      <p style={{ fontSize: 14, color: "#6B6B6B", margin: 0 }}>{msgs[mi]}</p>
      <div style={{ marginTop: 32, width: 220, height: 3, background: "#2A2A2C", borderRadius: 2, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", top: 0, left: 0, height: "100%", width: "40%", background: "linear-gradient(90deg,transparent,#6366F1,#A855F7,transparent)", animation: "shimmer 1.4s linear infinite" }} />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// CLAUDE API
// ═══════════════════════════════════════════════════════════
async function generateCarousel(brand) {
  const sys = `You are an expert Instagram carousel content writer. Generate viral, engaging content.

CRITICAL: Return ONLY raw JSON. Zero explanation. Zero markdown. Zero code fences. Start with { and end with }.

Generate a 7-slide Instagram carousel with this exact structure:
{
  "slides": [
    {"type":"hero","tag":"2-3 WORD TAG","headline":"Punchy scroll-stopping headline 5-8 words","subtext":"One compelling supporting sentence 12-18 words"},
    {"type":"problem","tag":"THE PROBLEM","headline":"Pain point headline 5-7 words","subtext":"Why this problem hurts 12-16 words","pills":["old method","broken approach","slow process","manual task"]},
    {"type":"solution","tag":"THE FIX","headline":"Solution headline 5-7 words","quote":"One punchy insight that makes people nod 15-20 words"},
    {"type":"features","tag":"WHAT YOU GET","headline":"What this gives you 4-6 words","features":[{"icon":"✦","label":"Feature Name","description":"Short benefit 6-8 words"},{"icon":"◆","label":"Feature Name","description":"Short benefit 6-8 words"},{"icon":"●","label":"Feature Name","description":"Short benefit 6-8 words"},{"icon":"◉","label":"Feature Name","description":"Short benefit 6-8 words"}]},
    {"type":"details","tags":["Tag1","Tag2","Tag3"],"headline":"The numbers or depth headline","subtext":"Context sentence 10-14 words","stats":[{"number":"10x","label":"metric one"},{"number":"5h","label":"saved weekly"},{"number":"0$","label":"extra cost"}]},
    {"type":"howto","tag":"HOW IT WORKS","headline":"Simple 3-step process headline","steps":[{"number":"01","title":"Step title","description":"6-8 word description"},{"number":"02","title":"Step title","description":"6-8 word description"},{"number":"03","title":"Step title","description":"6-8 word description"}]},
    {"type":"cta","headline":"Final CTA headline 5-7 words","subtext":"One persuasive reason to act now 10-14 words","cta":"Action button text"}
  ]
}

Brand: ${brand.brandName} | Handle: @${brand.handle} | Tone: ${brand.tone}
Topic: ${brand.topic}

Write specific content about the topic. Use concrete verbs and numbers. Match the ${brand.tone} tone throughout.`

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${import.meta.env.VITE_GROQ_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: sys },
        { role: "user", content: `Generate the carousel about: ${brand.topic}` }
      ],
      max_tokens: 2000,
      temperature: 0.7,
    }),
  });

  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  const raw = data.choices[0].message.content;
  const clean = raw.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
  return JSON.parse(clean);
}

// ═══════════════════════════════════════════════════════════
// ROOT APP
// ═══════════════════════════════════════════════════════════
export default function App() {
  const [phase, setPhase] = useState("collect");
  const [brand, setBrand] = useState(null);
  const [carouselData, setCarouselData] = useState(null);
  const [error, setError] = useState("");
  const [palette, setPalette] = useState(null);
  const [fonts, setFonts] = useState(null);

  useEffect(() => {
    if (!brand) return;
    const f = FONTS[brand.fontStyle] || FONTS.modern;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${f.q}&display=swap`;
    document.head.appendChild(link);
    setFonts(f);
    setPalette(buildPalette(brand.primaryColor));
  }, [brand]);

  const run = async (brandData) => {
    try {
      const data = await generateCarousel(brandData);
      setCarouselData(data);
      setPhase("preview");
    } catch (e) {
      setError("Generation failed: " + e.message);
      setPhase("error");
    }
  };

  const handleFormDone = (brandData) => {
    setBrand(brandData);
    setPhase("generating");
    run(brandData);
  };

  const handleRegenerate = () => {
    if (!brand) return;
    setPhase("generating");
    run(brand);
  };

  const reset = () => {
    setPhase("collect");
    setBrand(null);
    setCarouselData(null);
    setError("");
    setPalette(null);
    setFonts(null);
  };

  if (phase === "collect") return <BrandForm onDone={handleFormDone} />;
  if (phase === "generating") return <GeneratingScreen brand={brand || { brandName: "Your Brand" }} />;

  if (phase === "error") return (
    <div style={{ minHeight: "100vh", background: "#0D0D0F", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: "system-ui", padding: 24 }}>
      <div style={{ fontSize: 32 }}>⚠️</div>
      <p style={{ color: "#EF4444", fontSize: 15, textAlign: "center", maxWidth: 400 }}>{error}</p>
      <button onClick={reset} style={{ padding: "12px 24px", background: "#6366F1", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600 }}>Try Again</button>
    </div>
  );

  if (phase === "preview" && carouselData && palette && fonts && brand) {
    return (
      <div style={{ minHeight: "100vh", background: "#0D0D0F", fontFamily: "system-ui,sans-serif" }}>
        {/* Topbar */}
        <div style={{ padding: "14px 24px", borderBottom: "1px solid #2A2A2C", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: palette.P }} />
            <span style={{ color: "#F5F5F5", fontSize: 14, fontWeight: 600 }}>{brand.brandName}</span>
            <span style={{ color: "#6B6B6B", fontSize: 14 }}>@{brand.handle}</span>
            <span style={{ fontSize: 11, padding: "3px 8px", background: "#1E1E20", borderRadius: 6, color: "#6B6B6B", border: "1px solid #2A2A2C" }}>{FONTS[brand.fontStyle]?.label}</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={handleRegenerate} style={{ padding: "8px 16px", background: "#161618", border: "1px solid #2A2A2C", borderRadius: 8, color: "#E5E5E5", fontSize: 13, cursor: "pointer" }}>↺ Regenerate</button>
            <button onClick={reset} style={{ padding: "8px 16px", background: "#161618", border: "1px solid #2A2A2C", borderRadius: 8, color: "#E5E5E5", fontSize: 13, cursor: "pointer" }}>← New Carousel</button>
          </div>
        </div>

        {/* Preview */}
        <div style={{ display: "flex", justifyContent: "center", padding: "32px 24px 40px" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            <IGFrame slides={carouselData.slides} brand={brand} C={palette} F={fonts} />
            {/* Export hint */}
            <div style={{ maxWidth: 420, padding: "14px 18px", background: "#161618", border: "1px solid #2A2A2C", borderRadius: 10 }}>
              <p style={{ fontSize: 12, color: "#6B6B6B", margin: "0 0 6px", fontWeight: 600, color: "#A0A0A0" }}>Export to 1080×1350px PNGs</p>
              <p style={{ fontSize: 11, color: "#6B6B6B", margin: 0, lineHeight: 1.6 }}>
                Use the Playwright export script from the prompt doc. Key setting: <code style={{ background: "#2A2A2C", padding: "1px 6px", borderRadius: 4, fontSize: 10 }}>device_scale_factor=2.5714</code> — keeps the 420px layout, scales output to 1080px without reflowing.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
