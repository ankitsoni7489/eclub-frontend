import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("eclub_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  getMe: () => api.get("/auth/me"),
  updateMe: (payload) => api.patch("/auth/me", payload),
  getVirtualId: () => api.get("/auth/virtual-id"),
};

export const eventApi = {
  getAll: (params) => api.get("/events", { params }),
  create: (payload) => api.post("/events", payload),
  update: (id, payload) => api.patch(`/events/${id}`, payload),
  remove: (id) => api.delete(`/events/${id}`),
  getQr: (id) => api.get(`/events/${id}/qr`),
  generateQr: (id, payload) => api.post(`/events/${id}/generate-qr`, payload),
};

export const attendanceApi = {
  scanEventQr: (payload) => api.post("/attendance/scan-event", payload),
  scanMemberQr: (payload) => api.post("/attendance/scan-member", payload),
  getMyHistory: () => api.get("/attendance/my-history"),
  getReport: (params) => api.get("/attendance/report", { params }),
};

export const teamApi = {
  getAll: () => api.get("/teams"),
  getMyTeam: () => api.get("/teams/my-team"),
  create: (payload) => api.post("/teams", payload),
  update: (id, payload) => api.patch(`/teams/${id}`, payload),
};

export const adminApi = {
  getMembers: (params) => api.get("/admin/members", { params }),
  createMember: (payload) => api.post("/admin/members", payload),
  updateMember: (id, payload) => api.patch(`/admin/members/${id}`, payload),
  updateKpi: (id, payload) => api.patch(`/admin/members/${id}/kpi`, payload),
  getKpiHistory: () => api.get("/admin/kpi/history"),
  sendMail: (payload) => api.post("/admin/mail/send", payload),
  deleteMember: (id) => api.delete(`/admin/members/${id}`),
  getAnalytics: () => api.get("/admin/analytics"),
  getAuditLogs: () => api.get("/admin/audit-logs"),
  uploadMedia: (file, folder = "general") => {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("folder", folder);
    return api.post("/admin/upload", formData);
  },
};

export const commApi = {
  getNotifications: () => api.get("/notifications"),
  createNotification: (payload) => api.post("/notifications", payload),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
  submitSuggestion: (payload) => api.post("/suggestions", payload),
  getSuggestions: () => api.get("/suggestions"),
  updateSuggestionStatus: (id, status) => api.patch(`/suggestions/${id}`, { status }),
};

export const cmsApi = {
  getAll: (resource) => api.get(`/cms/${resource}`),
  create: (resource, payload) => api.post(`/cms/${resource}`, payload),
  update: (resource, id, payload) => api.patch(`/cms/${resource}/${id}`, payload),
  remove: (resource, id) => api.delete(`/cms/${resource}/${id}`),
};



export default api;
