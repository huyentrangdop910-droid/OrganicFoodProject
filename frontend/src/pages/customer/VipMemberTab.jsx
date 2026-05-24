import React, { useState, useEffect } from 'react';
import './VipMemberTab.css';

const VipMemberTab = () => {
    const [selectedWeek, setSelectedWeek] = useState(1); // Số tuần đang click (1-4)
    const [weeklyMenus, setWeeklyMenus] = useState([]);  // Mảng 4 VipWeeklyMenu từ backend
    const [selectedDays, setSelectedDays] = useState([]);
    const [dietaryNote, setDietaryNote] = useState('');
    const [feedbackNote, setFeedbackNote] = useState('');

    const [hasActiveVip, setHasActiveVip] = useState(false);
    const [loading, setLoading] = useState(true);

    const daysOfWeek = [
        { id: 'T2', name: 'Thứ 2' }, { id: 'T3', name: 'Thứ 3' },
        { id: 'T4', name: 'Thứ 4' }, { id: 'T5', name: 'Thứ 5' },
        { id: 'T6', name: 'Thứ 6' }, { id: 'T7', name: 'Thứ 7' }, { id: 'CN', name: 'Chủ Nhật' }
    ];

    // Lấy object tuần hiện tại đang được chọn trong mảng
    const currentWeekMenu = weeklyMenus.find(m => m.weekNumber === selectedWeek) || null;

    // Gọi API: kiểm tra VIP rồi tải danh sách 4 tuần
    const fetchWeeklyMenus = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) { setHasActiveVip(false); setLoading(false); return; }

            // Bước 1: Kiểm tra user có gói VIP active không
            const resVip = await fetch('http://localhost:8080/api/v1/vip-subscriptions/my-active', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (resVip.ok) {
                const dataVip = await resVip.json();
                setHasActiveVip(dataVip.isActive);

                if (dataVip.isActive) {
                    // Bước 2: Tải danh sách 4 VipWeeklyMenu của gói VIP đang active
                    const resMenus = await fetch('http://localhost:8080/api/v1/vip-weekly/my-menus', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (resMenus.ok) {
                        const menusData = await resMenus.json();
                        setWeeklyMenus(menusData);
                    }
                }
            }
        } catch (error) {
            console.error("Lỗi tải dữ liệu VIP:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchWeeklyMenus(); }, []);

    // Reset form khi chuyển tuần
    const handleSelectWeek = (weekNum) => {
        setSelectedWeek(weekNum);
        setSelectedDays([]);
        setDietaryNote('');
        setFeedbackNote('');
    };

    const handleDayToggle = (dayId) => {
        if (selectedDays.includes(dayId)) setSelectedDays(selectedDays.filter(d => d !== dayId));
        else if (selectedDays.length < 2) setSelectedDays([...selectedDays, dayId]);
        else alert('Chỉ được chọn 2 ngày/tuần!');
    };

    // Gửi yêu cầu lịch + ghi chú cho tuần đang chọn → PUT /{id}/submit-preferences
    const handleSubmitMenu = async (e) => {
        e.preventDefault();
        if (selectedDays.length !== 2) return alert('Vui lòng chọn đúng 2 ngày giao hàng!');
        if (!dietaryNote.trim()) return alert('Vui lòng nhập nhu cầu ăn uống!');
        if (!currentWeekMenu) return alert('Không tìm thấy dữ liệu tuần này!');

        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch(`http://localhost:8080/api/v1/vip-weekly/${currentWeekMenu.id}/submit-preferences`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    deliveryDays: selectedDays.join(', '),
                    customerNote: dietaryNote
                })
            });
            if (res.ok) {
                alert(`Đã gửi yêu cầu Tuần ${selectedWeek} cho Staff!`);
                fetchWeeklyMenus(); // Reload để cập nhật trạng thái
            } else {
                alert('Lỗi khi gửi yêu cầu!');
            }
        } catch (error) { console.error("Lỗi:", error); }
    };

    // Chốt đơn hoặc yêu cầu đổi món cho tuần đang chọn
    const handleTicketAction = async (actionType) => {
        if (!currentWeekMenu) return;
        if (actionType === 'REJECT' && !feedbackNote.trim()) return alert("Vui lòng nhập lý do đổi món!");

        try {
            const token = localStorage.getItem('accessToken');
            const endpoint = actionType === 'APPROVE' ? 'approve' : 'request-change';
            const bodyData = actionType === 'REJECT' ? { feedback: feedbackNote } : {};

            const res = await fetch(`http://localhost:8080/api/v1/vip-weekly/${currentWeekMenu.id}/${endpoint}`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyData)
            });

            if (res.ok) {
                alert(actionType === 'APPROVE' ? "Đã chốt thực đơn thành công!" : "Đã gửi yêu cầu đổi món cho Staff!");
                setFeedbackNote('');
                fetchWeeklyMenus();
            } else {
                alert('Có lỗi xảy ra!');
            }
        } catch (error) { console.error("Lỗi:", error); }
    };

    // Nhãn trạng thái hiển thị trên nút tuần
    const getWeekBadge = (menu) => {
        if (!menu) return null;
        
        let displayStatus = menu.status;
        if (menu.status === 'PENDING_STAFF' && (!menu.deliveryDays || menu.deliveryDays.trim() === '')) {
            displayStatus = 'INIT';
        }

        const badges = {
            INIT: { label: 'Chờ điền', color: '#8c8c8c' },
            PENDING_STAFF: { label: 'Đang xử lý', color: '#faad14' },
            CUSTOMER_MODIFIED:           { label: 'Đang đổi món', color: '#d46b08' },
            WAITING_CUSTOMER:            { label: '📋 Xem thực đơn', color: '#0958d9' },
            APPROVED:                    { label: '✅ Đã chốt', color: '#237804' },
            AUTO_APPROVED:               { label: '✅ Tự động chốt', color: '#237804' },
        };
        return badges[displayStatus] || null;
    };

    // Render nội dung cột phải dựa theo trạng thái của tuần đang chọn
    const renderWeekContent = () => {
        // Chưa có dữ liệu tuần này (không nên xảy ra nếu backend tạo đủ 4 tuần)
        if (!currentWeekMenu) {
            return <div className="vip-ticket-status"><p>Không có dữ liệu cho tuần này.</p></div>;
        }

        const { status, deliveryDays } = currentWeekMenu;
        
        // Trạng thái ban đầu: Khách cần điền lịch + ghi chú (nếu deliveryDays rỗng)
        const isInit = status === 'PENDING_STAFF' && (!deliveryDays || deliveryDays.trim() === '');

        if (isInit) {
            return (
                <div className="vip-menu-form">
                    <h3 className="form-title">Lên Lịch Giao Hàng — Tuần {selectedWeek}</h3>
                    <form onSubmit={handleSubmitMenu}>
                        <div className="form-group">
                            <label>1. Chọn 2 ngày nhận hàng cho <strong>Tuần {selectedWeek}</strong> *</label>
                            <div className="days-grid">
                                {daysOfWeek.map(day => (
                                    <button
                                        type="button" key={day.id}
                                        onClick={() => handleDayToggle(day.id)}
                                        className={`day-btn ${selectedDays.includes(day.id) ? 'selected' : ''}`}
                                    >
                                        {day.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="form-group">
                            <label>2. Nhu cầu thực đơn của <strong>Tuần {selectedWeek}</strong> *</label>
                            <textarea
                                rows="4"
                                placeholder="VD: Muốn ăn chay, ít tinh bột, tránh hải sản..."
                                value={dietaryNote}
                                onChange={(e) => setDietaryNote(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="btn-submit-request">Gửi Yêu Cầu Cho Staff</button>
                    </form>
                </div>
            );
        }

        // Staff đang xử lý hoặc đang chỉnh lại sau khi khách yêu cầu đổi
        if (status === 'PENDING_STAFF' || status === 'CUSTOMER_MODIFIED') {
            return (
                <div className="vip-ticket-status">
                    <h3>⏳ {status === 'CUSTOMER_MODIFIED' ? 'Staff đang điều chỉnh lại thực đơn...' : 'Staff đang xử lý yêu cầu của bạn...'}</h3>
                    <p>Lịch nhận hàng đã chọn: <strong>{currentWeekMenu.deliveryDays}</strong></p>
                    <p>Ghi chú của bạn: <em>"{currentWeekMenu.customerNote}"</em></p>
                    <p style={{ color: '#8c8c8c', marginTop: '10px' }}>Hệ thống sẽ cập nhật thực đơn tại đây. Hãy quay lại sau nhé!</p>
                </div>
            );
        }

        // Staff đã gửi thực đơn, chờ khách duyệt
        if (status === 'WAITING_CUSTOMER') {
            return (
                <div className="vip-ticket-status success-menu">
                    <h3 style={{ color: '#237804' }}>Staff đã lên thực đơn cho Tuần {selectedWeek}!</h3>
                    <div style={{ background: '#f6ffed', padding: '20px', borderRadius: '8px', border: '1px solid #b7eb8f', marginTop: '15px', textAlign: 'left' }}>
                        <h4>Thực đơn tuần này:</h4>
                        {currentWeekMenu.staffMenuDetails
                            ? currentWeekMenu.staffMenuDetails.split('|').map((item, idx) => (
                                <div key={idx} style={{ padding: '10px', background: '#fff', marginBottom: '10px', borderRadius: '5px' }}>
                                    👉 {item.trim()}
                                </div>
                            ))
                            : <div>Thực đơn đang được cập nhật...</div>
                        }
                    </div>

                    <div style={{ display: 'flex', gap: '15px', marginTop: '25px', flexDirection: 'column' }}>
                        <button
                            onClick={() => handleTicketAction('APPROVE')}
                            style={{ padding: '12px', background: '#114232', color: 'white', borderRadius: '8px', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}
                        >
                            GIAO NHƯ THẾ NÀY! (Chốt Đơn)
                        </button>

                        <div style={{ marginTop: '15px', borderTop: '1px dashed #ccc', paddingTop: '15px' }}>
                            <p style={{ marginBottom: '10px', fontWeight: 'bold', color: '#cf1322' }}>Hoặc yêu cầu đổi món:</p>
                            <textarea
                                placeholder="Ví dụ: Tôi không thích ăn cá, đổi cá thành thịt bò giúp tôi..."
                                rows="2"
                                style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                                value={feedbackNote}
                                onChange={(e) => setFeedbackNote(e.target.value)}
                            />
                            <button
                                onClick={() => handleTicketAction('REJECT')}
                                style={{ padding: '10px', background: 'white', color: '#cf1322', border: '1px solid #cf1322', borderRadius: '8px', marginTop: '10px', width: '100%', cursor: 'pointer' }}
                            >
                                Yêu Cầu Staff Sắp Lại Món
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        // Khách đã chốt / tự động chốt
        if (status === 'APPROVED' || status === 'AUTO_APPROVED') {
            return (
                <div className="vip-ticket-status" style={{ textAlign: 'center', padding: '30px', background: '#f6ffed', borderRadius: '8px', border: '1px solid #b7eb8f' }}>
                    <h3 style={{ color: '#237804' }}>✅ Tuần {selectedWeek} đã được chốt!</h3>
                    <p>Lịch giao: <strong>{currentWeekMenu.deliveryDays}</strong></p>
                    <p style={{ marginTop: '10px' }}>Nhân viên của chúng tôi đang chuẩn bị nguyên liệu và sẽ giao hàng đúng lịch. Cảm ơn bạn!</p>
                    {currentWeekMenu.staffMenuDetails && (
                        <div style={{ marginTop: '15px', background: '#fff', padding: '15px', borderRadius: '8px', border: '1px dashed #b7eb8f', textAlign: 'left' }}>
                            <strong>Thực đơn đã chốt:</strong>
                            {currentWeekMenu.staffMenuDetails.split('|').map((item, idx) => (
                                <div key={idx} style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>👉 {item.trim()}</div>
                            ))}
                        </div>
                    )}
                </div>
            );
        }

        return null;
    };

    if (loading) return <div style={{ padding: '30px', textAlign: 'center' }}>Đang tải thông tin VIP...</div>;
    if (!hasActiveVip) return (
        <div className="vip-member-tab">
            <div className="vip-status-header">
                <h2>Bạn chưa có gói thành viên VIP</h2>
                <p>Hãy mua gói VIP để sử dụng dịch vụ lên thực đơn cá nhân hóa!</p>
            </div>
        </div>
    );

    return (
        <div className="vip-member-tab">
            <div className="vip-status-header">
                <h2>👑 Quản Lý Thực Đơn VIP Của Bạn</h2>
                <p>Gói VIP của bạn bao gồm 4 tuần thực đơn cá nhân hóa. Chọn từng tuần để xem và tương tác.</p>
            </div>

            {/* Thanh chọn tuần */}
            <div className="week-selector" style={{ display: 'flex', gap: '10px', marginBottom: '25px', flexWrap: 'wrap' }}>
                {[1, 2, 3, 4].map(w => {
                    const menuOfWeek = weeklyMenus.find(m => m.weekNumber === w);
                    const badge = getWeekBadge(menuOfWeek);
                    const isActive = selectedWeek === w;
                    return (
                        <button
                            key={w}
                            type="button"
                            onClick={() => handleSelectWeek(w)}
                            style={{
                                padding: '10px 18px',
                                borderRadius: '8px',
                                border: `2px solid ${isActive ? '#114232' : '#d9d9d9'}`,
                                background: isActive ? '#114232' : 'white',
                                color: isActive ? 'white' : '#333',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '4px',
                                minWidth: '90px'
                            }}
                        >
                            <span>Tuần {w}</span>
                            {badge && (
                                <span style={{
                                    fontSize: '11px',
                                    fontWeight: 'normal',
                                    color: isActive ? 'rgba(255,255,255,0.85)' : badge.color,
                                    whiteSpace: 'nowrap'
                                }}>
                                    {badge.label}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Nội dung tuần đang chọn */}
            {renderWeekContent()}
        </div>
    );
};

export default VipMemberTab;