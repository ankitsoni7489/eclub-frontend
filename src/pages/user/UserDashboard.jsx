import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  LayoutGrid,
  IdCard,
  QrCode,
  Calendar,
  CheckCircle2,
  Bell,
  MessageSquarePlus,
  User,
  ArrowUpRight,
  MapPin,
  Clock,
  Sparkles,
  ShieldCheck,
  Award,
  Hash,
  Mail,
  Phone,
  GraduationCap,
  Building2,
  Users,
  Search,
  Send,
  Save,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { eventApi, attendanceApi, commApi, authApi } from "../../services/api";
import BentoLayout from "../../components/BentoLayout";
import VirtualIdCard from "../../components/VirtualIdCard";
import QrScanner from "../../components/QrScanner";

const DEFAULT_EVENT_BANNERS = {
  workshop: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80",
  hackathon: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
  seminar: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
  meetup: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80",
  pitch: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80",
  default: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80",
};

function getEventBannerUrl(event) {
  if (event?.banner_image && event.banner_image.trim() !== "") {
    return event.banner_image;
  }
  const typeKey = (event?.event_type || "").toLowerCase();
  const matchedKey = Object.keys(DEFAULT_EVENT_BANNERS).find((k) => typeKey.includes(k));
  return DEFAULT_EVENT_BANNERS[matchedKey || "default"];
}

function EventBannerImage({ event, height = 160 }) {
  const [imgSrc, setImgSrc] = useState(() => getEventBannerUrl(event));

  useEffect(() => {
    setImgSrc(getEventBannerUrl(event));
  }, [event]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height,
        overflow: "hidden",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      }}
    >
      <img
        src={imgSrc}
        alt={event.title}
        onError={() => {
          if (imgSrc !== DEFAULT_EVENT_BANNERS.default) {
            setImgSrc(DEFAULT_EVENT_BANNERS.default);
          }
        }}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to top, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.08) 60%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          right: 12,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span className="tag-red" style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.25)" }}>
          {event.event_type || "Event"}
        </span>
        {event.is_qr_active && (
          <span
            style={{
              background: "rgba(16, 185, 129, 0.92)",
              color: "#ffffff",
              fontSize: "0.68rem",
              fontWeight: 700,
              padding: "0.22rem 0.6rem",
              borderRadius: 999,
              letterSpacing: "0.04em",
            }}
          >
            LIVE QR
          </span>
        )}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 10,
          left: 12,
          right: 12,
          color: "#f8fafc",
          fontSize: "0.73rem",
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Clock size={12} color="#fca5a5" />
        <span>
          {new Date(event.event_date).toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          })}{" "}
          •{" "}
          {new Date(event.event_date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "home";
  const setTab = (nextTab) => {
    if (nextTab === "home") setSearchParams({});
    else setSearchParams({ tab: nextTab });
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [events, setEvents] = useState([]);
  const [attendance, setAttendance] = useState({ totalAttended: 0, history: [] });
  const [notifications, setNotifications] = useState([]);
  const [fullProfile, setFullProfile] = useState(user || {});
  const [suggestion, setSuggestion] = useState({ category: "Events", message: "" });
  const [submittingSuggestion, setSubmittingSuggestion] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || "",
    phone: user?.phone || "",
    department: user?.department || "",
    academic_year: user?.academic_year || "",
  });

  const refreshData = async () => {
    const [evRes, attRes, notifRes, meRes] = await Promise.all([
      eventApi.getAll(),
      attendanceApi.getMyHistory(),
      commApi.getNotifications(),
      authApi.getMe().catch(() => ({ data: { user } })),
    ]);
    setEvents(evRes.data.events || []);
    setAttendance(attRes.data || { totalAttended: 0, history: [] });
    setNotifications(notifRes.data.notifications || []);

    const latestUser = meRes?.data?.user || meRes?.data?.profile || user;
    if (latestUser) {
      setFullProfile(latestUser);
      setProfileForm({
        full_name: latestUser.full_name || "",
        phone: latestUser.phone || "",
        department: latestUser.department || "",
        academic_year: latestUser.academic_year || "",
      });
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Universal Search across Events, Attendance, Notifications, and Profile Fields
  const query = searchTerm.trim().toLowerCase();

  const filteredEvents = useMemo(() => {
    if (!query) return events;
    return events.filter((ev) =>
      [ev.title, ev.description, ev.event_type, ev.venue, new Date(ev.event_date).toLocaleDateString()]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(query))
    );
  }, [events, query]);

  const filteredAttendance = useMemo(() => {
    const list = attendance?.history || [];
    if (!query) return list;
    return list.filter((item) =>
      [
        item.events?.title,
        item.events?.event_type,
        item.events?.venue,
        item.scan_method,
        new Date(item.check_in_time).toLocaleDateString(),
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(query))
    );
  }, [attendance, query]);

  const filteredNotifications = useMemo(() => {
    if (!query) return notifications;
    return notifications.filter((n) =>
      [n.title, n.message, n.target_audience]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(query))
    );
  }, [notifications, query]);

  const matchedProfileFields = useMemo(() => {
    if (!query || !fullProfile) return [];
    const entries = [
      { label: "Full Name", value: fullProfile.full_name },
      { label: "Email", value: fullProfile.email },
      { label: "Enrollment No", value: fullProfile.enrollment_no },
      { label: "Department", value: fullProfile.department },
      { label: "Academic Year", value: fullProfile.academic_year ? `Year ${fullProfile.academic_year}` : "" },
      { label: "Phone", value: fullProfile.phone },
      { label: "Virtual Card ID", value: fullProfile.virtual_card_number },
      { label: "Membership", value: fullProfile.membership_type },
      { label: "System Role", value: fullProfile.system_role },
      { label: "Team", value: fullProfile.teams?.name },
    ];
    return entries.filter(
      (item) =>
        item.value &&
        (item.label.toLowerCase().includes(query) || String(item.value).toLowerCase().includes(query))
    );
  }, [fullProfile, query]);

  const totalSearchHits =
    filteredEvents.length +
    filteredAttendance.length +
    filteredNotifications.length +
    matchedProfileFields.length;

  const handleSuggestionSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmittingSuggestion(true);
      await commApi.submitSuggestion(suggestion);
      setSuggestion({ category: "Events", message: "" });
      alert("Suggestion sent to Admin!");
    } finally {
      setSubmittingSuggestion(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      await authApi.updateMe({
        ...profileForm,
        academic_year: profileForm.academic_year ? Number(profileForm.academic_year) : null,
      });
      await refreshData();
      alert("Profile updated!");
    } finally {
      setSavingProfile(false);
    }
  };

  const railMenu = [
    { id: "home", label: "Overview", icon: LayoutGrid },
    { id: "virtual-id", label: "Virtual ID", icon: IdCard },
    { id: "scan", label: "Scan QR", icon: QrCode },
    { id: "events", label: "Events", icon: Calendar },
    { id: "attendance", label: "Attendance", icon: CheckCircle2 },
    { id: "notifications", label: "Alerts", icon: Bell },
    { id: "suggestions", label: "Ideas", icon: MessageSquarePlus },
    { id: "profile", label: "Profile", icon: User },
  ];

  const activeUser = fullProfile || user || {};

  return (
    <BentoLayout
      railMenu={railMenu}
      activeTab={tab}
      setActiveTab={setTab}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      searchPlaceholder="Search events, attendance, alerts, ID..."
      roleBadge={activeUser?.membership_type || "Member"}
      secondaryBadge={activeUser?.teams?.name || "E-Club"}
      ctaLabel="Scan Event QR"
      ctaIcon={QrCode}
      onCtaClick={() => setTab("scan")}
      onLogout={logout}
    >
      {/* UNIVERSAL GLOBAL SEARCH OVERLAY PANEL */}
      {query && (
        <div
          className="mb-6"
          style={{
            background: "#ffffff",
            borderRadius: 18,
            border: "1px solid rgba(239, 68, 68, 0.25)",
            boxShadow: "0 16px 36px -12px rgba(15, 23, 42, 0.12)",
            padding: "1.25rem",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4" style={{ borderBottom: "1px solid rgba(15,23,42,0.06)" }}>
            <div className="flex items-center gap-2">
              <Search size={16} color="#ef4444" />
              <span className="font-bold text-sm">
                Global Search Results for &ldquo;{searchTerm}&rdquo;
              </span>
              <span className="tag-red">{totalSearchHits} matches</span>
            </div>
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="btn-cmd-ghost"
              style={{ padding: "0.3rem 0.7rem", fontSize: "0.74rem" }}
            >
              Clear Search
            </button>
          </div>

          {totalSearchHits === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">
              No matching events, attendance records, notifications, or profile details found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Matched Events */}
              {filteredEvents.length > 0 && (
                <div style={{ background: "#f8fafc", borderRadius: 14, padding: "0.9rem" }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Events ({filteredEvents.length})
                    </span>
                    <button
                      onClick={() => setTab("events")}
                      style={{ background: "none", border: "none", color: "#ef4444", fontSize: "0.74rem", fontWeight: 700, cursor: "pointer" }}
                    >
                      Open Events
                    </button>
                  </div>
                  <div className="space-y-2">
                    {filteredEvents.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        onClick={() => setTab("events")}
                        style={{
                          background: "#ffffff",
                          padding: "0.65rem 0.8rem",
                          borderRadius: 10,
                          border: "1px solid rgba(15,23,42,0.06)",
                          cursor: "pointer",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs">{ev.title}</span>
                          <span className="tag-red">{ev.event_type}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {new Date(ev.event_date).toLocaleDateString()} • {ev.venue || "TBA"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Attendance */}
              {filteredAttendance.length > 0 && (
                <div style={{ background: "#f8fafc", borderRadius: 14, padding: "0.9rem" }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Attendance ({filteredAttendance.length})
                    </span>
                    <button
                      onClick={() => setTab("attendance")}
                      style={{ background: "none", border: "none", color: "#ef4444", fontSize: "0.74rem", fontWeight: 700, cursor: "pointer" }}
                    >
                      View Ledger
                    </button>
                  </div>
                  <div className="space-y-2">
                    {filteredAttendance.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setTab("attendance")}
                        style={{
                          background: "#ffffff",
                          padding: "0.65rem 0.8rem",
                          borderRadius: 10,
                          border: "1px solid rgba(15,23,42,0.06)",
                          cursor: "pointer",
                        }}
                      >
                        <div className="font-bold text-xs">{item.events?.title}</div>
                        <div className="text-xs text-slate-500 mt-1">
                          Checked in: {new Date(item.check_in_time).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Notifications */}
              {filteredNotifications.length > 0 && (
                <div style={{ background: "#f8fafc", borderRadius: 14, padding: "0.9rem" }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Notifications ({filteredNotifications.length})
                    </span>
                    <button
                      onClick={() => setTab("notifications")}
                      style={{ background: "none", border: "none", color: "#ef4444", fontSize: "0.74rem", fontWeight: 700, cursor: "pointer" }}
                    >
                      Open Alerts
                    </button>
                  </div>
                  <div className="space-y-2">
                    {filteredNotifications.slice(0, 3).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => setTab("notifications")}
                        style={{
                          background: "#ffffff",
                          padding: "0.65rem 0.8rem",
                          borderRadius: 10,
                          border: "1px solid rgba(15,23,42,0.06)",
                          cursor: "pointer",
                        }}
                      >
                        <div className="font-bold text-xs">{n.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{n.message}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Profile Info */}
              {matchedProfileFields.length > 0 && (
                <div style={{ background: "#f8fafc", borderRadius: 14, padding: "0.9rem" }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Member Profile ({matchedProfileFields.length})
                    </span>
                    <button
                      onClick={() => setTab("profile")}
                      style={{ background: "none", border: "none", color: "#ef4444", fontSize: "0.74rem", fontWeight: 700, cursor: "pointer" }}
                    >
                      View Profile
                    </button>
                  </div>
                  <div className="space-y-2">
                    {matchedProfileFields.slice(0, 3).map((field) => (
                      <div
                        key={field.label}
                        onClick={() => setTab("profile")}
                        style={{
                          background: "#ffffff",
                          padding: "0.65rem 0.8rem",
                          borderRadius: 10,
                          border: "1px solid rgba(15,23,42,0.06)",
                          cursor: "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span className="text-xs text-slate-500">{field.label}</span>
                        <span className="font-bold text-xs">{field.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {tab === "home" && (
        <>
          <div className="editorial-hero">
            <div>
              <div className="editorial-eyebrow">
                <span className="pulse-dot" /> Live Member Workspace
              </div>
              <h1 className="editorial-title">
                Welcome back, {activeUser?.full_name?.split(" ")[0]}.
              </h1>
            </div>

            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setTab("virtual-id")} className="btn-cmd-ghost">
                <IdCard size={15} /> Open Virtual Pass
              </button>
              <button onClick={() => setTab("scan")} className="btn-cmd-primary">
                <QrCode size={15} /> Instant QR Check-in
              </button>
            </div>
          </div>

          <div className="metric-strip">
            <div className="metric-cell">
              <div className="metric-label">
                <span>Events Attended</span>
                <CheckCircle2 size={15} color="#ef4444" />
              </div>
              <div className="metric-value">{attendance.totalAttended}</div>
            </div>
            <div className="metric-cell">
              <div className="metric-label">
                <span>Tasks Completed</span>
                <ArrowUpRight size={15} />
              </div>
              <div className="metric-value">{activeUser?.tasks_completed || 0}</div>
            </div>
            <div className="metric-cell">
              <div className="metric-label">
                <span>Leadership Score</span>
                <ArrowUpRight size={15} />
              </div>
              <div className="metric-value">{activeUser?.leadership_score || 0}</div>
            </div>
            <div className="metric-cell">
              <div className="metric-label">
                <span>Upcoming Events</span>
                <Calendar size={15} color="#ef4444" />
              </div>
              <div className="metric-value">{events.length}</div>
            </div>
          </div>

          <div className="split-workspace">
            <div className="space-y-6">
              {/* Upcoming Events with Banner Thumbnails */}
              <div className="stream-section">
                <div className="stream-header">
                  <h3 className="stream-title">Upcoming Club Schedule</h3>
                  <button
                    onClick={() => setTab("events")}
                    className="btn-cmd-ghost"
                    style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                  >
                    View All ({events.length})
                  </button>
                </div>

                {events.length === 0 ? (
                  <div className="p-6 text-xs text-slate-500">No upcoming events scheduled right now.</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                    {events.slice(0, 4).map((ev) => (
                      <div
                        key={ev.id}
                        style={{
                          borderRadius: 14,
                          overflow: "hidden",
                          border: "1px solid rgba(15, 23, 42, 0.08)",
                          background: "#ffffff",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <EventBannerImage event={ev} height={135} />
                        <div style={{ padding: "0.95rem", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                          <div>
                            <h4 className="font-bold text-sm m-0">{ev.title}</h4>
                            {ev.description && (
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ev.description}</p>
                            )}
                          </div>
                          <div
                            className="mt-3 pt-2.5 flex items-center justify-between gap-2"
                            style={{ borderTop: "1px solid rgba(15, 23, 42, 0.06)" }}
                          >
                            <span className="text-xs text-slate-600 flex items-center gap-1 truncate">
                              <MapPin size={12} color="#ef4444" /> {ev.venue || "Campus Venue"}
                            </span>
                            <button
                              onClick={() => setTab("scan")}
                              className="btn-cmd-dark"
                              style={{ padding: "0.35rem 0.75rem", fontSize: "0.72rem" }}
                            >
                              Check in
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Verified Attendance */}
              <div className="stream-section">
                <div className="stream-header">
                  <h3 className="stream-title">Verified Attendance Stream</h3>
                  <button
                    onClick={() => setTab("attendance")}
                    className="btn-cmd-ghost"
                    style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                  >
                    Full Ledger ({attendance.totalAttended})
                  </button>
                </div>
                {attendance.history.length === 0 ? (
                  <div className="p-6 text-xs text-slate-500">
                    No attendance records yet. Scan an event QR code to record your first check-in.
                  </div>
                ) : (
                  attendance.history.slice(0, 4).map((item) => (
                    <div key={item.id} className="stream-row">
                      <div className="flex items-center gap-3">
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            background: "#ecfdf5",
                            color: "#059669",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <CheckCircle2 size={16} />
                        </div>
                        <div>
                          <div className="font-bold text-sm">{item.events?.title}</div>
                          <div className="text-xs text-slate-500">
                            {new Date(item.check_in_time).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <span
                        style={{
                          background: "#ecfdf5",
                          color: "#065f46",
                          border: "1px solid #a7f3d0",
                          padding: "0.22rem 0.6rem",
                          borderRadius: 999,
                          fontSize: "0.7rem",
                          fontWeight: 700,
                        }}
                      >
                        Verified
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right Sidebar */}
            <aside className="inspector-panel space-y-4">
              <div className="dark-pass-banner">
                <div className="flex justify-between items-center gap-2">
                  <span
                    style={{
                      fontSize: "0.68rem",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "#ef4444",
                      fontWeight: 700,
                    }}
                  >
                    E-Club Digital Credential
                  </span>
                  <span className="font-mono text-xs">{activeUser?.virtual_card_number}</span>
                </div>
                <h3 className="text-lg font-bold mt-3">{activeUser?.full_name}</h3>
                <p className="text-xs text-slate-400 capitalize mt-1">
                  {activeUser?.membership_type} • {activeUser?.teams?.name || "General Unit"}
                </p>
                <button
                  onClick={() => setTab("virtual-id")}
                  className="btn-cmd-primary w-full mt-4"
                >
                  Display Scannable QR ID
                </button>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Club Announcements
                  </span>
                  <button
                    onClick={() => setTab("notifications")}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#ef4444",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    All ({notifications.length})
                  </button>
                </div>

                <div className="space-y-3">
                  {notifications.length === 0 ? (
                    <div
                      style={{
                        background: "#ffffff",
                        padding: "0.9rem",
                        borderRadius: 12,
                        border: "1px solid rgba(0,0,0,0.06)",
                      }}
                      className="text-xs text-slate-500"
                    >
                      No announcements yet.
                    </div>
                  ) : (
                    notifications.slice(0, 3).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => setTab("notifications")}
                        style={{
                          background: "#ffffff",
                          padding: "0.9rem",
                          borderRadius: 12,
                          border: "1px solid rgba(0,0,0,0.06)",
                          cursor: "pointer",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-bold text-xs">{n.title}</div>
                          <span className="tag-neutral" style={{ fontSize: "0.62rem" }}>
                            {n.target_audience || "ALL"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </aside>
          </div>
        </>
      )}

      {/* TAB 2: VIRTUAL ID */}
      {tab === "virtual-id" && <VirtualIdCard />}

      {/* TAB 3: QR SCANNER */}
      {tab === "scan" && <QrScanner mode="EVENT" onSuccess={refreshData} />}

      {/* TAB 4: EVENTS GRID WITH BANNER IMAGES */}
      {tab === "events" && (
        <div className="space-y-4">
          <div className="stream-section">
            <div className="stream-header">
              <div>
                <h3 className="stream-title">All E-Club Events</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Showing {filteredEvents.length} of {events.length} scheduled events
                </p>
              </div>
              <button onClick={() => setTab("scan")} className="btn-cmd-primary">
                <QrCode size={14} /> Open QR Scanner
              </button>
            </div>

            {filteredEvents.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No events match your search filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 p-5">
                {filteredEvents.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      background: "#ffffff",
                      borderRadius: 16,
                      overflow: "hidden",
                      border: "1px solid rgba(15, 23, 42, 0.08)",
                      boxShadow: "0 10px 25px -10px rgba(15, 23, 42, 0.06)",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <EventBannerImage event={ev} height={175} />

                    <div
                      style={{
                        padding: "1.1rem",
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      <div>
                        <h4 className="font-bold text-base m-0">{ev.title}</h4>
                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                          {ev.description || "Join fellow E-Club builders and innovators for this session."}
                        </p>
                      </div>

                      <div className="mt-4 pt-3" style={{ borderTop: "1px solid rgba(15, 23, 42, 0.06)" }}>
                        <div className="flex items-center justify-between text-xs text-slate-600 mb-3">
                          <span className="flex items-center gap-1.5 font-medium">
                            <MapPin size={13} color="#ef4444" /> {ev.venue || "Parul University"}
                          </span>
                        </div>
                        <button onClick={() => setTab("scan")} className="btn-cmd-dark w-full">
                          <QrCode size={14} /> Scan Event QR
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: ENHANCED ATTENDANCE LEDGER */}
      {tab === "attendance" && (
        <div className="space-y-5">
          {/* Summary Banner */}
          <div
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
              color: "#ffffff",
              borderRadius: 18,
              padding: "1.4rem 1.6rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
            }}
          >
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-red-400">
                Verified Participation Record
              </div>
              <h2 className="text-xl font-bold mt-1">
                {attendance.totalAttended} Total Events Attended
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Every verified QR check-in contributes toward your E-Club leadership standing.
              </p>
            </div>
            <button onClick={() => setTab("scan")} className="btn-cmd-primary">
              <QrCode size={15} /> Scan New Check-In
            </button>
          </div>

          <div className="stream-section">
            <div className="stream-header">
              <h3 className="stream-title">
                Attendance History ({filteredAttendance.length})
              </h3>
              <span className="tag-neutral">Verified Ledger</span>
            </div>

            {filteredAttendance.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No attendance entries found{query ? ` for "${searchTerm}"` : ""}.
              </div>
            ) : (
              filteredAttendance.map((item) => (
                <div key={item.id} className="stream-row">
                  <div className="flex items-center gap-3">
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: "#ecfdf5",
                        color: "#059669",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm">{item.events?.title || "Club Event"}</span>
                        {item.events?.event_type && (
                          <span className="tag-red">{item.events.event_type}</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-3 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {new Date(item.check_in_time).toLocaleString()}
                        </span>
                        {item.events?.venue && (
                          <span className="flex items-center gap-1">
                            <MapPin size={12} /> {item.events.venue}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      style={{
                        background: "#f1f5f9",
                        color: "#334155",
                        padding: "0.24rem 0.6rem",
                        borderRadius: 8,
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        fontFamily: "monospace",
                      }}
                    >
                      {item.scan_method || "QR_SCAN"}
                    </span>
                    <span
                      style={{
                        background: "#ecfdf5",
                        color: "#065f46",
                        border: "1px solid #a7f3d0",
                        padding: "0.24rem 0.65rem",
                        borderRadius: 999,
                        fontSize: "0.7rem",
                        fontWeight: 700,
                      }}
                    >
                      Present
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 6: ENHANCED NOTIFICATIONS UI */}
      {tab === "notifications" && (
        <div className="stream-section">
          <div className="stream-header">
            <div className="flex items-center gap-2.5">
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: "rgba(239, 68, 68, 0.1)",
                  color: "#ef4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Bell size={16} />
              </div>
              <div>
                <h3 className="stream-title">Club Announcements & Alerts</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {filteredNotifications.length} broadcast{filteredNotifications.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
          </div>

          {filteredNotifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No notifications available{query ? ` matching "${searchTerm}"` : ""}.
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {filteredNotifications.map((n, index) => (
                <div
                  key={n.id}
                  style={{
                    background: index === 0 ? "#fffafa" : "#ffffff",
                    border: index === 0 ? "1px solid rgba(239, 68, 68, 0.25)" : "1px solid rgba(15, 23, 42, 0.08)",
                    borderRadius: 14,
                    padding: "1.1rem 1.25rem",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "1rem",
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 11,
                        background: index === 0 ? "#ef4444" : "#f1f5f9",
                        color: index === 0 ? "#ffffff" : "#475569",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: 2,
                      }}
                    >
                      <Bell size={16} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm">{n.title}</span>
                        <span className="tag-red" style={{ fontSize: "0.65rem" }}>
                          {n.target_audience || "ALL"}
                        </span>
                        {index === 0 && (
                          <span
                            style={{
                              background: "#0f172a",
                              color: "#ffffff",
                              fontSize: "0.62rem",
                              fontWeight: 700,
                              padding: "0.15rem 0.5rem",
                              borderRadius: 999,
                            }}
                          >
                            LATEST
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{n.message}</p>
                      {n.created_at && (
                        <div className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                          <Clock size={11} /> {new Date(n.created_at).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: IDEAS / SUGGESTIONS */}
      {tab === "suggestions" && (
        <div className="max-w-xl mx-auto">
          <form
            onSubmit={handleSuggestionSubmit}
            className="stream-section p-6 space-y-4"
            style={{ borderRadius: 18 }}
          >
            <div className="flex items-center gap-3 pb-3" style={{ borderBottom: "1px solid rgba(15,23,42,0.06)" }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: "rgba(239, 68, 68, 0.1)",
                  color: "#ef4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Sparkles size={18} />
              </div>
              <div>
                <h3 className="stream-title">Pitch an Idea to E-Club Admin</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Propose workshops, startup events, or operational improvements.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Category
              </label>
              <select
                value={suggestion.category}
                onChange={(e) => setSuggestion({ ...suggestion, category: e.target.value })}
                className="w-full"
              >
                <option value="Events">Events & Workshops</option>
                <option value="Club Operations">Club Operations</option>
                <option value="Startups">Startup Incubation</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Your Proposal
              </label>
              <textarea
                required
                rows={5}
                placeholder="Share your idea in detail..."
                value={suggestion.message}
                onChange={(e) => setSuggestion({ ...suggestion, message: e.target.value })}
                className="w-full"
              />
            </div>

            <button type="submit" disabled={submittingSuggestion} className="btn-cmd-primary w-full">
              <Send size={14} /> {submittingSuggestion ? "Submitting..." : "Send Suggestion"}
            </button>
          </form>
        </div>
      )}

      {/* TAB 8: COMPLETE MEMBER PROFILE (ALL INFORMATION + EDIT FORM) */}
      {tab === "profile" && (
        <div className="space-y-6">
          {/* Top Identity Header Card */}
          <div
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
              color: "#ffffff",
              borderRadius: 20,
              padding: "1.6rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1.25rem",
            }}
          >
            <div className="flex items-center gap-4">
              {activeUser?.avatar_url || activeUser?.profile_image ? (
                <img
                  src={activeUser.avatar_url || activeUser.profile_image}
                  alt={activeUser.full_name}
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 18,
                    objectFit: "cover",
                    border: "2px solid #ef4444",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 18,
                    background: "#ef4444",
                    color: "#ffffff",
                    fontSize: "1.4rem",
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {(activeUser?.full_name || "EC")
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold m-0">{activeUser?.full_name}</h2>
                  <span className="tag-red capitalize">{activeUser?.membership_type || "Member"}</span>
                  <span
                    style={{
                      background: activeUser?.is_card_active !== false ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)",
                      color: activeUser?.is_card_active !== false ? "#34d399" : "#fca5a5",
                      padding: "0.2rem 0.6rem",
                      borderRadius: 999,
                      fontSize: "0.68rem",
                      fontWeight: 700,
                    }}
                  >
                    {activeUser?.is_card_active !== false ? "PASS ACTIVE" : "PASS INACTIVE"}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  {activeUser?.email} • {activeUser?.department || "Department Not Set"}
                  {activeUser?.academic_year ? ` (Year ${activeUser.academic_year})` : ""}
                </p>
                <div className="text-xs font-mono text-slate-400 mt-1">
                  Card: {activeUser?.virtual_card_number || "N/A"} • Enrollment: {activeUser?.enrollment_no || "N/A"}
                </div>
              </div>
            </div>

            <button onClick={() => setTab("virtual-id")} className="btn-cmd-primary">
              <IdCard size={15} /> View & Download ID
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Columns: Complete Read-Only Institutional & Performance Record */}
            <div className="lg:col-span-2 space-y-6">
              <div className="stream-section p-5">
                <h3 className="stream-title mb-4">Complete Member Record</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { icon: User, label: "Full Name", value: activeUser?.full_name || "—" },
                    { icon: Mail, label: "Email Address", value: activeUser?.email || "—" },
                    { icon: Hash, label: "Enrollment Number", value: activeUser?.enrollment_no || "—" },
                    { icon: Phone, label: "Phone Number", value: activeUser?.phone || "Not provided" },
                    { icon: Building2, label: "Department", value: activeUser?.department || "Not provided" },
                    {
                      icon: GraduationCap,
                      label: "Academic Year",
                      value: activeUser?.academic_year ? `Year ${activeUser.academic_year}` : "Not provided",
                    },
                    { icon: Users, label: "Assigned Team", value: activeUser?.teams?.name || "Unassigned" },
                    {
                      icon: ShieldCheck,
                      label: "System Role & Tier",
                      value: `${(activeUser?.system_role || "user").toUpperCase()} • ${(
                        activeUser?.membership_type || "member"
                      ).toUpperCase()}`,
                    },
                    {
                      icon: CreditCardIcon,
                      label: "Virtual Card Number",
                      value: activeUser?.virtual_card_number || "—",
                      mono: true,
                    },
                    {
                      icon: Clock,
                      label: "Member Since",
                      value: activeUser?.created_at
                        ? new Date(activeUser.created_at).toLocaleDateString()
                        : "—",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        style={{
                          background: "#f8fafc",
                          border: "1px solid rgba(15, 23, 42, 0.06)",
                          borderRadius: 12,
                          padding: "0.85rem 1rem",
                        }}
                      >
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Icon size={13} color="#ef4444" />
                          <span>{item.label}</span>
                        </div>
                        <div className={`text-sm font-bold mt-1 ${item.mono ? "font-mono" : ""}`}>
                          {item.value}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Engagement & KPI Metrics */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div
                    style={{
                      background: "#fff5f5",
                      border: "1px solid rgba(239, 68, 68, 0.2)",
                      borderRadius: 12,
                      padding: "0.85rem",
                      textAlign: "center",
                    }}
                  >
                    <div className="text-xs text-slate-500 font-semibold">Events Attended</div>
                    <div className="text-xl font-extrabold text-slate-900 mt-1">
                      {activeUser?.events_attended_count ?? attendance.totalAttended ?? 0}
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#f8fafc",
                      border: "1px solid rgba(15, 23, 42, 0.08)",
                      borderRadius: 12,
                      padding: "0.85rem",
                      textAlign: "center",
                    }}
                  >
                    <div className="text-xs text-slate-500 font-semibold">Tasks Completed</div>
                    <div className="text-xl font-extrabold text-slate-900 mt-1">
                      {activeUser?.tasks_completed ?? 0}
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#f8fafc",
                      border: "1px solid rgba(15, 23, 42, 0.08)",
                      borderRadius: 12,
                      padding: "0.85rem",
                      textAlign: "center",
                    }}
                  >
                    <div className="text-xs text-slate-500 font-semibold flex items-center justify-center gap-1">
                      <Award size={12} color="#ef4444" /> Leadership Score
                    </div>
                    <div className="text-xl font-extrabold text-slate-900 mt-1">
                      {activeUser?.leadership_score ?? 0}
                    </div>
                  </div>
                </div>

                {activeUser?.admin_remarks && (
                  <div
                    className="mt-4"
                    style={{
                      background: "#fefce8",
                      border: "1px solid #fde047",
                      borderRadius: 12,
                      padding: "0.85rem 1rem",
                    }}
                  >
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                      Admin Remarks
                    </div>
                    <p className="text-xs text-amber-900 mt-1 m-0">{activeUser.admin_remarks}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Editable Profile Fields */}
            <div>
              <form onSubmit={handleProfileSave} className="stream-section p-5 space-y-4">
                <div>
                  <h3 className="stream-title">Edit Personal Details</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update your display name, contact number, and academic info.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Full Name
                  </label>
                  <input
                    value={profileForm.full_name}
                    onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                    className="w-full"
                    placeholder="Full Name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Phone Number
                  </label>
                  <input
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Department
                  </label>
                  <input
                    value={profileForm.department}
                    onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                    className="w-full"
                    placeholder="e.g., B.Tech CSE"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Academic Year
                  </label>
                  <select
                    value={profileForm.academic_year}
                    onChange={(e) => setProfileForm({ ...profileForm, academic_year: e.target.value })}
                    className="w-full"
                  >
                    <option value="">Select Year</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                    <option value="5">5th Year</option>
                  </select>
                </div>

                <button type="submit" disabled={savingProfile} className="btn-cmd-dark w-full">
                  <Save size={14} /> {savingProfile ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </BentoLayout>
  );
}

function CreditCardIcon(props) {
  return <IdCard {...props} />;
}