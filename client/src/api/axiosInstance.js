import axios from 'axios';

// Main API client for all authenticated calls
const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true, // Needed for cookies (refresh token)
});

// Separate client for refresh calls (avoids interceptor loop)
export const refreshClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true, // Always include cookies for refresh
});

export default api;
