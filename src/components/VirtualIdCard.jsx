import { useEffect, useRef, useState } from "react";
import { RotateCw, Download, CreditCard, ShieldCheck } from "lucide-react";
import { toPng } from "html-to-image";
import { authApi } from "../services/api";

function InstagramGlyph({ size = 14, color = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function VirtualIdCard() {
  const [card, setCard] = useState(null);
  const [error, setError] = useState("");
  const [flipped, setFlipped] = useState(false);
  const [downloading, setDownloading] = useState("");

  const frontRef = useRef(null);
  const backRef = useRef(null);

  useEffect(() => {
    authApi
      .getVirtualId()
      .then((res) => setCard(res.data.virtualId))
      .catch((err) => setError(err.response?.data?.message || "Failed to load Virtual ID"));
  }, []);

  const handleDownloadSide = async (side) => {
    const node = side === "back" ? backRef.current : frontRef.current;
    if (!node) return;
    try {
      setDownloading(side);
      const dataUrl = await toPng(node, {
        pixelRatio: 3,
        cacheBust: true,
        style: { transform: "none" },
      });
      const link = document.createElement("a");
      link.download = `${card.cardNumber || "eCLUB-ID"}-${side === "back" ? "Back" : "Front"}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setDownloading("");
    }
  };

  const handleDownloadCombined = async () => {
    if (!frontRef.current || !backRef.current) return;
    try {
      setDownloading("both");
      const [frontUrl, backUrl] = await Promise.all([
        toPng(frontRef.current, { pixelRatio: 3, cacheBust: true, style: { transform: "none" } }),
        toPng(backRef.current, { pixelRatio: 3, cacheBust: true, style: { transform: "none" } }),
      ]);

      const loadImage = (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.src = src;
        });

      const [frontImg, backImg] = await Promise.all([loadImage(frontUrl), loadImage(backUrl)]);
      const gap = 48;
      const padding = 48;
      const canvas = document.createElement("canvas");
      canvas.width = frontImg.width + backImg.width + gap + padding * 2;
      canvas.height = Math.max(frontImg.height, backImg.height) + padding * 2;

      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(frontImg, padding, padding);
      ctx.drawImage(backImg, padding + frontImg.width + gap, padding);

      const link = document.createElement("a");
      link.download = `${card.cardNumber || "eCLUB-ID"}-Full-Card.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloading("");
    }
  };

  if (error) {
    return (
      <div className="stream-section p-6 text-center max-w-sm mx-auto my-10" style={{ color: "#ef4444" }}>
        {error}
      </div>
    );
  }

  if (!card) {
    return (
      <div className="stream-section p-6 text-center max-w-sm mx-auto my-10 text-slate-500">
        Loading Virtual ID...
      </div>
    );
  }

  const photoSrc = card.avatarUrl || card.avatar_url || "";

  const roleLabel = (
    card.team && card.team !== "Unassigned"
      ? `${card.team} • ${card.membershipType || "MEMBER"}`
      : card.membershipType || "MEMBER"
  ).toUpperCase();

  const initials = (card.fullName || "EC")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="id-flip-wrapper">
      <div
        className={`id-flip-scene ${flipped ? "is-flipped" : ""}`}
        onClick={() => setFlipped((prev) => !prev)}
        role="button"
        tabIndex={0}
        aria-label="Flip Virtual ID Card"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((prev) => !prev);
          }
        }}
      >
        <div className="id-flip-inner">
          {/* FRONT OF CARD */}
          <div ref={frontRef} className="id-face id-face-front">
            <svg className="id-circuit-bg" viewBox="0 0 340 520" fill="none">
              <path d="M0 110 H36 L52 126 V195 L34 213 H0" stroke="#d4d4d8" strokeWidth="1.2" />
              <circle cx="52" cy="155" r="3" fill="#ffffff" stroke="#a1a1aa" strokeWidth="1.2" />
              <path d="M340 165 H304 L288 181 V260 L308 280 H340" stroke="#d4d4d8" strokeWidth="1.2" />
              <circle cx="288" cy="215" r="3" fill="#ffffff" stroke="#a1a1aa" strokeWidth="1.2" />
              <path d="M0 320 H28 L42 334 V385" stroke="#d4d4d8" strokeWidth="1.2" />
              <circle cx="42" cy="385" r="3" fill="#ffffff" stroke="#a1a1aa" strokeWidth="1.2" />
            </svg>

            <div className="id-stripe-left-red" />
            <div className="id-stripe-left-black" />
            <div className="id-stripe-right-red" />
            <div className="id-stripe-right-black" />
            <div className="id-punch-slot" />

            <div className="id-top-logos">
              <div className="id-eclub-wordmark">
                <span className="id-e-red">e</span>
                <span className="id-club-black">CLUB</span>
              </div>
              <div className="id-pierc-mark">
                <div className="id-pierc-title">
                  <span style={{ color: "#000" }}>PI</span>
                  <span style={{ color: "#ef4444" }}>E</span>
                  <span style={{ color: "#000" }}>RC.</span>
                </div>
                <div className="id-pierc-sub">
                  Parul University Entrepreneurship
                  <br />
                  Research Cell
                </div>
              </div>
            </div>

            <div className="id-giant-bg-text" aria-hidden="true">
              <span className="giant-e">E</span>
              <span className="giant-club">CLUB</span>
            </div>

            <div className="id-portrait-zone">
              {photoSrc ? (
                <img src={photoSrc} alt={card.fullName} className="id-portrait-img" crossOrigin="anonymous" />
              ) : (
                <div className="id-avatar-fallback">
                  <span>{initials}</span>
                </div>
              )}
              <div className="id-portrait-fade" />
            </div>

            <div className="id-front-footer">
              <h2 className="id-member-name">{(card.fullName || "E-CLUB MEMBER").toUpperCase()}</h2>
              <div className="id-role-row">
                <span className="id-role-line" />
                <span className="id-role-pill">{roleLabel}</span>
                <span className="id-role-line" />
              </div>
              <div className="id-dept-line">
                {(card.department || "B.TECH").toUpperCase()}{" "}
                <span style={{ color: "#ef4444", margin: "0 4px" }}>•</span> PARUL UNIVERSITY
              </div>
              <div className="id-social-line">
                <InstagramGlyph size={13} />
                <span>@eclub_official</span>
              </div>
            </div>
          </div>

          {/* BACK OF CARD */}
          <div ref={backRef} className="id-face id-face-back">
            <div className="id-back-top-red" />
            <div className="id-back-top-black" />
            <div className="id-back-bot-red" />
            <div className="id-back-bot-black" />

            <svg className="id-circuit-bg" viewBox="0 0 340 520" fill="none">
              <circle cx="320" cy="40" r="68" stroke="#d4d4d8" strokeWidth="1" />
              <circle cx="320" cy="40" r="52" stroke="#e4e4e7" strokeWidth="1" />
              <circle cx="20" cy="480" r="64" stroke="#d4d4d8" strokeWidth="1" />
              <path d="M0 180 H26 L40 194 V290 L24 306 H0" stroke="#d4d4d8" strokeWidth="1.2" />
              <circle cx="40" cy="240" r="3" fill="#ffffff" stroke="#a1a1aa" strokeWidth="1.2" />
            </svg>

            <div className="id-punch-slot" />

            <div className="id-back-header">
              <div className="id-eclub-wordmark" style={{ fontSize: "1.95rem", justifyContent: "center" }}>
                <span className="id-e-red">e</span>
                <span className="id-club-black">CLUB</span>
              </div>
              <div className="id-motto">
                THINK <span style={{ color: "#ef4444" }}>•</span> INNOVATE{" "}
                <span style={{ color: "#ef4444" }}>•</span> ENTREPRENEUR
              </div>
              <div className="id-red-divider" />
            </div>

            <div className="id-qr-frame">
              <span className="qr-bracket tl" />
              <span className="qr-bracket tr" />
              <span className="qr-bracket bl" />
              <span className="qr-bracket br" />
              <img src={card.qrCodeImage} alt="Member Virtual QR" className="id-qr-img" />
            </div>

            <div className="id-card-serial font-mono">
              {card.cardNumber} • {card.enrollmentNo}
            </div>

            <div className="id-back-footer">
              <div className="id-follow-label">FOLLOW US ON INSTAGRAM</div>
              <div className="id-insta-pill">
                <span className="id-insta-gradient-icon">
                  <InstagramGlyph size={15} color="#ffffff" />
                </span>
                <span>@eclub_official</span>
              </div>
              <p className="id-tagline">
                Building Ideas.
                <br />
                Creating Impact.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Controls: Flip & Download Options */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
        <button type="button" onClick={() => setFlipped((prev) => !prev)} className="btn-cmd-dark">
          <RotateCw size={14} />
          {flipped ? "Show Front" : "Flip to QR Back"}
        </button>

        <button
          type="button"
          onClick={() => handleDownloadSide(flipped ? "back" : "front")}
          disabled={Boolean(downloading)}
          className="btn-cmd-ghost"
        >
          <Download size={14} />
          {downloading === (flipped ? "back" : "front")
            ? "Exporting..."
            : `Download ${flipped ? "Back" : "Front"} PNG`}
        </button>

        <button
          type="button"
          onClick={handleDownloadCombined}
          disabled={Boolean(downloading)}
          className="btn-cmd-primary"
        >
          <CreditCard size={14} />
          {downloading === "both" ? "Generating Full Pass..." : "Download Full ID (Front + Back)"}
        </button>
      </div>

      {/* Quick Credential Status Bar */}
      <div
        className="mt-4 mx-auto flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500"
        style={{ maxWidth: 420 }}
      >
        <span className="flex items-center gap-1 font-mono">
          <ShieldCheck size={13} color="#10b981" /> ID: {card.cardNumber}
        </span>
        <span>•</span>
        <span>Click card to flip</span>
      </div>
    </div>
  );
}