import { useState } from "react";
import "../styles/loginPage.css";
// import parulLogo from "../assets/parul-logo.png";
// import eclubLogo from "../assets/eclub-logo.png";

export default function LoginPage({ onSuccess, onBackHome }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [formData, setFormData] = useState({
    fullName: "",
    enrollmentId: "",
    email: "",
    password: "",
    remember: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setError("");
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setError("");
    setIsAuthenticated(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (mode === "register" && !formData.fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!formData.email.trim() || !formData.email.includes("@")) {
      setError("Please enter a valid Parul University or personal email.");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsAuthenticated(true);
      if (typeof onSuccess === "function") {
        onSuccess({ mode, email: formData.email, fullName: formData.fullName });
      }
    }, 950);
  };

  return (
    <div className="login-shell">
      {/* =========================================================
          LEFT BRAND PANEL: #0B0B0B BLACK + #EF4444 / #2563EB ACCENTS
         ========================================================= */}
      <aside className="login-brand-panel">
        <div className="login-brand-grid-bg" aria-hidden="true" />

        {/* Top Logos + Back Link */}
        <div className="login-brand-top">
          <div className="login-logos">
            <img
              src={parulLogo}
              alt="Parul University"
              className="login-logo-img"
            />
            <span className="login-logo-divider" aria-hidden="true" />
            <img
              src={eclubLogo}
              alt="Parul University eClub"
              className="login-logo-img"
            />
          </div>

          <a
            href="#home"
            className="login-back-link"
            onClick={(e) => {
              if (typeof onBackHome === "function") {
                e.preventDefault();
                onBackHome();
              }
            }}
          >
            &larr; Back to website
          </a>
        </div>

        {/* Center Editorial Statement */}
        <div className="login-brand-hero">
          <span className="login-cohort-badge">
            <span className="login-cohort-dot" />
            COHORT 2026 &bull; PIERC ECOSYSTEM
          </span>

          <h1 className="login-brand-title">
            BUILD IDEAS
            <br />
            <span>THAT MOVE</span>
            <br />
            PEOPLE.
          </h1>

          <p className="login-brand-copy">
            Access founder sprints, mentorship office hours, pitch deck reviews,
            and incubation resources built for Parul University student
            entrepreneurs.
          </p>
        </div>

        {/* Bottom Impact Strip */}
        <div className="login-brand-stats">
          <div className="login-stat-item">
            <strong>500+</strong>
            <span>Student Builders</span>
          </div>
          <div className="login-stat-item">
            <strong>50+</strong>
            <span>Startups Incubated</span>
          </div>
          <div className="login-stat-item">
            <strong>100+</strong>
            <span>Founder Sprints</span>
          </div>
        </div>
      </aside>

      {/* =========================================================
          RIGHT FORM PANEL: CRISP WHITE & #F8F8F8 SURFACE
         ========================================================= */}
      <main className="login-form-panel">
        <div className="login-card">
          {/* Mode Switcher Pill */}
          <div className="login-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`login-tab ${mode === "login" ? "is-active" : ""}`}
              onClick={() => handleModeSwitch("login")}
            >
              Member Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={`login-tab ${mode === "register" ? "is-active" : ""}`}
              onClick={() => handleModeSwitch("register")}
            >
              Join Cohort
            </button>
          </div>

          <div className="login-card-header">
            <h2>
              {mode === "login" ? "Welcome back, founder." : "Join the eClub."}
            </h2>
            <p>
              {mode === "login"
                ? "Sign in with your eClub credentials to access your founder dashboard."
                : "Create your student builder profile for the 2026 Entrepreneurship Cohort."}
            </p>
          </div>

          {error && (
            <div className="login-alert is-error" role="alert">
              {error}
            </div>
          )}

          {isAuthenticated && (
            <div className="login-alert is-success" role="status">
              {mode === "login"
                ? "Signed in! Redirecting to your eClub workspace..."
                : "Application submitted! Welcome to Parul University eClub."}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {mode === "register" && (
              <div className="login-row-two">
                <div className="login-field">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Aarav Shah"
                    value={formData.fullName}
                    onChange={handleChange}
                    autoComplete="name"
                  />
                </div>

                <div className="login-field">
                  <label htmlFor="enrollmentId">Enrollment No.</label>
                  <input
                    id="enrollmentId"
                    name="enrollmentId"
                    type="text"
                    placeholder="230303105001"
                    value={formData.enrollmentId}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}

            <div className="login-field">
              <label htmlFor="email">University or Personal Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="founder@paruluniversity.ac.in"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="login-field">
              <div className="login-label-row">
                <label htmlFor="password">Password</label>
                {mode === "login" && (
                  <a href="#reset-password" className="login-forgot-link">
                    Forgot password?
                  </a>
                )}
              </div>

              <div className="login-password-wrap">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter at least 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  required
                />
                <button
                  type="button"
                  className="login-toggle-pw"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {mode === "login" && (
              <label className="login-checkbox">
                <input
                  type="checkbox"
                  name="remember"
                  checked={formData.remember}
                  onChange={handleChange}
                />
                <span>Keep me signed in for 30 days</span>
              </label>
            )}

            <button
              type="submit"
              className={`login-submit-btn ${isSubmitting ? "is-loading" : ""}`}
              disabled={isSubmitting}
            >
              <span>
                {isSubmitting
                  ? "Launching..."
                  : mode === "login"
                  ? "Sign in to eClub"
                  : "Submit Cohort Application"}
              </span>
              <span className="login-submit-arrow" aria-hidden="true">
                &rarr;
              </span>
            </button>
          </form>

          <div className="login-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <button
            type="button"
            className="login-sso-btn"
            onClick={() => {
              setError("");
              setIsAuthenticated(true);
            }}
          >
            <span className="login-sso-dot" aria-hidden="true" />
            Parul University Google Workspace
          </button>
        </div>
      </main>
    </div>
  );
}