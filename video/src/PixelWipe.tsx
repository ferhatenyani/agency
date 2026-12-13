import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, clamp, SNAP, type ColorName } from "./theme";

/**
 * Pixel transition: square cells grow in along a diagonal wave (covering the
 * cut), then shrink away in the same order. Mid-point = `duration / 2`.
 * Cells take colours from `colors`, banded across the diagonal like the
 * site's hero ribbon.
 */
export const PixelWipe: React.FC<{
  colors: ColorName[];
  duration?: number;
  cols?: number;
}> = ({ colors, duration = 30, cols = 24 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const size = width / cols;
  const rows = Math.ceil(height / size);
  const half = duration / 2;
  const cells = [];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      // diagonal order with a little deterministic jitter
      const jitter = ((x * 7919 + y * 104729) % 97) / 97;
      const order = (x / cols) * 0.7 + (1 - y / rows) * 0.3 + jitter * 0.18;
      const lag = order * half * 0.75;
      const band = Math.min(colors.length - 1, Math.floor(((x / cols + y / rows) / 2 + jitter * 0.15) * colors.length));
      const scale =
        frame < half
          ? interpolate(frame, [lag, lag + half * 0.35], [0, 1.02], { ...clamp, easing: SNAP })
          : interpolate(frame, [half + lag, half + lag + half * 0.35], [1.02, 0], { ...clamp, easing: SNAP });
      if (scale <= 0) continue;
      cells.push(
        <div
          key={`${x}-${y}`}
          style={{
            position: "absolute",
            left: x * size,
            top: y * size,
            width: size,
            height: size,
            background: C[colors[band]],
            scale: String(scale),
          }}
        />,
      );
    }
  }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{cells}</AbsoluteFill>;
};
