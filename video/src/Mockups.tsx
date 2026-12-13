import { interpolate, useCurrentFrame } from "remotion";
import { C, clamp, EASE, mono, sans } from "./theme";

// Faux product UIs for the concept projects. All motion is frame-driven.
// `at` lets a still (cover) render the finished state: pass a large frame.

const useT = (at?: number) => {
  const f = useCurrentFrame();
  return at ?? f;
};

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: 14,
  boxShadow: "0 1px 0 rgba(0,0,0,0.04), 0 20px 50px -20px rgba(0,0,0,0.25)",
};

// ---------------------------------------------------------------- Halden ---
export const HaldenUI: React.FC<{ at?: number }> = ({ at }) => {
  const t = useT(at);
  const balance = interpolate(t, [10, 60], [0, 248930.12], { ...clamp, easing: EASE });
  const draw = interpolate(t, [18, 75], [1, 0], { ...clamp, easing: EASE });
  const line = "M0 150 C 60 140, 90 90, 150 100 S 250 40, 320 70 S 430 20, 520 30 S 600 10, 640 12";
  const tx = [
    ["Studio rent", "-2,400.00"],
    ["Invoice #1043 paid", "+8,250.00"],
    ["Payroll", "-31,980.40"],
    ["Card • Figma", "-45.00"],
  ];
  return (
    <div style={{ width: 1120, height: 720, ...card, overflow: "hidden", fontFamily: sans, color: C.ink, display: "flex", flexDirection: "column" }}>
      <div style={{ height: 44, background: C.paper2, display: "flex", alignItems: "center", gap: 8, padding: "0 16px" }}>
        {[C.orange, C.sun, C.lime].map((c) => (
          <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
        ))}
        <div style={{ marginLeft: 24, flex: 1, maxWidth: 420, height: 26, borderRadius: 13, background: "#fff", fontFamily: mono, fontSize: 13, color: C.mute, display: "flex", alignItems: "center", padding: "0 14px" }}>
          app.halden.bank/overview
        </div>
      </div>
      <div style={{ flex: 1, display: "flex" }}>
        <div style={{ width: 200, background: C.navy, color: "#fff", padding: 24, display: "flex", flexDirection: "column", gap: 18, fontSize: 16 }}>
          <div style={{ fontSize: 22, fontWeight: 500, marginBottom: 18 }}>halden</div>
          {["Overview", "Payments", "Invoices", "Cards", "Team"].map((l, i) => (
            <div key={l} style={{ opacity: i === 0 ? 1 : 0.55, display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 8, height: 8, background: i === 0 ? C.lime : "transparent", border: i === 0 ? "none" : "1px solid #fff6" }} />
              {l}
            </div>
          ))}
        </div>
        <div style={{ flex: 1, padding: 32, background: "#f7f7f5", display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 15, color: C.mute }}>Good morning, Ana</div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div style={{ fontSize: 64, fontWeight: 300, letterSpacing: "-0.04em", lineHeight: 1 }}>
              €{balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div style={{ background: C.cobalt, color: "#fff", borderRadius: 999, padding: "12px 22px", fontSize: 16 }}>New payment</div>
          </div>
          <div style={{ ...card, padding: 20, height: 210 }}>
            <svg width="100%" height="170" viewBox="0 0 640 170" preserveAspectRatio="none">
              <path d={line} fill="none" stroke={C.cobalt} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={draw} />
              <path d={`${line} L640 170 L0 170 Z`} fill={C.cobalt} opacity={interpolate(t, [50, 80], [0, 0.08], clamp)} />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {tx.map(([l, v], i) => (
              <div
                key={l}
                style={{
                  ...card,
                  boxShadow: "none",
                  padding: "14px 18px",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 16,
                  opacity: interpolate(t, [30 + i * 6, 45 + i * 6], [0, 1], clamp),
                  translate: `0px ${interpolate(t, [30 + i * 6, 50 + i * 6], [24, 0], { ...clamp, easing: EASE })}px`,
                }}
              >
                <span>{l}</span>
                <span style={{ fontFamily: mono, color: v.startsWith("+") ? "#1a9a52" : C.ink }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------- Orbit ---
const Phone: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ width: 380, height: 780, borderRadius: 56, background: C.ink, padding: 12, boxShadow: "0 40px 80px -30px rgba(0,0,0,0.5)", ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 44, overflow: "hidden", position: "relative" }}>
      {children}
      <div style={{ position: "absolute", top: 12, left: "50%", translate: "-50% 0", width: 110, height: 32, borderRadius: 16, background: C.ink }} />
    </div>
  </div>
);

export const OrbitUI: React.FC<{ at?: number }> = ({ at }) => {
  const t = useT(at);
  const route = "M40 420 C 80 360, 60 300, 120 270 S 220 260, 230 190 S 300 110, 330 80";
  const km = interpolate(t, [10, 70], [0, 12.4], { ...clamp, easing: EASE });
  return (
    <div style={{ display: "flex", gap: 48, alignItems: "flex-start", fontFamily: sans }}>
      <Phone style={{ rotate: `${interpolate(t, [0, 40], [-14, -6], { ...clamp, easing: EASE })}deg`, translate: `0px ${interpolate(t, [0, 40], [120, 40], { ...clamp, easing: EASE })}px` }}>
        <div style={{ position: "absolute", inset: 0, background: C.navy, color: "#fff", padding: "70px 28px 28px" }}>
          <div style={{ fontFamily: mono, fontSize: 13, opacity: 0.6 }}>SAT • LONG RUN</div>
          <div style={{ fontSize: 72, fontWeight: 300, letterSpacing: "-0.04em", marginTop: 6 }}>
            {km.toFixed(1)}
            <span style={{ fontSize: 26, opacity: 0.6 }}> km</span>
          </div>
          <svg width="330" height="440" viewBox="0 0 360 460" style={{ marginTop: 8 }}>
            {Array.from({ length: 9 }).map((_, i) => (
              <path key={i} d={`M0 ${60 + i * 48} Q 180 ${30 + i * 52} 360 ${70 + i * 44}`} stroke="#ffffff14" fill="none" />
            ))}
            <path d={route} stroke={C.pink} strokeWidth={7} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={interpolate(t, [8, 70], [1, 0], { ...clamp, easing: EASE })} />
            <circle cx={330} cy={80} r={interpolate(t, [66, 76], [0, 12], clamp)} fill={C.lime} />
          </svg>
        </div>
      </Phone>
      <Phone style={{ rotate: `${interpolate(t, [6, 46], [14, 5], { ...clamp, easing: EASE })}deg`, translate: `0px ${interpolate(t, [6, 46], [200, 0], { ...clamp, easing: EASE })}px` }}>
        <div style={{ position: "absolute", inset: 0, background: C.paper, padding: "70px 24px 24px", color: C.ink }}>
          <div style={{ fontSize: 34, fontWeight: 400, letterSpacing: "-0.03em" }}>This week</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 180, marginTop: 24 }}>
            {[0.4, 0.7, 0.25, 0.9, 0.5, 1, 0.3].map((h, i) => (
              <div key={i} style={{ flex: 1, height: `${interpolate(t, [20 + i * 3, 50 + i * 3], [0, h * 100], { ...clamp, easing: EASE })}%`, background: i === 5 ? C.pink : C.navy, borderRadius: 4 }} />
            ))}
          </div>
          {["Hill repeats • 6×400m", "Easy • 8 km", "Long run • 21 km"].map((l, i) => (
            <div key={l} style={{ marginTop: 14, background: "#fff", borderRadius: 18, padding: "18px 18px", fontSize: 18, display: "flex", alignItems: "center", gap: 12, opacity: interpolate(t, [36 + i * 6, 50 + i * 6], [0, 1], clamp) }}>
              <div style={{ width: 12, height: 12, background: [C.orange, C.lime, C.pink][i] }} />
              {l}
            </div>
          ))}
        </div>
      </Phone>
    </div>
  );
};

// ----------------------------------------------------------------- Lumen ---
const ANSWER =
  "Three clauses changed. 7.2 now caps liability at 12 months of fees, 9.1 adds a 30-day cure period, and 14.3 moves governing law to Ireland.";

export const LumenUI: React.FC<{ at?: number }> = ({ at }) => {
  const t = useT(at);
  const chars = Math.floor(interpolate(t, [28, 88], [0, ANSWER.length], clamp));
  return (
    <div style={{ width: 1080, height: 700, ...card, background: C.navy, color: "#fff", fontFamily: sans, padding: 40, display: "flex", flexDirection: "column", gap: 26, overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: mono, fontSize: 14, opacity: 0.6 }}>
        <span>LUMEN / MATTER 2291</span>
        <span>3 SOURCES</span>
      </div>
      <div
        style={{
          alignSelf: "flex-end",
          background: "#ffffff14",
          borderRadius: 22,
          padding: "18px 24px",
          fontSize: 24,
          maxWidth: 640,
          opacity: interpolate(t, [4, 16], [0, 1], clamp),
          translate: `0px ${interpolate(t, [4, 20], [20, 0], { ...clamp, easing: EASE })}px`,
        }}
      >
        What changed between v3 and v4 of the services agreement?
      </div>
      <div style={{ display: "flex", gap: 18 }}>
        <div style={{ width: 40, height: 40, background: C.lime, flexShrink: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3, padding: 6 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ background: C.navy, opacity: (Math.floor(t / 4) + i) % 3 === 0 && chars < ANSWER.length ? 1 : 0.15 }} />
          ))}
        </div>
        <div style={{ fontSize: 34, lineHeight: 1.35, fontWeight: 300, letterSpacing: "-0.015em" }}>
          {ANSWER.slice(0, chars)}
          {chars < ANSWER.length && <span style={{ display: "inline-block", width: 16, height: 34, background: C.lime, marginLeft: 4, translate: "0 6px" }} />}
        </div>
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: "auto" }}>
        {["§7.2 Liability", "§9.1 Termination", "§14.3 Governing law"].map((s, i) => (
          <div key={s} style={{ border: `2px solid ${C.lime}`, color: C.lime, borderRadius: 999, padding: "10px 18px", fontFamily: mono, fontSize: 16, opacity: interpolate(t, [80 + i * 5, 92 + i * 5], [0, 1], clamp), scale: String(interpolate(t, [80 + i * 5, 92 + i * 5], [0.8, 1], { ...clamp, easing: EASE })) }}>
            {s}
          </div>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------- Fieldnote ---
export const FieldnoteUI: React.FC<{ at?: number }> = ({ at }) => {
  const t = useT(at);
  const kpis: [string, number, string][] = [
    ["Trucks on road", 184, ""],
    ["On-time", 97.2, "%"],
    ["Fuel saved", 12.8, "%"],
  ];
  const paths = [
    "M60 300 C 160 260, 220 140, 380 120 S 560 80, 620 60",
    "M40 80 C 140 120, 260 200, 360 230 S 520 300, 640 280",
    "M100 380 C 200 330, 300 320, 420 360 S 560 380, 650 340",
  ];
  return (
    <div style={{ width: 1120, height: 720, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "150px 1fr", gap: 16, fontFamily: sans, color: C.ink }}>
      {kpis.map(([l, v, u], i) => (
        <div key={l} style={{ ...card, padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: interpolate(t, [i * 5, 15 + i * 5], [0, 1], clamp) }}>
          <div style={{ fontFamily: mono, fontSize: 13, color: C.mute, textTransform: "uppercase" }}>{l}</div>
          <div style={{ fontSize: 56, fontWeight: 300, letterSpacing: "-0.04em", lineHeight: 1 }}>
            {interpolate(t, [8, 60], [0, v], { ...clamp, easing: EASE }).toFixed(v % 1 ? 1 : 0)}
            {u}
          </div>
        </div>
      ))}
      <div style={{ ...card, gridColumn: "1 / 3", background: C.navy, position: "relative", overflow: "hidden" }}>
        <svg width="100%" height="100%" viewBox="0 0 700 420" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 30 }).map((_, x) =>
            Array.from({ length: 18 }).map((__, y) => <rect key={`${x}-${y}`} x={x * 24} y={y * 24} width={2} height={2} fill="#ffffff22" />),
          )}
          {paths.map((d, i) => (
            <g key={i}>
              <path d={d} stroke="#ffffff30" strokeWidth={3} fill="none" />
              <path d={d} stroke={[C.sun, C.pink, C.lime][i]} strokeWidth={4} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={interpolate(t, [10 + i * 6, 80 + i * 6], [1, 0.25 + i * 0.15], { ...clamp, easing: EASE })} />
            </g>
          ))}
        </svg>
        <div style={{ position: "absolute", left: 24, top: 20, fontFamily: mono, fontSize: 13, color: "#fff9" }}>LIVE FLEET • EU-WEST</div>
      </div>
      <div style={{ ...card, padding: 24, display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: mono, fontSize: 13, color: C.mute }}>DELIVERIES / DAY</div>
        <div style={{ flex: 1, display: "flex", alignItems: "flex-end", gap: 8, marginTop: 16 }}>
          {[0.5, 0.62, 0.48, 0.8, 0.72, 0.95, 0.88].map((h, i) => (
            <div key={i} style={{ flex: 1, height: `${interpolate(t, [24 + i * 3, 56 + i * 3], [0, h * 100], { ...clamp, easing: EASE })}%`, background: i === 5 ? C.sun : C.navy }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const MOCKUPS: Record<string, React.FC<{ at?: number }>> = {
  halden: HaldenUI,
  orbit: OrbitUI,
  lumen: LumenUI,
  fieldnote: FieldnoteUI,
};
