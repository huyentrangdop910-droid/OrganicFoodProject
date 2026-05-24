import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080/api/v1', // URL Backend của bạn
    headers: {
        'Content-Type': 'application/json',
    },
});

// Trạm 1: Gắn Access Token vào mọi API gửi đi
api.interceptors.request.use((config) => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
}, (error) => Promise.reject(error));

// Trạm 2: Bắt lỗi 401 (Thẻ hết hạn) và gọi API xin thẻ mới
api.interceptors.response.use((response) => {
    return response; // Nếu API thành công, cho đi tiếp
}, async (error) => {
    const originalRequest = error.config;

    // Nếu lỗi 401 (Hết hạn Access Token) và chưa từng thử refresh
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true; // Đánh dấu là đang thử gọi lại

        try {
            const refreshToken = localStorage.getItem('refreshToken');
            // Gọi API refresh token
            const res = await axios.post('http://localhost:8080/api/v1/auth/refresh-token', null, {
                headers: { Authorization: `Bearer ${refreshToken}` }
            });

            // Lấy được thẻ mới thì lưu vào LocalStorage
            const newAccessToken = res.data.accessToken;
            localStorage.setItem('accessToken', newAccessToken);

            // (Tùy chọn) Lưu luôn refresh token mới nếu BE có trả về
            if (res.data.refreshToken) {
                localStorage.setItem('refreshToken', res.data.refreshToken);
            }

            // Đổi thẻ mới vào cái Request vừa bị lỗi và gửi lại
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return api(originalRequest);

        } catch (refreshError) {
            // Nếu Refresh Token cũng hết hạn nốt -> Đá văng ra màn hình Đăng nhập
            console.error("Phiên đăng nhập đã kết thúc hoàn toàn!");
            localStorage.clear();
            window.location.href = '/auth'; // Chuyển hướng về trang đăng nhập
            return Promise.reject(refreshError);
        }
    }
    return Promise.reject(error);
});

export default api;