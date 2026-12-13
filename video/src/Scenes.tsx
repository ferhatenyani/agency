import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MOCKUPS } from "./Mockups";
import { C, clamp, EASE, mono, sans, serif, type Project } from "./theme";

/** One line of kinetic type that slides up from behind a mask. */
const Line: React.FC<{ children: React.ReactNode; delay: number; style?: React.CSSProperties }> = ({ children, delay, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.24em", marginBottom: "-0.24em" }}>
      <div style={{ translate: `0 ${interpolate(f, [delay, delay + 22], [110, 0], { ...clamp, easing: EASE })}%`, ...style }}>{children}</div>
    </div>
  );
};

export const ProjectScene: React.FC<{ project: Project; index: number }> = ({ project, index }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const Mock = MOCKUPS[project.slug];
  const fg = C[project.fg];

  return (
    <AbsoluteFill style={{ background: C[project.bg], color: fg, fontFamily: sans }}>
      <div style={{ position: "absolute", left: 96, top: 80, right: 96, display: "flex", justifyContent: "space-between", fontFamily: mono, fontSize: 20, letterSpacing: "0.04em", textTransform: "uppercase" }}>
        <span>({String(index + 1).padStart(2, "0")}) Concept</span>
        <span>{project.tags.join(" / ")}</span>
      </div>

      <Interactive.Div name="Project title" style={{ position: "absolute", left: 96, bottom: 96, width: 720 }}>
        <Line delay={6} style={{ fontSize: 150, fontWeight: 300, letterSpacing: "-0.055em", lineHeight: 0.92 }}>
          {project.client}
        </Line>
        <Line delay={14} style={{ fontFamily: serif, fontStyle: "italic", fontSize: 52, lineHeight: 1.1, marginTop: 24 }}>
          {project.title}
        </Line>
      </Interactive.Div>

      <Interactive.Div
        name="Mockup"
        style={{
          position: "absolute",
          right: 80,
          top: "50%",
          transformOrigin: "right center",
          translate: `${interpolate(f, [0, 30], [140, 0], { ...clamp, easing: EASE })}px -50%`,
          scale: String(interpolate(f, [0, durationInFrames], [0.9, 0.96], clamp)),
          opacity: interpolate(f, [0, 10], [0, 1], clamp),
        }}
      >
        <Mock />
      </Interactive.Div>
    </AbsoluteFill>
  );
};

export const IntroScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.paper, color: C.ink, fontFamily: sans, justifyContent: "center", padding: "0 96px" }}>
      <div style={{ position: "absolute", top: 80, left: 96, right: 96, display: "flex", justifyContent: "space-between", fontFamily: mono, fontSize: 20, letterSpacing: "0.04em", textTransform: "uppercase", opacity: interpolate(f, [10, 25], [0, 1], clamp) }}>
        <span>Selected concepts</span>
        <span>Web / Mobile / AI</span>
      </div>
      <Line delay={4} style={{ fontSize: 300, fontWeight: 300, letterSpacing: "-0.07em", lineHeight: 0.9 }}>
        agency<span style={{ fontSize: 60, verticalAlign: "top", color: C.orange }}>®</span>
      </Line>
      <Line delay={14} style={{ fontFamily: serif, fontStyle: "italic", fontSize: 80, color: C.cobalt, marginTop: 20 }}>
        things we could build together
      </Line>
    </AbsoluteFill>
  );
};

export const OutroScene: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.night, color: C.paper, fontFamily: sans, justifyContent: "center", padding: "0 96px", opacity: interpolate(f, [durationInFrames - 10, durationInFrames], [1, 0], clamp) }}>
      <Line delay={2} style={{ fontSize: 200, fontWeight: 300, letterSpacing: "-0.06em", lineHeight: 0.9 }}>
        Software
      </Line>
      <Line delay={8} style={{ fontSize: 200, fontWeight: 300, letterSpacing: "-0.06em", lineHeight: 0.9, display: "flex", gap: 40, alignItems: "baseline" }}>
        <span style={{ fontFamily: serif, fontStyle: "italic", color: C.lime, fontSize: 140 }}>&amp;</span> Intelligence
      </Line>
      <div style={{ display: "flex", gap: 10, marginTop: 60 }}>
        {(["cobalt", "pink", "lime", "sun", "orange"] as const).map((c, i) => (
          <div key={c} style={{ width: 28, height: 28, background: C[c], scale: String(interpolate(f, [14 + i * 3, 24 + i * 3], [0, 1], { ...clamp, easing: EASE })) }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
