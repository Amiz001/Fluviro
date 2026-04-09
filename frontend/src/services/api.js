
import axiosInstance from './axiosConfig';

// Auth endpoints
export const authAPI = {
  login: (credentials) => axiosInstance.post('/users/login', credentials),
  register: (userData) => axiosInstance.post('/users/register', userData),
  logout: () => axiosInstance.post('/users/logout'),
  forgotPassword: (email) => axiosInstance.post('/users/forgot-password', { email }),
  resetPassword: (data) => axiosInstance.post('/users/reset-password', data),
  verifyEmail: (data) => axiosInstance.post('/users/verify-email', data),
};

// User endpoints
export const userAPI = {
  getProfile: (id) => axiosInstance.get(`/users/${id}`),
  updateProfile: (data) => axiosInstance.put('/users/update-profile', data),
  changePassword: (data) => axiosInstance.put('/users/change-password', data),
  updateProfileImage: (formData) =>
  axiosInstance.put('/users/update-profile-image', formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  }),
  getMySaving:() => axiosInstance.get('/users/my-saving'),  
  Leaderboard: () => axiosInstance.get('/users/leaderboard'),
  verifyEmail: (data) => axiosInstance.post('/users/verify-email', data),
  resendVerificationCode: (data) => axiosInstance.post('/users/resend-code', data),

  getReminders: () => axiosInstance.get("/user/reminders"),
  getWaterUsage: () => axiosInstance.get("/user/water-usage"),
  getWaterQuality: () => axiosInstance.get("/user/water-quality"),
  getReminders: () => axiosInstance.get("/user/reminders"),
  getActivities: () => axiosInstance.get("/activity/"),
  getUserActivities: (id) => axiosInstance.get(`/user-activity/${id}`),
  addUserActivity: (data) => axiosInstance.post("/user-activity/", data),
  updateUserActivity: (id, data) => axiosInstance.put(`/user-activity/${id}`, data),
  deleteUserActivity: (id) => axiosInstance.delete(`/user-activity/${id}`),

  //For the user dashboard
  getDashboardSummary: () => axiosInstance.get(`/dashboard/summary`),

};

//water usage endpoints
export const usageAPI = {
  //Water meter readings
  getMeterReadings: () => axiosInstance.get(`/readings`),
  getAllMeterReadings: (filters = {}) =>
    axiosInstance.get(
      `/readings${Object.keys(filters).length ? `?${new URLSearchParams(filters).toString()}` : ""}`,
    ),
  addMeterReading: (payload) =>
    axiosInstance.post(`/readings/new-reading`, payload),
  updateMeterReading: (userId, payload) =>
    axiosInstance.put(`/readings/update-reading/${userId}`, payload),
  deleteMeterReading: (readingId) =>
    axiosInstance.delete(`/readings/remove-reading/${readingId}`),

  //Water usage Summary
  getDailyUsage: (userId, meterName) => {
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const normalizedMeterName = String(meterName || "").trim();

    return axiosInstance.get(`/readings/summary/${userId}`, {
      params: {
        summaryBy: "day",
        date: localDate,
        meterName: normalizedMeterName,
      },
    });
  },

  getWeeklyUsage: (userId, meterName, week, month, year) => {
    const normalizedMeterName = String(meterName || "").trim();

    return axiosInstance.get(`/readings/summary/${userId}`, {
      params: {
        summaryBy: "week",
        week,
        month,
        year,
        meterName: normalizedMeterName,
      },
    });
  },

  getMonthlyUsage: (userId, meterName, month, year) => {
    const normalizedMeterName = String(meterName || "").trim();

    return axiosInstance.get(`/readings/summary/${userId}`, {
      params: {
        summaryBy: "month",
        month,
        year,
        meterName: normalizedMeterName,
      },
    });
  },

  //For the dashboard data
  getDashboardSummary: () => axiosInstance.get(`/dashboard/summary`),

  //Water usage limit
  getDailyUsageLimit: (userId, meterName) => {
    return axiosInstance.get(
      `/usage/current-limit/${userId}?meterName=${meterName}`,
    );
  },
  addUsageLimit: (userId, payload) =>
    axiosInstance.post(`/usage/add-limit/${userId}`, payload),
  updateUsageLimit: (userId, payload) =>
    axiosInstance.put(`/usage/change-limit/${userId}`, payload),
};

//water bill endpoints
export const meterAPI = {
  getAllWaterMeters: () => axiosInstance.get(`/meters/meter`),
  getWaterMeters: (userId) => axiosInstance.get(`/meters/meter/${userId}`),
  addWaterMeter: (payload) => axiosInstance.post(`/meters/meter`, payload),
};

//Bill endpoints
export const billAPI = {
  //Get water bill
  calculateBill: (userId, payload) =>
    axiosInstance.post(`/bills/bill/${userId}`, payload),

  //Get all water rates
  getWaterRates: () => axiosInstance.get(`/rates/rates`),
};

// Admin endpoints
export const adminAPI = {
  updateMeterReadingAdmin: (readingId, payload) =>
    axiosInstance.put(`/readings/update-reading/${readingId}`, {
      ...payload,
      readingId,
    }),
  deleteMeterReadingAdmin: (readingId) =>
    axiosInstance.delete(`/readings/remove-reading/${readingId}`),

  getAllMeters: (email = "") =>
    axiosInstance.get(
      `/meters/meter${email ? `?email=${encodeURIComponent(email)}` : ""}`,
    ),
  updateMeter: (meterId, payload) =>
    axiosInstance.put(`/meters/meter/${meterId}`, payload),
  deleteMeter: (meterId) => axiosInstance.delete(`/meters/meter/${meterId}`),
  getWaterRates: () => axiosInstance.get(`/rates/rates`),
  createWaterRate: (payload) => axiosInstance.post(`/rates/new-rate`, payload),
  updateWaterRate: (rateId, payload) =>
    axiosInstance.put(`/rates/rates/${rateId}`, payload),
  getAllMeterReadings: () => axiosInstance.get(`/readings`),

  getAllWaterUsage: () => axiosInstance.get("/admin/water-usage"),
  getAllReminders: () => axiosInstance.get("/admin/reminders"),
  createSystemReminder: (data) => axiosInstance.post("/admin/reminders", data),

  // For users
  getAllUsers: () => axiosInstance.get('/users'),
  createUser: (data) => axiosInstance.post('/users', data),
  updateUser: (id, data) => axiosInstance.put(`/users/${id}`, data),
  deleteUser: (id) => axiosInstance.delete(`/users/${id}`),
  updateUserRole: (id, role) => axiosInstance.put(`/admin/users/${id}/role`, { role }),
};

// Reminder endpoints
export const reminderAPI = {
  createReminder: (data) => axiosInstance.post("/reminders", data),
  getReminders: (userId) =>
    axiosInstance.get("/reminders", { params: { userId } }),
  getCurrentWeather: (userId) =>
    axiosInstance.get("/reminders/weather/current", { params: { userId } }),
  updateReminder: (id, data) => axiosInstance.put(`/reminders/${id}`, data),
  deleteReminder: (id) => axiosInstance.delete(`/reminders/${id}`),
};

// Notification endpoints
export const notificationAPI = {
  getUserNotifications: (userId) =>
    axiosInstance.get(`/notifications/user/${userId}`),
  markAsRead: (id, userId) =>
    axiosInstance.patch(`/notifications/read/${id}/${userId}`),
  markAllAsRead: (userId) =>
    axiosInstance.patch(`/notifications/read-all/${userId}`),
  deleteNotification: (id, userId) =>
    axiosInstance.delete(`/notifications/${id}/${userId}`),
  deleteAllNotifications: (userId) =>
    axiosInstance.delete(`/notifications/${userId}`),
};

export const qualityAPI = {
  getAllLogs: (userId) => axiosInstance.get(`/user-quality/all/${userId}`),
  getLogById: (id) => axiosInstance.get(`/user-quality/${id}`),
  getLatestLog: (userId) => axiosInstance.get(`/user-quality/latest/${userId}`),
};

export const activityAPI = {
  getActivities: () => axiosInstance.get("/activity/"),
  addActivity: (data) => axiosInstance.post("/activity/", data),
  updateActivity: (id, data) => axiosInstance.put(`/activity/${id}`, data),
  deleteActivity: (id) => axiosInstance.delete(`/activity/${id}`),
};
