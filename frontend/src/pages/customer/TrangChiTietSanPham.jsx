import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Plus, Minus, ChevronDown, ChevronUp, Star } from 'lucide-react';

import { addToCart, buyNow, getReviewsForProduct, deleteReview, getProductById, getSimilarProducts } from '../../services/authService';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import MenuOverlay from '../../components/MenuOverlay';
import FloatingNavbar from '../../components/DieuHuongNoi';
import ProductCard from '../../components/ProductCard';

import './TrangChiTietSanPham.css';

const AccordionItem = ({ title, content }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="accordion-item">
      <button className="accordion-header" onClick={() => setIsOpen(!isOpen)}>
        <span>{title}</span>
        {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>
      {isOpen && <div className="accordion-content"><p>{content}</p></div>}
    </div>
  );
};

const TrangChiTietSanPham = () => {
  const { productId } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loggedInUsername, setLoggedInUsername] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const productData = await getProductById(productId);
        setProduct(productData);
        localStorage.setItem('lastViewedProductId', productId);

        try {
          const similarData = await getSimilarProducts(productId);
          setSimilarProducts(similarData);
        } catch (err) {
          console.error("Lỗi tải sản phẩm tương tự:", err);
        }

        setLoadingReviews(true);
        try {
          const reviewData = await getReviewsForProduct(productId);
          if (Array.isArray(reviewData)) {
            setReviews(reviewData);
          } else if (reviewData && typeof reviewData === 'object') {
            setReviews([reviewData]);
          } else {
            setReviews([]);
          }
        } catch (err) {
          console.error("Lỗi tải review:", err);
          setReviews([]);
        }
      } catch (error) {
        console.error("Lỗi tải dữ liệu sản phẩm:", error);
      } finally {
        setLoadingReviews(false);
      }
    };

    fetchData();

    // Đồng bộ chuẩn kiểm tra userToken giống y hệt trang giỏ hàng của cậu
    const token = localStorage.getItem('userToken');
    if (token) {
      setIsAuthenticated(true);
      setLoggedInUsername(localStorage.getItem('username'));
    }

    window.scrollTo(0, 0);
  }, [productId]);

  const handleQuantityChange = (amount) => {
    setQuantity(prev => (prev + amount < 1 ? 1 : prev + amount));
  };

  const handleLogoClick = () => navigate('/');
  const handleUserClick = () => isAuthenticated ? navigate('/member') : navigate('/auth');

  // CHUẨN HÓA THỰC PHẨM: Chỉ gửi ID và số lượng
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để thêm thực phẩm vào giỏ hàng!');
      navigate('/auth');
      return;
    }
    const cartData = {
      productId: product.id,
      quantity: quantity
    };
    try {
      await addToCart(cartData);
      alert("Đã thêm thực phẩm tươi sạch vào giỏ hàng thành công! 🥦");
    } catch (error) {
      alert(`Lỗi: ${error.message}`);
    }
  };

  // CHUẨN HÓA THỰC PHẨM: Loại bỏ hoàn toàn color/size để tránh lỗi Jackson Backend
  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để mua hàng!');
      navigate('/auth');
      return;
    }

    const cartData = {
      productId: product.id,
      quantity: quantity
    };

    try {
      const responseData = await buyNow(cartData);
      let newItem = responseData;
      if (typeof responseData === 'string') {
        try { newItem = JSON.parse(responseData); } catch (e) { }
      }
      if (newItem && newItem.id) {
        navigate('/checkout', { state: { selectedItems: [newItem.id] } });
      } else {
        navigate('/cart');
      }
    } catch (error) {
      console.error("Lỗi khi mua ngay:", error);
      navigate('/cart');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Xóa đánh giá này?")) return;
    try {
      await deleteReview(reviewId);
      alert("Đã xóa đánh giá thành công");
      const reviewData = await getReviewsForProduct(productId);
      setReviews(Array.isArray(reviewData) ? reviewData : []);
    } catch (error) {
      alert(`Lỗi: ${error.message}`);
    }
  };

  if (!product) {
    return <div style={{ textAlign: 'center', marginTop: '100px', color: '#2e7d32', fontWeight: 'bold' }}>Đang vận chuyển thông tin sản phẩm hữu cơ...</div>;
  }

  return (
    <div className="pdp-page">
      <Header variant="solid" onMenuEnter={() => setIsMenuOpen(true)} onLogoClick={handleLogoClick} />

      <main className="pdp-main-content">
        <div className="pdp-layout">
          {/* CỘT TRÁI: HÌNH ẢNH VÀ MÔ TẢ */}
          <div className="pdp-col-left">
            <div className="pdp-image-collage">
              {product.imageUrls && product.imageUrls.map((url, index) => (
                <img key={index} src={url} alt={product.name} className="pdp-image-item" />
              ))}
            </div>

            <div className="pdp-info-section">
              <h2 className="pdp-section-title" style={{ color: '#2e7d32' }}>Mô tả sản phẩm</h2>
              <p style={{ lineHeight: '1.6', color: '#444' }}>{product.description || "Sản phẩm hữu cơ tự nhiên cao cấp, đảm bảo các tiêu chuẩn nghiêm ngặt về vệ sinh an toàn thực phẩm."}</p>
              <AccordionItem title="Chứng nhận & Tiêu chuẩn chất lượng" content={product.details || "Đạt chuẩn VietGAP / Organic Châu Âu, cam kết sạch 100%."} />
            </div>

            {/* PHẦN ĐÁNH GIÁ */}
            <div className="pdp-info-section">
              <h2 className="pdp-section-title" style={{ color: '#2e7d32' }}>Khách hàng đánh giá</h2>
              <div className="pdp-rating-summary" style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>
                <Star size={18} fill="#facc15" stroke="none" /> {product.rating ? product.rating.stars : 5} ({product.rating ? product.rating.count : 0} đánh giá)
              </div>
              <Link to={`/write-review/${product.id}`} className="pdp-btn-outline" style={{ textDecoration: 'none', display: 'inline-block', marginBottom: '20px' }}>Viết bình luận của bạn</Link>

              <div className="review-list">
                {loadingReviews ? <p>Đang tải đánh giá...</p> : (
                  reviews.length > 0 ? reviews.map(review => (
                    <div key={review.id} className="review-item">
                      <div className="review-rating">
                        {[...Array(5)].map((_, i) => (<Star key={i} size={14} fill={i < review.rating ? "#facc15" : "#e5e5e5"} stroke="none" />))}
                      </div>
                      <h3 className="review-title">{review.title}</h3>
                      <p className="review-comment">{review.comment}</p>
                      <div className="review-meta-row">
                        <p className="review-meta">{review.user?.username || "Khách hàng ẩn danh"} - {new Date(review.createdAt).toLocaleDateString()}</p>
                        {loggedInUsername === review.user?.username && (
                          <div className="review-actions">
                            <button className="review-edit-btn" onClick={() => navigate(`/write-review/${product.id}?edit=${review.id}`)}>Sửa</button>
                            <span className="review-action-divider">|</span>
                            <button className="review-delete-btn" onClick={() => handleDeleteReview(review.id)}>Xóa</button>
                          </div>
                        )}
                      </div>
                    </div>
                  )) : <p style={{ color: '#888', fontStyle: 'italic' }}>Chưa có đánh giá nào cho nông sản này.</p>
                )}
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: THÔNG TIN ĐẶT HÀNG */}
          <div className="pdp-col-right">
            <div className="pdp-sticky-box" style={{ border: '1px solid #e8f5e9', padding: '25px', borderRadius: '12px' }}>
              <h1 className="pdp-title" style={{ fontSize: '24px', fontWeight: 'bold', color: '#333' }}>{product.name}</h1>

              <div style={{ display: 'flex', gap: '15px', margin: '10px 0', fontSize: '14px' }}>
                <span style={{ background: '#e8f5e9', color: '#2e7d32', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold' }}>Đơn vị: {product.unit || '1Quả'}</span>
                <span style={{ color: '#666' }}>Xuất xứ: <b>{product.origin || 'Việt Nam'}</b></span>
              </div>

              <p className="pdp-price" style={{ color: '#d90429', fontSize: '24px', fontWeight: 'bold', margin: '15px 0' }}>
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
              </p>
              <hr className="pdp-divider" />

              <div className="pdp-option-group" style={{ marginTop: '20px' }}>
                <p className="pdp-option-label" style={{ fontWeight: 'bold', color: '#555' }}>
                  SỐ LƯỢNG MUA (Kho còn: <span style={{ color: '#2e7d32', fontWeight: 'bold' }}>{product.stockQuantity || 100}</span> sản phẩm)
                </p>
                <div className="pdp-quantity-selector" style={{ marginTop: '10px' }}>
                  <button onClick={() => handleQuantityChange(-1)}><Minus size={16} /></button>
                  <span style={{ fontWeight: 'bold', fontSize: '16px' }}>{quantity}</span>
                  <button onClick={() => handleQuantityChange(1)}><Plus size={16} /></button>
                </div>
              </div>

              <div className="pdp-actions" style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button className="pdp-btn-primary" style={{ backgroundColor: '#2e7d32', width: '100%', height: '50px', fontSize: '16px', fontWeight: 'bold' }} onClick={handleAddToCart}>
                  THÊM VÀO GIỎ HÀNG
                </button>
                <button className="pdp-btn-outline" style={{ borderColor: '#2e7d32', color: '#2e7d32', width: '100%', height: '50px', fontSize: '16px', fontWeight: 'bold' }} onClick={handleBuyNow}>
                  MUA NGAY TRONG NGÀY
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* PHẦN GỢI Ý SẢN PHẨM TƯƠNG TỰ ("BẠN CÓ THỂ THÍCH") */}
        {similarProducts.length > 0 && (
          <section className="pdp-similar-section" style={{ marginTop: '60px', borderTop: '2px solid #e8f5e9', paddingTop: '40px' }}>
            <h2 style={{ color: '#2e7d32', fontSize: '22px', fontWeight: 'bold', marginBottom: '25px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Bạn có thể thích (Sản phẩm tương tự)
            </h2>

            <div className="product-grid">
              {similarProducts.map(item => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <FloatingNavbar onHomeClick={handleLogoClick} onUserClick={handleUserClick} />
      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onMenuLeave={() => setIsMenuOpen(false)} />
      <Footer />
    </div>
  );
};

export default TrangChiTietSanPham;