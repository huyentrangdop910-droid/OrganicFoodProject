import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { ArrowDownAZ, ArrowUpZA, Filter } from 'lucide-react';

import { getAllProducts, getTabRecommendations } from '../../services/authService';
import Footer from '../../components/Footer.jsx';
import Header from '../../components/Header';
import FloatingNavbar from '../../components/DieuHuongNoi';
import MenuOverlay from '../../components/MenuOverlay';
import './TrangDSSP.css';

const ProductListPage = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();

  // Dùng useLocation để theo dõi sự thay đổi của URL liên tục
  const location = useLocation();
  const path = location.pathname;

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [categoryProducts, setCategoryProducts] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [sortOrder, setSortOrder] = useState('default');

  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('danh-muc');

  const [topSearches, setTopSearches] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);

  // LOGIC NHẬN DIỆN CHÍNH XÁC LOẠI GIAO DIỆN CẦN HIỂN THỊ
  const isTopSearchesPath = path.includes('/products/top-searches');
  const isBestSellersPath = path.includes('/products/best-sellers');
  const isGeneralView = (!categoryId || categoryId === 'all') && !isTopSearchesPath && !isBestSellersPath;

  const getCategoryIcon = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('rau')) return '🥦';
    if (lower.includes('quả') || lower.includes('trái cây') || lower.includes('bơ') || lower.includes('dưa')) return '🍎';
    if (lower.includes('thịt')) return '🥩';
    if (lower.includes('hải sản') || lower.includes('cá tôm')) return '🐟';
    if (lower.includes('trứng')) return '🥚';
    if (lower.includes('sữa')) return '🥛';
    if (lower.includes('gạo') || lower.includes('mì') || lower.includes('ngũ cốc')) return '🌾';
    if (lower.includes('nước') || lower.includes('uống')) return '🍹';
    if (lower.includes('khô')) return '🍂';
    if (lower.includes('gia vị')) return '🧂';
    if (lower.includes('vip') || lower.includes('thành viên') || lower.includes('gói')) return '👑';
    return '🌿';
  };

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const lastViewedId = localStorage.getItem('lastViewedProductId');
        const data = await getTabRecommendations(lastViewedId);
        setRecommendedProducts(data);
      } catch (error) {
        console.error("Lỗi lấy sản phẩm gợi ý:", error);
      }
    };
    fetchRecommendations();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('userToken') || localStorage.getItem('accessToken');
    if (token) setIsAuthenticated(true);
  }, []);

  // ĐÃ GỘP CHUNG THÀNH 1 USE_EFFECT ĐỂ XỬ LÝ DỮ LIỆU ĐỒNG BỘ
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);

        // 1. Tải toàn bộ dữ liệu cần thiết cùng lúc (Giảm thời gian load)
        const [productsData, catRes, topRes, bestRes] = await Promise.all([
          getAllProducts(),
          fetch('http://localhost:8080/api/v1/categories'),
          fetch('http://localhost:8080/api/v1/products/top-searches'),
          fetch('http://localhost:8080/api/v1/products/best-sellers')
        ]);

        setProducts(productsData);

        if (catRes.ok) setCategories(await catRes.json());

        let topData = [];
        let bestData = [];
        if (topRes.ok) {
          topData = await topRes.json();
          setTopSearches(topData);
        }
        if (bestRes.ok) {
          bestData = await bestRes.json();
          setBestSellers(bestData);
        }

        // 2. Logic điều hướng dữ liệu theo URL (Fix lỗi trang trắng)
        if (!isGeneralView) {
          if (isTopSearchesPath) {
            setCategoryProducts(topData);
            setCategoryName("Xu hướng tìm kiếm hàng đầu");
          } else if (isBestSellersPath) {
            setCategoryProducts(bestData);
            setCategoryName("Sản phẩm nổi bật của tháng");
          } else {
            // Lọc sản phẩm theo CategoryID thông thường
            const filtered = productsData.filter(p => p.category && p.category.id === parseInt(categoryId));
            setCategoryProducts(filtered);
            if (filtered.length > 0) {
              setCategoryName(filtered[0].category.name);
            } else {
              setCategoryName("Danh mục thực phẩm");
            }
          }
        }
      } catch (error) {
        console.error("Lỗi tải dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [categoryId, isGeneralView, isTopSearchesPath, isBestSellersPath]);

  const getSortedProducts = () => {
    let result = [...categoryProducts];
    if (sortOrder === 'asc') result.sort((a, b) => a.price - b.price);
    if (sortOrder === 'desc') result.sort((a, b) => b.price - a.price);
    return result;
  };

  const handleMenuClick = (sectionId) => {
    setActiveTab(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleLogoClick = () => navigate('/');
  const handleUserClick = () => isAuthenticated ? navigate('/member') : navigate('/auth');

  return (
    <div className="product-list-page" style={{ backgroundColor: '#fcfbfa' }}>
      <Header variant="solid" onMenuEnter={() => setIsMenuOpen(true)} onLogoClick={handleLogoClick} />

      <main className="product-list-main">
        <div className="banner-container" style={{ marginTop: '85px', backgroundColor: '#658d1b', height: '21px' }}></div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px', color: '#658d1b', fontWeight: 'bold' }}>
            Đang thu hoạch thực phẩm sạch...
          </div>
        ) : (
          <>
            {isGeneralView ? (
              <div className="general-view">
                {/* STICKY MENU NGANG */}
                <div className="horizontal-sticky-menu">
                  <div className="menu-container">
                    <button className={activeTab === 'danh-muc' ? 'active' : ''} onClick={() => handleMenuClick('danh-muc')}>DANH MỤC SẢN PHẨM</button>
                    <button className={activeTab === 'tim-kiem-hang-dau' ? 'active' : ''} onClick={() => handleMenuClick('tim-kiem-hang-dau')}>TÌM KIẾM HÀNG ĐẦU</button>
                    <button className={activeTab === 'ban-chay' ? 'active' : ''} onClick={() => handleMenuClick('ban-chay')}>SẢN PHẨM NỔI BẬT</button>
                    <button className={activeTab === 'goi-y' ? 'active-recommend' : ''} onClick={() => handleMenuClick('goi-y')} style={{ fontWeight: 'bold' }}>✨ GỢI Ý SẢN PHẨM</button>
                  </div>
                </div>

                {/* PHẦN 1: DANH MỤC SẢN PHẨM */}
                <section id="danh-muc" className="alnatura-section bg-light">
                  <h2 className="section-title">DANH MỤC SẢN PHẨM</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
                    {categories.map(cat => (
                      <Link
                        to={`/category/${cat.id}`}
                        key={cat.id}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '15px',
                          padding: '10px 15px', backgroundColor: '#fff',
                          borderRadius: '50px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                          textDecoration: 'none', color: '#333', border: '1px solid #f0f0f0'
                        }}
                      >
                        <div style={{
                          width: '45px', height: '45px', borderRadius: '50%',
                          backgroundColor: '#f5f5f5', display: 'flex',
                          alignItems: 'center', justifyContent: 'center', fontSize: '22px'
                        }}>
                          {getCategoryIcon(cat.name)}
                        </div>
                        <span style={{ fontWeight: '600', fontSize: '15px', color: '#444' }}>
                          {cat.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>

                {/* PHẦN 2: TÌM KIẾM HÀNG ĐẦU */}
                <section id="tim-kiem-hang-dau" className="alnatura-section">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 className="section-title" style={{ color: '#8b133b', margin: 0 }}>Xu hướng tìm kiếm hàng đầu</h2>
                    <Link to="/products/top-searches" style={{ color: '#8b133b', textDecoration: 'none', fontWeight: '500', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      Xem tất cả &rarr;
                    </Link>
                  </div>
                  <div className="alnatura-organic-grid-4-col">
                    {topSearches.slice(0, 4).map((product, index) => (
                      <Link to={`/product/${product.id}`} key={product.id} className="alnatura-organic-card">
                        <div className="organic-thumb-frame">
                          <span className="organic-badge-new" style={{ backgroundColor: '#e74c3c' }}>
                            Top {index + 1}
                          </span>
                          <img src={product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : "https://placehold.co/80"} alt={product.name} className="organic-main-img" />
                        </div>
                        <div className="organic-card-info">
                          <h3 className="organic-card-title">{product.name}</h3>
                          <p className="organic-card-price">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>

                {/* PHẦN 3: SẢN PHẨM NỔI BẬT */}
                <section id="ban-chay" className="alnatura-section bg-light">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 className="section-title" style={{ color: '#658d1b', margin: 0 }}>Sản phẩm nổi bật của tháng</h2>
                    <Link to="/products/best-sellers" style={{ color: '#658d1b', textDecoration: 'none', fontWeight: '500', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      Xem tất cả &rarr;
                    </Link>
                  </div>
                  <div className="alnatura-organic-grid-4-col">
                    {bestSellers.slice(0, 8).map(product => (
                      <Link to={`/product/${product.id}`} key={product.id} className="alnatura-organic-card">
                        <div className="organic-thumb-frame">
                          <img src={product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : "https://placehold.co/80"} alt={product.name} className="organic-main-img" />
                        </div>
                        <div className="organic-card-info">
                          <h3 className="organic-card-title">{product.name}</h3>
                          <p className="organic-card-price">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>

                {/* PHẦN 4: GỢI Ý SẢN PHẨM */}
                <section id="goi-y" className="alnatura-section">
                  <h2 className="section-title" style={{ color: '#2e7d32' }}>✨ Thực phẩm dành riêng cho bạn</h2>
                  <div className="alnatura-organic-grid-4-col">
                    {recommendedProducts.length > 0 ? (
                      recommendedProducts.map(product => (
                        <Link to={`/product/${product.id}`} key={product.id} className="alnatura-organic-card">
                          <div className="organic-thumb-frame">
                            <img src={product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : "https://placehold.co/80"} alt={product.name} className="organic-main-img" />
                          </div>
                          <div className="organic-card-info">
                            <h3 className="organic-card-title">{product.name}</h3>
                            <p className="organic-card-price">
                              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                            </p>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '50px', color: '#888', fontStyle: 'italic' }}>
                        Hệ thống đang nghiên cứu sở thích của bạn. Hãy xem thử vài sản phẩm nông sản nhé!
                      </div>
                    )}
                  </div>
                </section>
              </div>
            ) : (
              /* GIAO DIỆN TRANG DANH MỤC CỤ THỂ HOẶC TRANG XEM TẤT CẢ */
              <div className="specific-category-view">
                <div className="category-header-bar">
                  <h2>{categoryName}</h2>
                  <div className="sort-filter-box">
                    <Filter size={18} color="#658d1b" />
                    <select
                      className="sort-select"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                    >
                      <option value="default">Sắp xếp: Mặc định</option>
                      <option value="asc">Giá: Thấp đến Cao</option>
                      <option value="desc">Giá: Cao đến Thấp</option>
                    </select>
                  </div>
                </div>

                <p className="product-count">{categoryProducts.length} Sản phẩm</p>

                {categoryProducts.length > 0 ? (
                  <div className="alnatura-organic-grid-4-col">
                    {getSortedProducts().map(product => (
                      <Link to={`/product/${product.id}`} key={product.id} className="alnatura-organic-card">
                        <div className="organic-thumb-frame">
                          <img src={product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : "https://placehold.co/80"} alt={product.name} className="organic-main-img" />
                        </div>
                        <div className="organic-card-info">
                          <h3 className="organic-card-title">{product.name}</h3>
                          <p className="organic-card-price">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '50px' }}>
                    <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#666' }}>Mặt hàng này hiện tại đang cháy hàng!</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      <FloatingNavbar onHomeClick={handleLogoClick} onUserClick={handleUserClick} />
      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onMenuLeave={() => setIsMenuOpen(false)} />
      <Footer />
    </div>
  );
};

export default ProductListPage;