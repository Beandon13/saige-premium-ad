import "./index.css";
import { Composition } from "remotion";
import { PremiumSaigeAd, VIDEO_CONFIG } from "./PremiumSaigeAd";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Premium Saige Ad - 27s @60fps (1920x1080) */}
      <Composition
        id="PremiumSaigeAd"
        component={PremiumSaigeAd}
        durationInFrames={VIDEO_CONFIG.durationInFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
    </>
  );
};
