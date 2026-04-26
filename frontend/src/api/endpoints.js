import api from './axios';

// Auth
export const authApi = {
  register: (data) => api.post('/register', data),
  login: (data) => api.post('/login', data),
  logout: () => api.post('/logout'),
  me: () => api.get('/me'),
  updateProfile: (data) => api.post('/profile', data),
  forgotPassword: (data) => api.post('/forgot-password', data),
  resetPassword: (data) => api.post('/reset-password', data),
};

// Surplus Food
export const surplusApi = {
  getAll: (params) => api.get('/surplus', { params }),
  getOne: (id) => api.get(`/surplus/${id}`),
  create: (data) => api.post('/surplus', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/surplus/${id}`, data),
  delete: (id) => api.delete(`/surplus/${id}`),
  claim: (id, data) => api.post(`/surplus/${id}/claim`, data),
  myClaims: () => api.get('/my-claims'),
  restaurantListings: () => api.get('/restaurant/listings'),
  restaurantClaims: () => api.get('/restaurant/claims'),
  respondToClaim: (id, data) => api.patch(`/claims/${id}/respond`, data),
  markPickedUp: (id) => api.patch(`/claims/${id}/picked-up`),
};

// Recipes
export const recipeApi = {
  getAll: (params) => api.get('/recipes', { params }),
  getOne: (id) => api.get(`/recipes/${id}`),
  myRecipes: () => api.get('/my-recipes'),
  create: (data) => api.post('/recipes', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  generate: (data) => api.post('/recipes/generate', data),
  scan: (formData) => api.post('/recipes/scan', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  like: (id) => api.post(`/recipes/${id}/like`),
};

// Ingredients
export const ingredientApi = {
  get: () => api.get('/ingredients'),
  save: (data) => api.post('/ingredients', data),
};

// Community
export const communityApi = {
  getAll: (params) => api.get('/community', { params }),
  getOne: (id) => api.get(`/community/${id}`),
  create: (data) => api.post('/community', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/community/${id}`),
  addComment: (id, data) => api.post(`/community/${id}/comments`, data),
  deleteComment: (id) => api.delete(`/comments/${id}`),
  like: (id) => api.post(`/community/${id}/like`),
};

// Notifications
export const notificationApi = {
  getAll: () => api.get('/notifications'),
  unreadCount: () => api.get('/notifications/unread'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/read-all'),
};

// Predictions
export const predictionApi = {
  generate: (data) => api.post('/predictions/generate', data),
  getMyPredictions: () => api.get('/predictions'),
};

// Admin
export const adminApi = {
  dashboard: () => api.get('/admin/dashboard'),
  pendingApprovals: () => api.get('/admin/pending-approvals'),
  approveUser: (id) => api.post(`/admin/users/${id}/approve`),
  rejectUser: (id) => api.post(`/admin/users/${id}/reject`),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/toggle-status`),
  getSurplus: () => api.get('/admin/surplus'),
  deleteSurplus: (id) => api.delete(`/admin/surplus/${id}`),
  deletePost: (id) => api.delete(`/admin/posts/${id}`),
  getPredictions: () => api.get('/admin/predictions'),
  getCommunityPosts: (params) => api.get('/admin/community', { params }),
};
