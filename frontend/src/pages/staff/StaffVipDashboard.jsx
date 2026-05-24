import React, { useState, useEffect } from 'react';
import { ClipboardList, CheckCircle, Clock, Utensils, Send } from 'lucide-react';
import './StaffVipDashboard.css'; // File CSS ở dưới nhé

const StaffVipDashboard = () => {
    // Thay mảng dữ liệu giả lập ban đầu bằng mảng rỗng []
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState(null);

    // State nhập liệu món ăn cho từng ngày của Staff
    const [day1Meal, setDay1Meal] = useState('');
    const [day2Meal, setDay2Meal] = useState('');

    // HÀM GỌI API LẤY DATA THẬT TỪ DATABASE
    const fetchVipTickets = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('http://localhost:8080/api/v1/vip-weekly/pending-tasks', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setRequests(data);
            }
        } catch (error) {
            console.error("Lỗi tải danh sách Ticket:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVipTickets();
    }, []);

    // Khi bấm vào 1 ticket, tự động tách các ngày ra để nhân viên dễ nhìn và nhập món
    const handleSelectTicket = (req) => {
        setSelectedRequest(req);
        setDay1Meal('');
        setDay2Meal('');
    };

    if (loading) return <div style={{ padding: '30px', textAlign: 'center' }}>Đang tải dữ liệu thực đơn VIP...</div>;

    const handleSendMenuToCustomer = async () => {
        if (!day1Meal.trim() || !day2Meal.trim()) {
            alert("Vui lòng nhập đầy đủ món ăn cho cả 2 ngày!");
            return;
        }

        // Gộp thực đơn 2 ngày lại thành 1 chuỗi để lưu Database
        const days = selectedRequest.deliveryDays.split(',');
        const combinedMenu = `${days[0].trim()}: ${day1Meal} | ${days[1].trim()}: ${day2Meal}`;

        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch(`http://localhost:8080/api/v1/vip-weekly/${selectedRequest.id}/send-menu`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ staffMenuDetails: combinedMenu })
            });

            if (res.ok) {
                alert("Đã chốt thực đơn và gửi cho khách hàng thành công!");
                fetchVipTickets(); // Load lại danh sách bên trái để mất nhãn "Cần xử lý"
                setSelectedRequest(null); // Đóng form chi tiết
            } else {
                alert("Lỗi khi gửi thực đơn!");
            }
        } catch (error) {
            console.error("Lỗi:", error);
        }
    };
    const handleCreateRealOrder = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch(`http://localhost:8080/api/v1/vip-weekly/${selectedRequest.id}/create-order`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                alert("Tuyệt vời! Đơn hàng thật đã được tạo. Bạn có thể sang tab 'Quản lý Đơn hàng' để xem Shipper nhận đơn nhé!");
                fetchVipTickets(); // Cập nhật lại danh sách
                setSelectedRequest(null);
            } else {
                alert("Có lỗi xảy ra khi tạo đơn!");
            }
        } catch (error) {
            console.error("Lỗi:", error);
        }
    };


    // 👇 COPY TỪ ĐOẠN NÀY TRỞ XUỐNG ĐẾN HẾT FILE NHÉ 👇

    const getStatusLabel = (status) => {
        if (status === 'PENDING_STAFF') return 'Cần xử lý';
        if (status === 'WAITING_CUSTOMER') return 'Đang đợi khách duyệt';
        if (status === 'APPROVED') return '✅ Khách đã chốt';
        return status;
    };

    const getStatusClass = (status) => {
        if (status === 'PENDING_STAFF') return 'pending_staff';
        if (status === 'WAITING_CUSTOMER') return 'waiting_customer';
        if (status === 'APPROVED') return 'approved';
        return '';
    };

    if (loading) return <div style={{ padding: '30px', textAlign: 'center' }}>Đang tải dữ liệu thực đơn VIP...</div>;

    return (
        <div className="staff-dashboard">
            <div className="dashboard-header">
                <h2>👑 Quản Lý Yêu Cầu Thực Đơn VIP</h2>
                <p>Hệ thống điều phối món ăn cá nhân hóa cho khách hàng</p>
            </div>

            <div className="dashboard-content">
                {/* CỘT TRÁI: DANH SÁCH TICKET THẬT */}
                <div className="ticket-list-panel">
                    <div className="panel-title">Danh sách yêu cầu VIP ({requests.length})</div>
                    <div className="ticket-list">
                        {requests.map(req => (
                            <div
                                key={req.id}
                                className={`ticket-card ${selectedRequest?.id === req.id ? 'active' : ''}`}
                                onClick={() => handleSelectTicket(req)}
                            >
                                <div className="ticket-header">
                                    <strong>TICKET #{req.id}</strong>
                                    <span className={`status-badge ${getStatusClass(req.status)}`}>
                                        {getStatusLabel(req.status)}
                                    </span>
                                </div>
                                <div className="ticket-customer">{req.customer?.fullName || req.customer?.email}</div>
                                <div className="ticket-meta">📅 Lịch: {req.deliveryDays}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* CỘT PHẢI: HIỂN THỊ CHI TIẾT TỪ DATABASE */}
                <div className="ticket-detail-panel">
                    {selectedRequest ? (
                        <div className="detail-wrapper">
                            <h3>Chi tiết yêu cầu: #{selectedRequest.id}</h3>

                            <div className="customer-info-box">
                                <div className="info-grid">
                                    <div><strong>Khách hàng:</strong> {selectedRequest.customer?.fullName}</div>
                                    <div><strong>Email tài khoản:</strong> {selectedRequest.customer?.email}</div>
                                    <div><strong>Ngày gửi đơn:</strong> {new Date(selectedRequest.createdAt).toLocaleString()}</div>
                                    <div><strong>Lịch nhận hàng chọn:</strong> <span style={{ color: '#237804', fontWeight: 'bold' }}>{selectedRequest.deliveryDays}</span></div>
                                </div>
                                <div className="note-box">
                                    <strong>📝 Ghi chú ăn uống của khách:</strong>
                                    <p>"{selectedRequest.customerNote}"</p>
                                </div>
                            </div>

                            {/* KHU VỰC 1: LÊN THỰC ĐƠN CỦA STAFF (PENDING_STAFF) */}
                            {selectedRequest.status === 'PENDING_STAFF' && (
                                <div className="menu-builder-section">
                                    <h4 style={{ color: '#114232', marginBottom: '15px' }}>Lên thực đơn gửi khách hàng</h4>

                                    {selectedRequest.deliveryDays.split(',').map((dayName, idx) => (
                                        <div key={idx} className="menu-item-row">
                                            <span className="day-label">{dayName.trim()}:</span>
                                            <input
                                                type="text"
                                                placeholder={`Nhập các món ăn hữu cơ giao vào ngày này...`}
                                                className="meal-input"
                                                value={idx === 0 ? day1Meal : day2Meal}
                                                onChange={(e) => idx === 0 ? setDay1Meal(e.target.value) : setDay2Meal(e.target.value)}
                                            />
                                        </div>
                                    ))}

                                    <button className="btn-send-menu" onClick={handleSendMenuToCustomer}>
                                        Gửi Thực Đơn Cho Khách Chốt
                                    </button>
                                </div>
                            )}

                            {/* KHU VỰC 2: ĐÃ GỬI CHO KHÁCH -> CHỜ DUYỆT (WAITING_CUSTOMER) */}
                            {selectedRequest.status === 'WAITING_CUSTOMER' && (
                                <div className="waiting-status-box" style={{ marginTop: '30px', textAlign: 'center', padding: '40px', background: '#fffbe6', borderRadius: '8px', color: '#d48806' }}>
                                    <h4>Đã gửi thực đơn cho khách hàng</h4>
                                    <p>Đang chờ khách hàng phản hồi (Đồng ý hoặc Yêu cầu đổi món). Hệ thống sẽ tự động thông báo khi khách chốt.</p>
                                </div>
                            )}

                            {/* KHU VỰC 3: KHÁCH ĐÃ CHỐT -> CHUẨN BỊ ĐỒ ĂN (APPROVED) */}
                            {/* KHU VỰC 3: KHÁCH ĐÃ CHỐT -> CHUẨN BỊ ĐỒ ĂN (APPROVED) */}
                            {selectedRequest.status === 'APPROVED' && (
                                <div className="approved-status-box" style={{ marginTop: '30px', padding: '25px', background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: '8px', textAlign: 'center' }}>
                                    <h3 style={{ color: '#237804', marginBottom: '15px' }}>✅ Khách Hàng Đã Chốt Thực Đơn!</h3>
                                    <p style={{ fontSize: '15px', color: '#333' }}>Hãy tiến hành xuất kho nguyên liệu và chuẩn bị giao hàng theo đúng lịch: <strong style={{ color: '#114232' }}>{selectedRequest.deliveryDays}</strong>.</p>

                                    <div style={{ background: '#fff', padding: '15px', borderRadius: '5px', marginTop: '15px', border: '1px dashed #b7eb8f', textAlign: 'left' }}>
                                        <strong style={{ color: '#114232' }}>Thực đơn cần làm:</strong>
                                        <div style={{ marginTop: '10px', fontSize: '16px', fontWeight: 'bold' }}>
                                            {/* Tách thực đơn ra từng dòng cho Staff dễ nhìn */}
                                            {selectedRequest.staffMenuDetails
                                                ? selectedRequest.staffMenuDetails.split('|').map((item, idx) => (
                                                    <div key={idx} style={{ marginBottom: '5px' }}>👉 {item.trim()}</div>
                                                ))
                                                : 'Không có dữ liệu'}
                                        </div>
                                    </div>

                                    <button
                                        style={{ marginTop: '20px', padding: '12px 25px', background: '#237804', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}
                                        onClick={handleCreateRealOrder}
                                    >
                                        📦 Tạo Đơn Giao Hàng & Hoàn Tất
                                    </button>
                                </div>
                            )}

                        </div>
                    ) : (
                        <div className="empty-selection">
                            <p>Vui lòng chọn một yêu cầu bên trái để tiến hành xử lý.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StaffVipDashboard;