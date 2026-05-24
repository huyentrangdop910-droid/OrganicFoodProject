
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import DieuHuongNoi from '../../components/DieuHuongNoi';
import MenuOverlay from '../../components/MenuOverlay';
import './HomePage.css';

const SliderIndicator = ({ totalSlides, currentSlide }) => (
  <div className="hp-indicator-wrapper">
    {Array.from({ length: totalSlides }).map((_, index) => (
      <div key={index} className={`hp-dot ${index === currentSlide ? 'hp-dot-active' : ''}`} />
    ))}
  </div>
);

const HomePage = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const sliderRef = useRef(null);

  const handleScroll = () => {
    if (sliderRef.current) {
      const { scrollTop, clientHeight } = sliderRef.current;
      const newIndex = Math.round(scrollTop / clientHeight);
      setCurrentSlide(newIndex);
    }
  };

  const handleGoHome = () => {
    setCurrentSlide(0);
    if (sliderRef.current) sliderRef.current.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="hp-main-container">
      <Header
        variant="transparent"
        onMenuEnter={() => setIsMenuOpen(true)}
        onLogoClick={handleGoHome}
      />

      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      {/* THANH TRƯỢT DỌC 4 TRANG */}
      <div className="hp-vertical-slider" ref={sliderRef} onScroll={handleScroll}>

        {/* SLIDE 1: GIỚI THIỆU */}
        <div className="hp-slide hp-bg-white">
          <div className="hp-content-split">
            <div className="hp-col-text">
              <h1 className="hp-heading-large">Nâng tầm cuộc sống với thực phẩm hữu cơ</h1>
              <p className="hp-desc">
                Chúng tôi cung cấp nguồn dinh dưỡng thuần khiết nhất từ thiên nhiên,
                đảm bảo sức khỏe cho gia đình bạn mỗi ngày.
              </p>
              <button className="hp-btn-primary" onClick={() => navigate('/products')}>
                Mua sắm ngay
              </button>
            </div>
            <div className="hp-col-img">
              <img src="https://images.squarespace-cdn.com/content/v1/630492b401e7102ee99cc184/87638c46-5d06-4573-9ea9-48ef9230ce33/NSO_KRD_PreOpen_Website_Hero_Homepage_Image_871x545.png?format=1500w" alt="Fresh Fruits" />
            </div>
          </div>
        </div>

        {/* SLIDE 3: CÔNG THỨC & GỢI Ý (ĐÃ ĐƯỢC SỬA CSS CLIP-PATH) */}
        <div className="hp-slide hp-bg-white">
          <div className="hp-content-split">
            <div className="hp-col-img" style={{ display: 'flex', justifyContent: 'center' }}>
              <img
                src="https://img-cdn.misfitsmarket.com/melodious-taiyaki-9pkr2z/w_500/aBUZY_IqRLdaB1ab_Rescue-Reasons.gif"
                alt="Healthy Food Concept"
                style={{
                  objectFit: 'cover',
                  width: '100%',
                  maxWidth: '450px', // Đảm bảo ảnh không bị quá to
                  // THUẬT TOÁN CẮT ẢNH TRÒN GIẤU ĐI PHẦN VIỀN VÀNG:
                  clipPath: 'circle(47% at 50% 50%)'
                }}
              />
            </div>
            <div className="hp-col-text" style={{ paddingLeft: '40px' }}>
              <h2 className="hp-heading-medium">Công thức nấu ăn</h2>
              <p className="hp-desc">
                Bạn không biết nấu gì hôm nay? Hãy để đầu bếp AI gợi ý những món ăn
                bổ dưỡng từ các nguyên liệu sạch đang sẵn có trong giỏ hàng.
              </p>
              <button className="hp-btn-outline" onClick={() => navigate('/ai-cooking')}>
                Khám phá công thức
              </button>
            </div>
          </div>
        </div>

        {/* SLIDE 4: THÀNH VIÊN */}
        <div className="hp-slide hp-bg-green">
          <div className="hp-content-full hp-text-center">
            <h2 className="hp-heading-medium hp-text-darkgreen">Trở thành thành viên của Organic Food</h2>
            <p className="hp-desc hp-text-green" style={{ maxWidth: '700px', margin: '0 auto 40px auto' }}>
              Nhận đặc quyền giao hàng miễn phí, tích điểm đổi quà và
              giảm giá lên đến 20% cho mỗi hóa đơn.
            </p>
            <button className="hp-btn-primary" onClick={() => navigate('/vip-packages')}>
              Bắt đầu đăng ký
            </button>
          </div>
        </div>

      </div>

      <SliderIndicator totalSlides={3} currentSlide={currentSlide} />

      <DieuHuongNoi
        onHomeClick={handleGoHome}
        onUserClick={() => navigate('/member')}
      />
    </div>
  );
};

export default HomePage;