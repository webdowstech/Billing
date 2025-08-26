import api from './axiosInstance';

const setupInterceptors = (setAuth, logout, refreshAccessToken) => {
    let refreshInProgress = false;
    let pendingRequests = [];

    const processQueue = (error, token = null) => {
        pendingRequests.forEach(({ resolve, reject }) => {
            if (error) reject(error);
            else resolve(token);
        });
        pendingRequests = [];
    };

    api.interceptors.response.use(
        (response) => response,
        async (error) => {
            const originalRequest = error.config;

            if (
                error.response?.status !== 401 ||
                originalRequest._retry ||
                originalRequest.url.includes('/auth/login') ||
                originalRequest.url.includes('/auth/refresh') ||
                originalRequest.url.includes('/auth/logout') ||
                window.location.pathname.startsWith('/login') // ✅ Skip on login page
            ) {
                return Promise.reject(error);
            }

            if (refreshInProgress) {
                return new Promise((resolve, reject) => {
                    pendingRequests.push({ resolve, reject });
                })
                    .then((token) => {
                        if (token) {
                            originalRequest.headers['Authorization'] = `Bearer ${token}`;
                            return api(originalRequest);
                        }
                    })
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            refreshInProgress = true;

            try {
                const newToken = await refreshAccessToken();
                if (!newToken) {
                    processQueue(new Error('Refresh failed'), null);
                    refreshInProgress = false;
                    logout();
                    return Promise.reject(error);
                }

                api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
                originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
                processQueue(null, newToken);

                return api(originalRequest);
            } catch (err) {
                processQueue(err, null);
                logout();
                return Promise.reject(err);
            } finally {
                refreshInProgress = false;
            }
        }
    );
};

export default setupInterceptors;
