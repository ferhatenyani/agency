import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0c0c0b",
          color: "#ecebe6",
          fontSize: 120,
          letterSpacing: -6,
        }}
      >
        a<span style={{ color: "#ff5436", fontSize: 40, marginTop: -60 }}>●</span>
      </div>
    ),
    size,
  );
}
