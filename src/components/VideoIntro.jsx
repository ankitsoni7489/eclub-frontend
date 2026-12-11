import { useEffect, useRef, useState } from "react";
import "../styles/VideoIntro.css";
import video from "../assets/video.mp4";

export default function VideoIntro({
  videoSrc = video,
  onComplete,
}) {
  const videoRef = useRef(null);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  const finishIntro = () => {
    if (isFadingOut) return;
    setIsFadingOut(true);
    if (onComplete) onComplete();

    setTimeout(() => {
      setIsHidden(true);
    }, 600);
  };

  useEffect(() => {
    document.body.style.overflow = isHidden ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isHidden]);

  const handleCanPlay = () => {
    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.muted = true;
      videoEl.play().catch((err) => {
        console.warn("Autoplay blocked:", err);
        finishIntro();
      });
    }
  };

  if (isHidden) return null;

  return (
    <div
      className={`video-intro-overlay ${isFadingOut ? "is-fading" : ""}`}
      aria-hidden="true"
    >
      <video
        ref={videoRef}
        className="video-intro-player"
        src={videoSrc}
        autoPlay
        muted
        playsInline
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
        preload="auto"
        onCanPlay={handleCanPlay}
        onEnded={finishIntro}
        onError={(e) => {
          console.error("Video failed to load:", videoSrc, e);
        }}
      />
    </div>
  );
}