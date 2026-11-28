import axios from 'axios';

// Mengambil URL backend dari environment variable Vercel
const api = axios.create({
  // Jika VITE_API_URL tidak ada (saat lokal), fallback ke localhost:5000 (atau port backend Anda)
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000', 
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor: auto-redirect ke /login jika 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Hindari loop redirect jika sudah di halaman login
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default api;