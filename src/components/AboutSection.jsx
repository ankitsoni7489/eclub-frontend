import { useEffect, useRef, useState } from "react";
import "../styles/aboutSection.css";

// Filmstrip images
import strip1 from "../assets/image12.png";
import strip2 from "../assets/image2.png";
import strip3 from "../assets/image3.png";
import strip4 from "../assets/image4.png";
import strip5 from "../assets/image7.png";
import strip6 from "../assets/image6.png";

// Philosophy image (left 100vh showcase)
import philoWorkshopImg from "../assets/image5.png";

// Our Inspiration portrait
import inspirationImg from "../assets/jay-sir1.jpeg";

const basePhotos = [
  { src: strip1, alt: "Club ideation workshop", size: "tall" },
  { src: strip2, alt: "Founders roundtable", size: "short" },
  { src: strip3, alt: "Collaborative sprint", size: "tall" },
  { src: strip4, alt: "Community auditorium session", size: "medium" },
  { src: strip5, alt: "Startup pitch showcase", size: "tall" },
  { src: strip6, alt: "Student builders meetup", size: "short" },
];

// Repeated twice so the horizontal filmstrip spans 100% of the viewport width with zero right-side gap
const filmstripPhotos = [...basePhotos, ...basePhotos].map((item, idx) => ({
  ...item,
  id: idx + 1,
}));

const timelineStats = [
  { target: 500, suffix: "+", label: "Active Members" },
  { target: 100, suffix: "+", label: "Workshops & Events" },
  { target: 50, suffix: "+", label: "Startups Incubated" },
  { target: 200, suffix: "+", label: "Mentors & Alumni" },
];

const philosophyPillars = [
  {
    num: "01",
    title: "CURIOSITY FIRST",
    desc: "Encouraging bold questions, rapid prototyping, and fearless experimentation beyond classroom boundaries.",
  },
  {
    num: "02",
    title: "BIAS FOR EXECUTION",
    desc: "Turning rough sketches into real MVPs through hands-on sprints, feedback loops, and disciplined building.",
  },
  {
    num: "03",
    title: "PEER COLLABORATION",
    desc: "Connecting designers, engineers, and founders with seasoned mentors to accelerate collective growth.",
  },
];

const inspirationData = {
  kicker: "OUR INSPIRATION",
  name: "Mr. Jay Sudani",
  role: "CEO PIERC",
  quote:
    "Vadodara Start-up Festival is here to achieve just that by providing a platform to network and learn from the leading Entrepreneurs and Mentors. It empowers entrepreneurship qualities as well as knowledge about start-ups in students and gives opportunities to new entrepreneurs.",
  image: inspirationImg,
  imageAlt: "Jay Sudani — CEO PIERC",
};

function StatCounter({ target, suffix = "", start, delay = 0, duration = 1600 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;

    let rafId;
    let startTime = null;

    const timeoutId = setTimeout(() => {
      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const eased = 1 - Math.pow(1 - progress, 4);
        setCount(Math.round(eased * target));

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        }
      };

      rafId = requestAnimationFrame(step);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [start, target, delay, duration]);

  return (
    <>
      {count}
      {suffix}
    </>
  );
}

export default function AboutSection() {
  const [mounted, setMounted] = useState(false);
  const [heroOffset, setHeroOffset] = useState(0);
  const [stripShift, setStripShift] = useState(0);
  const [timelineVisible, setTimelineVisible] = useState(false);
  const [philoVisible, setPhiloVisible] = useState(false);
  const [philoProgress, setPhiloProgress] = useState(0);
  const [inspirationVisible, setInspirationVisible] = useState(false);

  const heroRef = useRef(null);
  const timelineRef = useRef(null);
  const philosophyRef = useRef(null);
  const inspirationRef = useRef(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));

    const handleScroll = () => {
      const vh = window.innerHeight;
      const vw = window.innerWidth;

      // 1. Hero title + horizontal filmstrip glide inside 100svh frame
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        const sectionScrolled = Math.max(0, -rect.top);
        const stripEnterProgress = Math.max(0, vh * 0.9 - rect.top);
        const maxShift = vw > 960 ? 380 : vw > 600 ? 240 : 150;

        setHeroOffset(Math.min(sectionScrolled * 0.08, 24));
        setStripShift(-Math.min(stripEnterProgress * 0.34, maxShift));
      }

      // 2. Timeline reveal + trigger stat counters
      if (timelineRef.current) {
        const rect = timelineRef.current.getBoundingClientRect();
        if (rect.top < vh * 0.85) {
          setTimelineVisible(true);
        }
      }

      // 3. Philosophy reveal + left-photo parallax
      if (philosophyRef.current) {
        const rect = philosophyRef.current.getBoundingClientRect();
        if (rect.top < vh * 0.82) {
          setPhiloVisible(true);
        }
        const raw = (vh - rect.top) / (vh + rect.height);
        setPhiloProgress(Math.max(-0.5, Math.min(0.5, raw - 0.5)));
      }

      // 4. Our Inspiration reveal
      if (inspirationRef.current) {
        const rect = inspirationRef.current.getBoundingClientRect();
        if (rect.top < vh * 0.82) {
          setInspirationVisible(true);
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    handleScroll();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <main className="about-section-wrapper" id="about">
      {/* 1. ABOUT HERO + FULL-WIDTH EDGE-TO-EDGE FILMSTRIP */}
      <section ref={heroRef} className={`about-hero ${mounted ? "is-ready" : ""}`}>
        <h1
          className="about-hero-title"
          style={{
            transform: mounted
              ? `translate3d(0, ${-heroOffset}px, 0)`
              : "translate3d(0, 24px, 0)",
            opacity: mounted ? 1 : 0,
          }}
        >
          ABOUT CLUB
        </h1>

        <div className="about-strip-viewport">
          <div
            className="about-strip-track"
            style={{
              transform: `translate3d(${stripShift}px, 0, 0)`,
            }}
          >
            {filmstripPhotos.map((item, idx) => (
              <div
                key={item.id}
                className={`about-strip-card size-${item.size}`}
                style={{ transitionDelay: `${Math.min(idx, 6) * 60}ms` }}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  className="about-strip-img"
                  loading="lazy"
                  draggable="false"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. TIMELINE & IMPACT METRICS */}
      <section
        ref={timelineRef}
        className={`about-timeline ${timelineVisible ? "is-inview" : ""}`}
      >
        <div className="about-timeline-inner">
          <span className="about-year">2020</span>
          <span className="about-arrow" aria-hidden="true">→</span>

          <div className="about-stats-row">
            {timelineStats.map((stat, idx) => (
              <div
                key={stat.label}
                className="about-stat-card"
                style={{ transitionDelay: `${idx * 90}ms` }}
              >
                <strong className="about-stat-value">
                  <StatCounter
                    target={stat.target}
                    suffix={stat.suffix}
                    start={timelineVisible}
                    delay={idx * 110}
                  />
                </strong>
                <span className="about-stat-label">{stat.label}</span>
              </div>
            ))}
          </div>

          <span className="about-arrow" aria-hidden="true">→</span>
          <span className="about-year">2026</span>
        </div>
      </section>

      {/* 3. PHILOSOPHY SHOWCASE WITH 100VH LEFT IMAGE */}
      <section
        ref={philosophyRef}
        className={`about-philosophy ${philoVisible ? "is-inview" : ""}`}
      >
        <div className="philo-container">
          {/* Top Statement Header */}
          <div className="philo-header">
            <div className="philo-kicker-row">
              <span className="about-kicker">OUR PHILOSOPHY</span>
              <span className="philo-kicker-line" aria-hidden="true" />
            </div>

            <h2 className="philo-statement">
              Great ventures grow naturally when student builders have the{" "}
              <span className="philo-highlight">mentorship</span>,{" "}
              <span className="philo-highlight">space</span>, and{" "}
              <span className="philo-highlight">community</span> to turn bold
              ideas into real impact.
            </h2>
          </div>

          {/* 3-Column Pillars Grid */}
          <div className="philo-pillars-grid">
            {philosophyPillars.map((pillar, idx) => (
              <div
                key={pillar.num}
                className="philo-pillar-card"
                style={{ transitionDelay: `${idx * 110}ms` }}
              >
                <span className="philo-pillar-num">{pillar.num}</span>
                <h3 className="philo-pillar-title">{pillar.title}</h3>
                <p className="philo-pillar-desc">{pillar.desc}</p>
              </div>
            ))}
          </div>

          {/* 100vh Single Left-Image Stage */}
          <div className="philo-visual-stage">
            <div
              className="philo-media-primary"
              style={{
                transform: `translate3d(0, ${philoProgress * -22}px, 0)`,
              }}
            >
              <div className="philo-img-frame">
                <img
                  src={philoWorkshopImg}
                  alt="Club Workshop Session"
                  className="about-section-img"
                  loading="lazy"
                  draggable="false"
                />
              </div>
              {/* <span className="philo-img-caption">01 — IDEATION & WORKSHOPS</span> */}
            </div>

            <div className="philo-stage-right">
              <div className="philo-cta-box">
                <span className="about-kicker">IN ACTION</span>
                <h3 className="philo-stage-heading">
                  WHERE IDEAS BECOME REAL VENTURES
                </h3>
                <p className="philo-cta-copy">
                  Every initiative is shaped by curiosity, execution, and peer
                  collaboration. Step into a community of student builders,
                  mentors, and founders turning bold concepts into reality.
                </p>
                <a href="#join" className="about-red-cta philo-cta-btn">
                  <span>Join The Club</span>
                  <span className="philo-btn-arrow" aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. OUR INSPIRATION */}
      <section
        ref={inspirationRef}
        className={`about-inspiration ${inspirationVisible ? "is-inview" : ""}`}
        id="inspiration"
      >
        <div className="about-inspiration-container">
          <div className="about-inspiration-header">
            <span className="about-kicker">{inspirationData.kicker}</span>
          </div>

          <div className="about-inspiration-grid">
            <div className="about-inspiration-content">
              <h2 className="about-inspiration-name">{inspirationData.name}</h2>
              <p className="about-inspiration-role">{inspirationData.role}</p>
              <blockquote className="about-inspiration-quote">
                {inspirationData.quote}
              </blockquote>
            </div>

            <div className="about-inspiration-media">
              <img
                src={inspirationData.image}
                alt={inspirationData.imageAlt}
                className="about-inspiration-portrait"
                loading="lazy"
                draggable="false"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}