// frontend/src/pages/customer/CheckoutPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MapPin, X } from 'lucide-react';
import { getCart, placeOrder, getMyAddresses } from '../../services/authService'; // API của cậu
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import AddressBook from '../../components/AddressBook';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedIds = location.state?.selectedItems || [];

  const [cart, setCart] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(true);

  // State cho quản lý địa chỉ nhận hàng
  const [addressList, setAddressList] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  // State quản lý việc bấm áp dụng Voucher Freeship
  const [isFreeshipApplied, setIsFreeshipApplied] = useState(false);

  // Tải dữ liệu từ giỏ hàng và danh sách địa chỉ của user
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Lấy giỏ hàng và lọc theo các item được chọn thanh toán
        const cartData = await getCart();
        if (selectedIds.length > 0) {
          cartData.items = cartData.items.filter(item => selectedIds.includes(item.id));
        }
        setCart(cartData);

        // 2. Lấy danh sách địa chỉ nhận hàng
        const addresses = await getMyAddresses();
        setAddressList(addresses);

        // Chọn địa chỉ mặc định (hoặc địa chỉ đầu tiên trong danh sách)
        const defaultAddr = addresses.find(a => a.isDefault) || addresses[0];
        setDeliveryAddress(defaultAddr);

      } catch (error) {
        console.error("Lỗi tải dữ liệu checkout:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedIds]);

  const handleSelectAddress = (addr) => {
    setDeliveryAddress(addr);
    setShowAddressModal(false);
  };

  // --- 👑 HỆ THỐNG LOGIC KIỂM TRA GÓI VIP & TÍNH TOÁN VOUCHER ---

  // 1. Tính tổng tiền hàng (chưa gồm phí vận chuyển)
  const totalAmount = cart ? cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0) : 0;

  // 2. CHECK CỜ VIP (Quét diện rộng: Check cả type và text trong tên để tránh sót dữ liệu từ API)
  const hasVipPackage = cart?.items.some(item =>
    item.productType === 'VIP_PACKAGE' ||
    item.productName?.toLowerCase().includes('gói thành viên') ||
    item.productName?.toLowerCase().includes('vip')
  ) || false;

  // 3. TỰ ĐỘNG ÉP PHƯƠNG THỨC THANH TOÁN SANG VNPAY NẾU GIỎ HÀNG CÓ GÓI VIP
  useEffect(() => {
    if (hasVipPackage) {
      setPaymentMethod('VNPAY');
    }
  }, [hasVipPackage]);

  // 4. Kiểm tra điều kiện mốc đơn hàng >= 500k để được Freeship
  const targetFreeship = 500000;
  const missingAmountForFreeship = targetFreeship - totalAmount;
  const isEligibleForFreeship = totalAmount >= targetFreeship;

  // Nếu khách sửa giỏ hàng ở trang trước khiến tổng tiền tụt dưới 500k -> Tự động nhả Voucher
  useEffect(() => {
    if (!isEligibleForFreeship) {
      setIsFreeshipApplied(false);
    }
  }, [isEligibleForFreeship]);

  // 5. Tính toán chi phí vận chuyển chính thức
  // Mặc định phí giao hàng là 16.500 ₫. Sẽ bằng 0 nếu đơn dính Gói VIP HOẶC đủ ĐK và đã bấm áp mã
  let shippingFee = 16500;
  if (hasVipPackage || (isEligibleForFreeship && isFreeshipApplied)) {
    shippingFee = 0;
  }

  const finalTotal = totalAmount + shippingFee;

  // --- KẾT THÚC VÙNG LOGIC TÍNH TOÁN ---

  // HÀM XỬ LÝ ĐẶT HÀNG / THANH TOÁN VN_PAY
  const handlePlaceOrder = async () => {
    if (selectedIds.length === 0) {
      alert("Lỗi: Không tìm thấy sản phẩm để thanh toán.");
      return;
    }
    if (!deliveryAddress) {
      alert("Vui lòng chọn địa chỉ nhận hàng!");
      return;
    }

    if (paymentMethod === 'COD') {
      try {
        await placeOrder('COD', selectedIds, deliveryAddress.id);
        alert("Đặt hàng thành công! Đơn hàng đã được lưu vào lịch sử.");
        navigate('/member?tab=orders');
      } catch (error) {
        console.error(error);
        alert("Lỗi đặt hàng: " + error.message);
      }
    } else if (paymentMethod === 'VNPAY') {
      try {
        // Lưu thông tin tạm vào localStorage để bốc lại dữ liệu khi VNPay quay về thành công
        localStorage.setItem('pendingCheckoutItems', JSON.stringify(selectedIds));
        localStorage.setItem('pendingAddressId', deliveryAddress.id);
        if (hasVipPackage) {
          localStorage.setItem('justBoughtVip', 'true'); // Cắm cờ VIP
        } else {
          localStorage.removeItem('justBoughtVip'); // Mua đồ thường thì xóa cờ
        }

        const response = await fetch(`http://localhost:8080/api/v1/payment/create_payment?amount=${Math.round(finalTotal)}`);
        const data = await response.json();

        if (data.paymentUrl) {
          window.location.href = data.paymentUrl;
        } else {
          alert("Lỗi: Không nhận được link thanh toán");
        }
      } catch (error) {
        alert("Lỗi tạo thanh toán VNPay: " + error.message);
      }
    }
  };

  if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>Đang tải thông tin đơn hàng...</div>;

  return (
    <div className="checkout-page">
      <Header variant="solid" onMenuEnter={() => { }} onLogoClick={() => navigate('/')} />

      <div className="checkout-container">
        <div className="checkout-title">Thanh Toán</div>

        {/* 1. Khu vực Địa chỉ nhận hàng */}
        <div className="checkout-section">
          <div className="address-header">
            <MapPin size={20} /> Địa Chỉ Nhận Hàng
          </div>

          {deliveryAddress ? (
            <div className="address-content">
              <span className="address-name">{deliveryAddress.fullName}</span>
              <span className="address-phone">{deliveryAddress.phoneNumber}</span>
              <span className="address-detail">
                {deliveryAddress.streetAddress}, {deliveryAddress.ward}, {deliveryAddress.district}, {deliveryAddress.city}
              </span>
              {deliveryAddress.isDefault && <span className="badge-default-mini">Mặc định</span>}
              <span className="address-change-btn" onClick={() => setShowAddressModal(true)}>Thay Đổi</span>
            </div>
          ) : (
            <div className="address-content">
              <span className="address-detail" style={{ color: '#8c8c8c' }}>Bạn chưa có địa chỉ nhận hàng trên hệ thống.</span>
              <button className="address-change-btn" onClick={() => setShowAddressModal(true)}>+ Thêm Địa Chỉ</button>
            </div>
          )}
        </div>

        {/* 2. Danh sách sản phẩm thanh toán */}
        <div className="checkout-section">
          <table className="checkout-product-list">
            <thead className="checkout-product-header">
              <tr>
                <th style={{ width: '50%' }}>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th style={{ textAlign: 'right' }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {cart && cart.items.map(item => (
                <tr key={item.id} className="checkout-product-row">
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <img src={item.productImageUrl || 'https://placehold.co/60'} alt="" className="checkout-product-img" />
                      <div className="checkout-product-name">
                        {item.productName}
                        {item.color && item.size && (
                          <span className="checkout-product-variant">Loại: {item.color}, {item.size}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>{item.price.toLocaleString()} ₫</td>
                  <td>{item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>{(item.price * item.quantity).toLocaleString()} ₫</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 3. Lựa chọn Phương thức thanh toán (Đã tối ưu chặn COD nếu mua gói VIP) */}
        <div className="checkout-section">
          <div className="address-header" style={{ color: '#333', marginBottom: '15px' }}>Phương thức thanh toán</div>

          {hasVipPackage && (
            <div style={{ color: '#d9363e', marginBottom: '15px', fontSize: '13px', fontStyle: 'italic', backgroundColor: '#fff2f0', padding: '12px', border: '1px solid #ffccc7', borderRadius: '6px' }}>
              🚨 Hệ thống phát hiện trong giỏ hàng có chứa <strong>Gói Thành Viên VIP</strong>. Để kích hoạt ngay lập tức các quyền lợi cá nhân hóa thực đơn, vui lòng thanh toán trực tuyến qua cổng VNPay (COD bị vô hiệu hóa).
            </div>
          )}

          <div className="payment-methods">
            <button
              className={`payment-method-btn ${paymentMethod === 'COD' ? 'active' : ''} ${hasVipPackage ? 'disabled' : ''}`}
              onClick={() => { if (!hasVipPackage) setPaymentMethod('COD'); }}
              disabled={hasVipPackage}
              style={hasVipPackage ? { opacity: 0.4, cursor: 'not-allowed', backgroundColor: '#f5f5f5', color: '#a8a8a8', border: '1px solid #d9d9d9' } : {}}
            >
              Thanh toán khi nhận hàng (COD)
            </button>
            <button
              className={`payment-method-btn ${paymentMethod === 'VNPAY' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('VNPAY')}
            >
              Ví VNPAY / Thẻ ATM / QR Code Online
            </button>
          </div>
        </div>

        {/* 4. KHU VỰC VOUCHER FREESHIP TÂM LÝ CHIẾN (CHÈN MỚI) */}
        <div className="checkout-section" style={{ border: '1px dashed #52c41a', backgroundColor: '#f6ffed', padding: '20px', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span style={{ fontSize: '30px' }}>🎟️</span>
              <div>
                <h4 style={{ margin: 0, color: '#237804', fontSize: '16px', fontWeight: 'bold' }}>Mã Miễn Phí Vận Chuyển Toàn Quốc</h4>
                <p style={{ margin: 0, fontSize: '13px', color: '#595959' }}>Áp dụng giảm 16.500đ chi phí vận chuyển cho hóa đơn từ 500k trở lên</p>
              </div>
            </div>

            {hasVipPackage ? (
              <button disabled style={{ backgroundColor: '#faad14', color: '#000', border: 'none', padding: '8px 16px', borderRadius: '4px', fontWeight: 'bold', cursor: 'not-allowed' }}>
                Đặc quyền VIP (Freeship)
              </button>
            ) : isEligibleForFreeship ? (
              <button
                onClick={() => setIsFreeshipApplied(!isFreeshipApplied)}
                style={{
                  backgroundColor: isFreeshipApplied ? '#f5222d' : '#52c41a',
                  color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', transition: '0.3s'
                }}
              >
                {isFreeshipApplied ? 'Bỏ chọn' : 'Áp Dụng Mã'}
              </button>
            ) : (
              <button disabled style={{ backgroundColor: '#d9d9d9', color: '#8c8c8c', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'not-allowed' }}>
                Chưa đủ ĐK
              </button>
            )}
          </div>

          {/* Dòng chữ chèo kéo tâm lý khách hàng mua thêm để đạt mốc */}
          {!isEligibleForFreeship && !hasVipPackage && (
            <div style={{ marginTop: '12px', fontSize: '13.5px', color: '#d9363e', paddingTop: '10px', borderTop: '1px dashed #b7eb8f', fontWeight: '500' }}>
              🔥 Cố lên! Bạn chỉ cần mua thêm <strong>{missingAmountForFreeship.toLocaleString()} ₫</strong> tiền hàng nữa để được áp mã FREESHIP này!
            </div>
          )}
        </div>

        {/* 5. Khối Tổng kết tiền đơn hàng & Nút bấm Đặt hàng */}
        <div className="checkout-section checkout-summary">
          <div className="checkout-row">
            <span>Tổng tiền hàng</span>
            <span>{totalAmount.toLocaleString()} ₫</span>
          </div>
          <div className="checkout-row">
            <span>Phí vận chuyển</span>
            <span>
              {shippingFee === 0 ? (
                <span style={{ color: '#52c41a', fontWeight: 'bold' }}>Miễn phí vận chuyển</span>
              ) : (
                `${shippingFee.toLocaleString()} ₫`
              )}
            </span>
          </div>
          <div className="checkout-row total">
            <span>Tổng thanh toán</span>
            <span className="checkout-total-price">{finalTotal.toLocaleString()} ₫</span>
          </div>

          <button className="checkout-btn" onClick={handlePlaceOrder}>
            Xác nhận đặt hàng
          </button>
        </div>
      </div>

      <Footer />

      {/* COMPONENT MODAL POPUP CHỌN ĐỊA CHỈ NHẬN HÀNG */}
      {showAddressModal && (
        <div className="modal-overlay-fixed">
          <div className="modal-content-address">
            <div className="modal-header">
              <h3>Địa Chỉ Của Tôi</h3>
              <button onClick={() => setShowAddressModal(false)}><X /></button>
            </div>
            <div className="modal-body">
              <AddressBook onSelect={handleSelectAddress} />
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowAddressModal(false)}>Hủy bỏ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;