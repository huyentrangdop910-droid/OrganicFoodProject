import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { login, getUserProfile } from '../../services/authService';
import './EmployeeLoginPage.css';

const EmployeeLoginPage = () => {
    const navigate = useNavigate();
    // TỰ ĐỘNG DỌN DẸP: Cứ vào trang Login là xóa sạch token cũ
    useEffect(() => {
        localStorage.clear();
    }, []);
    const location = useLocation(); // Dùng để biết đang ở /admin hay /staff

    // SỬA: Đổi username thành email
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    // Tiêu đề động tùy theo đường dẫn
    const portalName = location.pathname.includes('admin') ? 'Quản Trị Viên' : 'Nhân Viên';

    // Hàm Validate Form
    // Hàm Validate Form Đăng nhập (Chỉ check rỗng)
    const validateForm = () => {
        setErrorMsg('');
        if (!email.trim() || !password.trim()) {
            setErrorMsg("Vui lòng nhập đầy đủ Email và Mật khẩu!");
            return false;
        }
        return true;
    };
    const handleLogin = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            // 1. Đăng nhập lấy token (Dùng email thay vì username)
            const data = await login(email, password);
            localStorage.setItem('userToken', data.token);

            // 2. Lấy thông tin Profile
            const profile = await getUserProfile();

            // 3. Logic điều hướng thông minh
            if (profile.role === 'USER') {
                setErrorMsg("Khách hàng không được truy cập cổng nội bộ.");
                localStorage.removeItem('userToken');
                return;
            }

            if (profile.role === 'ADMIN') {
                navigate('/admin/dashboard');
            } else if (profile.role === 'STAFF') {
                navigate('/staff/dashboard');
            } else {
                setErrorMsg("Quyền truy cập không hợp lệ.");
                localStorage.removeItem('userToken');
            }

        } catch (error) {
            console.error(error);
            setErrorMsg(error.message || "Tài khoản hoặc mật khẩu không chính xác.");
        }
    };

    return (
        <div className="employee-login-wrapper">
            <div className="employee-login-card">

                <h2 className="portal-title">Organic Food Cổng {portalName}</h2>
                <h3 className="welcome-text">Chào mừng trở lại!</h3>

                {errorMsg && <div className="error-alert">{errorMsg}</div>}

                <form onSubmit={handleLogin} className="employee-form">
                    <div className="form-group">
                        <label>Email *</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Nhập email của bạn"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Mật khẩu *</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <div className="forgot-pw-link">
                        {/* Tạm thời có thể link về trang auth khách hàng để dùng ké tính năng quên pass */}
                        <span onClick={() => navigate('/auth')}>Quên mật khẩu?</span>
                    </div>

                    <button type="submit" className="btn-signin">Đăng Nhập</button>
                </form>

                <div className="help-text">
                    Cần hỗ trợ? <span className="highlight-link">Liên hệ IT Support</span>
                </div>
            </div>
        </div>
    );
};

export default EmployeeLoginPage;