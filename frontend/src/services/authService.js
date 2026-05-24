

import api from './api'; // Import Trạm kiểm soát Axios vừa tạo

const API_URL = 'http://localhost:8080/api/v1';

// Hàm xử lý lỗi chung (dành cho các hàm vẫn dùng fetch nếu sót)
const handleResponse = async (response) => {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Lỗi ${response.status}`);
  }
  const responseClone = response.clone();
  try {
    const data = await response.json();
    return data;
  } catch (e) {
    return responseClone.text();
  }
};

// ==========================================
// PHẦN 1: ĐĂNG KÝ / ĐĂNG NHẬP (ĐÃ CẬP NHẬT)
// ==========================================

export const register = async (userData) => {
  try {
    // Sử dụng api thay vì fetch
    const response = await api.post('/auth/register', userData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
};

export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password });
    const data = response.data;

    // SỬA LẠI: Lưu cả Access Token và Refresh Token
    if (data.accessToken) {
      localStorage.setItem('userToken', data.accessToken);     // Giữ tên userToken cho code cũ khỏi lỗi
      localStorage.setItem('accessToken', data.accessToken);   // Tên mới cho api.js dùng
      localStorage.setItem('refreshToken', data.refreshToken); // Lưu thẻ dài hạn
      localStorage.setItem('email', email);                    // Đổi username thành email
    } else {
      throw new Error("Không nhận được token từ server.");
    }
    return data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Đăng nhập thất bại");
  }
};

// ==========================================
// PHẦN 2: CÁC CHỨC NĂNG CŨ (GIỮ NGUYÊN LOGIC)
// ==========================================

export const addToCart = async (cartData) => {
  try {
    const response = await api.post('/cart/add', cartData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data || 'Bạn cần đăng nhập để thêm vào giỏ hàng.');
  }
};

export const createReview = async (reviewData) => {
  try {
    const response = await api.post('/reviews', reviewData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data || 'Bạn cần đăng nhập để đánh giá.');
  }
};

export const getReviewsForProduct = async (productId) => {
  const response = await fetch(`${API_URL}/reviews/product/${productId}`);
  return handleResponse(response);
};

export const getCart = async () => {
  try {
    const response = await api.get('/cart');
    return response.data;
  } catch (error) {
    throw new Error('Bạn cần đăng nhập để xem giỏ hàng.');
  }
};

export const deleteCartItem = async (itemId) => {
  try {
    const response = await api.delete(`/cart/item/${itemId}`);
    return response.data;
  } catch (error) {
    throw new Error('Chưa đăng nhập');
  }
};

export const updateCartItemQuantity = async (itemId, change) => {
  try {
    const response = await api.put(`/cart/item/${itemId}?change=${change}`);
    return response.data;
  } catch (error) {
    throw new Error('Chưa đăng nhập');
  }
};

export const getProductDetails = async (productId) => {
  const response = await fetch(`${API_URL}/products/${productId}`);
  return handleResponse(response);
};

export const updateCartItemVariant = async (itemId, variantData) => {
  try {
    const response = await api.put(`/cart/item/${itemId}/variant`, variantData);
    return response.data;
  } catch (error) {
    throw new Error('Chưa đăng nhập');
  }
};

export const searchProducts = async (query, minPrice = 0, maxPrice = 9999999999) => {
  try {
    const url = `${API_URL}/products/search?query=${encodeURIComponent(query)}&min=${minPrice}&max=${maxPrice}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Lỗi khi tìm kiếm sản phẩm');
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const deleteReview = async (reviewId) => {
  try {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data;
  } catch (error) {
    throw new Error('Chưa đăng nhập');
  }
};

export const getMe = async () => {
  try {
    const response = await api.get('/me');
    return response.data;
  } catch (error) {
    throw new Error('Chưa đăng nhập.');
  }
};

export const updateReview = async (reviewId, reviewData) => {
  try {
    const response = await api.put(`/reviews/${reviewId}`, reviewData);
    return response.data;
  } catch (error) {
    throw new Error('Chưa đăng nhập');
  }
};

export const placeOrder = async (method, selectedIds, addressId) => {
  try {
    const response = await api.post('/orders/place', {
      paymentMethod: method,
      selectedCartItemIds: selectedIds,
      addressId: addressId
    });
    return response.data;
  } catch (error) {
    // Trích xuất message lỗi thật từ backend (tránh [object Object])
    const data = error.response?.data;
    const message = typeof data === 'string'
      ? data
      : data?.message || data?.error || JSON.stringify(data) || error.message || 'Lỗi đặt hàng';
    console.error('[placeOrder] Backend trả về lỗi:', error.response?.status, data);
    throw new Error(message);
  }
};

export const getMyOrders = async () => {
  try {
    const response = await api.get('/orders/my-orders');
    return response.data;
  } catch (error) {
    throw new Error("Lỗi tải đơn hàng");
  }
};

export const buyNow = async (cartData) => {
  try {
    const response = await api.post('/cart/buy-now', cartData);
    return response.data;
  } catch (error) {
    throw new Error('Bạn cần đăng nhập.');
  }
};

// ==========================================
// API ĐỊA CHỈ & ORDER (ĐÃ CHUYỂN QUA AXIOS)
// ==========================================

export const getMyAddresses = async () => {
  const response = await api.get('/addresses');
  return response.data;
};

export const addAddress = async (addressData) => {
  const response = await api.post('/addresses', addressData);
  return response.data;
};

export const updateAddress = async (id, addressData) => {
  const response = await api.put(`/addresses/${id}`, addressData);
  return response.data;
};

export const deleteAddress = async (id) => {
  const response = await api.delete(`/addresses/${id}`);
  return response.data;
};

export const cancelOrder = async (orderId) => {
  const response = await api.put(`/orders/${orderId}/cancel`);
  return response.data;
};

export const updateOrderAddress = async (orderId, addressId) => {
  const response = await api.put(`/orders/${orderId}/address?addressId=${addressId}`);
  return response.data;
};

export const updateOrderPaymentMethod = async (orderId, method) => {
  const response = await api.put(`/orders/${orderId}/payment?method=${method}`);
  return response.data;
};

export const updateOrderStatus = async (orderId, status) => {
  const encodedStatus = encodeURIComponent(status);
  const response = await api.put(`/orders/${orderId}/status?status=${encodedStatus}`);
  return response.data;
};

// ==========================================
// API USER & PROFILE
// ==========================================

export const getUserProfile = async () => {
  try {
    const response = await api.get('/auth/me');
    return response.data;
  } catch (error) {
    throw new Error("No token found");
  }
};

export const updateUserProfile = async (profileData) => {
  const response = await api.put('/users/me', profileData);
  return response.data;
};

export const changePassword = async (passwordData) => {
  const response = await api.put('/users/me/password', passwordData);
  return response.data;
};

export const deleteAccount = async () => {
  const response = await api.delete('/users/me');
  return response.data;
};

// ==========================================
// API QUẢN LÝ (MANAGER)
// ==========================================

export const getProductById = async (productId) => {
  const response = await fetch(`${API_URL}/products/${productId}`);
  return handleResponse(response);
};

export const getAllProducts = async () => {
  try {
    const response = await fetch(`${API_URL}/products`);
    return await response.json();
  } catch (error) {
    return [];
  }
};
// ==========================================
// API QUÊN MẬT KHẨU
// ==========================================

export const sendResetPin = async (email) => {
  try {
    // Dùng params vì Backend đang nhận @RequestParam
    const response = await api.post('/auth/forgot-password', null, { params: { email } });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data || "Không thể gửi mã PIN. Vui lòng kiểm tra lại email!");
  }
};

export const resetPassword = async (email, pin, newPassword) => {
  try {
    const response = await api.post('/auth/reset-password', null, { params: { email, pin, newPassword } });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data || "Mã PIN không đúng hoặc đã hết hạn!");
  }
};
// 🔥 THÊM ĐOẠN NÀY VÀO CUỐI FILE src/services/authService.js CỦA BẠN:

export const getSimilarProducts = async (productId) => {
  try {
    const response = await fetch(`http://localhost:8080/api/v1/products/${productId}/similar`);
    if (!response.ok) throw new Error('Không thể lấy sản phẩm tương tự');
    return await response.json();
  } catch (error) {
    console.error("Lỗi API getSimilarProducts:", error);
    return []; // Trả về mảng rỗng nếu lỗi để giao diện không bị sập
  }
};

export const getBoughtTogetherProducts = async (productId) => {
  try {
    const response = await fetch(`http://localhost:8080/api/v1/products/${productId}/bought-together`);
    if (!response.ok) throw new Error('Không thể lấy sản phẩm mua kèm');
    return await response.json();
  } catch (error) {
    console.error("Lỗi API getBoughtTogetherProducts:", error);
    return [];
  }
};
export const getTabRecommendations = async (lastViewedId) => {
  try {
    const url = lastViewedId
      ? `http://localhost:8080/api/v1/products/tab-recommendations?lastViewedId=${lastViewedId}`
      : `http://localhost:8080/api/v1/products/tab-recommendations`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Không thể lấy dữ liệu gợi ý');
    return await response.json();
  } catch (error) {
    console.error("Lỗi API getTabRecommendations:", error);
    return [];
  }
};
//////
export const chatWithGemini = async (promptText) => {
  try {
    const response = await fetch('http://localhost:8080/api/v1/chat/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: promptText })
    });

    if (!response.ok) throw new Error('Không thể kết nối đến Đầu Bếp AI');

    // Nhận về cục JSON hoàn chỉnh từ Spring Boot { reply, suggestedProducts }
    const data = await response.json();
    return data;

  } catch (error) {
    console.error("Lỗi gọi API Gemini:", error);
    // Trả về cấu trúc rỗng nếu lỗi mạng để giao diện không bị sập
    return {
      reply: "Xin lỗi bạn, Đầu bếp AI hiện đang bận nhặt rau trong bếp. Bạn thử lại sau ít phút nhé! 🥦",
      suggestedProducts: []
    };
  }
};
////////
const API_VIP_ADMIN_URL = '/admin/vip-packages';

export const getAllVipPackages = async () => {
  const response = await api.get(API_VIP_ADMIN_URL);
  return response.data;
};

export const createVipPackage = async (data) => {
  const response = await api.post(API_VIP_ADMIN_URL, data);
  return response.data;
};

export const updateVipPackage = async (id, data) => {
  const response = await api.put(`${API_VIP_ADMIN_URL}/${id}`, data);
  return response.data;
};

export const deleteVipPackage = async (id) => {
  const response = await api.delete(`${API_VIP_ADMIN_URL}/${id}`);
  return response.data;
};