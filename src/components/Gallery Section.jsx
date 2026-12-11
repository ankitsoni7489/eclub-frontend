import { useEffect, useRef, useState } from "react";
import "../styles/GallerySection.css";

// Strike hero photos (replace with your actual eClub event photos)
import gal1 from "../assets/image3.png";
import gal2 from "../assets/image4.png";
import gal3 from "../assets/image6.png";
import gal4 from "../assets/image7.png";
import gal5 from "../assets/image6.png";

// 3x2 Showcase Grid photos (replace with your actual eClub archive photos)
import grid1 from "../assets/image8.png";
import grid2 from "../assets/image9.png";
import grid3 from "../assets/image10.png";
import grid4 from "../assets/image11.png";
import grid5 from "../assets/image12.png";
import grid6 from "../assets/image13.png";

const HERO_STRIKE_CARDS = [
  {
    id: "hero-1",
    src: gal1,
    alt: "eClub Founder Sprint Session",
    caption: "Founder Ideation Sprint",
    category: "WORKSHOP",
    slot: "top-left",
    tilt: "-6deg",
    delay: "0.42s",
  },
  {
    id: "hero-2",
    src: gal2,
    alt: "Campus Startup Showcase",
    caption: "Campus Startup Showcase",
    category: "DEMO DAY",
    slot: "bottom-left",
    tilt: "-12deg",
    delay: "0.62s",
  },
//   {
//     id: "hero-3",
//     src: gal3,
//     alt: "Keynote & Mentorship Talk",
//     caption: "Keynote & Mentorship",
//     category: "SPEAKER",
//     slot: "center",
//     tilt: "4deg",
//     delay: "0.82s",
//   },
  {
    id: "hero-4",
    src: gal4,
    alt: "Community Builders Meetup",
    caption: "Community Builders Meetup",
    category: "COMMUNITY",
    slot: "bottom-right",
    tilt: "-16deg",
    delay: "1.02s",
  },
  {
    id: "hero-5",
    src: gal5,
    alt: "Vadodara Startup Festival",
    caption: "Vadodara Startup Festival",
    category: "FLAGSHIP",
    slot: "top-right",
    tilt: "6deg",
    delay: "1.22s",
  },
];

const SHOWCASE_GRID_ITEMS = [
  {
    id: "grid-1",
    index: "01",
    src: grid1,
    alt: "Student Founders Portrait",
    caption: "Founders Cohort '26",
    category: "COMMUNITY",
  },
  {
    id: "grid-2",
    index: "02",
    src: grid2,
    alt: "Innovation Lab Architecture",
    caption: "PIERC Innovation Hub",
    category: "CAMPUS",
  },
  {
    id: "grid-3",
    index: "03",
    src: grid3,
    alt: "Design Thinking & Product Structure",
    caption: "Product Design Sprint",
    category: "WORKSHOP",
  },
  {
    id: "grid-4",
    index: "04",
    src: grid4,
    alt: "Parul University Campus Outdoors",
    caption: "Campus Open-Air Pitch",
    category: "EVENTS",
  },
  {
    id: "grid-5",
    index: "05",
    src: grid5,
    alt: "Minimalist Strategy Whiteboard",
    caption: "Zero-to-One Blueprint",
    category: "INCUBATION",
  },
  {
    id: "grid-6",
    index: "06",
    src: grid6,
    alt: "Visionary Builder Spotlight",
    caption: "Builder Spotlight Series",
    category: "LEADERS",
  },
];

export default function GallerySection() {
  const heroRef = useRef(null);
  const introRef = useRef(null);
  const gridRef = useRef(null);

  const [heroInView, setHeroInView] = useState(false);
  const [introInView, setIntroInView] = useState(false);
  const [gridInView, setGridInView] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);

  // Trigger 1: Split "GALLERY" wordmark + photo strike animation
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHeroInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.22 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Trigger 2: Transition paragraph reveal
  useEffect(() => {
    const el = introRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIntroInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Trigger 3: 3x2 Showcase Grid staggered reveal animation
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setGridInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Close lightbox on Escape key
  useEffect(() => {
    if (!selectedCard) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedCard(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCard]);

  return (
    <section className="gallery-wrapper" id="gallery">
      {/* =========================================================
          PART 1: 100% VIEWPORT SPLIT "GALLERY" STRIKE HERO
         ========================================================= */}
      <div
        ref={heroRef}
        className={`gallery-hero ${heroInView ? "is-inview" : ""}`}
      >
        <div className="gallery-split-bg" aria-hidden="true">
          <div className="gallery-half gallery-half-left" />
          <div className="gallery-half gallery-half-right" />
        </div>

        <div className="gallery-stage">
          <h2 className="gallery-wordmark" aria-label="GALLERY">
            <span className="gallery-word-left">GALL</span>
            <span className="gallery-word-right">ERY</span>
          </h2>

          <div className="gallery-cards-layer">
            {HERO_STRIKE_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                className={`gallery-strike-card slot-${card.slot}`}
                style={{
                  "--tilt": card.tilt,
                  "--delay": card.delay,
                }}
                onClick={() => setSelectedCard(card)}
                aria-label={`Open ${card.caption}`}
              >
                <img
                  src={card.src}
                  alt={card.alt}
                  className="gallery-card-img"
                  loading="lazy"
                  draggable="false"
                />
                <span className="gallery-card-badge">{card.caption}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* =========================================================
          PART 2: EDITORIAL PARAGRAPH BETWEEN HERO & 3x2 GRID
         ========================================================= */}
      <div
        ref={introRef}
        className={`gallery-intro-band ${introInView ? "is-inview" : ""}`}
      >
        <div className="gallery-intro-inner">
          <span className="gallery-intro-kicker">CAPTURED MOMENTS</span>
          <p className="gallery-intro-text">
            From late-night prototype sprints and founder roundtables to demo
            days across Parul University, every frame documents student builders
            turning ambitious ideas into real ventures.
          </p>
        </div>
      </div>

      {/* =========================================================
          PART 3: 3x2 EDITORIAL PHOTO GRID WITH STAGGERED REVEAL
         ========================================================= */}
      <div
        ref={gridRef}
        className={`gallery-grid-band ${gridInView ? "is-inview" : ""}`}
      >
        <div className="gallery-grid-3x2">
          {SHOWCASE_GRID_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="gallery-tile"
              style={{ "--tile-delay": `${idx * 105}ms` }}
              onClick={() => setSelectedCard(item)}
              aria-label={`View ${item.caption}`}
            >
              <div className="gallery-tile-media">
                <img
                  src={item.src}
                  alt={item.alt}
                  className="gallery-tile-img"
                  loading="lazy"
                  draggable="false"
                />
              </div>

              <div className="gallery-tile-overlay">
                <span className="gallery-tile-kicker">
                  {item.index} / {item.category}
                </span>
                <span className="gallery-tile-title">{item.caption}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* =========================================================
          LIGHTBOX MODAL (SHARED BY HERO & 3x2 GRID)
         ========================================================= */}
      {selectedCard && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCard.caption}
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="gallery-lightbox-inner"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="gallery-lightbox-close"
              onClick={() => setSelectedCard(null)}
              aria-label="Close preview"
            >
              ✕
            </button>
            <img
              src={selectedCard.src}
              alt={selectedCard.alt}
              className="gallery-lightbox-img"
            />
            <div className="gallery-lightbox-meta">
              {selectedCard.category && (
                <span className="gallery-lightbox-tag">
                  {selectedCard.category}
                </span>
              )}
              <p className="gallery-lightbox-caption">{selectedCard.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
