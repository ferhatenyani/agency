import { Composition } from "remotion";
import { Cover } from "./Cover";
import { REEL_DURATION, Reel } from "./Reel";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Reel" component={Reel} durationInFrames={REEL_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="Cover" component={Cover} durationInFrames={1} fps={30} width={1600} height={1200} defaultProps={{ slug: "halden" }} />
    </>
  );
};
