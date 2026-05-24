import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import HomePage from './pages/customer/HomePage';
import MemberPage from './pages/customer/MemberPage.jsx';
import AuthPage from './pages/customer/AuthPage.jsx';
import TrangDSSP from './pages/customer/TrangDSSP.jsx';
import TrangChiTietSanPham from './pages/customer/TrangChiTietSanPham';
import TrangTimKiem from './pages/customer/TrangTimKiem';
import TrangGioHang from './pages/customer/TrangGioHang';
import TrangVietDanhGia from './pages/customer/TrangVietDanhGia';
import CheckoutPage from './pages/customer/CheckoutPage';
import PaymentResultPage from './pages/customer/PaymentResultPage';
import TrangGoiYNauAn from './pages/customer/TrangGoiYNauAn.jsx';
import VipPackagesPage from './pages/customer/VipPackagesPage.jsx';
// Import File Dùng Chung mới tạo
import EmployeeLoginPage from './pages/admin/EmployeeLoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import StaffDashboard from './pages/staff/StaffDashboard';
import SocialProofToast from './components/SocialProofToast';

function App() {
  const location = useLocation(); // Lấy đường dẫn hiện tại

  // Danh sách các trang KHÔNG muốn hiện Popup thông báo
  const hiddenRoutes = [
    '/checkout',
    '/payment-result',
    '/login',
    '/register',
    '/auth',
    '/admin',
    '/staff',
    '/admin/dashboard',
    '/staff/dashboard'
  ];

  // Nếu đường dẫn hiện tại không nằm trong danh sách ẩn, thì cho phép hiện
  const showToast = !hiddenRoutes.includes(location.pathname);
  return (
    <>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/member" element={<MemberPage />} />
        <Route path="/auth" element={<AuthPage />} />

        {/* 🔥 THÊM: Route cho trang "Tất cả sản phẩm" (Hiện giao diện tổng hợp kiểu Alnatura) */}
        <Route path="/products" element={<TrangDSSP />} />
        <Route path="/category/all" element={<TrangDSSP />} />

        {/* Route cho danh mục cụ thể (Bấm từ menu góc trái) */}
        <Route path="/category/:categoryId" element={<TrangDSSP />} />

        <Route path="/product/:productId" element={<TrangChiTietSanPham />} />
        <Route path="/search" element={<TrangTimKiem />} />
        <Route path="/cart" element={<TrangGioHang />} />
        <Route path="/write-review/:productId" element={<TrangVietDanhGia />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/payment-result" element={<PaymentResultPage />} />

        {/* Cả 2 đường dẫn giờ cùng trỏ về 1 Component Login */}
        <Route path="/admin" element={<EmployeeLoginPage />} />
        <Route path="/staff" element={<EmployeeLoginPage />} />
        <Route path="/ai-cooking" element={<TrangGoiYNauAn />} />
        <Route path="/vip-packages" element={<VipPackagesPage />} />
        <Route path="/products/top-searches" element={<TrangDSSP />} />
        <Route path="/products/best-sellers" element={<TrangDSSP />} />

        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/staff/dashboard" element={<StaffDashboard />} />
      </Routes>
      {/* Hiển thị Popup ở ngoài cùng, tự động trôi nổi trên mọi trang */}
      {showToast && <SocialProofToast />}
    </>
  );
}

export default App;