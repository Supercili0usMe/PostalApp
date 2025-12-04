import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

// Создаем экземпляр axios с базовой конфигурацией
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Интерцептор для добавления токена в запросы
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Интерцептор для обработки ошибок ответов
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Токен истек или недействителен
      console.log('401 Unauthorized - token expired or invalid');
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_data');

      // Диспатчим событие для logout вместо прямого редиректа
      window.dispatchEvent(new CustomEvent('auth:logout'));

      // Не делаем редирект здесь, чтобы React Router мог обработать это корректно
    }
    return Promise.reject(error);
  }
);

export default api;
