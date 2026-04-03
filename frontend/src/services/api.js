import axiosInstance from './axiosConfig';

// Auth endpoints
export const authAPI = {
  login: (credentials) => axiosInstance.post('/users/login', credentials),
  register: (userData) => axiosInstance.post('/users/register', userData),
  logout: () => axiosInstance.post('/users/logout'),
  forgotPassword: (email) => axiosInstance.post('/users/forgot-password', { email }),
  resetPassword: (token, password) => axiosInstance.post('/users/reset-password', { token, password }),
  verifyEmail: (token) => axiosInstance.post('/users/verify-email', { token }),
};

// User endpoints
export const userAPI = {

  getProfile: (id) => axiosInstance.get(`/users/${id}`),
  updateProfile: (data) => axiosInstance.put('/user/profile', data),
  changePassword: (data) => axiosInstance.put('/user/change-password', data),

  getWaterUsage: () => axiosInstance.get('/user/water-usage'),
  getWaterQuality: () => axiosInstance.get('/user/water-quality'),
  getReminders: () => axiosInstance.get('/user/reminders'),
};

// Admin endpoints
export const adminAPI = {

  getAllUsers: () => axiosInstance.get('/users'),
  createUser: (data) => axiosInstance.post('/users', data),
  updateUser: (id, data) => axiosInstance.put(`/users/${id}`, data),
  deleteUser: (id) => axiosInstance.delete(`/users/${id}`),
  updateUserRole: (id, role) => axiosInstance.put(`/admin/users/${id}/role`, { role }),

  getAllWaterUsage: () => axiosInstance.get('/admin/water-usage'),
  getAllReminders: () => axiosInstance.get('/admin/reminders'),
  createSystemReminder: (data) => axiosInstance.post('/admin/reminders', data),
};

// Reminder endpoints
export const reminderAPI = {
  createReminder: (data) => axiosInstance.post('/reminders', data),
  getReminders: (userId) => axiosInstance.get('/reminders', { params: { userId } }),
  getCurrentWeather: (userId) => axiosInstance.get('/reminders/weather/current', { params: { userId } }),
  updateReminder: (id, data) => axiosInstance.put(`/reminders/${id}`, data),
  deleteReminder: (id) => axiosInstance.delete(`/reminders/${id}`),
};

// Notification endpoints
export const notificationAPI = {
  getUserNotifications: (userId) => axiosInstance.get(`/notifications/user/${userId}`),
  markAsRead: (id, userId) => axiosInstance.patch(`/notifications/read/${id}/${userId}`),
  markAllAsRead: (userId) => axiosInstance.patch(`/notifications/read-all/${userId}`),
  deleteNotification: (id, userId) => axiosInstance.delete(`/notifications/${id}/${userId}`),
  deleteAllNotifications: (userId) => axiosInstance.delete(`/notifications/${userId}`),
};
