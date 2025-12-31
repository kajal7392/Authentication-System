import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/auth';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if exists
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  // Login
  login: async (username, password) => {
    console.log('API Login called with:', { username });
    try {
      const response = await api.post('/login', { username, password });
      console.log('API Login response:', response.data);
      
      if (response.data.success) {
        console.log('Saving token to localStorage');
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('username', response.data.username);
        console.log('Token saved:', response.data.token.substring(0, 20) + '...');
      }
      return response.data;
    } catch (error) {
      console.error('API Login error:', error);
      throw error.response?.data || { message: 'Login failed' };
    }
  },

  // Logout
  logout: async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (token) {
        await api.post('/logout', {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      localStorage.removeItem('authToken');
      localStorage.removeItem('username');
      return { success: true, message: 'Logged out successfully' };
    } catch (error) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('username');
      return { success: false, message: error.response?.data?.message || 'Logout failed' };
    }
  },

  // Validate Token
  validateToken: async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return { valid: false };
      
      const response = await api.get('/validate', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return { valid: response.data };
    } catch (error) {
      return { valid: false };
    }
  },

  // Check if user is logged in
  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  },

  // Get current user
  getCurrentUser: () => {
    return localStorage.getItem('username');
  }
};