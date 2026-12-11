import "../styles/Footer.css";

const footerColumns = [
  {
    heading: "Quick link",
    links: [
      { label: "Home", href: "#home" },
      { label: "About us", href: "#about" },
      { label: "Why join us", href: "#why-us" },
      { label: "Gallery", href: "#gallery" },
    ],
  },
  {
    heading: "Club",
    links: [
      { label: "Initiatives", href: "#initiatives" },
      { label: "Our Inspiration", href: "#inspiration" },
      { label: "Events & Sprints", href: "#events" },
      { label: "Join Cohort", href: "#join" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Startup Guide", href: "#guide" },
      { label: "PIERC Incubation", href: "#pierc" },
      { label: "Contact us", href: "#contact" },
    ],
  },
  {
    heading: "Social",
    links: [
      { label: "Instagram", href: "https://instagram.com", external: true },
      { label: "LinkedIn", href: "https://linkedin.com", external: true },
      { label: "X (Twitter)", href: "https://x.com", external: true },
      { label: "YouTube", href: "https://youtube.com", external: true },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-container">
        {/* Top Row: Brand Info on Left + 4 Link Columns on Right */}
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#home" className="footer-logo">
              ENTREPRENEURSHIP CLUB
            </a>
            <p className="footer-tagline">
              Parul University eClub is a student-led entrepreneurship
              community empowering innovators, builders, and future founders to
              launch real startups.
            </p>
          </div>

          <div className="footer-links-grid">
            {footerColumns.map((col) => (
              <div className="footer-col" key={col.heading}>
                <h3 className="footer-col-title">{col.heading}</h3>
                <ul className="footer-col-list">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="footer-link"
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noreferrer" : undefined}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Middle Copyright & Credit Row */}
        <div className="footer-meta">
          <p className="footer-copy">
            &copy;2026 Entrepreneurship Club &mdash; Parul University. All
            rights reserved.
          </p>
          <p className="footer-credit">
            Empowering Student Founders &bull; PIERC Ecosystem
          </p>
        </div>
      </div>

      {/* Giant Edge-Faded Red (#ef4444) Display Wordmark */}
      <div className="footer-watermark-wrap" aria-hidden="true">
        <span className="footer-watermark">ENTREPRENEURSHIP</span>
      </div>
    </footer>
  );
}
