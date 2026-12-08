import axios from 'axios';

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:8443';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64)) as { exp?: number };
    if (typeof payload.exp !== 'number') return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

function redirectToLoginIfNeeded() {
  localStorage.removeItem('@orca:token');
  const publicPaths = ['/login', '/cadastro', '/esqueci-senha', '/redefinir-senha'];
  if (!publicPaths.some((path) => window.location.pathname.startsWith(path))) {
    window.location.href = '/login';
  }
}

// Interceptor para adicionar token JWT e verificar expiração
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@orca:token');
  if (token) {
    if (isTokenExpired(token)) {
      redirectToLoginIfNeeded();
      return Promise.reject(new axios.Cancel('Token JWT expirado'));
    }
    if (config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Interceptor para redirecionar ao login quando o backend retornar 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirectToLoginIfNeeded();
    }
    return Promise.reject(error);
  }
);
