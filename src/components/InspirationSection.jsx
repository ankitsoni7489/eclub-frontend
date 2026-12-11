import { useEffect, useRef, useState } from "react";
import "../styles/inspirationSection.css";
import jaySudaniImg from "../assets/jay-sudani.png";

export default function InspirationSection({
  kicker = "Our Inspiration",
  name = "Jay Sudani",
  role = "CEO PIERC",
  quote = "Vadodara Start-up Festival is here to achieve just that by providing a platform to network and learn from the leading Entrepreneurs and Mentors. It empowers entrepreneurship qualities as well as knowledge about start-ups in students and gives opportunities to new entrepreneurs.",
  imageSrc = jaySudaniImg,
  imageAlt = "Jay Sudani — CEO PIERC",
}) {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`inspiration-section ${inView ? "is-inview" : ""}`}
      id="inspiration"
    >
      <div className="inspiration-container">
        {/* Top-Left Kicker */}
        <div className="inspiration-header">
          <span className="inspiration-kicker">{kicker}</span>
        </div>

        {/* Split Content Row */}
        <div className="inspiration-grid">
          {/* Left Column: Name, Role & Editorial Quote */}
          <div className="inspiration-content">
            <h2 className="inspiration-name">{name}</h2>
            <p className="inspiration-role">{role}</p>
            <blockquote className="inspiration-quote">{quote}</blockquote>
          </div>

          {/* Right Column: Flush-Right Portrait */}
          <div className="inspiration-media">
            <img
              src={imageSrc}
              alt={imageAlt}
              className="inspiration-portrait"
              loading="lazy"
              draggable="false"
            />
          </div>
        </div>
      </div>
    </section>
  );
}