import axiosInstance from "./axiosConfig";

// Auth endpoints
export const authAPI = {
  login: (credentials) => axiosInstance.post("/users/login", credentials),
  register: (userData) => axiosInstance.post("/users/register", userData),
  logout: () => axiosInstance.post("/users/logout"),
  forgotPassword: (email) =>
    axiosInstance.post("/users/forgot-password", { email }),
  resetPassword: (token, password) =>
    axiosInstance.post("/users/reset-password", { token, password }),
  verifyEmail: (token) => axiosInstance.post("/users/verify-email", { token }),
};

// User endpoints
export const userAPI = {
  getProfile: (id) => axiosInstance.get(`/users/${id}`),

  //Get all water meter readings
  getMeterReadings: () => axiosInstance.get(`/readings`),
  addMeterReading: (payload) =>
    axiosInstance.post(`/readings/new-reading`, payload),
  updateMeterReading: (userId, payload) =>
    axiosInstance.put(`/readings/update-reading/${userId}`, payload),
  deleteMeterReading: (readingId) =>
    axiosInstance.delete(`/readings/remove-reading/${readingId}`),

  //Getting daily water usage
  getDailyUsage: (userId, meterName) => {
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    return axiosInstance.get(
      `/readings/summary/${userId}?summaryBy=day&date=${localDate}&meterName=${meterName}`,
    );
  },

  //Getting weekly water usage
  getWeeklyUsage: (userId, meterName, week, month, year) => {
    return axiosInstance.get(
      `/readings/summary/${userId}?summaryBy=week&week=${week}&month=${month}&year=${year}&meterName=${meterName}`,
    );
  },

  getMonthlyUsage: (userId, meterName, month, year) => {
    return axiosInstance.get(
      `/readings/summary/${userId}?summaryBy=month&month=${month}&year=${year}&meterName=${meterName}`,
    );
  },

  getDailyUsageLimit: (userId, meterName) => {
    return axiosInstance.get(
      `/usage/current-limit/${userId}?meterName=${meterName}`,
    );
  },
  addUsageLimit: (userId, payload) =>
    axiosInstance.post(`/usage/add-limit/${userId}`, payload),
  updateUsageLimit: (userId, payload) =>
    axiosInstance.put(`/usage/change-limit/${userId}`, payload),

  getAllWaterMeters: () => axiosInstance.get(`/meters/meter`),
  getWaterMeters: (userId) => axiosInstance.get(`/meters/meter/${userId}`),
  addWaterMeter: (payload) => axiosInstance.post(`/meters/meter`, payload),

  //Get water bill
  calculateBill: (userId, payload) =>
    axiosInstance.post(`/bills/bill/${userId}`, payload),

  //Get all water rates
  getWaterRates: () => axiosInstance.get(`/rates/rates`),
  
};

// Admin endpoints
export const adminAPI = {
  getAllUsers: () => axiosInstance.get("/users"),
  createUser: (data) => axiosInstance.post("/users", data),
  updateUser: (id, data) => axiosInstance.put(`/users/${id}`, data),
  deleteUser: (id) => axiosInstance.delete(`/users/${id}`),
};
