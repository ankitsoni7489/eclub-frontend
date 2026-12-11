import { Search, LogOut, ArrowLeft, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function BentoLayout({
  railMenu,
  activeTab,
  setActiveTab,
  searchTerm,
  setSearchTerm,
  searchPlaceholder = "Search portal...",
  roleBadge,
  secondaryBadge,
  ctaLabel,
  ctaIcon: CtaIcon,
  onCtaClick,
  onLogout,
  children,
}) {
  const navigate = useNavigate();
  const currentSection = railMenu.find((m) => m.id === activeTab)?.label || "Overview";
  const isSubTab = activeTab !== "home" && activeTab !== "overview";

  return (
    <div>
      {/* Sticky Frosted Top Command Bar */}
      <header className="cmd-topbar">
        <div className="cmd-brand">
          <div className="flex items-center gap-2">
            {isSubTab && (
              <button
                onClick={() => navigate(-1)}
                className="btn-cmd-ghost"
                style={{ padding: "0.35rem 0.65rem", fontSize: "0.75rem" }}
                title="Go back"
              >
                <ArrowLeft size={14} /> Back
              </button>
            )}
            <div className="cmd-logo-mark">EC</div>
            <div className="cmd-breadcrumb">
              <span>E-Club</span>
              <span>/</span>
              <strong>{currentSection}</strong>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="tag-red capitalize">{roleBadge}</span>
            {secondaryBadge && <span className="tag-neutral">{secondaryBadge}</span>}
          </div>
        </div>

        <div className="cmd-actions">
          {setSearchTerm && (
            <div className="cmd-search-wrap" style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <Search size={14} style={{ position: "absolute", left: 11, color: "#64748b", pointerEvents: "none" }} />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="cmd-search"
                style={{ paddingRight: searchTerm ? 30 : 12 }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  style={{
                    position: "absolute",
                    right: 8,
                    background: "none",
                    border: "none",
                    color: "#64748b",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    padding: 2,
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          )}

          {ctaLabel && (
            <button onClick={onCtaClick} className="btn-cmd-dark">
              {CtaIcon && <CtaIcon size={14} />} {ctaLabel}
            </button>
          )}
        </div>
      </header>

      {/* Full-Width Responsive Editorial Workspace */}
      <main className="cmd-container">{children}</main>

      {/* Floating Bottom Command Dock */}
      <nav className="floating-dock" aria-label="Workspace Navigation">
        {railMenu.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`dock-item ${activeTab === item.id ? "active" : ""}`}
            >
              <Icon size={15} strokeWidth={2.2} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="dock-divider" />

        <button onClick={onLogout} className="dock-item" title="Logout">
          <LogOut size={15} strokeWidth={2.2} />
          <span>Logout</span>
        </button>
      </nav>
    </div>
  );
}