import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  LayoutGrid,
  Users,
  Layers,
  Calendar,
  QrCode,
  Award,
  Bell,
  Image,
  MessageSquareQuote,
  GraduationCap,
  Rocket,
  ShieldAlert,
  UserCheck,
  ArrowUpRight,
  FileSpreadsheet,
  FileText,
  Download,
  Pencil,
  Trash2,
  Mail,
  History,
  Trophy,
  CheckCircle2,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  adminApi,
  teamApi,
  eventApi,
  attendanceApi,
  commApi,
  cmsApi,
} from "../../services/api";
import BentoLayout from "../../components/BentoLayout";
import MembershipMis from "./MembershipMis";
import { exportToExcel, exportToCSV, exportToPDF } from "../../utils/exportData";

const FALLBACK_EVENT_IMG =
  "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const section = searchParams.get("tab") || "overview";
  const setSection = (nextSection) => {
    if (nextSection === "overview") setSearchParams({});
    else setSearchParams({ tab: nextSection });
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);

  // Teams & Lead KPIs
  const [teams, setTeams] = useState([]);
  const [newTeam, setNewTeam] = useState({ name: "", description: "", lead_id: "" });
  const [editingTeam, setEditingTeam] = useState(null);
  const [allMembers, setAllMembers] = useState([]);

  // Events & QR
  const [events, setEvents] = useState([]);
  const [eventTypeFilter, setEventTypeFilter] = useState("");
  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    event_type: "Workshop",
    event_date: "",
    venue: "",
    banner_image: "",
    bannerFile: null,
    notify_members: true,
  });
  const [editingEvent, setEditingEvent] = useState(null);
  const [activeEventQr, setActiveEventQr] = useState(null);

  // Attendance (Event-Wise & Full)
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [selectedAttendanceEventId, setSelectedAttendanceEventId] = useState("");
  const [attendanceViewMode, setAttendanceViewMode] = useState("event-wise");

  // KPI & Update History
  const [membersForKpi, setMembersForKpi] = useState([]);
  const [kpiRoleFilter, setKpiRoleFilter] = useState("");
  const [kpiTeamFilter, setKpiTeamFilter] = useState("");
  const [kpiHistory, setKpiHistory] = useState([]);

  // Notifications, Direct Mail & Suggestions
  const [notifications, setNotifications] = useState([]);
  const [notifForm, setNotifForm] = useState({ title: "", message: "", target_audience: "ALL" });
  const [mailForm, setMailForm] = useState({
    audience: "ALL",
    target_team_id: "",
    recipient_email: "",
    subject: "",
    message: "",
  });
  const [sendingMail, setSendingMail] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionStatusFilter, setSuggestionStatusFilter] = useState("");

  // CMS Sections
  const [gallery, setGallery] = useState([]);
  const [galleryForm, setGalleryForm] = useState({ title: "", event_tag: "", file: null });
  const [testimonials, setTestimonials] = useState([]);
  const [testiForm, setTestiForm] = useState({ author_name: "", author_role: "", quote: "" });
  const [editingTesti, setEditingTesti] = useState(null);
  const [faculty, setFaculty] = useState([]);
  const [facultyForm, setFacultyForm] = useState({
    full_name: "",
    designation: "",
    department: "",
    email: "",
  });
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [startups, setStartups] = useState([]);
  const [startupForm, setStartupForm] = useState({
    startup_name: "",
    founder_name: "",
    founder_email: "",
    stage: "Ideation",
    description: "",
  });
  const [editingStartup, setEditingStartup] = useState(null);

  const loadSectionData = async (activeSec) => {
    if (activeSec === "overview") {
      const [aRes, eRes, sRes, mRes] = await Promise.all([
        adminApi.getAnalytics(),
        eventApi.getAll(),
        commApi.getSuggestions(),
        adminApi.getMembers(),
      ]);
      setAnalytics(aRes.data);
      setEvents(eRes.data.events || []);
      setSuggestions(sRes.data.suggestions || []);
      setAllMembers(mRes.data.members || []);
    } else if (activeSec === "teams") {
      const [tRes, mRes] = await Promise.all([teamApi.getAll(), adminApi.getMembers()]);
      setTeams(tRes.data.teams || []);
      setAllMembers(mRes.data.members || []);
    } else if (activeSec === "events") {
      const eRes = await eventApi.getAll();
      setEvents(eRes.data.events || []);
    } else if (activeSec === "attendance") {
      const [attRes, evRes] = await Promise.all([attendanceApi.getReport(), eventApi.getAll()]);
      setAttendanceLogs(attRes.data.attendees || []);
      setEvents(evRes.data.events || []);
    } else if (activeSec === "kpi") {
      const [mRes, tRes, hRes] = await Promise.all([
        adminApi.getMembers(),
        teamApi.getAll(),
        adminApi.getKpiHistory().catch(() => ({ data: { history: [] } })),
      ]);
      setMembersForKpi(mRes.data.members || []);
      setTeams(tRes.data.teams || []);
      setKpiHistory(hRes.data.history || []);
    } else if (activeSec === "notifications") {
      const [nRes, sRes, tRes] = await Promise.all([
        commApi.getNotifications(),
        commApi.getSuggestions(),
        teamApi.getAll(),
      ]);
      setNotifications(nRes.data.notifications || []);
      setSuggestions(sRes.data.suggestions || []);
      setTeams(tRes.data.teams || []);
    } else if (activeSec === "gallery") {
      const gRes = await cmsApi.getAll("gallery");
      setGallery(gRes.data.gallery || []);
    } else if (activeSec === "testimonials") {
      const tRes = await cmsApi.getAll("testimonials");
      setTestimonials(tRes.data.testimonials || []);
    } else if (activeSec === "faculty") {
      const fRes = await cmsApi.getAll("faculty");
      setFaculty(fRes.data.faculty || []);
    } else if (activeSec === "startups") {
      const sRes = await cmsApi.getAll("startups");
      setStartups(sRes.data.startups || []);
    } else if (activeSec === "audit") {
      const lRes = await adminApi.getAuditLogs();
      setAuditLogs(lRes.data.logs || []);
    }
  };

  useEffect(() => {
    loadSectionData(section);
  }, [section]);

  const query = searchTerm.trim().toLowerCase();

  // Team Leads derived from members + teams
  const teamLeads = useMemo(() => {
    return allMembers
      .filter((m) => m.membership_type === "lead" || m.system_role === "team_lead")
      .sort((a, b) => Number(b.leadership_score || 0) - Number(a.leadership_score || 0));
  }, [allMembers]);

  // All Members sorted by Leadership Score for Leadership Board
  const rankedMembers = useMemo(() => {
    return [...membersForKpi].sort(
      (a, b) => Number(b.leadership_score || 0) - Number(a.leadership_score || 0)
    );
  }, [membersForKpi]);

  const filteredKpiMembers = useMemo(() => {
    return rankedMembers.filter((m) => {
      if (kpiRoleFilter && m.membership_type !== kpiRoleFilter) return false;
      if (kpiTeamFilter && (m.team_id || "") !== kpiTeamFilter) return false;
      if (!query) return true;
      return [m.full_name, m.enrollment_no, m.email, m.teams?.name, m.membership_type]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(query));
    });
  }, [rankedMembers, kpiRoleFilter, kpiTeamFilter, query]);

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (eventTypeFilter && ev.event_type !== eventTypeFilter) return false;
      if (!query) return true;
      return [ev.title, ev.event_type, ev.venue, ev.description]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(query));
    });
  }, [events, eventTypeFilter, query]);

  // Filtered Attendance + Event-Wise Grouping
  const filteredAttendance = useMemo(() => {
    return attendanceLogs.filter((a) => {
      if (selectedAttendanceEventId && a.event_id !== selectedAttendanceEventId) return false;
      if (!query) return true;
      return [
        a.student?.full_name,
        a.student?.virtual_card_number,
        a.student?.enrollment_no,
        a.events?.title,
        a.scan_method,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(query));
    });
  }, [attendanceLogs, selectedAttendanceEventId, query]);

  const eventWiseAttendance = useMemo(() => {
    const groups = new Map();
    filteredAttendance.forEach((record) => {
      const evId = record.event_id || record.events?.id || "unknown";
      if (!groups.has(evId)) {
        groups.set(evId, {
          eventId: evId,
          title: record.events?.title || "Untitled Event",
          event_type: record.events?.event_type || "Event",
          event_date: record.events?.event_date || record.check_in_time,
          venue: record.events?.venue || "Campus",
          records: [],
        });
      }
      groups.get(evId).records.push(record);
    });
    return Array.from(groups.values());
  }, [filteredAttendance]);

  // Handlers
  const handleAddTeam = async (e) => {
    e.preventDefault();
    await teamApi.create({
      name: newTeam.name,
      description: newTeam.description,
      lead_id: newTeam.lead_id || null,
    });
    setNewTeam({ name: "", description: "", lead_id: "" });
    loadSectionData("teams");
  };

  const handleUpdateTeam = async (e) => {
    e.preventDefault();
    if (!editingTeam) return;
    await teamApi.update(editingTeam.id, {
      name: editingTeam.name,
      description: editingTeam.description,
      lead_id: editingTeam.lead_id || null,
      is_active: editingTeam.is_active,
    });
    setEditingTeam(null);
    loadSectionData("teams");
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    let bannerUrl = eventForm.banner_image;
    if (eventForm.bannerFile) {
      const up = await adminApi.uploadMedia(eventForm.bannerFile, "events");
      bannerUrl = up.data.url;
    }
    await eventApi.create({
      title: eventForm.title,
      description: eventForm.description,
      event_type: eventForm.event_type,
      event_date: eventForm.event_date,
      venue: eventForm.venue,
      banner_image: bannerUrl || null,
      notify_members: eventForm.notify_members,
    });
    setEventForm({
      title: "",
      description: "",
      event_type: "Workshop",
      event_date: "",
      venue: "",
      banner_image: "",
      bannerFile: null,
      notify_members: true,
    });
    loadSectionData("events");
    alert("Event created!");
  };

  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    if (!editingEvent) return;
    let bannerUrl = editingEvent.banner_image;
    if (editingEvent.newBannerFile) {
      const up = await adminApi.uploadMedia(editingEvent.newBannerFile, "events");
      bannerUrl = up.data.url;
    }
    await eventApi.update(editingEvent.id, {
      title: editingEvent.title,
      description: editingEvent.description,
      event_type: editingEvent.event_type,
      event_date: editingEvent.event_date,
      venue: editingEvent.venue,
      banner_image: bannerUrl || null,
      is_qr_active: editingEvent.is_qr_active,
    });
    setEditingEvent(null);
    loadSectionData("events");
    alert("Event updated!");
  };

  const handleOpenEventQr = async (ev) => {
    try {
      const res = await eventApi.getQr(ev.id);
      setActiveEventQr({ title: ev.title, venue: ev.venue, ...res.data });
    } catch {
      const res = await eventApi.generateQr(ev.id, { is_qr_active: true });
      setActiveEventQr({ title: ev.title, venue: ev.venue, ...res.data });
    }
  };

  const handleDownloadEventQr = () => {
    if (!activeEventQr?.qrCodeImage) return;
    const link = document.createElement("a");
    link.download = `${(activeEventQr.title || "Event").replace(/\s+/g, "_")}-QR.png`;
    link.href = activeEventQr.qrCodeImage;
    link.click();
  };

  const handleKpiSave = async (member) => {
    await adminApi.updateKpi(member.id, {
      leadership_score: Number(member.leadership_score || 0),
      admin_remarks: member.admin_remarks || "",
    });
    alert(`Updated Leadership Score for ${member.full_name}`);
    loadSectionData(section);
  };

  const handleSendAdminMail = async (e) => {
    e.preventDefault();
    try {
      setSendingMail(true);
      const res = await adminApi.sendMail(mailForm);
      alert(res.data.message || "Email sent!");
      setMailForm({
        audience: "ALL",
        target_team_id: "",
        recipient_email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send email");
    } finally {
      setSendingMail(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    e.preventDefault();
    if (!galleryForm.file) return alert("Select an image file");
    const uploadRes = await adminApi.uploadMedia(galleryForm.file, "gallery");
    await cmsApi.create("gallery", {
      title: galleryForm.title,
      event_tag: galleryForm.event_tag,
      image_url: uploadRes.data.url,
    });
    setGalleryForm({ title: "", event_tag: "", file: null });
    loadSectionData("gallery");
  };

  const formatAttendanceRows = (rows) =>
    rows.map((a) => ({
      "Student Name": a.student?.full_name || "—",
      "Virtual Card No": a.student?.virtual_card_number || "—",
      "Enrollment No": a.student?.enrollment_no || "—",
      Event: a.events?.title || "—",
      "Event Type": a.events?.event_type || "—",
      "Scan Method": a.scan_method || "—",
      "Check-In Time": new Date(a.check_in_time).toLocaleString(),
    }));

  const railMenu = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    { id: "members", label: "Membership MIS", icon: Users },
    { id: "teams", label: "Teams & Leads", icon: Layers },
    { id: "events", label: "Events & QR", icon: Calendar },
    { id: "attendance", label: "Attendance", icon: QrCode },
    { id: "kpi", label: "KPI & Leaderboard", icon: Award },
    { id: "notifications", label: "Broadcast & Mail", icon: Bell },
    { id: "gallery", label: "Gallery", icon: Image },
    { id: "testimonials", label: "Quotes", icon: MessageSquareQuote },
    { id: "faculty", label: "Faculty", icon: GraduationCap },
    { id: "startups", label: "Startups", icon: Rocket },
    { id: "audit", label: "Audit", icon: ShieldAlert },
    { id: "profile", label: "Profile", icon: UserCheck },
  ];

  return (
    <BentoLayout
      railMenu={railMenu}
      activeTab={section}
      setActiveTab={setSection}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      searchPlaceholder="Search members, events, attendance, logs..."
      roleBadge="Admin"
      secondaryBadge={user?.membership_type || "Founder"}
      ctaLabel="+ Event QR"
      ctaIcon={QrCode}
      onCtaClick={() => setSection("events")}
      onLogout={logout}
    >
      {/* OVERVIEW */}
      {section === "overview" && (
        <>
          <div className="editorial-hero">
            <div>
              <div className="editorial-eyebrow">
                <span className="pulse-dot" /> Executive MIS Command
              </div>
              <h1 className="editorial-title">
                E-Club Operations, {user?.full_name?.split(" ")[0]}.
              </h1>
            </div>

            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setSection("members")} className="btn-cmd-ghost">
                <Users size={15} /> Membership MIS
              </button>
              <button onClick={() => setSection("events")} className="btn-cmd-primary">
                <QrCode size={15} /> Generate Event QR
              </button>
            </div>
          </div>

          <div className="metric-strip">
            <div className="metric-cell">
              <div className="metric-label">
                <span>Total Members</span>
                <Users size={15} color="#ef4444" />
              </div>
              <div className="metric-value">{analytics?.summary?.totalMembers ?? 0}</div>
            </div>
            <div className="metric-cell">
              <div className="metric-label">
                <span>Club Teams</span>
                <Layers size={15} />
              </div>
              <div className="metric-value">{analytics?.summary?.totalTeams ?? 0}</div>
            </div>
            <div className="metric-cell">
              <div className="metric-label">
                <span>Hosted Events</span>
                <Calendar size={15} color="#ef4444" />
              </div>
              <div className="metric-value">{analytics?.summary?.totalEvents ?? 0}</div>
            </div>
            <div className="metric-cell">
              <div className="metric-label">
                <span>Incubated Startups</span>
                <ArrowUpRight size={15} />
              </div>
              <div className="metric-value">{analytics?.summary?.totalStartups ?? 0}</div>
            </div>
          </div>

          <div className="split-workspace">
            <div className="space-y-6">
              <div className="stream-section">
                <div className="stream-header">
                  <h3 className="stream-title">Top Performing Members (Leadership Board)</h3>
                  <button
                    onClick={() => setSection("kpi")}
                    className="btn-cmd-ghost"
                    style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                  >
                    Manage KPIs
                  </button>
                </div>

                {(analytics?.topPerformingStudents || []).slice(0, 5).map((s, idx) => (
                  <div key={s.id} className="stream-row">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">#{idx + 1}</span>
                        <span className="font-bold text-sm">{s.full_name}</span>
                        <span className="tag-neutral capitalize">{s.membership_type}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {s.events_attended_count} events attended
                      </div>
                    </div>
                    <span className="tag-red">Score: {s.leadership_score}</span>
                  </div>
                ))}
              </div>

              <div className="stream-section">
                <div className="stream-header">
                  <h3 className="stream-title">Scheduled Events & Live QR</h3>
                  <button
                    onClick={() => setSection("events")}
                    className="btn-cmd-ghost"
                    style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                  >
                    All Events
                  </button>
                </div>
                {events.slice(0, 3).map((ev) => (
                  <div key={ev.id} className="stream-row">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{ev.title}</span>
                        <span className="tag-red">{ev.event_type}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {new Date(ev.event_date).toLocaleString()} • {ev.venue}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSection("events");
                        handleOpenEventQr(ev);
                      }}
                      className="btn-cmd-dark"
                      style={{ padding: "0.4rem 0.85rem", fontSize: "0.74rem" }}
                    >
                      Project QR
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <aside className="inspector-panel space-y-4">
              <div className="dark-pass-banner">
                <div className="flex justify-between items-center">
                  <span
                    style={{
                      fontSize: "0.68rem",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "#ef4444",
                      fontWeight: 700,
                    }}
                  >
                    CMS & Governance
                  </span>
                  <span className="font-mono text-xs">
                    {analytics?.summary?.totalAttendanceLogs ?? 0} scans
                  </span>
                </div>
                <h3 className="text-lg font-bold mt-3">Broadcast & Mail Center</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Send automated email updates to all members, team leads, or individual students.
                </p>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => setSection("notifications")} className="btn-cmd-primary flex-1">
                    Send Email
                  </button>
                  <button
                    onClick={() => setSection("audit")}
                    className="btn-cmd-ghost flex-1"
                    style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "none" }}
                  >
                    Audit Logs
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Student Suggestions
                  </span>
                  <button
                    onClick={() => setSection("notifications")}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#ef4444",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Manage ({suggestions.length})
                  </button>
                </div>

                <div className="space-y-3">
                  {suggestions.slice(0, 2).map((s) => (
                    <div
                      key={s.id}
                      style={{
                        background: "#ffffff",
                        padding: "0.9rem",
                        borderRadius: 12,
                        border: "1px solid rgba(0,0,0,0.06)",
                      }}
                    >
                      <div className="font-bold text-xs">
                        {s.student?.full_name} • {s.category}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{s.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </>
      )}

      {/* MEMBERSHIP MIS */}
      {section === "members" && <MembershipMis globalSearch={searchTerm} />}

      {/* TEAMS + TEAM LEAD INFO + LEADS LEADERSHIP BOARD + LEAD KPI */}
      {section === "teams" && (
        <div className="space-y-6">
          {/* Team Leads Leadership Board & KPI Manager */}
          <div className="stream-section p-5">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Trophy size={18} color="#ef4444" />
                <div>
                  <h2 className="stream-title">Team Leads Leadership Board & KPI Control</h2>
                  <p className="text-xs text-slate-500">
                    Dedicated leaderboard and direct KPI score management for all Team Leads.
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  exportToExcel(
                    teamLeads.map((l, i) => ({
                      Rank: i + 1,
                      "Lead Name": l.full_name,
                      Team: l.teams?.name || "Unassigned",
                      Email: l.email,
                      Phone: l.phone || "—",
                      "Events Attended": l.events_attended_count ?? 0,
                      "Leadership Score": l.leadership_score ?? 0,
                      Remarks: l.admin_remarks || "—",
                    })),
                    "eclub-team-leads-leaderboard"
                  )
                }
                className="btn-cmd-ghost"
                style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
              >
                <FileSpreadsheet size={14} color="#059669" /> Export Leads Excel
              </button>
            </div>

            {teamLeads.length === 0 ? (
              <div className="text-xs text-slate-500 py-4">
                No Team Leads assigned yet. Assign a member as &ldquo;lead&rdquo; in Membership MIS.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Team Lead Info</th>
                      <th>Assigned Team</th>
                      <th>Events Attended</th>
                      <th>Lead KPI Score</th>
                      <th>Remarks</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamLeads.map((lead, idx) => (
                      <tr key={lead.id}>
                        <td className="font-mono font-bold">#{idx + 1}</td>
                        <td>
                          <div className="font-bold text-sm">{lead.full_name}</div>
                          <div className="text-xs text-slate-500">
                            {lead.email} • {lead.phone || "No phone"} •{" "}
                            <span className="font-mono">{lead.virtual_card_number}</span>
                          </div>
                        </td>
                        <td>
                          <span className="tag-red">{lead.teams?.name || "Unassigned"}</span>
                        </td>
                        <td className="font-semibold">{lead.events_attended_count ?? 0}</td>
                        <td>
                          <input
                            type="number"
                            value={lead.leadership_score ?? 0}
                            onChange={(e) => {
                              setAllMembers((prev) =>
                                prev.map((m) =>
                                  m.id === lead.id ? { ...m, leadership_score: e.target.value } : m
                                )
                              );
                            }}
                            style={{ width: 80 }}
                          />
                        </td>
                        <td>
                          <input
                            placeholder="Lead feedback..."
                            value={lead.admin_remarks || ""}
                            onChange={(e) => {
                              setAllMembers((prev) =>
                                prev.map((m) =>
                                  m.id === lead.id ? { ...m, admin_remarks: e.target.value } : m
                                )
                              );
                            }}
                          />
                        </td>
                        <td>
                          <button
                            onClick={() => handleKpiSave(lead)}
                            className="btn-cmd-primary"
                            style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                          >
                            Update KPI
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Add / Update Team Form */}
          <div className="stream-section p-5">
            <h2 className="stream-title mb-3">
              {editingTeam ? `Update Team: ${editingTeam.name}` : "Add New E-Club Team"}
            </h2>
            <form
              onSubmit={editingTeam ? handleUpdateTeam : handleAddTeam}
              className="grid grid-cols-1 md:grid-cols-4 gap-3"
            >
              <input
                required
                placeholder="Team Name"
                value={editingTeam ? editingTeam.name : newTeam.name}
                onChange={(e) =>
                  editingTeam
                    ? setEditingTeam({ ...editingTeam, name: e.target.value })
                    : setNewTeam({ ...newTeam, name: e.target.value })
                }
              />
              <input
                placeholder="Description"
                value={editingTeam ? editingTeam.description || "" : newTeam.description}
                onChange={(e) =>
                  editingTeam
                    ? setEditingTeam({ ...editingTeam, description: e.target.value })
                    : setNewTeam({ ...newTeam, description: e.target.value })
                }
              />
              <select
                value={editingTeam ? editingTeam.lead_id || "" : newTeam.lead_id}
                onChange={(e) =>
                  editingTeam
                    ? setEditingTeam({ ...editingTeam, lead_id: e.target.value })
                    : setNewTeam({ ...newTeam, lead_id: e.target.value })
                }
              >
                <option value="">Select Team Lead</option>
                {allMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name} ({m.membership_type})
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <button type="submit" className="btn-cmd-dark flex-1">
                  {editingTeam ? "Save Team" : "+ Create Team"}
                </button>
                {editingTeam && (
                  <button
                    type="button"
                    onClick={() => setEditingTeam(null)}
                    className="btn-cmd-ghost"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Team Cards with Full Lead Details & Roster */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teams
              .filter(
                (t) =>
                  !query ||
                  t.name.toLowerCase().includes(query) ||
                  (t.lead?.full_name || "").toLowerCase().includes(query)
              )
              .map((t) => {
                const fullLeadInfo = allMembers.find((m) => m.id === t.lead_id) || t.lead;
                return (
                  <div key={t.id} className="stream-section">
                    <div className="stream-header">
                      <div>
                        <h3 className="stream-title">{t.name}</h3>
                        {t.description && (
                          <p className="text-xs text-slate-500 mt-0.5">{t.description}</p>
                        )}
                      </div>
                      <button
                        onClick={() => setEditingTeam({ ...t })}
                        className="btn-cmd-ghost"
                        style={{ padding: "0.3rem 0.65rem", fontSize: "0.72rem" }}
                      >
                        <Pencil size={12} /> Edit
                      </button>
                    </div>

                    {/* Full Team Lead Info Box */}
                    <div
                      style={{
                        margin: "0.75rem 1rem",
                        padding: "0.85rem",
                        borderRadius: 12,
                        background: "#fff5f5",
                        border: "1px solid rgba(239,68,68,0.2)",
                      }}
                    >
                      <div className="text-xs font-bold uppercase tracking-wider text-red-600">
                        Team Lead Details
                      </div>
                      {fullLeadInfo ? (
                        <div className="mt-1 text-xs space-y-0.5">
                          <div className="font-bold text-sm text-slate-900">
                            {fullLeadInfo.full_name}
                          </div>
                          <div className="text-slate-600">
                            {fullLeadInfo.email} • {fullLeadInfo.phone || "No phone"}
                          </div>
                          <div className="text-slate-600">
                            Dept: {fullLeadInfo.department || "—"} • KPI Score:{" "}
                            <strong>{fullLeadInfo.leadership_score ?? 0} pts</strong>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 mt-1">No Team Lead assigned yet.</div>
                      )}
                    </div>

                    {/* Team Members */}
                    {(t.members || []).map((m) => (
                      <div key={m.id} className="stream-row text-xs">
                        <span className="font-semibold">{m.full_name}</span>
                        <span className="capitalize text-slate-500">{m.membership_type}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* EVENTS & QR (IMAGE UPLOAD + UPDATE EVENT + DOWNLOAD QR) */}
      {section === "events" && (
        <div className="space-y-6">
          <div className="stream-section p-5">
            <h2 className="stream-title mb-3">
              {editingEvent ? `Update Event: ${editingEvent.title}` : "Create New Event"}
            </h2>
            <form
              onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent}
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <input
                required
                placeholder="Event Title"
                value={editingEvent ? editingEvent.title : eventForm.title}
                onChange={(e) =>
                  editingEvent
                    ? setEditingEvent({ ...editingEvent, title: e.target.value })
                    : setEventForm({ ...eventForm, title: e.target.value })
                }
              />
              <select
                value={editingEvent ? editingEvent.event_type : eventForm.event_type}
                onChange={(e) =>
                  editingEvent
                    ? setEditingEvent({ ...editingEvent, event_type: e.target.value })
                    : setEventForm({ ...eventForm, event_type: e.target.value })
                }
              >
                <option value="Workshop">Workshop</option>
                <option value="Seminar">Seminar</option>
                <option value="Hackathon">Hackathon</option>
                <option value="Meetup">Meetup</option>
                <option value="Pitch Competition">Pitch Competition</option>
              </select>
              <input
                required
                type="datetime-local"
                value={
                  editingEvent
                    ? editingEvent.event_date?.slice(0, 16) || ""
                    : eventForm.event_date
                }
                onChange={(e) =>
                  editingEvent
                    ? setEditingEvent({ ...editingEvent, event_date: e.target.value })
                    : setEventForm({ ...eventForm, event_date: e.target.value })
                }
              />
              <input
                placeholder="Venue"
                value={editingEvent ? editingEvent.venue || "" : eventForm.venue}
                onChange={(e) =>
                  editingEvent
                    ? setEditingEvent({ ...editingEvent, venue: e.target.value })
                    : setEventForm({ ...eventForm, venue: e.target.value })
                }
              />
              <input
                placeholder="Banner Image URL (optional or upload file below)"
                value={editingEvent ? editingEvent.banner_image || "" : eventForm.banner_image}
                onChange={(e) =>
                  editingEvent
                    ? setEditingEvent({ ...editingEvent, banner_image: e.target.value })
                    : setEventForm({ ...eventForm, banner_image: e.target.value })
                }
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  editingEvent
                    ? setEditingEvent({ ...editingEvent, newBannerFile: e.target.files[0] })
                    : setEventForm({ ...eventForm, bannerFile: e.target.files[0] })
                }
              />
              <textarea
                rows={2}
                placeholder="Event Description"
                value={editingEvent ? editingEvent.description || "" : eventForm.description}
                onChange={(e) =>
                  editingEvent
                    ? setEditingEvent({ ...editingEvent, description: e.target.value })
                    : setEventForm({ ...eventForm, description: e.target.value })
                }
                className="md:col-span-2"
              />
              <div className="md:col-span-2 flex gap-2">
                <button type="submit" className="btn-cmd-primary flex-1">
                  {editingEvent ? "Update Event Details" : "Create Event"}
                </button>
                {editingEvent && (
                  <button
                    type="button"
                    onClick={() => setEditingEvent(null)}
                    className="btn-cmd-ghost"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Active QR Projection & Download Card */}
          {activeEventQr && (
            <div className="dark-pass-banner flex flex-wrap justify-between items-center gap-4">
              <div>
                <span className="tag-red">LIVE ATTENDANCE QR</span>
                <h3 className="text-xl font-bold mt-3">{activeEventQr.title}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Project this QR code or download the PNG to print for venue check-in.
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <button onClick={handleDownloadEventQr} className="btn-cmd-primary">
                    <Download size={14} /> Download QR PNG
                  </button>
                  <button
                    onClick={() => setActiveEventQr(null)}
                    className="btn-cmd-ghost"
                    style={{ background: "rgba(255,255,255,0.12)", color: "#fff", border: "none" }}
                  >
                    Close QR
                  </button>
                </div>
              </div>
              <img
                src={activeEventQr.qrCodeImage}
                alt="Event QR"
                style={{ width: 180, height: 180, background: "#fff", padding: 10, borderRadius: 14 }}
              />
            </div>
          )}

          {/* Events Table with Filter, Export & Edit */}
          <div className="stream-section">
            <div className="stream-header flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <h3 className="stream-title">Scheduled Events ({filteredEvents.length})</h3>
                <select
                  value={eventTypeFilter}
                  onChange={(e) => setEventTypeFilter(e.target.value)}
                  style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                >
                  <option value="">All Types</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Seminar">Seminar</option>
                  <option value="Hackathon">Hackathon</option>
                  <option value="Meetup">Meetup</option>
                  <option value="Pitch Competition">Pitch Competition</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    exportToExcel(
                      filteredEvents.map((e) => ({
                        Title: e.title,
                        Type: e.event_type,
                        Date: new Date(e.event_date).toLocaleString(),
                        Venue: e.venue || "—",
                        "QR Active": e.is_qr_active ? "Yes" : "No",
                      })),
                      "eclub-events"
                    )
                  }
                  className="btn-cmd-ghost"
                  style={{ padding: "0.3rem 0.65rem", fontSize: "0.72rem" }}
                >
                  <FileSpreadsheet size={13} color="#059669" /> Export Excel
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Banner</th>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Date & Venue</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((ev) => (
                    <tr key={ev.id}>
                      <td>
                        <img
                          src={ev.banner_image || FALLBACK_EVENT_IMG}
                          alt={ev.title}
                          style={{ width: 64, height: 40, objectFit: "cover", borderRadius: 8 }}
                        />
                      </td>
                      <td className="font-bold">{ev.title}</td>
                      <td>
                        <span className="tag-red">{ev.event_type}</span>
                      </td>
                      <td className="text-xs">
                        {new Date(ev.event_date).toLocaleString()} • {ev.venue || "TBA"}
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            onClick={() => handleOpenEventQr(ev)}
                            className="btn-cmd-dark"
                            style={{ padding: "0.32rem 0.7rem", fontSize: "0.72rem" }}
                          >
                            <QrCode size={13} /> QR
                          </button>
                          <button
                            onClick={() => setEditingEvent({ ...ev })}
                            className="btn-cmd-ghost"
                            style={{ padding: "0.32rem 0.65rem", fontSize: "0.72rem" }}
                          >
                            <Pencil size={13} /> Update
                          </button>
                          <button
                            onClick={async () => {
                              if (!window.confirm("Delete this event?")) return;
                              await eventApi.remove(ev.id);
                              loadSectionData("events");
                            }}
                            className="btn-cmd-ghost"
                            style={{ padding: "0.32rem 0.65rem", fontSize: "0.72rem", color: "#ef4444" }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ATTENDANCE: EVENT-WISE + MULTI-FORMAT EXPORTS */}
      {section === "attendance" && (
        <div className="space-y-5">
          <div className="stream-section p-5">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="stream-title text-lg">
                  Attendance MIS ({filteredAttendance.length} check-ins)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Download event-wise or master attendance sheets in Excel (.xlsx), CSV, or PDF.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() =>
                    exportToExcel(formatAttendanceRows(filteredAttendance), "eclub-attendance-all")
                  }
                  className="btn-cmd-ghost"
                  style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                >
                  <FileSpreadsheet size={14} color="#059669" /> Master Excel (.xlsx)
                </button>
                <button
                  onClick={() =>
                    exportToCSV(formatAttendanceRows(filteredAttendance), "eclub-attendance-all")
                  }
                  className="btn-cmd-ghost"
                  style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                >
                  <Download size={14} /> Master CSV
                </button>
                <button
                  onClick={() =>
                    exportToPDF({
                      title: "Attendance MIS Report",
                      subtitle: `${filteredAttendance.length} Verified Records`,
                      columns: [
                        { header: "Student", key: "Student Name" },
                        { header: "Card No", key: "Virtual Card No" },
                        { header: "Event", key: "Event" },
                        { header: "Method", key: "Scan Method" },
                        { header: "Check-In", key: "Check-In Time" },
                      ],
                      rows: formatAttendanceRows(filteredAttendance),
                      filename: "eclub-attendance-all",
                    })
                  }
                  className="btn-cmd-ghost"
                  style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                >
                  <FileText size={14} color="#ef4444" /> Master PDF
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4" style={{ borderTop: "1px solid rgba(15,23,42,0.06)" }}>
              <select
                value={selectedAttendanceEventId}
                onChange={(e) => setSelectedAttendanceEventId(e.target.value)}
                style={{ minWidth: 240 }}
              >
                <option value="">All Events ({events.length})</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} ({new Date(ev.event_date).toLocaleDateString()})
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <button
                  onClick={() => setAttendanceViewMode("event-wise")}
                  className={attendanceViewMode === "event-wise" ? "btn-cmd-dark" : "btn-cmd-ghost"}
                  style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                >
                  Event-Wise View
                </button>
                <button
                  onClick={() => setAttendanceViewMode("flat")}
                  className={attendanceViewMode === "flat" ? "btn-cmd-dark" : "btn-cmd-ghost"}
                  style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                >
                  All Logs Table
                </button>
              </div>
            </div>
          </div>

          {attendanceViewMode === "event-wise" ? (
            <div className="space-y-4">
              {eventWiseAttendance.map((group) => (
                <div key={group.eventId} className="stream-section">
                  <div className="stream-header flex-wrap gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="stream-title">{group.title}</h3>
                        <span className="tag-red">{group.event_type}</span>
                        <span className="tag-neutral">{group.records.length} Present</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {new Date(group.event_date).toLocaleString()} • {group.venue}
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() =>
                          exportToExcel(
                            formatAttendanceRows(group.records),
                            `${group.title.replace(/\s+/g, "_")}-attendance`
                          )
                        }
                        className="btn-cmd-primary"
                        style={{ padding: "0.32rem 0.7rem", fontSize: "0.72rem" }}
                      >
                        <FileSpreadsheet size={13} /> Download Event Excel
                      </button>
                      <button
                        onClick={() =>
                          exportToCSV(
                            formatAttendanceRows(group.records),
                            `${group.title.replace(/\s+/g, "_")}-attendance`
                          )
                        }
                        className="btn-cmd-ghost"
                        style={{ padding: "0.32rem 0.65rem", fontSize: "0.72rem" }}
                      >
                        CSV
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Card No</th>
                          <th>Scan Method</th>
                          <th>Check-in Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.records.map((a) => (
                          <tr key={a.id}>
                            <td className="font-bold text-sm">{a.student?.full_name}</td>
                            <td className="font-mono text-xs">{a.student?.virtual_card_number}</td>
                            <td className="text-xs">{a.scan_method}</td>
                            <td className="font-mono text-xs">
                              {new Date(a.check_in_time).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="stream-section overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Card No</th>
                    <th>Event</th>
                    <th>Method</th>
                    <th>Check-in</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAttendance.map((a) => (
                    <tr key={a.id}>
                      <td className="font-bold">{a.student?.full_name}</td>
                      <td className="font-mono text-xs">{a.student?.virtual_card_number}</td>
                      <td>{a.events?.title}</td>
                      <td className="text-xs">{a.scan_method}</td>
                      <td className="font-mono text-xs">
                        {new Date(a.check_in_time).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* KPIs: ALL-MEMBERS LEADERSHIP BOARD + NO TASKS COMPLETED + UPDATE HISTORY */}
      {section === "kpi" && (
        <div className="space-y-6">
          {/* All-Members Leadership Board */}
          <div className="stream-section p-5">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Trophy size={18} color="#ef4444" />
                <div>
                  <h2 className="stream-title">All-Members Leadership Board</h2>
                  <p className="text-xs text-slate-500">
                    Ranked standings across all club members, leads, and coordinators.
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  exportToExcel(
                    rankedMembers.map((m, i) => ({
                      Rank: i + 1,
                      Name: m.full_name,
                      "Card No": m.virtual_card_number,
                      Role: m.membership_type,
                      Team: m.teams?.name || "Unassigned",
                      "Events Attended": m.events_attended_count ?? 0,
                      "Leadership Score": m.leadership_score ?? 0,
                      Remarks: m.admin_remarks || "—",
                    })),
                    "eclub-leadership-leaderboard"
                  )
                }
                className="btn-cmd-ghost"
                style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
              >
                <FileSpreadsheet size={14} color="#059669" /> Export Leaderboard Excel
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {rankedMembers.slice(0, 3).map((top, idx) => (
                <div
                  key={top.id}
                  style={{
                    background: idx === 0 ? "#0f172a" : "#f8fafc",
                    color: idx === 0 ? "#ffffff" : "#0f172a",
                    borderRadius: 14,
                    padding: "1rem 1.2rem",
                    border: idx === 0 ? "1px solid #ef4444" : "1px solid rgba(15,23,42,0.08)",
                  }}
                >
                  <div className="flex justify-between items-center">
                    <span className="tag-red">RANK #{idx + 1}</span>
                    <span className="font-mono text-xs opacity-75">{top.virtual_card_number}</span>
                  </div>
                  <div className="font-bold text-base mt-2">{top.full_name}</div>
                  <div className="text-xs opacity-75 capitalize">
                    {top.membership_type} • {top.teams?.name || "General"}
                  </div>
                  <div className="mt-3 flex justify-between items-center text-xs font-bold">
                    <span>{top.events_attended_count ?? 0} Events</span>
                    <span style={{ color: "#ef4444", fontSize: "0.95rem" }}>
                      {top.leadership_score ?? 0} pts
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* KPI Editor Table (Tasks Completed Removed) */}
          <div className="stream-section">
            <div className="stream-header flex-wrap gap-2">
              <h2 className="stream-title">
                Member & Lead KPI Control ({filteredKpiMembers.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <select
                  value={kpiRoleFilter}
                  onChange={(e) => setKpiRoleFilter(e.target.value)}
                  style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                >
                  <option value="">All Roles</option>
                  <option value="member">Member</option>
                  <option value="lead">Lead</option>
                  <option value="IIC coordinator">IIC Coordinator</option>
                  <option value="founder">Founder</option>
                </select>
                <select
                  value={kpiTeamFilter}
                  onChange={(e) => setKpiTeamFilter(e.target.value)}
                  style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                >
                  <option value="">All Teams</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Member / Lead</th>
                    <th>Team</th>
                    <th>Events Attended</th>
                    <th>Leadership Score</th>
                    <th>Remarks</th>
                    <th>Save</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredKpiMembers.map((m, idx) => (
                    <tr key={m.id}>
                      <td className="font-mono font-bold">#{idx + 1}</td>
                      <td>
                        <div className="font-bold text-sm">{m.full_name}</div>
                        <div className="text-xs text-slate-500 capitalize">
                          {m.membership_type} • {m.enrollment_no || m.virtual_card_number}
                        </div>
                      </td>
                      <td className="text-xs">{m.teams?.name || "Unassigned"}</td>
                      <td className="font-semibold">{m.events_attended_count ?? 0}</td>
                      <td>
                        <input
                          type="number"
                          value={m.leadership_score ?? 0}
                          onChange={(e) => {
                            setMembersForKpi((prev) =>
                              prev.map((item) =>
                                item.id === m.id
                                  ? { ...item, leadership_score: e.target.value }
                                  : item
                              )
                            );
                          }}
                          style={{ width: 80 }}
                        />
                      </td>
                      <td>
                        <input
                          placeholder="Remarks..."
                          value={m.admin_remarks || ""}
                          onChange={(e) => {
                            setMembersForKpi((prev) =>
                              prev.map((item) =>
                                item.id === m.id
                                  ? { ...item, admin_remarks: e.target.value }
                                  : item
                              )
                            );
                          }}
                        />
                      </td>
                      <td>
                        <button
                          onClick={() => handleKpiSave(m)}
                          className="btn-cmd-primary"
                          style={{ padding: "0.35rem 0.85rem", fontSize: "0.74rem" }}
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Update History of All Members & Leads */}
          <div className="stream-section">
            <div className="stream-header">
              <div className="flex items-center gap-2">
                <History size={16} color="#ef4444" />
                <h3 className="stream-title">
                  KPI & Profile Update History ({kpiHistory.length})
                </h3>
              </div>
              <button
                onClick={() =>
                  exportToExcel(
                    kpiHistory.map((h) => ({
                      Timestamp: new Date(h.created_at).toLocaleString(),
                      Action: h.action,
                      "Member / Lead": h.details?.member_name || h.target_resource,
                      "Previous Score": h.details?.previous_score ?? "—",
                      "New Score": h.details?.new_score ?? "—",
                      Delta: h.details?.delta ?? "—",
                      "Updated By": h.actor?.full_name || "Admin",
                      Remarks: h.details?.admin_remarks || "—",
                    })),
                    "eclub-kpi-update-history"
                  )
                }
                className="btn-cmd-ghost"
                style={{ padding: "0.3rem 0.65rem", fontSize: "0.72rem" }}
              >
                <FileSpreadsheet size={13} color="#059669" /> Export History Excel
              </button>
            </div>

            {kpiHistory.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">
                No KPI or profile update history recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      <th>Member / Lead</th>
                      <th>Action</th>
                      <th>Score Change</th>
                      <th>Remarks / Details</th>
                      <th>Updated By</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kpiHistory.map((log) => (
                      <tr key={log.id}>
                        <td className="font-bold text-sm">
                          {log.details?.member_name || log.target_resource}
                        </td>
                        <td>
                          <span className="tag-neutral font-mono text-xs">{log.action}</span>
                        </td>
                        <td className="font-mono text-xs">
                          {log.details?.new_score !== undefined ? (
                            <span>
                              {log.details.previous_score} →{" "}
                              <strong style={{ color: "#059669" }}>{log.details.new_score}</strong>
                            </span>
                          ) : (
                            "Profile Updated"
                          )}
                        </td>
                        <td className="text-xs text-slate-600">
                          {log.details?.admin_remarks || log.details?.membership_type || "—"}
                        </td>
                        <td className="text-xs">{log.actor?.full_name || "Admin"}</td>
                        <td className="font-mono text-xs">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* NOTIFICATIONS, DIRECT EMAIL & SUGGESTIONS */}
      {section === "notifications" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* In-App Broadcast */}
            <div className="stream-section p-5 space-y-4">
              <h3 className="stream-title">In-App Dashboard Broadcast</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await commApi.createNotification(notifForm);
                  setNotifForm({ title: "", message: "", target_audience: "ALL" });
                  loadSectionData("notifications");
                }}
                className="space-y-3"
              >
                <input
                  required
                  placeholder="Notification Title"
                  value={notifForm.title}
                  onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                  className="w-full"
                />
                <select
                  value={notifForm.target_audience}
                  onChange={(e) => setNotifForm({ ...notifForm, target_audience: e.target.value })}
                  className="w-full"
                >
                  <option value="ALL">All Members</option>
                  <option value="TEAM_LEADS">Team Leads Only</option>
                </select>
                <textarea
                  required
                  rows={3}
                  placeholder="Announcement message..."
                  value={notifForm.message}
                  onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
                  className="w-full"
                />
                <button className="btn-cmd-dark w-full">Publish In-App Alert</button>
              </form>

              <div className="space-y-2 pt-2">
                {notifications.map((n) => (
                  <div key={n.id} className="stream-row text-xs" style={{ padding: "0.6rem 0" }}>
                    <div>
                      <span className="font-bold">{n.title}</span>{" "}
                      <span className="tag-neutral">{n.target_audience}</span>
                    </div>
                    <button
                      onClick={async () => {
                        await commApi.deleteNotification(n.id);
                        setNotifications(notifications.filter((x) => x.id !== n.id));
                      }}
                      style={{ color: "#ef4444", background: "none", border: "none", fontWeight: 700, cursor: "pointer" }}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct & Broadcast Email Dispatcher (Nodemailer) */}
            <div className="stream-section p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Mail size={17} color="#ef4444" />
                <h3 className="stream-title">Send Official E-Club Email</h3>
              </div>
              <form onSubmit={handleSendAdminMail} className="space-y-3">
                <select
                  value={mailForm.audience}
                  onChange={(e) => setMailForm({ ...mailForm, audience: e.target.value })}
                  className="w-full"
                >
                  <option value="ALL">All Active Members</option>
                  <option value="LEADS">Team Leads Only</option>
                  <option value="TEAM">Specific Team</option>
                  <option value="SINGLE">Single Recipient Email</option>
                </select>

                {mailForm.audience === "TEAM" && (
                  <select
                    required
                    value={mailForm.target_team_id}
                    onChange={(e) => setMailForm({ ...mailForm, target_team_id: e.target.value })}
                    className="w-full"
                  >
                    <option value="">Select Team</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                )}

                {mailForm.audience === "SINGLE" && (
                  <input
                    required
                    type="email"
                    placeholder="recipient@paruluniversity.ac.in"
                    value={mailForm.recipient_email}
                    onChange={(e) => setMailForm({ ...mailForm, recipient_email: e.target.value })}
                    className="w-full"
                  />
                )}

                <input
                  required
                  placeholder="Email Subject"
                  value={mailForm.subject}
                  onChange={(e) => setMailForm({ ...mailForm, subject: e.target.value })}
                  className="w-full"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Write official email message..."
                  value={mailForm.message}
                  onChange={(e) => setMailForm({ ...mailForm, message: e.target.value })}
                  className="w-full"
                />
                <button type="submit" disabled={sendingMail} className="btn-cmd-primary w-full">
                  <Mail size={14} /> {sendingMail ? "Dispatching Email..." : "Send Email Now"}
                </button>
              </form>
            </div>
          </div>

          {/* Student Suggestions with Status Filter */}
          <div className="stream-section">
            <div className="stream-header">
              <h3 className="stream-title">Student Suggestions ({suggestions.length})</h3>
              <select
                value={suggestionStatusFilter}
                onChange={(e) => setSuggestionStatusFilter(e.target.value)}
                style={{ padding: "4px 8px", fontSize: "0.75rem" }}
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Reviewed">Reviewed</option>
                <option value="Implemented">Implemented</option>
              </select>
            </div>
            {suggestions
              .filter((s) => !suggestionStatusFilter || s.status === suggestionStatusFilter)
              .map((s) => (
                <div key={s.id} className="stream-row text-xs">
                  <div>
                    <div className="font-bold">
                      {s.student?.full_name} ({s.category})
                    </div>
                    <p className="text-slate-500 mt-1">{s.message}</p>
                  </div>
                  <select
                    value={s.status}
                    onChange={async (e) => {
                      await commApi.updateSuggestionStatus(s.id, e.target.value);
                      loadSectionData("notifications");
                    }}
                    style={{ padding: "4px 8px", fontSize: "0.72rem" }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Implemented">Implemented</option>
                  </select>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* GALLERY CMS */}
      {section === "gallery" && (
        <div className="space-y-4">
          <div className="stream-section p-5">
            <h2 className="stream-title mb-3">Landing Page Gallery CMS</h2>
            <form onSubmit={handleGalleryUpload} className="flex flex-wrap gap-3">
              <input
                placeholder="Caption / Title"
                value={galleryForm.title}
                onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
              />
              <input
                placeholder="Event Tag"
                value={galleryForm.event_tag}
                onChange={(e) => setGalleryForm({ ...galleryForm, event_tag: e.target.value })}
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setGalleryForm({ ...galleryForm, file: e.target.files[0] })}
              />
              <button className="btn-cmd-primary">Upload Image</button>
            </form>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gallery.map((g) => (
              <div key={g.id} className="stream-section p-5">
                <img
                  src={g.image_url}
                  alt={g.title}
                  style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 12 }}
                />
                <div className="flex justify-between items-center mt-3 text-xs">
                  <span className="font-bold">{g.title}</span>
                  <button
                    onClick={async () => {
                      await cmsApi.remove("gallery", g.id);
                      setGallery(gallery.filter((x) => x.id !== g.id));
                    }}
                    className="btn-cmd-ghost"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TESTIMONIALS CMS (WITH UPDATE) */}
      {section === "testimonials" && (
        <div className="space-y-4">
          <div className="stream-section p-5">
            <h2 className="stream-title mb-3">
              {editingTesti ? "Update Testimonial" : "Landing Page Testimonials CMS"}
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (editingTesti) {
                  await cmsApi.update("testimonials", editingTesti.id, editingTesti);
                  setEditingTesti(null);
                } else {
                  await cmsApi.create("testimonials", testiForm);
                  setTestiForm({ author_name: "", author_role: "", quote: "" });
                }
                loadSectionData("testimonials");
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <input
                required
                placeholder="Author Name"
                value={editingTesti ? editingTesti.author_name : testiForm.author_name}
                onChange={(e) =>
                  editingTesti
                    ? setEditingTesti({ ...editingTesti, author_name: e.target.value })
                    : setTestiForm({ ...testiForm, author_name: e.target.value })
                }
              />
              <input
                placeholder="Role (e.g., Founder, Alumni)"
                value={editingTesti ? editingTesti.author_role || "" : testiForm.author_role}
                onChange={(e) =>
                  editingTesti
                    ? setEditingTesti({ ...editingTesti, author_role: e.target.value })
                    : setTestiForm({ ...testiForm, author_role: e.target.value })
                }
              />
              <input
                required
                placeholder="Quote"
                value={editingTesti ? editingTesti.quote : testiForm.quote}
                onChange={(e) =>
                  editingTesti
                    ? setEditingTesti({ ...editingTesti, quote: e.target.value })
                    : setTestiForm({ ...testiForm, quote: e.target.value })
                }
                className="md:col-span-2"
              />
              <div className="md:col-span-2 flex gap-2">
                <button className="btn-cmd-dark flex-1">
                  {editingTesti ? "Save Testimonial" : "Add Testimonial"}
                </button>
                {editingTesti && (
                  <button type="button" onClick={() => setEditingTesti(null)} className="btn-cmd-ghost">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
          <div className="stream-section">
            {testimonials.map((t) => (
              <div key={t.id} className="stream-row">
                <div>
                  <p className="text-sm font-semibold">&ldquo;{t.quote}&rdquo;</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {t.author_name} — {t.author_role}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => setEditingTesti({ ...t })} className="btn-cmd-ghost">
                    Update
                  </button>
                  <button
                    onClick={async () => {
                      await cmsApi.remove("testimonials", t.id);
                      setTestimonials(testimonials.filter((x) => x.id !== t.id));
                    }}
                    className="btn-cmd-ghost"
                    style={{ color: "#ef4444" }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FACULTY DIRECTORY (WITH UPDATE & EXPORT) */}
      {section === "faculty" && (
        <div className="space-y-4">
          <div className="stream-section p-5">
            <h2 className="stream-title mb-3">
              {editingFaculty ? "Update Faculty Member" : "Faculty Directory"}
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (editingFaculty) {
                  await cmsApi.update("faculty", editingFaculty.id, editingFaculty);
                  setEditingFaculty(null);
                } else {
                  await cmsApi.create("faculty", facultyForm);
                  setFacultyForm({ full_name: "", designation: "", department: "", email: "" });
                }
                loadSectionData("faculty");
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <input
                required
                placeholder="Faculty Name"
                value={editingFaculty ? editingFaculty.full_name : facultyForm.full_name}
                onChange={(e) =>
                  editingFaculty
                    ? setEditingFaculty({ ...editingFaculty, full_name: e.target.value })
                    : setFacultyForm({ ...facultyForm, full_name: e.target.value })
                }
              />
              <input
                required
                placeholder="Designation"
                value={editingFaculty ? editingFaculty.designation : facultyForm.designation}
                onChange={(e) =>
                  editingFaculty
                    ? setEditingFaculty({ ...editingFaculty, designation: e.target.value })
                    : setFacultyForm({ ...facultyForm, designation: e.target.value })
                }
              />
              <input
                placeholder="Department"
                value={editingFaculty ? editingFaculty.department || "" : facultyForm.department}
                onChange={(e) =>
                  editingFaculty
                    ? setEditingFaculty({ ...editingFaculty, department: e.target.value })
                    : setFacultyForm({ ...facultyForm, department: e.target.value })
                }
              />
              <input
                placeholder="Email"
                value={editingFaculty ? editingFaculty.email || "" : facultyForm.email}
                onChange={(e) =>
                  editingFaculty
                    ? setEditingFaculty({ ...editingFaculty, email: e.target.value })
                    : setFacultyForm({ ...facultyForm, email: e.target.value })
                }
              />
              <div className="md:col-span-2 flex gap-2">
                <button className="btn-cmd-dark flex-1">
                  {editingFaculty ? "Save Faculty" : "Add Faculty"}
                </button>
                {editingFaculty && (
                  <button type="button" onClick={() => setEditingFaculty(null)} className="btn-cmd-ghost">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
          <div className="stream-section">
            <div className="stream-header">
              <h3 className="stream-title">Faculty List ({faculty.length})</h3>
              <button
                onClick={() => exportToExcel(faculty, "eclub-faculty")}
                className="btn-cmd-ghost"
                style={{ padding: "0.3rem 0.65rem", fontSize: "0.72rem" }}
              >
                <FileSpreadsheet size={13} color="#059669" /> Export Excel
              </button>
            </div>
            {faculty.map((f) => (
              <div key={f.id} className="stream-row">
                <div>
                  <h4 className="font-bold text-sm">{f.full_name}</h4>
                  <p className="text-xs text-slate-500">
                    {f.designation} • {f.department} {f.email ? `• ${f.email}` : ""}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => setEditingFaculty({ ...f })} className="btn-cmd-ghost">
                    Update
                  </button>
                  <button
                    onClick={async () => {
                      await cmsApi.remove("faculty", f.id);
                      setFaculty(faculty.filter((x) => x.id !== f.id));
                    }}
                    className="btn-cmd-ghost"
                    style={{ color: "#ef4444" }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STARTUPS DIRECTORY (WITH UPDATE & EXPORT) */}
      {section === "startups" && (
        <div className="space-y-4">
          <div className="stream-section p-5">
            <h2 className="stream-title mb-3">
              {editingStartup ? "Update Startup" : "Startup & Founder Management"}
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (editingStartup) {
                  await cmsApi.update("startups", editingStartup.id, editingStartup);
                  setEditingStartup(null);
                } else {
                  await cmsApi.create("startups", startupForm);
                  setStartupForm({
                    startup_name: "",
                    founder_name: "",
                    founder_email: "",
                    stage: "Ideation",
                    description: "",
                  });
                }
                loadSectionData("startups");
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <input
                required
                placeholder="Startup Name"
                value={editingStartup ? editingStartup.startup_name : startupForm.startup_name}
                onChange={(e) =>
                  editingStartup
                    ? setEditingStartup({ ...editingStartup, startup_name: e.target.value })
                    : setStartupForm({ ...startupForm, startup_name: e.target.value })
                }
              />
              <input
                required
                placeholder="Founder Name"
                value={editingStartup ? editingStartup.founder_name : startupForm.founder_name}
                onChange={(e) =>
                  editingStartup
                    ? setEditingStartup({ ...editingStartup, founder_name: e.target.value })
                    : setStartupForm({ ...startupForm, founder_name: e.target.value })
                }
              />
              <select
                value={editingStartup ? editingStartup.stage : startupForm.stage}
                onChange={(e) =>
                  editingStartup
                    ? setEditingStartup({ ...editingStartup, stage: e.target.value })
                    : setStartupForm({ ...startupForm, stage: e.target.value })
                }
              >
                <option value="Ideation">Ideation</option>
                <option value="MVP">MVP</option>
                <option value="Early Traction">Early Traction</option>
                <option value="Funded">Funded</option>
              </select>
              <input
                placeholder="Description"
                value={editingStartup ? editingStartup.description || "" : startupForm.description}
                onChange={(e) =>
                  editingStartup
                    ? setEditingStartup({ ...editingStartup, description: e.target.value })
                    : setStartupForm({ ...startupForm, description: e.target.value })
                }
              />
              <div className="md:col-span-2 flex gap-2">
                <button className="btn-cmd-dark flex-1">
                  {editingStartup ? "Save Startup" : "Add Startup"}
                </button>
                {editingStartup && (
                  <button type="button" onClick={() => setEditingStartup(null)} className="btn-cmd-ghost">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
          <div className="stream-section">
            <div className="stream-header">
              <h3 className="stream-title">Incubated Startups ({startups.length})</h3>
              <button
                onClick={() => exportToExcel(startups, "eclub-startups")}
                className="btn-cmd-ghost"
                style={{ padding: "0.3rem 0.65rem", fontSize: "0.72rem" }}
              >
                <FileSpreadsheet size={13} color="#059669" /> Export Excel
              </button>
            </div>
            {startups.map((s) => (
              <div key={s.id} className="stream-row">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{s.startup_name}</span>
                    <span className="tag-red">{s.stage}</span>
                  </div>
                  <p className="text-xs font-semibold mt-1">Founder: {s.founder_name}</p>
                  <p className="text-xs text-slate-500 mt-1">{s.description}</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => setEditingStartup({ ...s })} className="btn-cmd-ghost">
                    Update
                  </button>
                  <button
                    onClick={async () => {
                      await cmsApi.remove("startups", s.id);
                      setStartups(startups.filter((x) => x.id !== s.id));
                    }}
                    className="btn-cmd-ghost"
                    style={{ color: "#ef4444" }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AUDIT LOGS WITH EXPORT */}
      {section === "audit" && (
        <div className="stream-section">
          <div className="stream-header">
            <h2 className="stream-title">System Audit Logs ({auditLogs.length})</h2>
            <button
              onClick={() =>
                exportToExcel(
                  auditLogs.map((l) => ({
                    Actor: l.actor?.full_name || "System",
                    Action: l.action,
                    Target: l.target_resource,
                    Timestamp: new Date(l.created_at).toLocaleString(),
                  })),
                  "eclub-audit-logs"
                )
              }
              className="btn-cmd-ghost"
              style={{ padding: "0.3rem 0.65rem", fontSize: "0.72rem" }}
            >
              <FileSpreadsheet size={13} color="#059669" /> Export Logs Excel
            </button>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Target</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs
                  .filter(
                    (log) =>
                      !query ||
                      log.action.toLowerCase().includes(query) ||
                      (log.actor?.full_name || "").toLowerCase().includes(query) ||
                      log.target_resource.toLowerCase().includes(query)
                  )
                  .map((log) => (
                    <tr key={log.id}>
                      <td className="font-bold">{log.actor?.full_name || "System"}</td>
                      <td className="font-mono text-xs" style={{ color: "#ef4444" }}>
                        {log.action}
                      </td>
                      <td>{log.target_resource}</td>
                      <td className="font-mono text-xs">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADMIN PROFILE */}
      {section === "profile" && (
        <div className="max-w-lg stream-section">
          <div className="stream-header">
            <h2 className="stream-title">Admin Profile</h2>
          </div>
          <div className="stream-row text-sm">
            <span className="text-slate-500">Full Name</span>
            <strong>{user?.full_name}</strong>
          </div>
          <div className="stream-row text-sm">
            <span className="text-slate-500">Email</span>
            <strong>{user?.email}</strong>
          </div>
          <div className="stream-row text-sm">
            <span className="text-slate-500">Designation</span>
            <strong className="capitalize">{user?.membership_type}</strong>
          </div>
          <div className="stream-row text-sm">
            <span className="text-slate-500">System Role</span>
            <strong className="uppercase">{user?.system_role}</strong>
          </div>
          <div className="stream-row text-sm">
            <span className="text-slate-500">Virtual Card No</span>
            <strong className="font-mono">{user?.virtual_card_number}</strong>
          </div>
        </div>
      )}
    </BentoLayout>
  );
}