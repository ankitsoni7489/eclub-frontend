import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  LayoutGrid,
  Users,
  QrCode,
  CheckCircle2,
  FileBarChart2,
  Bell,
  ArrowUpRight,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { teamApi, eventApi, attendanceApi, commApi } from "../../services/api";
import BentoLayout from "../../components/BentoLayout";
import QrScanner from "../../components/QrScanner";

export default function LeadDashboard() {
  const { user, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "home";
  const setTab = (nextTab) => {
    if (nextTab === "home") setSearchParams({});
    else setSearchParams({ tab: nextTab });
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [myTeam, setMyTeam] = useState(null);
  const [allTeams, setAllTeams] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [myAttendance, setMyAttendance] = useState({ totalAttended: 0, history: [] });
  const [reportFilter, setReportFilter] = useState({ event_id: "", event_type: "" });
  const [reportData, setReportData] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const loadBaseData = async () => {
    const [allTRes, evRes, myAttRes, notifRes] = await Promise.all([
      teamApi.getAll(),
      eventApi.getAll(),
      attendanceApi.getMyHistory(),
      commApi.getNotifications(),
    ]);

    setAllTeams(allTRes.data.teams || []);
    setEvents(evRes.data.events || []);
    if (evRes.data.events?.length > 0 && !selectedEventId) {
      setSelectedEventId(evRes.data.events[0].id);
    }
    setMyAttendance(myAttRes.data);
    setNotifications(notifRes.data.notifications || []);

    try {
      const myTRes = await teamApi.getMyTeam();
      setMyTeam(myTRes.data.team);
    } catch {
      setMyTeam(null);
    }
  };

  const loadReport = async () => {
    const params = {};
    if (reportFilter.event_id) params.event_id = reportFilter.event_id;
    if (reportFilter.event_type) params.event_type = reportFilter.event_type;
    const res = await attendanceApi.getReport(params);
    setReportData(res.data.attendees || []);
  };

  useEffect(() => {
    loadBaseData();
  }, []);

  useEffect(() => {
    if (tab === "reports" || tab === "home") loadReport();
  }, [tab, reportFilter]);

  const railMenu = [
    { id: "home", label: "Overview", icon: LayoutGrid },
    { id: "teams", label: "Teams", icon: Users },
    { id: "scan-member", label: "Scan Member", icon: QrCode },
    { id: "my-attendance", label: "My Attendance", icon: CheckCircle2 },
    { id: "reports", label: "Event Reports", icon: FileBarChart2 },
    { id: "notifications", label: "Alerts", icon: Bell },
  ];

  return (
    <BentoLayout
      railMenu={railMenu}
      activeTab={tab}
      setActiveTab={setTab}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      searchPlaceholder="Search members, teams, or reports..."
      roleBadge="Team Lead"
      secondaryBadge={myTeam?.name || user?.teams?.name || "All Teams"}
      ctaLabel="Scan Member QR"
      ctaIcon={QrCode}
      onCtaClick={() => setTab("scan-member")}
      onLogout={logout}
    >
      {tab === "home" && (
        <>
          <div className="editorial-hero">
            <div>
              <div className="editorial-eyebrow">
                <span className="pulse-dot" /> Team Lead Command Center
              </div>
              <h1 className="editorial-title">
                Lead with clarity, {user?.full_name?.split(" ")[0]}.
              </h1>
            </div>

            <div className="flex gap-2">
              <button onClick={() => setTab("reports")} className="btn-cmd-ghost">
                <FileBarChart2 size={15} /> Event Reports
              </button>
              <button onClick={() => setTab("scan-member")} className="btn-cmd-primary">
                <QrCode size={15} /> Scan Member QR
              </button>
            </div>
          </div>

          <div className="metric-strip">
            <div className="metric-cell">
              <div className="metric-label">
                <span>My Team Size</span>
                <Users size={15} color="#ef4444" />
              </div>
              <div className="metric-value">{myTeam?.members?.length || 0}</div>
            </div>
            <div className="metric-cell">
              <div className="metric-label">
                <span>Club Teams</span>
                <ArrowUpRight size={15} />
              </div>
              <div className="metric-value">{allTeams.length}</div>
            </div>
            <div className="metric-cell">
              <div className="metric-label">
                <span>Logged Check-ins</span>
                <CheckCircle2 size={15} color="#ef4444" />
              </div>
              <div className="metric-value">{reportData.length}</div>
            </div>
            <div className="metric-cell">
              <div className="metric-label">
                <span>My Attendance</span>
                <ShieldCheck size={15} />
              </div>
              <div className="metric-value">{myAttendance.totalAttended}</div>
            </div>
          </div>

          <div className="split-workspace">
            <div className="space-y-6">
              <div className="stream-section">
                <div className="stream-header">
                  <h3 className="stream-title">
                    {myTeam ? `${myTeam.name} Roster` : "Active Club Teams"}
                  </h3>
                  <button
                    onClick={() => setTab("teams")}
                    className="btn-cmd-ghost"
                    style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                  >
                    All Teams
                  </button>
                </div>

                {(myTeam?.members || []).length === 0 ? (
                  <div className="p-6 text-xs text-slate-500">
                    No members assigned to your unit yet. View all teams to inspect rosters.
                  </div>
                ) : (
                  myTeam.members.slice(0, 5).map((m) => (
                    <div key={m.id} className="stream-row">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm">{m.full_name}</span>
                          <span className="tag-neutral capitalize">{m.membership_type}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1 font-mono">
                          {m.virtual_card_number} • {m.phone || m.email}
                        </div>
                      </div>
                      <span className="tag-red">{m.events_attended_count} events</span>
                    </div>
                  ))
                )}
              </div>

              <div className="stream-section">
                <div className="stream-header">
                  <h3 className="stream-title">Active Event Gate Queue</h3>
                  <button
                    onClick={() => setTab("reports")}
                    className="btn-cmd-ghost"
                    style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                  >
                    Full Report
                  </button>
                </div>
                {events.slice(0, 3).map((ev) => (
                  <div key={ev.id} className="stream-row">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm">{ev.title}</span>
                        <span className="tag-red">{ev.event_type}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-3 flex-wrap">
                        <span>{new Date(ev.event_date).toLocaleDateString()}</span>
                        <span className="flex items-center gap-2">
                          <MapPin size={12} /> {ev.venue}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedEventId(ev.id);
                        setTab("scan-member");
                      }}
                      className="btn-cmd-dark"
                      style={{ padding: "0.4rem 0.85rem", fontSize: "0.74rem" }}
                    >
                      Scan Gate
                    </button>
                  </div>
                ))}
              </div>
            </div>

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
                    Gate Verification
                  </span>
                  <span className="font-mono text-xs">{user?.virtual_card_number}</span>
                </div>
                <h3 className="text-lg font-bold mt-3">Member QR Check-in</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Scan any participant’s Virtual ID card to log instant verified attendance.
                </p>
                <button
                  onClick={() => setTab("scan-member")}
                  className="btn-cmd-primary w-full mt-4"
                >
                  Open Member QR Scanner
                </button>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Lead Briefings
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
                  {notifications.slice(0, 2).map((n) => (
                    <div
                      key={n.id}
                      style={{
                        background: "#ffffff",
                        padding: "0.9rem",
                        borderRadius: 12,
                        border: "1px solid rgba(0,0,0,0.06)",
                      }}
                    >
                      <div className="font-bold text-xs">{n.title}</div>
                      <p className="text-xs text-slate-500 mt-1">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </>
      )}

      {tab === "teams" && (
        <div className="space-y-6">
          {myTeam && (
            <div className="stream-section">
              <div className="stream-header">
                <h3 className="stream-title">
                  My Team: {myTeam.name} ({myTeam.members?.length || 0} Members)
                </h3>
              </div>
              <div className="table-scroll-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Card ID</th>
                      <th>Phone</th>
                      <th>Designation</th>
                      <th>Events Attended</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myTeam.members?.map((m) => (
                      <tr key={m.id}>
                        <td className="font-bold">{m.full_name}</td>
                        <td className="font-mono text-xs">{m.virtual_card_number}</td>
                        <td>{m.phone}</td>
                        <td className="capitalize">{m.membership_type}</td>
                        <td className="font-bold">{m.events_attended_count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {allTeams
              .filter((t) => t.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((t) => (
                <div key={t.id} className="stream-section">
                  <div className="stream-header">
                    <h4 className="stream-title">{t.name}</h4>
                    <span className="tag-red">Lead: {t.lead?.full_name || "Unassigned"}</span>
                  </div>
                  {t.members?.map((m) => (
                    <div key={m.id} className="stream-row text-xs">
                      <span className="font-semibold">{m.full_name}</span>
                      <span className="capitalize text-slate-500">
                        {m.membership_type} • {m.events_attended_count} events
                      </span>
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      )}

      {tab === "scan-member" && (
        <div className="max-w-md mx-auto space-y-4">
          <div className="stream-section p-6">
            <label className="text-xs font-bold block mb-2">Select Active Event</label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full"
            >
              <option value="">-- Choose Event --</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({new Date(ev.event_date).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>
          <QrScanner mode="MEMBER" selectedEventId={selectedEventId} onSuccess={loadBaseData} />
        </div>
      )}

      {tab === "my-attendance" && (
        <div className="stream-section">
          <div className="stream-header">
            <h3 className="stream-title">My Attendance Ledger ({myAttendance.totalAttended})</h3>
          </div>
          {myAttendance.history.map((item) => (
            <div key={item.id} className="stream-row">
              <div>
                <div className="font-bold text-sm">{item.events?.title}</div>
                <div className="text-xs text-slate-500">{item.events?.event_type}</div>
              </div>
              <span className="font-mono text-xs">
                {new Date(item.check_in_time).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === "reports" && (
        <div className="stream-section">
          <div className="stream-header flex-wrap gap-3">
            <h3 className="stream-title">Event Attendance Reports ({reportData.length})</h3>
            <div className="flex flex-wrap gap-2">
              <select
                value={reportFilter.event_id}
                onChange={(e) => setReportFilter({ ...reportFilter, event_id: e.target.value })}
              >
                <option value="">All Events</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
              <select
                value={reportFilter.event_type}
                onChange={(e) => setReportFilter({ ...reportFilter, event_type: e.target.value })}
              >
                <option value="">All Event Types</option>
                <option value="Workshop">Workshop</option>
                <option value="Seminar">Seminar</option>
                <option value="Hackathon">Hackathon</option>
                <option value="Meetup">Meetup</option>
              </select>
            </div>
          </div>

          <div className="table-scroll-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Team</th>
                  <th>Event</th>
                  <th>Type</th>
                  <th>Method</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((row) => (
                  <tr key={row.id}>
                    <td className="font-bold">{row.student?.full_name}</td>
                    <td>{row.student?.teams?.name || "—"}</td>
                    <td>{row.events?.title}</td>
                    <td>
                      <span className="tag-red">{row.events?.event_type}</span>
                    </td>
                    <td className="text-xs">{row.scan_method}</td>
                    <td className="font-mono text-xs">
                      {new Date(row.check_in_time).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "notifications" && (
        <div className="stream-section">
          <div className="stream-header">
            <h3 className="stream-title">Lead Notifications</h3>
          </div>
          {notifications.map((n) => (
            <div key={n.id} className="stream-row">
              <div>
                <div className="font-bold text-sm">{n.title}</div>
                <p className="text-xs text-slate-500 mt-1">{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </BentoLayout>
  );
}