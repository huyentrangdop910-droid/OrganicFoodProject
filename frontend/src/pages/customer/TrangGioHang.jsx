import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Minus } from 'lucide-react';
import { getCart, deleteCartItem, updateCartItemQuantity } from '../../services/authService';

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import DieuHuongNoi from '../../components/DieuHuongNoi';

import './TrangGioHang.css';

// --- HÀM TRỢ GIÚP ---
const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};
const calculateTotal = (items) => {
  return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
};

// ===== Component Dòng Sản phẩm Thực phẩm Hữu cơ =====
const CartItemRow = ({ item, onUpdate, onDelete, onToggle, isSelected }) => {
  const lineTotal = item.price * item.quantity;

  const handleUpdate = (change) => {
    onUpdate(item.id, change);
  };

  const handleDelete = () => {
    if (window.confirm(`Bạn có chắc muốn xóa [${item.productName}] khỏi giỏ hàng?`)) {
      onDelete(item.id);
    }
  };

  return (
    <tr className="cart-item-row">
      <td>
        <input
          type="checkbox"
          className="cart-item-checkbox"
          checked={isSelected}
          onChange={() => onToggle(item.id)}
        />
      </td>

      <td>
        <div className="cart-item-info">
          {/* Sửa link ảnh fallback nếu lỗi */}
          <img src={item.productImageUrl || 'https://placehold.co/80'} alt={item.productName} className="cart-item-image" />
          <div className="cart-item-details">
            <Link to={`/product/${item.productId}`} className="cart-item-name" style={{ color: '#2e7d32', fontWeight: '600' }}>
              {item.productName}
            </Link>

            {/* ĐÃ SỬA: Hiển thị Đơn vị tính hoặc Khối lượng thực phẩm thay cho Size/Color */}
            <div className="cart-item-meta" style={{ fontSize: '13px', color: '#666', marginTop: '5px' }}>
              <span style={{ background: '#e8f5e9', padding: '2px 6px', borderRadius: '4px', color: '#2e7d32' }}>
                {item.unit || '1Kg'}
              </span>
              {item.origin && <span style={{ marginLeft: '10px' }}>Xuất xứ: {item.origin}</span>}
            </div>
          </div>
        </div>
      </td>

      <td>
        <span className="cart-item-price" style={{ fontWeight: '500' }}>{formatPrice(item.price)}</span>
      </td>

      <td>
        <div className="cart-quantity-selector">
          <button onClick={() => handleUpdate(-1)}><Minus size={14} /></button>
          <span>{item.quantity}</span>
          <button onClick={() => handleUpdate(1)}><Plus size={14} /></button>
        </div>
      </td>

      <td>
        <span className="cart-item-total" style={{ color: '#d90429', fontWeight: 'bold' }}>{formatPrice(lineTotal)}</span>
      </td>

      <td>
        <span className="cart-item-delete" onClick={handleDelete} style={{ color: '#ef4444', cursor: 'pointer', fontWeight: '500' }}>Xóa</span>
      </td>
    </tr>
  );
};


// ===== Component Trang Giỏ Hàng Chính =====
const TrangGioHang = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('userToken') || localStorage.getItem('accessToken');
    if (token) {
      setIsAuthenticated(true);
      fetchCart();
    } else {
      navigate('/auth'); // Đẩy về trang đăng nhập nếu chưa có token
    }
  }, [navigate]);

  // --- GỌI API ---
  const fetchCart = async () => {
    try {
      setLoading(true);
      const cartData = await getCart();
      setCart(cartData);
      setSelectedItems(cartData.items.map(item => item.id));
    } catch (error) {
      console.error("Lỗi khi lấy giỏ hàng:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (itemId) => {
    try {
      await deleteCartItem(itemId);
      setSelectedItems(prev => prev.filter(id => id !== itemId));
      fetchCart();
    } catch (error) {
      alert(`Lỗi khi xóa: ${error.message}`);
    }
  };

  const updateQuantity = async (itemId, change) => {
    try {
      await updateCartItemQuantity(itemId, change);
      fetchCart();
    } catch (error) {
      alert(`Lỗi khi cập nhật: ${error.message}`);
    }
  };

  // --- XỬ LÝ CHECKBOX ---
  const handleToggleSelectItem = (itemId) => {
    setSelectedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedItems.length === cart.items.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(cart.items.map(item => item.id));
    }
  };

  const handleLogoClick = () => navigate('/');
  const handleUserClick = () => {
    if (isAuthenticated) navigate('/member');
    else navigate('/auth');
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px', color: '#2e7d32', fontWeight: 'bold' }}>Đang nạp thực phẩm...</div>;
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="cart-page">
        <Header variant="solid" onLogoClick={handleLogoClick} />
        <main className="cart-page-main" style={{ textAlign: 'center', padding: '100px 20px' }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>🛒</div>
          <h2 style={{ color: '#333' }}>Giỏ hàng của bạn đang trống!</h2>
          <p style={{ color: '#888', marginBottom: '30px' }}>Hãy thêm các thực phẩm tươi sạch và quay lại nhé.</p>
          <Link to="/products" style={{ background: '#2e7d32', color: 'white', padding: '12px 30px', textDecoration: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
            ĐI CHỢ NGAY
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  // --- TÍNH TOÁN ---
  const selectedProducts = cart.items.filter(item => selectedItems.includes(item.id));
  const totalAmount = calculateTotal(selectedProducts);
  const isAllSelected = cart.items.length > 0 && selectedItems.length === cart.items.length;

  return (
    <div className="cart-page">
      <Header variant="solid" onLogoClick={handleLogoClick} />

      <main className="cart-page-main">
        <h1 className="cart-title" style={{ color: '#2e7d32', textTransform: 'uppercase' }}>Giỏ Thực Phẩm Của Bạn</h1>

        <div style={{ overflowX: 'auto', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <table className="cart-table">
            <thead className="cart-table-header" style={{ background: '#f8f9fa' }}>
              <tr>
                <th style={{ width: '5%' }}>
                  <input
                    type="checkbox"
                    className="cart-item-checkbox"
                    checked={isAllSelected}
                    onChange={handleToggleSelectAll}
                  />
                </th>
                <th style={{ width: '40%' }}>Sản phẩm Thực phẩm</th>
                <th style={{ width: '15%' }}>Đơn giá</th>
                <th style={{ width: '15%' }}>Số lượng</th>
                <th style={{ width: '15%' }}>Thành Tiền</th>
                <th style={{ width: '10%' }}>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {cart.items.map(item => (
                <CartItemRow
                  key={item.id}
                  item={item}
                  onUpdate={updateQuantity}
                  onDelete={deleteItem}
                  onToggle={handleToggleSelectItem}
                  isSelected={selectedItems.includes(item.id)}
                />
              ))}
            </tbody>
          </table>
        </div>

        <div className="cart-summary" style={{ marginTop: '30px', background: '#f8f9fa', padding: '30px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <div className="cart-summary-total" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <span style={{ fontSize: '18px', color: '#555' }}>Tổng cộng ({selectedProducts.length} sản phẩm):</span>
            <span className="total-amount" style={{ fontSize: '28px', color: '#d90429', fontWeight: 'bold' }}>{formatPrice(totalAmount)}</span>
          </div>

          <button
            className="cart-checkout-button"
            style={{ width: '100%', background: '#2e7d32', color: 'white', padding: '16px', border: 'none', borderRadius: '8px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer', transition: '0.3s' }}
            onClick={() => {
              if (selectedItems.length === 0) {
                alert("Vui lòng tích chọn ít nhất 1 mặt hàng để đem ra quầy thanh toán!");
              } else {
                navigate('/checkout', { state: { selectedItems: selectedItems } });
              }
            }}
          >
            ĐẶT HÀNG & THANH TOÁN
          </button>
        </div>

      </main>

      <DieuHuongNoi onUserClick={handleUserClick} />
      <Footer />
    </div>
  );
};

export default TrangGioHang;