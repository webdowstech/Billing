// src/api/refreshToken.js
import api from './axiosInstance';

const refreshToken = async () => {
    const res = await api.get('/auth/refresh', {
        withCredentials: true, // important to include cookies
    });

    return res.data;
};

export default refreshToken;
