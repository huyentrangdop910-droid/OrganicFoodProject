

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './AuthPage.css';
import { register, login, getUserProfile, sendResetPin, resetPassword } from '../../services/authService';

const AuthPage = () => {
  // viewState: 'LOGIN', 'REGISTER', 'FORGOT_EMAIL', 'FORGOT_PIN'
  const [viewState, setViewState] = useState('LOGIN');
  const navigate = useNavigate();
  // TỰ ĐỘNG DỌN DẸP: Cứ vào trang Login là xóa sạch token cũ
  useEffect(() => {
    localStorage.clear();
  }, []);

  // Lưu tạm email khi lấy lại mật khẩu
  const [resetEmail, setResetEmail] = useState('');

  // ================= XỬ LÝ ĐĂNG NHẬP =================
  const handleLogin = async (e) => {
    e.preventDefault();
    const email = e.target.elements['login-email'].value;
    const password = e.target.elements['login-password'].value;

    try {
      await login(email, password);
      await getUserProfile();
      alert('Đăng nhập thành công!');
      navigate('/');
      window.location.reload();
    } catch (error) {
      alert(`Đăng nhập thất bại: Vui lòng kiểm tra lại Email hoặc Mật khẩu!`);
    }
  };

  // ================= XỬ LÝ ĐĂNG KÝ =================
  const handleRegister = async (e) => {
    e.preventDefault();
    const fullName = e.target.elements['reg-fullname'].value;
    const email = e.target.elements['reg-email'].value;
    const password = e.target.elements['reg-password'].value;
    const phone = e.target.elements['reg-phone'].value;
    const address = e.target.elements['reg-address'].value || '';


    // 1. KIỂM TRA ĐỊNH DẠNG EMAIL & ĐỘ MẠNH MẬT KHẨU
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert("Định dạng Email không hợp lệ!");
      return;
    }

    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passRegex.test(password)) {
      alert("Mật khẩu yếu! Vui lòng nhập ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số.");
      return;
    }

    // 2. GỌI API NẾU MỌI THỨ HỢP LỆ
    try {
      await register({ fullName, email, password, phone, address });
      alert('Đăng ký thành công! Vui lòng đăng nhập.');
      setViewState('LOGIN');
    } catch (error) {
      alert(`Đăng ký thất bại: ${error.message}`);
    }
  };

  // ================= XỬ LÝ QUÊN MẬT KHẨU =================
  const handleSendPin = async (e) => {
    e.preventDefault();
    const email = e.target.elements['forgot-email'].value;
    try {
      alert("Đang gửi mã PIN đến email của bạn, vui lòng đợi giây lát...");
      await sendResetPin(email);
      setResetEmail(email); // Lưu lại email để dùng cho bước sau
      setViewState('FORGOT_PIN'); // Chuyển sang bước nhập PIN
    } catch (error) {
      alert(error.message);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const pin = e.target.elements['reset-pin'].value;
    const newPassword = e.target.elements['reset-new-password'].value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert("Định dạng Email không hợp lệ!");
      return;
    }

    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
    if (!passRegex.test(password)) {
      alert("Mật khẩu yếu! Vui lòng nhập ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số.");
      return;
    }
    try {
      await resetPassword(resetEmail, pin, newPassword);
      alert('Đổi mật khẩu thành công! Vui lòng đăng nhập lại.');
      setViewState('LOGIN');
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="auth-page-split">
      {/* ================= CỘT TRÁI: FORM NHẬP LIỆU ================= */}
      <div className="auth-left-panel">
        <div className="auth-logo-container">
          <Link to="/" className="auth-logo-text">ORGANIC FOOD</Link>
        </div>

        {/* --- FORM ĐĂNG NHẬP --- */}
        {viewState === 'LOGIN' && (
          <div className="auth-form-wrapper">
            <h1 className="auth-heading">Tôi đã có tài khoản</h1>
            <form className="auth-form" onSubmit={handleLogin}>
              <div className="input-group">
                <label htmlFor="login-email">Địa chỉ Email</label>
                <input id="login-email" type="email" placeholder="email@domain.com" required />
              </div>
              <div className="input-group">
                <label htmlFor="login-password">Mật khẩu</label>
                <input id="login-password" type="password" placeholder="••••••••" required />
              </div>
              <div className="auth-actions">
                <button type="submit" className="btn-primary">Đăng nhập</button>
                <p className="forgot-password" onClick={() => setViewState('FORGOT_EMAIL')}>
                  Quên mật khẩu?
                </p>
              </div>
            </form>
          </div>
        )}

        {/* --- FORM ĐĂNG KÝ --- */}
        {viewState === 'REGISTER' && (
          <div className="auth-form-wrapper">
            <h1 className="auth-heading">Đăng ký tài khoản</h1>
            <form className="auth-form" onSubmit={handleRegister}>
              <div className="input-group">
                <label htmlFor="reg-fullname">Họ và tên *</label>
                <input id="reg-fullname" type="text" placeholder="Nhập họ và tên" required />
              </div>
              <div className="input-group">
                <label htmlFor="reg-email">Email *</label>
                <input id="reg-email" type="email" placeholder="email@domain.com" required />
              </div>
              <div className="input-group">
                <label htmlFor="reg-password">Mật khẩu *</label>
                <input id="reg-password" type="password" placeholder="Tạo mật khẩu" required />
              </div>
              <div className="input-group">
                <label htmlFor="reg-phone">Số điện thoại *</label>
                <input id="reg-phone" type="text" placeholder="Nhập số điện thoại" required />
              </div>
              <div className="input-group">
                <label htmlFor="reg-address">Địa chỉ</label>
                <input id="reg-address" type="text" placeholder="Địa chỉ giao hàng" />
              </div>
              <div className="auth-actions">
                <button type="submit" className="btn-primary">Tạo tài khoản</button>
              </div>
            </form>
          </div>
        )}

        {/* --- FORM YÊU CẦU QUÊN MẬT KHẨU (NHẬP EMAIL) --- */}
        {viewState === 'FORGOT_EMAIL' && (
          <div className="auth-form-wrapper">
            <h1 className="auth-heading">Khôi phục mật khẩu</h1>
            <form className="auth-form" onSubmit={handleSendPin}>
              <p style={{ color: '#555', marginBottom: '20px', fontSize: '15px' }}>
                Vui lòng nhập địa chỉ email của bạn. Chúng tôi sẽ gửi một mã PIN gồm 6 chữ số để đặt lại mật khẩu.
              </p>
              <div className="input-group">
                <label htmlFor="forgot-email">Địa chỉ Email</label>
                <input id="forgot-email" type="email" placeholder="email@domain.com" required />
              </div>
              <div className="auth-actions">
                <button type="submit" className="btn-primary">Gửi mã PIN</button>
                <p className="forgot-password" onClick={() => setViewState('LOGIN')}>
                  Quay lại Đăng nhập
                </p>
              </div>
            </form>
          </div>
        )}

        {/* --- FORM NHẬP MÃ PIN & ĐỔI MẬT KHẨU MỚI --- */}
        {viewState === 'FORGOT_PIN' && (
          <div className="auth-form-wrapper">
            <h1 className="auth-heading">Tạo mật khẩu mới</h1>
            <form className="auth-form" onSubmit={handleResetPassword}>
              <p style={{ color: '#555', marginBottom: '20px', fontSize: '15px' }}>
                Mã PIN đã được gửi tới <b>{resetEmail}</b>. Vui lòng kiểm tra hòm thư của bạn.
              </p>
              <div className="input-group">
                <label htmlFor="reset-pin">Mã PIN (6 số)</label>
                <input id="reset-pin" type="text" placeholder="Ví dụ: 123456" maxLength="6" required />
              </div>
              <div className="input-group">
                <label htmlFor="reset-new-password">Mật khẩu mới</label>
                <input id="reset-new-password" type="password" placeholder="Nhập mật khẩu mới" required />
              </div>
              <div className="auth-actions">
                <button type="submit" className="btn-primary">Xác nhận đổi mật khẩu</button>
                <p className="forgot-password" onClick={() => setViewState('LOGIN')}>
                  Hủy và Quay lại Đăng nhập
                </p>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* ================= CỘT PHẢI: BANNER THÔNG ĐIỆP ================= */}
      <div className="auth-right-panel">
        {(viewState === 'LOGIN' || viewState === 'FORGOT_EMAIL' || viewState === 'FORGOT_PIN') ? (
          <div className="auth-promo-content">
            <h2 className="promo-heading">Tôi là khách hàng mới</h2>
            <p className="promo-text">Khám phá nguồn thực phẩm hữu cơ tươi sạch, an toàn cho sức khỏe gia đình bạn mỗi ngày.</p>
            <p className="promo-text">Đăng ký ngay để nhận ưu đãi cho đơn hàng đầu tiên!</p>
            <button onClick={() => setViewState('REGISTER')} className="btn-secondary">
              Đăng ký ngay
            </button>
          </div>
        ) : (
          <div className="auth-promo-content">
            <h2 className="promo-heading">Tôi đã có tài khoản</h2>
            <p className="promo-text">Chào mừng bạn quay trở lại với thế giới thực phẩm sạch!</p>
            <p className="promo-text">Hãy đăng nhập ngay để tiếp tục mua sắm.</p>
            <button onClick={() => setViewState('LOGIN')} className="btn-secondary">
              Quay lại Đăng nhập
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthPage;