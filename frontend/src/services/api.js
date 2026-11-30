<<<<<<< HEAD
import axios from 'axios';

// Backend menggunakan cookie-based auth (httpOnly cookie),
// jadi withCredentials WAJIB true agar cookie token terkirim otomatis.
const api = axios.create({
  baseURL: '/api',
=======
import axios from "axios";

// URL backend dari environment variable Vercel
// const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: `/api`,
>>>>>>> upstream/development
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Response interceptor: auto-redirect ke /login jika 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
<<<<<<< HEAD
      // Hindari loop redirect jika sudah di halaman login
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
=======
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
>>>>>>> upstream/development
      }
    }
    return Promise.reject(error);
  },
);

export default api;