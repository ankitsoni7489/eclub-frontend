import { useEffect, useRef, useState } from "react";
import "../styles/aboutSection.css";

// Team member portraits (replace with individual member photos when ready)
import member1Img from "../assets/image2.png";
import member2Img from "../assets/image1.png";
import member3Img from "../assets/image2.png";
import member4Img from "../assets/image1.png";

const teamMembers = [
  {
    index: "01",
    firstName: "ABCDE",
    lastName: "FGHIJ",
    role: "FACULTY MENTOR",
    image: member1Img,
    bio: "Guides student innovators from early ideation to scalable ventures, fostering an ecosystem of hands-on experimentation, mentorship, and entrepreneurial leadership.",
    highlightRed: true,
  },
  {
    index: "02",
    firstName: "BHAVYA",
    lastName: "PATEL",
    role: "CO-FOUNDER",
    image: member2Img,
    bio: "Leads the club's strategic vision with a focus on startup incubation, cross-disciplinary collaboration, and connecting student builders with industry mentors.",
    highlightRed: false,
  },
  {
    index: "03",
    firstName: "AARAV",
    lastName: "SHAH",
    role: "HEAD OF OPERATIONS",
    image: member3Img,
    bio: "Oversees flagship hackathons, founder sprints, and community workshops, ensuring seamless execution and high-impact learning across every cohort.",
    highlightRed: false,
  },
  {
    index: "04",
    firstName: "RIYA",
    lastName: "MEHTA",
    role: "COMMUNITY LEAD",
    image: member4Img,
    bio: "Builds partnerships across campus and local startup ecosystems, empowering creators and first-time founders to turn bold ideas into real products.",
    highlightRed: false,
  },
];

export default function TeamSection() {
  const [introVisible, setIntroVisible] = useState(false);
  const [introOffset, setIntroOffset] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pinState, setPinState] = useState("before");
  const [fixedCoords, setFixedCoords] = useState({ left: 0, width: 420 });

  const introRef = useRef(null);
  const rightColRef = useRef(null);
  const portraitRefs = useRef([]);

  useEffect(() => {
    const handleScroll = () => {
      const vh = window.innerHeight;

      // 1. Intro heading & paragraph scroll reveal + subtle parallax
      if (introRef.current) {
        const rect = introRef.current.getBoundingClientRect();
        if (rect.top < vh * 0.85) {
          setIntroVisible(true);
        }
        const progress = Math.max(-1, Math.min(1, (vh * 0.5 - rect.top) / vh));
        setIntroOffset(progress * -18);
      }

      // 2. Anchor right-hand text directly to the first & last portrait cards
      const firstPortrait = portraitRefs.current[0];
      const lastPortrait = portraitRefs.current[teamMembers.length - 1];

      if (firstPortrait && lastPortrait && rightColRef.current) {
        const firstRect = firstPortrait.getBoundingClientRect();
        const lastRect = lastPortrait.getBoundingClientRect();
        const colRect = rightColRef.current.getBoundingClientRect();

        const pinTop = Math.round(vh * 0.32);

        setFixedCoords({ left: colRect.left, width: colRect.width });

        if (firstRect.top > pinTop) {
          setPinState("before");
        } else if (lastRect.top < pinTop) {
          setPinState("after");
        } else {
          setPinState("pinned");
        }
      }

      // 3. Track active portrait in Team Showcase
      const midpoint = vh * 0.52;
      let current = 0;
      portraitRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= midpoint) {
          current = idx;
        }
      });
      setActiveIndex(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const viewportStyle =
    typeof window !== "undefined" &&
    window.innerWidth > 960 &&
    pinState === "pinned"
      ? {
          position: "fixed",
          top: `${Math.round(window.innerHeight * 0.32)}px`,
          left: `${fixedCoords.left}px`,
          width: `${fixedCoords.width}px`,
          zIndex: 10,
        }
      : undefined;

  return (
    <section className="about-team-section" id="team">
      {/* ANIMATED INTRO HEADING & PARAGRAPH ABOVE TEAM */}
      <div
        ref={introRef}
        className={`about-team-intro ${introVisible ? "is-inview" : ""}`}
        style={{ transform: `translate3d(0, ${introOffset}px, 0)` }}
      >
        <div className="team-intro-mask">
          <span className="about-kicker team-intro-kicker">OUR TEAM</span>
        </div>

        <h2 className="about-team-title">
          <span className="team-intro-mask">
            <span className="team-intro-line line-1">THE MINDS</span>
          </span>
          <span className="team-intro-mask">
            <span className="team-intro-line line-2">BEHIND THE CLUB</span>
          </span>
        </h2>

        <div className="team-intro-divider" aria-hidden="true" />

        <p className="about-team-subtitle">
          A dedicated group of mentors, student builders, and community leads
          working together to empower founders and turn ambitious ideas into
          impactful ventures.
        </p>
      </div>

      {/* SPLIT-SCREEN TEAM SHOWCASE */}
      <div className="about-team-grid">
        <div className="about-team-left">
          <span className="about-kicker">MEET THE LEADERS</span>
        </div>

        <div className="about-team-portraits">
          {teamMembers.map((member, idx) => (
            <div
              key={member.index}
              ref={(el) => (portraitRefs.current[idx] = el)}
              className="about-portrait-step"
            >
              <div
                className={`about-portrait-card ${
                  activeIndex === idx ? "is-current" : ""
                }`}
              >
                <img
                  src={member.image}
                  alt={`${member.firstName} ${member.lastName} — ${member.role}`}
                  className="about-section-img"
                  loading="lazy"
                  draggable="false"
                />
              </div>
            </div>
          ))}
        </div>

        <div ref={rightColRef} className="about-team-right">
          <div
            className={`about-text-viewport is-${pinState}`}
            style={viewportStyle}
          >
            {teamMembers.map((member, idx) => {
              const direction =
                idx === activeIndex ? 0 : idx < activeIndex ? -1 : 1;
              const isCurrent = idx === activeIndex;

              return (
                <article
                  key={member.index}
                  className={`about-member-panel ${
                    isCurrent ? "is-current" : ""
                  }`}
                  aria-hidden={!isCurrent}
                >
                  <div className="line-mask">
                    <span
                      className="line-slide about-member-num"
                      style={{
                        transform: `translate3d(0, ${direction * 115}%, 0)`,
                      }}
                    >
                      {member.index}
                    </span>
                  </div>

                  <h2
                    className={`about-member-heading ${
                      member.highlightRed ? "is-faculty" : ""
                    }`}
                  >
                    <span className="line-mask">
                      <span
                        className="line-slide"
                        style={{
                          transform: `translate3d(0, ${direction * 105}%, 0)`,
                          transitionDelay: isCurrent ? "40ms" : "0ms",
                        }}
                      >
                        {member.firstName}
                      </span>
                    </span>

                    <span className="line-mask">
                      <span
                        className="line-slide"
                        style={{
                          transform: `translate3d(0, ${direction * 105}%, 0)`,
                          transitionDelay: isCurrent ? "90ms" : "0ms",
                        }}
                      >
                        {member.lastName}
                      </span>
                    </span>
                  </h2>

                  <div className="line-mask role-mask">
                    <p
                      className="line-slide about-member-role"
                      style={{
                        transform: `translate3d(0, ${direction * 115}%, 0)`,
                        transitionDelay: isCurrent ? "130ms" : "0ms",
                      }}
                    >
                      {member.role}
                    </p>
                  </div>

                  <div className="line-mask bio-mask">
                    <p
                      className="line-slide about-member-bio"
                      style={{
                        transform: `translate3d(0, ${direction * 105}%, 0)`,
                        opacity: isCurrent ? 1 : 0,
                        transitionDelay: isCurrent ? "160ms" : "0ms",
                      }}
                    >
                      {member.bio}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}