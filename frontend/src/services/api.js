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
  getActivities: () => axiosInstance.get('/activity/'),
  getUserActivities: (id) => axiosInstance.get(`/user-activity/${id}`),
  addUserActivity: (data) => axiosInstance.post('/user-activity/', data),
  updateUserActivity: (id, data) => axiosInstance.put(`/user-activity/${id}`, data),
  deleteUserActivity: (id) => axiosInstance.delete(`/user-activity/${id}`),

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

export const qualityAPI = { 
  getAllLogs: (userId) => axiosInstance.get(`/user-quality/all/${userId}`),
  getLogById: (id) => axiosInstance.get(`/user-quality/${id}`),
  getLatestLog: (userId) => axiosInstance.get(`/user-quality/latest/${userId}`),
}

export const activityAPI = {
  getActivities: () => axiosInstance.get('/activity/'),
  addActivity: (data) => axiosInstance.post('/activity/', data),
  updateActivity: (id, data) => axiosInstance.put(`/activity/${id}`, data),
  deleteActivity: (id) => axiosInstance.delete(`/activity/${id}`),
}