import { ImageResponse } from "next/og";
import { pixelField, site } from "@/content/site";

export const alt = `${site.legalName}: web, mobile and AI development`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Link preview: wordmark, a slice of the pixel ribbon and the headline.
export default function Image() {
  const bands = pixelField.bands;
  const cells: { x: number; y: number; c: string }[] = [];
  for (let r = 0; r < 6; r++)
    for (let c = 34; c < 60; c++) {
      const top = 2 + 2 * Math.sin(c * 0.15);
      if (r < top || (r * 7 + c * 11) % 9 === 0) continue;
      cells.push({ x: c * 20, y: 160 + r * 20, c: bands[Math.min(5, Math.floor((c - 34) / 4.5))] });
    }

  return new ImageResponse(
    (
      <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", background: "#efeeea", color: "#0e0e0d" }}>
        <div style={{ position: "absolute", top: 52, left: 64, fontSize: 34, display: "flex" }}>
          {site.name}
          <span style={{ color: "#ff5436", fontSize: 18 }}>®</span>
        </div>
        <div style={{ position: "absolute", top: 60, right: 64, fontSize: 20, letterSpacing: 1, color: "#5f5e59" }}>
          WEB · MOBILE · AI
        </div>
        {cells.map((p, i) => (
          <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: 19, height: 19, background: p.c }} />
        ))}
        <div
          style={{
            position: "absolute",
            left: 56,
            bottom: 48,
            display: "flex",
            flexDirection: "column",
            fontSize: 132,
            lineHeight: 0.9,
            letterSpacing: -6,
          }}
        >
          <div style={{ display: "flex" }}>
            Software <span style={{ color: "#ff5436", marginLeft: 28 }}>&amp;</span>
          </div>
          <div>Intelligence</div>
        </div>
      </div>
    ),
    size,
  );
}
