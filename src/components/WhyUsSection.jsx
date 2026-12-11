import { useEffect, useRef } from "react";
import "../styles/WhyUsSection.css";

const pillars = [
  {
    number: "01",
    title: "Real Startup Execution",
    description:
      "Move beyond theory with hands-on founder sprints, MVP build weekends, and direct feedback from operators who have shipped real products.",
  },
  {
    number: "02",
    title: "Mentorship That Opens Doors",
    description:
      "Connect directly with alumni founders, angel investors, and industry mentors who review your pitch, refine your roadmap, and accelerate growth.",
  },
  {
    number: "03",
    title: "A High-Agency Builder Network",
    description:
      "Surround yourself with designers, engineers, and future co-founders who turn late-night whiteboard sketches into funded ventures.",
  },
];

export default function WhyUsSection({
  videoSrc = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
}) {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const captionRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const videoEl = videoRef.current;
    const trackEl = trackRef.current;
    if (!videoEl || !trackEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoEl.play().catch(() => {});
        } else {
          videoEl.pause();
        }
      },
      { rootMargin: "250px 0px" }
    );

    observer.observe(trackEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let rafId = null;
    let lastPinState = "";
    let cachedW = 0;
    let cachedH = 0;

    const drawMask = (scale, opacity) => {
      const canvas = canvasRef.current;
      const stage = stageRef.current;
      if (!canvas || !stage) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // Read full viewport/stage dimensions directly so it never defaults to 300x150
      const w = stage.clientWidth || window.innerWidth;
      const h = stage.clientHeight || window.innerHeight;
      if (w === 0 || h === 0) return;

      if (w !== cachedW || h !== cachedH) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        cachedW = w;
        cachedH = h;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      if (opacity <= 0.005) {
        ctx.restore();
        return;
      }

      // 1. Fill the entire viewport with solid white
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = opacity;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);

      // 2. Zoom around the open space between "WHY" and "US" (57.2% X, 50% Y)
      const originX = w * 0.572;
      const originY = h * 0.5;
      ctx.translate(originX, originY);
      ctx.scale(scale, scale);
      ctx.translate(-originX, -originY);

      // 3. Punch out transparent "WHY US" letters straight through to the video
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      const fontSize = Math.max(72, Math.min(w * 0.18, 260));
      ctx.font = `900 ${fontSize}px Inter, Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if ("letterSpacing" in ctx) {
        ctx.letterSpacing = `${-fontSize * 0.04}px`;
      }
      ctx.fillStyle = "#000000";
      ctx.fillText("WHY US", w * 0.5, h * 0.51);

      ctx.restore();
    };

    const updateScroll = () => {
      rafId = null;
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;

      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollableDistance = rect.height - vh;
      if (scrollableDistance <= 0) return;

      const rawProgress = -rect.top / scrollableDistance;
      const progress = Math.max(0, Math.min(1, rawProgress));

      const nextPinState =
        rect.top > 0 ? "before" : rect.bottom < vh ? "after" : "pinned";

      if (nextPinState !== lastPinState) {
        stage.classList.remove("is-before", "is-pinned", "is-after");
        stage.classList.add(`is-${nextPinState}`);
        lastPinState = nextPinState;
      }

      if (nextPinState === "pinned") {
        stage.style.position = "fixed";
        stage.style.top = "0px";
        stage.style.bottom = "";
        stage.style.left = `${rect.left}px`;
        stage.style.width = `${rect.width}px`;
        stage.style.height = "100vh";
        stage.style.zIndex = "20";
      } else {
        stage.style.position = "";
        stage.style.top = "";
        stage.style.bottom = "";
        stage.style.left = "";
        stage.style.width = "";
        stage.style.height = "";
        stage.style.zIndex = "";
      }

      // Phase 1 (0 -> 0.72): Smooth, progressive zoom through "WHY US"
      const zoomRatio = Math.min(progress / 0.72, 1);
      const smoothZoom = 0.25 * zoomRatio + 0.75 * Math.pow(zoomRatio, 2.2);
      const scale = 1 + smoothZoom * 18;

      // Fade out mask only after letters clear the screen edges (0.64 -> 0.76)
      const maskOpacity =
        progress < 0.64 ? 1 : Math.max(0, 1 - (progress - 0.64) / 0.12);

      // Gentle video settle as it reveals full-screen
      const videoScale = 1.06 - smoothZoom * 0.06;

      // Phase 2 (0.74 -> 0.96): Statement caption glides in cleanly
      const statementProgress = Math.max(
        0,
        Math.min(1, (progress - 0.74) / 0.22)
      );
      const easedStatement = 1 - Math.pow(1 - statementProgress, 3);

      stage.style.setProperty("--tint-opacity", (smoothZoom * 0.45).toFixed(4));
      stage.style.setProperty("--video-scale", videoScale.toFixed(4));

      drawMask(scale, maskOpacity);

      if (captionRef.current) {
        captionRef.current.style.opacity = easedStatement.toFixed(4);
        captionRef.current.style.transform = `translate3d(0, ${((1 - easedStatement) * 28).toFixed(2)}px, 0)`;
        captionRef.current.style.pointerEvents =
          easedStatement > 0.5 ? "auto" : "none";
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateScroll();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section className="whyus-wrapper" id="why-us">
      {/* SCROLL RUNWAY FOR VIDEO-MASKED "WHY US" ZOOM */}
      <div ref={trackRef} className="whyus-scroll-track">
        <div ref={stageRef} className="whyus-stage is-before">
          {/* Background Video Layer */}
          <video
            ref={videoRef}
            className="whyus-bg-video"
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            controls={false}
            disablePictureInPicture
            disableRemotePlayback
          />

          {/* Subtle dark vignette that activates once the video becomes full-screen */}
          <div className="whyus-video-tint" />

          {/* Full-Viewport Canvas Cutout */}
          <canvas
            ref={canvasRef}
            className="whyus-mask-canvas"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
              zIndex: 3,
            }}
            aria-hidden="true"
          />

          {/* Full-screen Statement Reveal at the end of the zoom */}
          <div ref={captionRef} className="whyus-fullscreen-caption">
            <span className="whyus-caption-kicker">WHY CHOOSE eCLUB</span>
            <h2>
              We turn raw ambitions into <em>scalable ventures.</em>
            </h2>
          </div>
        </div>
      </div>

      {/* EDITORIAL FOLLOW-UP STATEMENT & PILLARS */}
      <div className="whyus-editorial-band">
        <div className="whyus-editorial-inner">
          <div className="whyus-statement-row">
            <span className="whyus-arrow-line" aria-hidden="true">
              ──────────→
            </span>
            <h3 className="whyus-statement-heading">
              BUILT FOR FOUNDERS WHO{" "}
              <span className="is-muted">REFUSE TO WAIT FOR GRADUATION.</span>
            </h3>
          </div>

          <div className="whyus-pillars-grid">
            {pillars.map((item) => (
              <article className="whyus-pillar-card" key={item.number}>
                <span className="whyus-pillar-num">{item.number}</span>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
