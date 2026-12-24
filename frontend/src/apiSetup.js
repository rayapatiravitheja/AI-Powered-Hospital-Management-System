import axios from 'axios';
import { API_BASE } from './config';

let isRefreshing = false;
let pendingRequests = [];

const resolvePending = (token) => {
    pendingRequests.forEach(callback => callback(token));
    pendingRequests = [];
};

const setupApiAuth = () => {
    axios.defaults.withCredentials = true;

    axios.interceptors.request.use((config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });

    axios.interceptors.response.use(
        (response) => response,
        async (error) => {
            const originalRequest = error.config || {};
            const requestUrl = originalRequest.url || '';
            const isAuthRoute = requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/refresh');

            if (error.response?.status !== 401 || originalRequest._retry || isAuthRoute) {
                return Promise.reject(error);
            }

            originalRequest._retry = true;

            if (isRefreshing) {
                return new Promise((resolve) => {
                    pendingRequests.push((token) => {
                        if (token) {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                        }
                        resolve(axios(originalRequest));
                    });
                });
            }

            isRefreshing = true;

            try {
                const refreshResponse = await axios.post(`${API_BASE}/auth/refresh`);
                const newToken = refreshResponse.data?.token;
                if (newToken) {
                    localStorage.setItem('token', newToken);
                    resolvePending(newToken);
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                } else {
                    resolvePending(null);
                }
                return axios(originalRequest);
            } catch (refreshError) {
                localStorage.removeItem('token');
                localStorage.removeItem('userRole');
                localStorage.removeItem('username');
                localStorage.removeItem('userId');
                resolvePending(null);
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }
    );
};

export default setupApiAuth;
