import { AbsoluteFill, Sequence } from "remotion";
import { PixelWipe } from "./PixelWipe";
import { IntroScene, OutroScene, ProjectScene } from "./Scenes";
import { PROJECTS, type ColorName } from "./theme";

export const INTRO = 90;
export const SCENE = 110;
export const OUTRO = 70;
export const WIPE = 30;
export const REEL_DURATION = INTRO + SCENE * PROJECTS.length + OUTRO; // 600 = 20s @ 30fps

/** Showreel: intro, four concept projects, outro. Pixel wipes cover each cut. */
export const Reel: React.FC = () => {
  const cuts = [INTRO, ...PROJECTS.map((_, i) => INTRO + SCENE * (i + 1))];
  const wipeColors: ColorName[][] = [
    ["navy", "cobalt", "sun"],
    ["cobalt", "pink", "orange"],
    ["pink", "lime", "navy"],
    ["lime", "sun", "orange"],
    ["sun", "navy", "pink"],
  ];

  return (
    <AbsoluteFill>
      <Sequence name="Intro" durationInFrames={INTRO}>
        <IntroScene />
      </Sequence>
      {PROJECTS.map((p, i) => (
        <Sequence key={p.slug} name={p.client} from={INTRO + SCENE * i} durationInFrames={SCENE}>
          <ProjectScene project={p} index={i} />
        </Sequence>
      ))}
      <Sequence name="Outro" from={INTRO + SCENE * PROJECTS.length} durationInFrames={OUTRO}>
        <OutroScene />
      </Sequence>
      {cuts.map((cut, i) => (
        <Sequence key={cut} name={`Wipe ${i + 1}`} from={cut - WIPE / 2} durationInFrames={WIPE}>
          <PixelWipe colors={wipeColors[i]} duration={WIPE} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
