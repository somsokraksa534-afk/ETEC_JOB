import axios from "axios";

// Create axios instance with base URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30000,
});

// Request interceptor - Add token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // If request data is FormData, remove Content-Type so Axios/browser automatically sets multipart/form-data with boundary
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      console.error("Access denied:", error.response?.data?.message);
    }

    // Handle 500 Server Error
    if (error.response?.status === 500) {
      console.error("Server error:", error.response?.data?.message);
    }

    return Promise.reject(error);
  },
);

// ================================================================
// ============ AUTHENTICATION SERVICES ============
// ================================================================

// Auth API calls
export const auth = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  user: () => api.get('/auth/user'),
  changePassword: (data) => api.post('/auth/change-password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  verifyEmail: (id, hash) => api.get(`/auth/verify-email/${id}/${hash}`),
  resendVerification: () => api.post('/auth/resend-verification'),
  
  // ✅ Profile methods with better error handling
  getProfile: async () => {
    try {
      const response = await api.get('/auth/profile');
      return response.data;
    } catch (error) {
      console.error('❌ Get profile error:', error.response?.data || error.message);
      throw error;
    }
  },
  
  updateProfile: async (data) => {
    try {
      const response = await api.put('/auth/profile', data);
      return response.data;
    } catch (error) {
      console.error('❌ Update profile error:', error.response?.data || error.message);
      throw error;
    }
  },
};

// ================================================================
// ============ JOB SERVICES ============
// ================================================================

export const jobs = {
  
  // Public routes
  getAll: (params) => api.get("/jobs", { params }),
  getFeatured: () => api.get("/jobs/featured"),
  getLatest: () => api.get("/jobs/latest"),
  getById: (id) => api.get(`/jobs/${id}`),
  getBySlug: (slug) => api.get(`/jobs/slug/${slug}`),
  getSimilar: (id) => api.get(`/jobs/${id}/similar`),
  getStats: () => api.get("/jobs/stats"),
  getByCompany: (companyId) => api.get(`/jobs/company/${companyId}`),

  // Employer routes
  create: (data) => api.post("/jobs", data),
  update: (id, data) => api.put(`/jobs/${id}`, data),
  delete: (id) => api.delete(`/jobs/${id}`),
  updateStatus: (id, status) => api.put(`/jobs/${id}/status`, { status }),
  getEmployerJobs: () => api.get("/employer/jobs"),
  getEmployerJob: (id) => api.get(`/employer/jobs/${id}`),

  // Admin routes
  adminGetAll: (params) => api.get("/admin/jobs", { params }),
  adminCreate: (data) => api.post("/admin/jobs", data),
  adminUpdate: (id, data) => api.put(`/admin/jobs/${id}`, data),
  adminDelete: (id) => api.delete(`/admin/jobs/${id}`),
  adminUploadImage: (id, file) => {
    const formData = new FormData();
    formData.append("image", file);
    return api.post(`/admin/jobs/${id}/image`, formData);
  },
};

// ================================================================
// ============ CATEGORY SERVICES ============
// ================================================================

export const categories = {
  getAll: () => api.get("/categories"),
  getById: (id) => api.get(`/categories/${id}`),
  getBySlug: (slug) => api.get(`/categories/slug/${slug}`),
  getJobs: (id) => api.get(`/categories/${id}/jobs`),

  // Admin routes
  create: (data) => api.post("/categories", data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// ================================================================
// ============ JOB TYPE SERVICES ============
// ================================================================

export const jobTypes = {
  getAll: () => api.get("/job-types"),
  getById: (id) => api.get(`/job-types/${id}`),
  getJobs: (id) => api.get(`/job-types/${id}/jobs`),

  // Admin routes
  create: (data) => api.post("/job-types", data),
  update: (id, data) => api.put(`/job-types/${id}`, data),
  delete: (id) => api.delete(`/job-types/${id}`),
};

// ================================================================
// ============ SKILL SERVICES ============
// ================================================================

export const skills = {
  getAll: () => api.get("/skills"),
  getPopular: () => api.get("/skills/popular"),
  search: (query) => api.get(`/skills/search?q=${query}`),
  getById: (id) => api.get(`/skills/${id}`),
  getJobs: (id) => api.get(`/skills/${id}/jobs`),
  create: (data) => api.post("/skills", data),
  update: (id, data) => api.put(`/skills/${id}`, data),
  create: (data) => api.post("/jobs", data), // ← This is correct for employer
  delete: (id) => api.delete(`/skills/${id}`),

  // Admin routes
  create: (data) => api.post("/skills", data),
  update: (id, data) => api.put(`/skills/${id}`, data),
  delete: (id) => api.delete(`/skills/${id}`),
};

// ================================================================
// ============ COMPANY SERVICES ============
// ================================================================

export const companies = {
  // ✅ Admin company functions
  adminGetAll: () => api.get("/admin/companies"),
  adminCreate: (data) => api.post("/admin/companies", data),
  adminUpdate: (id, data) => api.put(`/admin/companies/${id}`, data),
  adminDelete: (id) => api.delete(`/admin/companies/${id}`),
  adminUploadLogo: (id, file) => {
    const formData = new FormData();
    formData.append("logo", file);
    return api.post(`/admin/companies/${id}/logo`, formData);
  },
  // Public routes
  getAll: (params) => api.get("/companies", { params }),
  getFeatured: () => api.get("/companies/featured"),
  getById: (id) => api.get(`/companies/${id}`),
  getBySlug: (slug) => api.get(`/companies/slug/${slug}`),
  getJobs: (id) => api.get(`/companies/${id}/jobs`),
  getReviews: (id) => api.get(`/companies/${id}/reviews`),
  getIndustries: () => api.get("/companies/industries"),
  search: (params) => api.get("/companies/search", { params }),

  // Employer routes
  create: (data) => api.post("/companies", data),
  update: (id, data) => api.put(`/companies/${id}`, data),
  getEmployerCompany: () => api.get("/employer/company"),

  // File upload
  uploadLogo: (id, file) => {
    const formData = new FormData();
    formData.append("logo", file);
    return api.post(`/companies/${id}/logo`, formData);
  },
  uploadCover: (id, file) => {
    const formData = new FormData();
    formData.append("cover_image", file);
    return api.post(`/companies/${id}/cover`, formData);
  },

  // Seeker routes
  follow: (id) => api.post(`/companies/${id}/follow`),
  unfollow: (id) => api.delete(`/companies/${id}/unfollow`),
  isFollowing: (id) => api.get(`/companies/${id}/is-following`),
  getFollowed: () => api.get("/companies/followed"),

  // Admin routes
  updateStatus: (id, status) =>
    api.put(`/admin/companies/${id}/status`, { status }),
  delete: (id) => api.delete(`/admin/companies/${id}`),
};

// ================================================================
// ============ APPLICATION SERVICES ============
// ================================================================

export const applications = {
  getAll: () => api.get("/applications"),
  getById: (id) => api.get(`/applications/${id}`),
  create: (data) => api.post("/applications", data),
  delete: (id) => api.delete(`/applications/${id}`),

  // Employer routes
  getEmployerApplications: () => api.get("/employer/applications"),
  getStats: () => api.get("/employer/applications/stats"),
  getJobApplications: (jobId) =>
    api.get(`/employer/jobs/${jobId}/applications`),
  updateStatus: (id, status) =>
    api.put(`/employer/applications/${id}/status`, { status }),
};

// ================================================================
// ============ SAVED JOB SERVICES ============
// ================================================================

export const savedJobs = {
  getAll: () => api.get("/saved-jobs"),
  getIds: () => api.get("/saved-jobs/ids"),
  getCount: () => api.get("/saved-jobs/count"),
  check: (jobId) => api.get(`/saved-jobs/check/${jobId}`),
  save: (data) => api.post("/saved-jobs", data),
  unsave: (jobId) => api.delete(`/saved-jobs/${jobId}`),
};

// ================================================================
// ============ JOB ALERT SERVICES ============
// ================================================================

export const jobAlerts = {
  getAll: () => api.get("/job-alerts"),
  getById: (id) => api.get(`/job-alerts/${id}`),
  getMatchingJobs: (id) => api.get(`/job-alerts/${id}/matching-jobs`),
  create: (data) => api.post("/job-alerts", data),
  update: (id, data) => api.put(`/job-alerts/${id}`, data),
  delete: (id) => api.delete(`/job-alerts/${id}`),
  toggle: (id) => api.put(`/job-alerts/${id}/toggle`),
};

// ================================================================
// ============ RESUME SERVICES ============
// ================================================================

export const resumes = {
  getAll: () => api.get("/seeker/resumes"),
  getById: (id) => api.get(`/seeker/resumes/${id}`),
  create: (data) => {
    let formData;
    if (data instanceof FormData) {
      formData = data;
    } else {
      formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (data[key] !== undefined && data[key] !== null) {
          formData.append(key, data[key]);
        }
      });
    }
    return api.post("/seeker/resumes", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  update: (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    formData.append("_method", "PUT");
    return api.post(`/seeker/resumes/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  delete: (id) => api.delete(`/seeker/resumes/${id}`),
  download: (id) =>
    api.get(`/seeker/resumes/${id}/download`, { responseType: "blob" }),
  setDefault: (id) => api.put(`/seeker/resumes/${id}/default`),
};

// ================================================================
// ============ EDUCATION SERVICES ============
// ================================================================

export const educations = {
  getAll: () => api.get("/seeker/educations"),
  getById: (id) => api.get(`/seeker/educations/${id}`),
  create: (data) => api.post("/seeker/educations", data),
  update: (id, data) => api.put(`/seeker/educations/${id}`, data),
  delete: (id) => api.delete(`/seeker/educations/${id}`),
};

// ================================================================
// ============ EXPERIENCE SERVICES ============
// ================================================================

export const experiences = {
  getAll: () => api.get("/seeker/experiences"),
  getById: (id) => api.get(`/seeker/experiences/${id}`),
  create: (data) => api.post("/seeker/experiences", data),
  update: (id, data) => api.put(`/seeker/experiences/${id}`, data),
  delete: (id) => api.delete(`/seeker/experiences/${id}`),
};

// ================================================================
// ============ NOTIFICATION SERVICES ============
// ================================================================

export const notifications = {
  getAll: () => api.get("/notifications"),
  getUnread: () => api.get("/notifications/unread"),
  getUnreadCount: () => api.get("/notifications/unread/count"),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put("/notifications/read-all"),
  delete: (id) => api.delete(`/notifications/${id}`),
  deleteAll: () => api.delete("/notifications"),
};

// ================================================================
// ============ MESSAGE SERVICES ============
// ================================================================

export const messages = {
  getAll: () => api.get("/messages"),
  getChatUsers: () => api.get("/messages/chat-users"),
  getConversation: (userId) => api.get(`/messages/conversation/${userId}`),
  getUnreadCount: () => api.get("/messages/unread/count"),
  getByApplication: (applicationId) =>
    api.get(`/messages/application/${applicationId}`),
  send: (data) => api.post("/messages", data),
  markAsRead: (id) => api.put(`/messages/${id}/read`),
  delete: (id) => api.delete(`/messages/${id}`),
};

// ================================================================
// ============ REVIEW SERVICES ============
// ================================================================

export const reviews = {
  getAll: () => api.get("/reviews"),
  getByCompany: (companyId) => api.get(`/reviews/company/${companyId}`),
  getById: (id) => api.get(`/reviews/${id}`),
  create: (data) => api.post("/reviews", data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),

  // Admin routes
  approve: (id) => api.put(`/reviews/${id}/approve`),
  reject: (id) => api.put(`/reviews/${id}/reject`),
};

// ================================================================
// ============ REPORT SERVICES ============
// ================================================================

export const reports = {
  create: async (data) => {
    try {
      console.log("📤 Sending report:", data);

      const response = await api.post("/reports", data);

      console.log("✅ Report created:", response.data);

      return response.data;
    } catch (error) {
      console.error(
        "❌ Report error:",
        error.response?.data || error.message
      );

      throw error;
    }
  },

  // Admin routes
  getAll: () => api.get("/reports"),
  getById: (id) => api.get(`/reports/${id}`),
  updateStatus: (id, status) => api.put(`/reports/${id}/status`, { status }),
  delete: (id) => api.delete(`/reports/${id}`),
  getStats: () => api.get("/reports/stats"),
};

// ================================================================
// ============ CONTACT SERVICES ============
// ================================================================

export const contacts = {
  submit: (data) => api.post("/contacts", data),

  // Admin routes
  getAll: () => api.get("/contacts"),
  getById: (id) => api.get(`/contacts/${id}`),
  markAsRead: (id) => api.put(`/contacts/${id}/read`),
  reply: (id, data) => api.put(`/contacts/${id}/reply`, data),
  archive: (id) => api.put(`/contacts/${id}/archive`),
  delete: (id) => api.delete(`/contacts/${id}`),
  getStats: () => api.get("/contacts/stats"),
};

// ================================================================
// ============ USER SERVICES (Admin) ============
// ================================================================

export const users = {
  getAll: () => api.get("/admin/users"),
  getById: (id) => api.get(`/admin/users/${id}`),
  updateStatus: (id, status) =>
    api.put(`/admin/users/${id}/status`, { status }),
  delete: (id) => api.delete(`/admin/users/${id}`),
};

// ================================================================
// ============ SETTINGS SERVICES (Admin) ============
// ================================================================

export const settings = {
  getAll: () => api.get("/admin/settings"),
  getByKey: (key) => api.get(`/admin/settings/${key}`),
  update: (key, data) => api.put(`/admin/settings/${key}`, data),
  updateAll: (data) => api.put("/admin/settings", data),
};

// ================================================================
// ============ INTERVIEW SERVICES ============
// ================================================================

export const interviews = {
  getAll: () => api.get("/interviews"),
  getUpcoming: () => api.get("/interviews/upcoming"),
  getById: (id) => api.get(`/interviews/${id}`),

  // Employer routes
  create: (data) => api.post("/interviews", data),
  update: (id, data) => api.put(`/interviews/${id}`, data),
  delete: (id) => api.delete(`/interviews/${id}`),
  reschedule: (id, data) => api.put(`/interviews/${id}/reschedule`, data),
};

// Default export
export default api;
