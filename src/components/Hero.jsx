import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Hero.css";

export default function Hero({ startAnimation = false }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const heroRef = useRef(null);
  const launchTimerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!startAnimation) return;

    const timer = requestAnimationFrame(() => {
      setTimeout(() => setIsLoaded(true), 60);
    });

    let rafId = null;
    const handleMouseMove = (e) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (!heroRef.current) return;
        const { innerWidth, innerHeight } = window;
        const normX = (e.clientX / innerWidth - 0.5) * 2;
        const normY = (e.clientY / innerHeight - 0.5) * 2;
        heroRef.current.style.setProperty("--mx", normX.toFixed(3));
        heroRef.current.style.setProperty("--my", normY.toFixed(3));
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      cancelAnimationFrame(timer);
      if (rafId) cancelAnimationFrame(rafId);
      if (launchTimerRef.current) clearTimeout(launchTimerRef.current);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [startAnimation]);

  const handleJoinClick = (e) => {
    e.preventDefault();
    if (isLaunching) return;

    setIsLaunching(true);

    // Navigate to /join right as the rocket clears the circular launchpad
    launchTimerRef.current = setTimeout(() => {
      navigate("/join");
      setIsLaunching(false);
    }, 1050);
  };

  return (
    <section
      className={`hero ${isLoaded ? "is-loaded" : ""}`}
      id="home"
      ref={heroRef}
      style={{ "--mx": 0, "--my": 0 }}
    >
      {/* Top Status Pill */}
      <a href="/join" onClick={handleJoinClick} className="status-pill">
        <span className="status-dot" />
        <span className="status-text">2026–27 Campus Chapter Open</span>
        <span className="status-divider" />
        <span className="status-action">Apply now &rarr;</span>
      </a>

      {/* Main Typography + Overlapping Die-Cut Stickers */}
      <div className="hero-stage">
        {/* Sticker 1: Top-Left Primary Red Pill (Stationary) */}
        <div className="sticker sticker-top-left" aria-hidden="true">
          <div className="sticker-inner">Campus hub</div>
        </div>

        {/* Sticker 2: Top-Right Standalone Die-Cut Rocket with Animated Flame */}
        <div className="sticker sticker-top-right" aria-hidden="true">
          <div className="sticker-inner">
            <svg viewBox="0 0 64 64" className="rocket-svg">
              {/* Animated Exhaust Flame */}
              <g className="rocket-flame-group">
                <path
                  className="flame-outer"
                  d="M26 42 C24 50, 27 58, 32 63 C37 58, 40 50, 38 42 Z"
                  fill="#ef4444"
                />
                <path
                  className="flame-inner"
                  d="M29 42 C28 48, 29.5 53, 32 56 C34.5 53, 36 48, 35 42 Z"
                  fill="#ffffff"
                />
              </g>

              {/* Side Fins */}
              <path d="M23 32 L14 42 L24 41 Z" fill="#ef4444" />
              <path d="M41 32 L50 42 L40 41 Z" fill="#ef4444" />

              {/* Black Rocket Fuselage */}
              <path
                d="M32 6 C22 17, 21 30, 23.5 41 L40.5 41 C43 30, 42 17, 32 6 Z"
                fill="#0b0b0b"
              />

              {/* Red Nose Cone */}
              <path
                d="M32 6 C27 11.5, 25 16.5, 24.3 20.5 L39.7 20.5 C39 16.5, 37 11.5, 32 6 Z"
                fill="#ef4444"
              />

              {/* Royal Blue Porthole Window */}
              <circle
                cx="32"
                cy="28"
                r="5"
                fill="#2563EB"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Massive Condensed Headline with Red Color Accents */}
        <h1 className="hero-title">
          <span className="line-one">
            WHERE <span className="title-red">STUDENTS</span>
          </span>
          <span className="line-two">
            BUILD <span className="title-red">BOLD</span> IDEAS
          </span>
        </h1>

        {/* Sticker 3: Bottom-Left Royal Blue Starburst (Stationary) */}
        <div className="sticker sticker-bottom-left" aria-hidden="true">
          <div className="sticker-inner starburst-inner">
            <svg viewBox="0 0 120 120" className="starburst-bg">
              <polygon
                fill="url(#eclubBlueGrad)"
                points="60,2 72,15 89,8 93,26 111,29 106,46 119,59 106,72 111,89 93,93 89,111 72,106 60,119 47,106 30,111 26,93 8,89 13,72 1,59 13,46 8,29 26,26 30,8 47,15"
              />
              <defs>
                <linearGradient id="eclubBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="55%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#1e40af" />
                </linearGradient>
              </defs>
            </svg>
            <div className="starburst-content">
              <strong>500+</strong>
              <span>BUILDERS</span>
            </div>
          </div>
        </div>

        {/* Sticker 4: Bottom-Right Red-to-Black Pill (Stationary) */}
        <div className="sticker sticker-bottom-right" aria-hidden="true">
          <div className="sticker-inner">Student-led</div>
        </div>
      </div>

      {/* Subtitle */}
      <p className="hero-subtitle">
        Our campus entrepreneurship and innovation club brings together student
        builders, designers, and dreamers to learn through hackathons, founder
        sessions, and hands-on startup sprints.
      </p>

      {/* Dual Pill CTAs */}
      <div className="hero-actions">
        <a
          href="/join"
          onClick={handleJoinClick}
          className={`btn-primary btn-launch ${isLaunching ? "is-launching" : ""}`}
          aria-label="Join the club"
        >
          <span className="btn-launch-label">Join the club</span>
          <span className="btn-launch-icon" aria-hidden="true">
            <svg
              viewBox="0 0 32 32"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="launch-rocket-svg"
            >
              {/* Exhaust Flame (lights up on launch) */}
              <path
                className="launch-rocket-flame"
                d="M13.5 23.5 C13 26.5, 14.5 28.5, 16 30 C17.5 28.5, 19 26.5, 18.5 23.5"
              />
              {/* Left & Right Booster Fins */}
              <path d="M11 17 L7.5 21.5 L11.5 21" />
              <path d="M21 17 L24.5 21.5 L20.5 21" />
              {/* Main Rocket Body */}
              <path d="M16 4 C11.5 9.5, 11 15.5, 12 22 L20 22 C21 15.5, 20.5 9.5, 16 4 Z" />
              {/* Center Exhaust Nozzle */}
              <line x1="16" y1="22" x2="16" y2="25" />
            </svg>
          </span>
        </a>

        <a href="#initiatives" className="btn-secondary">
          Explore initiatives
        </a>
      </div>
    </section>
  );
}