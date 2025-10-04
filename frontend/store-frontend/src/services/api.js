// File: frontend/src/services/api.js
import axios from 'axios';


const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';


// Create axios instance
const api = axios.create({
 baseURL: API_BASE_URL,
 headers: {
   'Content-Type': 'application/json',
 },
});


// Request interceptor to add auth token
api.interceptors.request.use(
 (config) => {
   const token = localStorage.getItem('token');
   if (token) {
     config.headers.Authorization = `Bearer ${token}`;
   }
   return config;
 },
 (error) => {
   return Promise.reject(error);
 }
);


// Response interceptor to handle errors
api.interceptors.response.use(
 (response) => response,
 (error) => {
   if (error.response?.status === 401) {
     localStorage.removeItem('token');
     localStorage.removeItem('user');
     window.location.href = '/login';
   }
   return Promise.reject(error);
 }
);


// Auth API
export const authAPI = {
 register: (userData) => api.post('/auth/register', userData),
 login: (credentials) => api.post('/auth/login', credentials),
 getProfile: () => api.get('/auth/me'),
 updateProfile: (userData) => api.put('/auth/profile', userData),
 updatePassword: (passwordData) => api.put('/auth/update-password', passwordData),
 logout: () => api.post('/auth/logout'),
 verifyToken: () => api.post('/auth/verify-token'),
};


// Users API
export const usersAPI = {
 getAllUsers: () => api.get('/users'),
 getUserById: (id) => api.get(`/users/${id}`),
 createUser: (userData) => api.post('/users', userData),
 updateUser: (id, userData) => api.put(`/users/${id}`, userData),
 deleteUser: (id) => api.delete(`/users/${id}`),
 getUsersByRole: (role) => api.get(`/users/role/${role}`),
 getUserStatistics: () => api.get('/users/statistics'),
};


// Stores API
export const storesAPI = {
 getAllStores: () => api.get('/stores'),
 getStoreById: (id) => api.get(`/stores/${id}`),
 getMyStores: () => api.get('/stores/my-stores'),
 createStore: (storeData) => api.post('/stores', storeData),
 updateStore: (id, storeData) => api.put(`/stores/${id}`, storeData),
 deleteStore: (id) => api.delete(`/stores/${id}`),
 getStoreRatings: (id) => api.get(`/stores/${id}/ratings`),
 assignOwner: (id, ownerId) => api.put(`/stores/${id}/assign-owner`, { owner_id: ownerId }),
 removeOwner: (id) => api.put(`/stores/${id}/remove-owner`),
 getStoreStatistics: () => api.get('/stores/statistics'),
};


// Ratings API
export const ratingsAPI = {
 getAllRatings: () => api.get('/ratings'),
 getRatingById: (id) => api.get(`/ratings/${id}`),
 getMyRatings: () => api.get('/ratings/my-ratings'),
 getStoreRatings: (storeId) => api.get(`/ratings/store/${storeId}`),
 getUserRatings: (userId) => api.get(`/ratings/user/${userId}`),
 getUserStoreRating: (storeId) => api.get(`/ratings/store/${storeId}/user`), // Corrected this line
 submitRating: (ratingData) => api.post('/ratings', ratingData),
 updateRating: (id, ratingData) => api.put(`/ratings/${id}`, ratingData),
 deleteRating: (id) => api.delete(`/ratings/${id}`),
 getRatingStatistics: () => api.get('/ratings/statistics'),
 getRatingTrends: () => api.get('/ratings/trends'),
};


export default api;
