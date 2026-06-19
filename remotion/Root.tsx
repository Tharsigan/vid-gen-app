import { Composition } from "remotion";
import { MOCK_SCENES } from "../lib/mock-scenes";
import { AdVideo, FPS, HEIGHT, WIDTH, calculateDuration } from "./Video";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="AdVideo"
      component={AdVideo}
      durationInFrames={calculateDuration(MOCK_SCENES)}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{
        imageUrls: [""],
        scenes: MOCK_SCENES,
        audioMode: "bgm",
        musicEnabled: false,
        narrationEnabled: false,
        sfxEnabled: false,
      }}
    />
  );
};
