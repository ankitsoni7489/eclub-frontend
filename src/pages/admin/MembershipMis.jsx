import { useEffect, useMemo, useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  Download,
  Eye,
  Pencil,
  Trash2,
  UserPlus,
  X,
  Calendar,
  CheckCircle2,
  Mail,
  Phone,
  IdCard,
  Award,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { adminApi, teamApi, attendanceApi } from "../../services/api";
import { exportToExcel, exportToCSV, exportToPDF } from "../../utils/exportData";

const MEMBERSHIP_TYPES = ["member", "lead", "IIC coordinator", "founder"];

export default function MembershipMis({ globalSearch = "" }) {
  const [members, setMembers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [allAttendance, setAllAttendance] = useState([]);

  const [search, setSearch] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [editingMember, setEditingMember] = useState(null);

  const [newMember, setNewMember] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    enrollment_no: "",
    department: "",
    academic_year: 1,
    team_id: "",
    membership_type: "member",
    system_role: "user",
  });

  const loadData = async () => {
    const [mRes, tRes, aRes] = await Promise.all([
      adminApi.getMembers(),
      teamApi.getAll(),
      attendanceApi.getReport().catch(() => ({ data: { attendees: [] } })),
    ]);
    setMembers(mRes.data.members || []);
    setTeams(tRes.data.teams || []);
    setAllAttendance(aRes.data.attendees || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const combinedQuery = (search || globalSearch).trim().toLowerCase();

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      if (teamFilter && (m.team_id || "") !== teamFilter) return false;
      if (typeFilter && m.membership_type !== typeFilter) return false;
      if (roleFilter && m.system_role !== roleFilter) return false;
      if (!combinedQuery) return true;
      return [
        m.full_name,
        m.email,
        m.enrollment_no,
        m.virtual_card_number,
        m.department,
        m.phone,
        m.teams?.name,
        m.membership_type,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(combinedQuery));
    });
  }, [members, teamFilter, typeFilter, roleFilter, combinedQuery]);

  const memberAttendedEvents = useMemo(() => {
    if (!selectedMember) return [];
    return allAttendance.filter(
      (a) => a.user_id === selectedMember.id || a.student?.id === selectedMember.id
    );
  }, [selectedMember, allAttendance]);

  const handleCreateMember = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createMember(newMember);
      setShowAddForm(false);
      setNewMember({
        full_name: "",
        email: "",
        password: "",
        phone: "",
        enrollment_no: "",
        department: "",
        academic_year: 1,
        team_id: "",
        membership_type: "member",
        system_role: "user",
      });
      loadData();
      alert("Member created & welcome email dispatched!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add member");
    }
  };

  const handleFieldUpdate = async (memberId, updates) => {
    try {
      await adminApi.updateMember(memberId, updates);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Update failed");
    }
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    if (!editingMember) return;
    await handleFieldUpdate(editingMember.id, {
      full_name: editingMember.full_name,
      phone: editingMember.phone,
      enrollment_no: editingMember.enrollment_no,
      department: editingMember.department,
      academic_year: editingMember.academic_year,
      team_id: editingMember.team_id || null,
      membership_type: editingMember.membership_type,
      system_role: editingMember.system_role,
      is_card_active: editingMember.is_card_active,
      admin_remarks: editingMember.admin_remarks,
    });
    setEditingMember(null);
  };

  const handleDelete = async (memberId) => {
    if (!window.confirm("Delete this member permanently?")) return;
    await adminApi.deleteMember(memberId);
    loadData();
  };

  const buildExportRows = () =>
    filteredMembers.map((m) => ({
      "Full Name": m.full_name,
      "Card Number": m.virtual_card_number,
      "Enrollment No": m.enrollment_no || "—",
      Email: m.email,
      Phone: m.phone || "—",
      Department: m.department || "—",
      "Academic Year": m.academic_year || "—",
      Team: m.teams?.name || "Unassigned",
      Designation: m.membership_type,
      "System Role": m.system_role,
      "Events Attended": m.events_attended_count ?? 0,
      "Leadership Score": m.leadership_score ?? 0,
      "Pass Active": m.is_card_active ? "Active" : "Inactive",
      "Joined Date": m.created_at ? new Date(m.created_at).toLocaleDateString() : "—",
    }));

  return (
    <div className="space-y-4">
      {/* Header & Export Toolbar */}
      <div className="stream-section p-5">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2 className="stream-title text-lg">
              Membership MIS ({filteredMembers.length} of {members.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Complete member directory, role assignments, attendance history, and multi-format exports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportToExcel(buildExportRows(), "eclub-members-mis")}
              className="btn-cmd-ghost"
              style={{ padding: "0.4rem 0.75rem", fontSize: "0.75rem" }}
            >
              <FileSpreadsheet size={14} color="#059669" /> Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => exportToCSV(buildExportRows(), "eclub-members-mis")}
              className="btn-cmd-ghost"
              style={{ padding: "0.4rem 0.75rem", fontSize: "0.75rem" }}
            >
              <Download size={14} /> CSV
            </button>
            <button
              type="button"
              onClick={() =>
                exportToPDF({
                  title: "Membership MIS Directory",
                  subtitle: `Generated ${new Date().toLocaleString()} • ${filteredMembers.length} Members`,
                  columns: [
                    { header: "Name", key: "Full Name" },
                    { header: "Card No", key: "Card Number" },
                    { header: "Enrollment", key: "Enrollment No" },
                    { header: "Team", key: "Team" },
                    { header: "Designation", key: "Designation" },
                    { header: "Events", key: "Events Attended" },
                    { header: "Score", key: "Leadership Score" },
                  ],
                  rows: buildExportRows(),
                  filename: "eclub-members-mis",
                })
              }
              className="btn-cmd-ghost"
              style={{ padding: "0.4rem 0.75rem", fontSize: "0.75rem" }}
            >
              <FileText size={14} color="#ef4444" /> PDF
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="btn-cmd-primary"
            >
              <UserPlus size={14} /> {showAddForm ? "Close Form" : "Add Member"}
            </button>
          </div>
        </div>

        {/* Search & Multi-Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 pt-4" style={{ borderTop: "1px solid rgba(15,23,42,0.06)" }}>
          <input
            type="text"
            placeholder="Filter name, email, card, enrollment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full"
          />
          <select value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)} className="w-full">
            <option value="">All Teams</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="w-full">
            <option value="">All Designations</option>
            {MEMBERSHIP_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="w-full">
            <option value="">All Dashboard Roles</option>
            <option value="user">User</option>
            <option value="team_lead">Team Lead</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {/* Add Member Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateMember}
          className="stream-section p-5 grid grid-cols-1 md:grid-cols-4 gap-3"
        >
          <input
            required
            placeholder="Full Name"
            value={newMember.full_name}
            onChange={(e) => setNewMember({ ...newMember, full_name: e.target.value })}
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={newMember.email}
            onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
          />
          <input
            required
            type="password"
            placeholder="Temporary Password"
            value={newMember.password}
            onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
          />
          <input
            required
            placeholder="Enrollment No."
            value={newMember.enrollment_no}
            onChange={(e) => setNewMember({ ...newMember, enrollment_no: e.target.value })}
          />
          <input
            placeholder="Phone"
            value={newMember.phone}
            onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
          />
          <input
            placeholder="Department"
            value={newMember.department}
            onChange={(e) => setNewMember({ ...newMember, department: e.target.value })}
          />
          <select
            value={newMember.team_id}
            onChange={(e) => setNewMember({ ...newMember, team_id: e.target.value })}
          >
            <option value="">Select Team</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            value={newMember.membership_type}
            onChange={(e) => setNewMember({ ...newMember, membership_type: e.target.value })}
          >
            {MEMBERSHIP_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-cmd-primary md:col-span-4">
            Create Member, Generate Virtual ID & Send Welcome Email
          </button>
        </form>
      )}

      {/* Members Table */}
      <div className="stream-section overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Member & Card ID</th>
              <th>Enrollment / Dept</th>
              <th>Team</th>
              <th>Designation</th>
              <th>Dashboard Role</th>
              <th>Attended / Score</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMembers.map((m) => (
              <tr key={m.id}>
                <td>
                  <div className="font-bold text-sm">{m.full_name}</div>
                  <div className="text-xs text-slate-500 font-mono">
                    {m.virtual_card_number} • {m.email}
                  </div>
                </td>

                <td className="text-xs">
                  <div className="font-mono font-semibold">{m.enrollment_no || "—"}</div>
                  <div className="text-slate-500">
                    {m.department || "—"} {m.academic_year ? `(Yr ${m.academic_year})` : ""}
                  </div>
                </td>

                <td>
                  <select
                    value={m.team_id || ""}
                    onChange={(e) => handleFieldUpdate(m.id, { team_id: e.target.value || null })}
                    style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                  >
                    <option value="">Unassigned</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </td>

                <td>
                  <select
                    value={m.membership_type}
                    onChange={(e) => handleFieldUpdate(m.id, { membership_type: e.target.value })}
                    style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                  >
                    {MEMBERSHIP_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </td>

                <td>
                  <select
                    value={m.system_role}
                    onChange={(e) => handleFieldUpdate(m.id, { system_role: e.target.value })}
                    style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                  >
                    <option value="user">User</option>
                    <option value="team_lead">Team Lead</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>

                <td className="text-xs">
                  <span className="font-bold">{m.events_attended_count ?? 0}</span> events •{" "}
                  <span className="tag-red">{m.leadership_score ?? 0} pts</span>
                </td>

                <td>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedMember(m)}
                      className="btn-cmd-dark"
                      style={{ padding: "0.3rem 0.65rem", fontSize: "0.72rem" }}
                      title="View Full Member Details & Events Attended"
                    >
                      <Eye size={13} /> Details
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingMember({ ...m })}
                      className="btn-cmd-ghost"
                      style={{ padding: "0.3rem 0.6rem", fontSize: "0.72rem" }}
                      title="Edit Member"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id)}
                      className="btn-cmd-ghost"
                      style={{ padding: "0.3rem 0.6rem", fontSize: "0.72rem", color: "#ef4444" }}
                      title="Delete Member"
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

      {/* COMPLETE MEMBER DOSSIER MODAL (All Info + Events Attended) */}
      {selectedMember && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: 20,
              maxWidth: 740,
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
            }}
          >
            {/* Dark Header */}
            <div
              style={{
                background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
                color: "#ffffff",
                padding: "1.4rem 1.6rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-bold m-0">{selectedMember.full_name}</h3>
                  <span className="tag-red capitalize">{selectedMember.membership_type}</span>
                  <span
                    style={{
                      background: selectedMember.is_card_active ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)",
                      color: selectedMember.is_card_active ? "#34d399" : "#fca5a5",
                      padding: "0.2rem 0.55rem",
                      borderRadius: 999,
                      fontSize: "0.68rem",
                      fontWeight: 700,
                    }}
                  >
                    {selectedMember.is_card_active ? "PASS ACTIVE" : "PASS INACTIVE"}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 font-mono">
                  {selectedMember.virtual_card_number} • Enrollment: {selectedMember.enrollment_no || "N/A"}
                </p>
              </div>
              <button
                onClick={() => setSelectedMember(null)}
                style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* All Profile Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div style={{ background: "#f8fafc", padding: "0.8rem", borderRadius: 12 }}>
                  <div className="text-slate-500 flex items-center gap-1">
                    <Mail size={12} color="#ef4444" /> Email
                  </div>
                  <div className="font-bold mt-1 break-all">{selectedMember.email}</div>
                </div>
                <div style={{ background: "#f8fafc", padding: "0.8rem", borderRadius: 12 }}>
                  <div className="text-slate-500 flex items-center gap-1">
                    <Phone size={12} color="#ef4444" /> Phone
                  </div>
                  <div className="font-bold mt-1">{selectedMember.phone || "Not provided"}</div>
                </div>
                <div style={{ background: "#f8fafc", padding: "0.8rem", borderRadius: 12 }}>
                  <div className="text-slate-500 flex items-center gap-1">
                    <ShieldCheck size={12} color="#ef4444" /> Team & Role
                  </div>
                  <div className="font-bold mt-1">
                    {selectedMember.teams?.name || "Unassigned"} ({selectedMember.system_role})
                  </div>
                </div>
                <div style={{ background: "#f8fafc", padding: "0.8rem", borderRadius: 12 }}>
                  <div className="text-slate-500 flex items-center gap-1">
                    <IdCard size={12} color="#ef4444" /> Department & Year
                  </div>
                  <div className="font-bold mt-1">
                    {selectedMember.department || "—"} • Year {selectedMember.academic_year || "—"}
                  </div>
                </div>
                <div style={{ background: "#fff5f5", padding: "0.8rem", borderRadius: 12 }}>
                  <div className="text-slate-500 flex items-center gap-1">
                    <Award size={12} color="#ef4444" /> Leadership KPI Score
                  </div>
                  <div className="font-extrabold text-base text-slate-900 mt-0.5">
                    {selectedMember.leadership_score ?? 0} pts
                  </div>
                </div>
                <div style={{ background: "#f8fafc", padding: "0.8rem", borderRadius: 12 }}>
                  <div className="text-slate-500 flex items-center gap-1">
                    <Clock size={12} color="#ef4444" /> Joined On
                  </div>
                  <div className="font-bold mt-1">
                    {selectedMember.created_at
                      ? new Date(selectedMember.created_at).toLocaleDateString()
                      : "—"}
                  </div>
                </div>
              </div>

              {selectedMember.admin_remarks && (
                <div style={{ background: "#fefce8", border: "1px solid #fde047", borderRadius: 12, padding: "0.8rem" }}>
                  <div className="text-xs font-bold text-amber-800">Admin Remarks</div>
                  <p className="text-xs text-amber-900 mt-1 m-0">{selectedMember.admin_remarks}</p>
                </div>
              )}

              {/* Events Attended List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-sm flex items-center gap-1.5 m-0">
                    <Calendar size={15} color="#ef4444" /> Events Attended ({memberAttendedEvents.length})
                  </h4>
                  {memberAttendedEvents.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        exportToExcel(
                          memberAttendedEvents.map((a) => ({
                            Member: selectedMember.full_name,
                            Card: selectedMember.virtual_card_number,
                            Event: a.events?.title || "Event",
                            Type: a.events?.event_type || "—",
                            "Scan Method": a.scan_method,
                            "Check-in Time": new Date(a.check_in_time).toLocaleString(),
                          })),
                          `${selectedMember.full_name.replace(/\s+/g, "_")}-attendance`
                        )
                      }
                      className="btn-cmd-ghost"
                      style={{ padding: "0.25rem 0.6rem", fontSize: "0.72rem" }}
                    >
                      <FileSpreadsheet size={13} color="#059669" /> Export Member Attendance
                    </button>
                  )}
                </div>

                {memberAttendedEvents.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 text-xs text-slate-500 text-center">
                    No attendance logs recorded for this member yet.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {memberAttendedEvents.map((att) => (
                      <div
                        key={att.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "0.7rem 0.9rem",
                          borderRadius: 10,
                          border: "1px solid rgba(15,23,42,0.08)",
                          background: "#ffffff",
                        }}
                      >
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2 size={15} color="#059669" />
                          <div>
                            <div className="font-bold text-xs">{att.events?.title || "Club Event"}</div>
                            <div className="text-xs text-slate-500">
                              {new Date(att.check_in_time).toLocaleString()} • {att.scan_method}
                            </div>
                          </div>
                        </div>
                        <span className="tag-red">{att.events?.event_type || "Verified"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MEMBER MODAL */}
      {editingMember && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
        >
          <form
            onSubmit={handleEditSave}
            style={{
              background: "#ffffff",
              borderRadius: 20,
              maxWidth: 560,
              width: "100%",
              padding: "1.5rem",
            }}
            className="space-y-3"
          >
            <div className="flex justify-between items-center pb-2" style={{ borderBottom: "1px solid rgba(15,23,42,0.08)" }}>
              <h3 className="font-bold text-base m-0">Update Member Profile</h3>
              <button type="button" onClick={() => setEditingMember(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Full Name"
                value={editingMember.full_name || ""}
                onChange={(e) => setEditingMember({ ...editingMember, full_name: e.target.value })}
              />
              <input
                placeholder="Enrollment No"
                value={editingMember.enrollment_no || ""}
                onChange={(e) => setEditingMember({ ...editingMember, enrollment_no: e.target.value })}
              />
              <input
                placeholder="Phone"
                value={editingMember.phone || ""}
                onChange={(e) => setEditingMember({ ...editingMember, phone: e.target.value })}
              />
              <input
                placeholder="Department"
                value={editingMember.department || ""}
                onChange={(e) => setEditingMember({ ...editingMember, department: e.target.value })}
              />
              <select
                value={editingMember.academic_year || ""}
                onChange={(e) => setEditingMember({ ...editingMember, academic_year: e.target.value })}
              >
                <option value="">Academic Year</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>
              <select
                value={editingMember.team_id || ""}
                onChange={(e) => setEditingMember({ ...editingMember, team_id: e.target.value })}
              >
                <option value="">Unassigned Team</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <select
                value={editingMember.membership_type}
                onChange={(e) => setEditingMember({ ...editingMember, membership_type: e.target.value })}
              >
                {MEMBERSHIP_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <select
                value={editingMember.is_card_active ? "true" : "false"}
                onChange={(e) =>
                  setEditingMember({ ...editingMember, is_card_active: e.target.value === "true" })
                }
              >
                <option value="true">Virtual ID Active</option>
                <option value="false">Virtual ID Suspended</option>
              </select>
              <input
                placeholder="Admin Remarks"
                value={editingMember.admin_remarks || ""}
                onChange={(e) => setEditingMember({ ...editingMember, admin_remarks: e.target.value })}
                className="sm:col-span-2"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingMember(null)} className="btn-cmd-ghost">
                Cancel
              </button>
              <button type="submit" className="btn-cmd-primary">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}