// Shared API base URL: reads VITE_API_URL in production (Vercel), defaults to localhost:8000 locally
export const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');
