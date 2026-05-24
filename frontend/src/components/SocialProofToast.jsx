import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom'; // Import Link để chuyển trang
import './SocialProofToast.css';

const SocialProofToast = () => {
    const [purchases, setPurchases] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const [isClosedManually, setIsClosedManually] = useState(false);

    // 1. Gọi API lấy danh sách đơn hàng từ Backend
    useEffect(() => {
        const fetchRecentPurchases = async () => {
            try {
                const response = await fetch('http://localhost:8080/api/v1/orders/recent-purchases');
                if (response.ok) {
                    const data = await response.json();
                    setPurchases(data);
                }
            } catch (error) {
                console.error("Lỗi lấy thông báo mua hàng:", error);
            }
        };
        fetchRecentPurchases();
    }, []);

    // 2. 🔥 THUẬT TOÁN ĐẾM GIỜ MỚI: Hiện 5s - Ẩn 30s chuẩn đét
    useEffect(() => {
        if (purchases.length === 0 || isClosedManually) return;

        let timer;
        if (isVisible) {
            // Nếu đang hiện -> Cài đặt đúng 5 giây sau sẽ tự động ẩn đi
            timer = setTimeout(() => {
                setIsVisible(false);
            }, 5000);
        } else {
            // Nếu đang ẩn -> Chờ 30 giây sau sẽ đổi sản phẩm ngẫu nhiên khác và hiện lên
            timer = setTimeout(() => {
                setCurrentIndex((prev) => (prev + 1) % purchases.length);
                setIsVisible(true);
            }, 10000);
        }

        return () => clearTimeout(timer);
    }, [isVisible, purchases, isClosedManually]);

    // Kích hoạt lần đầu tiên: Vào website chờ 3s rồi mới hiện popup đầu tiên
    useEffect(() => {
        if (purchases.length > 0 && !isClosedManually) {
            const initTimer = setTimeout(() => setIsVisible(true), 3000);
            return () => clearTimeout(initTimer);
        }
    }, [purchases, isClosedManually]);

    // Hàm tính phút
    const getTimeAgo = (dateString) => {
        if (!dateString) return "vài phút";
        const diffMs = new Date() - new Date(dateString);
        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins <= 0) return "vừa xong";
        if (diffMins < 60) return `${diffMins} phút`;
        return `${Math.floor(diffMins / 60)} giờ`;
    };

    if (!isVisible || purchases.length === 0 || isClosedManually) return null;

    const currentItem = purchases[currentIndex];

    return (
        <div className="social-proof-toast slide-in">
            {/* Nút X tắt thông báo */}
            <button className="close-toast-btn" onClick={() => setIsClosedManually(true)}>
                <X size={14} />
            </button>

            {/* 🔥 MỚI: Bọc Link điều hướng toàn bộ thẻ sản phẩm */}
            <Link to={`/product/${currentItem.productId}`} className="toast-link-wrapper">
                <div className="toast-content">
                    <img src={currentItem.productImageUrl} alt={currentItem.productName} className="toast-image" />
                    <div className="toast-info">
                        <h4 className="toast-product-name">{currentItem.productName}</h4>
                        <p className="toast-time-text">
                            Khách hàng vừa đặt mua cách đây {getTimeAgo(currentItem.purchasedAt)}
                        </p>
                    </div>
                </div>
            </Link>
        </div>
    );
};

export default SocialProofToast;