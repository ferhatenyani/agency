import { AbsoluteFill } from "remotion";
import { MOCKUPS } from "./Mockups";
import { C, PROJECTS, mono } from "./theme";

/** Project cover still for the site's work grid (rendered at its settled state). */
export const Cover: React.FC<{ slug: string }> = ({ slug }) => {
  const p = PROJECTS.find((x) => x.slug === slug) ?? PROJECTS[0];
  const Mock = MOCKUPS[p.slug];
  return (
    <AbsoluteFill style={{ background: C[p.bg], alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {/* faint pixel grid texture */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C[p.fg]}22 1.5px, transparent 1.5px)`,
          backgroundSize: "32px 32px",
        }}
      />
      <div style={{ scale: "1.05", translate: "60px 60px" }}>
        <Mock at={400} />
      </div>
      <div style={{ position: "absolute", left: 48, bottom: 40, fontFamily: mono, fontSize: 22, color: C[p.fg], letterSpacing: "0.04em" }}>
        {p.client.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};
