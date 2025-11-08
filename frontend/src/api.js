import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL
  ? `${process.env.REACT_APP_BACKEND_URL}/api`
  : 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for session cookies
  headers: {
    'Content-Type': 'application/json'
  }
});

export const authAPI = {
  register: async (username, password, publicKey) => {
    const response = await api.post('/register', { username, password, publicKey });
    return response.data;
  },

  login: async (username, password) => {
    const response = await api.post('/login', { username, password });
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/logout');
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/user');
    return response.data;
  }
};

export const userAPI = {
  getAllUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  getPublicKey: async (userId) => {
    const response = await api.get(`/users/${userId}/public-key`);
    return response.data;
  }
};

export default api;
