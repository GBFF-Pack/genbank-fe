// Base URL of the backend API. Set at build time, e.g.
//   VITE_API_BASE_URL=http://my-server:8000 npm run build
// Falls back to the local dev backend.
export const API_BASE: string = (
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8000'
).replace(/\/+$/, '');
