import { useEffect, useState } from "react";
import "../styles/Navbar.css";
import parulLogo from "../assets/parul_logo.png";
import piercLogo from "../assets/PIERC.svg";
import eclubLogo from "../assets/eclub_logo.png";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Initiatives", href: "#initiatives" },
  { label: "Community", href: "#community" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("#home");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleNavClick = (href) => {
    setActiveHash(href);
    setMenuOpen(false);
  };

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="header-inner">
        {/* Column 1 (Start): Brand Logos (Parul University | PIERC | eClub) */}
        <div className="brand-group">
          <a
            className="brand-university"
            href="#home"
            aria-label="Parul University home"
          >
            <img
              src={parulLogo}
              alt="Parul University"
              className="brand-logo-img brand-logo-parul"
              draggable="false"
            />
          </a>

          <span className="brand-divider" aria-hidden="true" />

          <a
            className="brand-pierc"
            href="#home"
            aria-label="Parul Innovation & Entrepreneurship Research Centre home"
          >
            <img
              src={piercLogo}
              alt="PIERC — Parul Innovation & Entrepreneurship Research Centre"
              className="brand-logo-img brand-logo-pierc"
              draggable="false"
            />
          </a>

          <span className="brand-divider" aria-hidden="true" />

          <a className="brand-eclub" href="#home" aria-label="eClub home">
            <img
              src={eclubLogo}
              alt="eClub"
              className="brand-logo-img brand-logo-eclub"
              draggable="false"
            />
          </a>
        </div>

        {/* Column 2 (Center): Navigation Links */}
        <nav
          id="primary-navigation"
          className={`main-nav ${menuOpen ? "is-open" : ""}`}
          aria-label="Primary"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={activeHash === item.href ? "is-active" : ""}
              onClick={() => handleNavClick(item.href)}
            >
              {item.label}
            </a>
          ))}

          <a
            className="mobile-login-button"
            href="/login"
            onClick={() => setMenuOpen(false)}
          >
            Member Login &nearr;
          </a>
        </nav>

        {/* Column 3 (End): Login CTA + Mobile Menu Button */}
        <div className="header-actions">
          <a className="login-button" href="/login">
            <span>Login</span>
          </a>

          <button
            className={`menu-toggle ${menuOpen ? "is-open" : ""}`}
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}