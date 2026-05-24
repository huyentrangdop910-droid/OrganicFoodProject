import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Sparkles } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import './VipPackagesPage.css';

const VipPackagesPage = () => {
    const navigate = useNavigate();
    const [vipPackages, setVipPackages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVipPackages = async () => {
            try {
                const res = await fetch('http://localhost:8080/api/vip-packages');
                if (res.ok) {
                    const data = await res.json();
                    setVipPackages(data);
                }
            } catch (error) {
                console.error("Lỗi tải gói VIP:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchVipPackages();
    }, []);

    const handleViewDetail = (id) => {
        navigate(`/product/${id}`);
    };

    const vipPrivileges = [
        "Cá nhân hóa thực đơn ăn uống lành mạnh mỗi tuần",
        "Giao hàng đều đặn tận nơi 2 ngày/tuần tự chọn",
        "Miễn phí vận chuyển (Freeship) 100%",
    ];

    if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Đang tải dữ liệu...</div>;

    return (
        <div className="vip-packages-page">
            <Header variant="solid" onLogoClick={() => navigate('/')} />

            {/* KHU VỰC BANNER MỚI GIỐNG TRANG DANH MỤC */}
            <div className="category-banner" style={{
                backgroundImage: 'url("https://theme.hstatic.net/1000305886/1001150499/14/collection_banner.jpg?v=110")', // Cậu thay link ảnh banner của dự án vào đây
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                height: '350px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
            }}>
                {/* Lớp phủ tối mờ để làm nổi bật chữ */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)' }}></div>

                <div className="banner-content" style={{ position: 'relative', zIndex: 1, textAlign: 'center', color: 'white' }}>
                    <h1 style={{ fontSize: '42px', fontWeight: 'bold', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '2px' }}>
                        Gói Thành Viên VIP
                    </h1>
                    <p style={{ fontSize: '18px', maxWidth: '600px', margin: '0 auto' }}>
                        Trải nghiệm dịch vụ chăm sóc sức khỏe toàn diện với thực đơn hữu cơ thiết kế riêng cho bạn mỗi tuần.
                    </p>
                </div>
            </div>

            <div className="vip-container" style={{ marginTop: '40px' }}>
                <div className="vip-grid">
                    {vipPackages.map((pkg) => {
                        const originalPrice = Math.round(pkg.price / 0.8);

                        return (
                            <div key={pkg.id} className="vip-card">
                                <div className="vip-card-header">
                                    <Sparkles size={24} style={{ color: '#faad14', marginBottom: '10px' }} />
                                    <h3>{pkg.name}</h3>
                                    <p>Thời hạn: {pkg.durationMonths} Tháng</p>
                                </div>

                                <div className="vip-card-price">
                                    <span className="price-old">{originalPrice.toLocaleString()} ₫</span>
                                    <div className="price-current">
                                        <span style={{ fontSize: '28px', color: '#cf1322', fontWeight: 'bold' }}>
                                            {pkg.price.toLocaleString()} ₫
                                        </span>
                                    </div>
                                    <span className="price-discount">Đã giảm 20%</span>
                                </div>

                                <div className="vip-card-body">
                                    <ul className="privilege-list">
                                        {vipPrivileges.map((privilege, index) => (
                                            <li key={index} style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                                                <CheckCircle size={16} style={{ color: '#52c41a' }} />
                                                <span style={{ fontSize: '14px' }}>{privilege}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <button
                                    className="btn-buy-vip"
                                    onClick={() => handleViewDetail(pkg.id)}
                                    style={{ width: '100%', padding: '12px', background: '#114232', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '15px', fontWeight: 'bold' }}
                                >
                                    Xem Chi Tiết & Đăng Ký
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default VipPackagesPage;