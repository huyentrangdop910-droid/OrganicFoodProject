
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StaffDashboardOverview from './StaffDashboardOverview';
import {
    LayoutDashboard, Package, ShoppingCart,
    FileText, Warehouse, LogOut, Menu,
    PlusCircle, Check, Eye, EyeOff, Edit, X, Truck, DollarSign, MessageCircle, CheckCircle, PackageOpen, ClipboardList, Crown
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import { getUserProfile } from '../../services/authService';
import StaffChat from '../../components/StaffChat.jsx';
import StaffVipDashboard from './StaffVipDashboard';
import './StaffDashboard.css';

const StaffDashboard = () => {
    const navigate = useNavigate();
    // Đã bỏ tab 'profile', chỉ giữ lại các tab nghiệp vụ
    const [activeTab, setActiveTab] = useState('dashboard');
    const [staffInfo, setStaffInfo] = useState({ fullName: '', role: '', email: '' });
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // --- STATE DỮ LIỆU ---
    const [inventoryList, setInventoryList] = useState([]);
    const [activeProducts, setActiveProducts] = useState([]);
    const [ordersList, setOrdersList] = useState([]);

    // --- STATE BIỂU ĐỒ ---
    const [monthlyChartData, setMonthlyChartData] = useState([]);
    const [productPieData, setProductPieData] = useState([]);

    // --- STATE ĐƠN HÀNG ---
    const [orderSubTab, setOrderSubTab] = useState('confirm');
    const [selectedOrder, setSelectedOrder] = useState(null);

    // --- STATE QUẢN LÝ SẢN PHẨM ---
    const [showProductModal, setShowProductModal] = useState(false);
    const [productForm, setProductForm] = useState({
        id: null, name: '', price: 0, importPrice: 0, stockQuantity: 0,
        description: '', imageUrl: '', sizes: '', colors: '', active: false
    });

    // --- LOGIC DEMO 5 PHÚT ---
    const getDisplayStatus = (order) => {
        const DEMO_TIME_MS = 5 * 60 * 1000; // 5 phút
        const timeDiff = new Date() - new Date(order.updatedAt || order.createdAt);

        if (order.status === 'Đang Giao Hàng' && timeDiff > DEMO_TIME_MS) {
            return 'Đã Giao Hàng';
        }
        return order.status;
    };

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = localStorage.getItem('accessToken');
                if (!token) { navigate('/staff'); return; }
                const profile = await getUserProfile();
                if (profile.role !== 'STAFF' && profile.role !== 'ADMIN') {
                    localStorage.removeItem('accessToken');
                    navigate('/staff');
                } else {
                    setStaffInfo(profile);
                    fetchAllData();
                }
            } catch (error) {
                localStorage.removeItem('accessToken');
                navigate('/staff');
            }
        };
        checkAuth();
        const interval = setInterval(fetchOrders, 30000);
        return () => clearInterval(interval);
    }, [navigate]);

    useEffect(() => {
        if (ordersList.length > 0) processChartData(ordersList);
    }, [ordersList]);

    const processChartData = (orders) => {
        const monthlyCounts = Array(12).fill(0);
        orders.forEach(order => {
            const status = getDisplayStatus(order);
            if (order.createdAt && status === 'Đã Giao Hàng') {
                const date = new Date(order.createdAt);
                monthlyCounts[date.getMonth()] += order.totalAmount;
            }
        });
        setMonthlyChartData(monthlyCounts.map((val, index) => ({ name: `T${index + 1}`, revenue: val })));

        let rauCount = 0, cuCount = 0, thitCount = 0;
        orders.forEach(order => {
            if (getDisplayStatus(order) === 'Đã Giao Hàng' && order.items) {
                order.items.forEach(item => {
                    const name = item.productName.toLowerCase();
                    if (name.includes('rau') || name.includes('áo')) rauCount += item.quantity;
                    else if (name.includes('cà') || name.includes('táo') || name.includes('quần')) cuCount += item.quantity;
                    else if (name.includes('thịt') || name.includes('bò') || name.includes('váy')) thitCount += item.quantity;
                });
            }
        });
        setProductPieData([
            { name: 'Loại 1', value: rauCount || 1 },
            { name: 'Loại 2', value: cuCount || 1 },
            { name: 'Loại 3', value: thitCount || 1 }
        ]);
    };

    const fetchAllData = () => { fetchInventory(); fetchActiveProducts(); fetchOrders(); };

    const fetchInventory = async () => {
        try {
            const res = await fetch('http://localhost:8080/api/v1/products/admin-list');
            if (res.ok) setInventoryList(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchActiveProducts = async () => {
        try {
            const res = await fetch('http://localhost:8080/api/v1/products');
            if (res.ok) setActiveProducts(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('http://localhost:8080/api/v1/orders/all', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setOrdersList(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
            }
        } catch (e) { console.error(e); }
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        if (!window.confirm(`Xác nhận chuyển trạng thái sang: ${newStatus}?`)) return;
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch(`http://localhost:8080/api/v1/orders/${orderId}/status?status=${newStatus}`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) { fetchOrders(); setSelectedOrder(null); }
        } catch (error) { console.error(error); }
    };

    // --- LOGIC GỐC: BẬT/TẮT SẢN PHẨM ---
    const toggleProductStatus = async (product, status) => {
        const actionName = status ? "Đăng bán (Lấy)" : "Gỡ xuống";
        if (!window.confirm(`Bạn muốn ${actionName} sản phẩm "${product.name}"?`)) return;
        const token = localStorage.getItem('accessToken');
        try {
            const res = await fetch(`http://localhost:8080/api/v1/products/${product.id}/status?active=${status}`, {
                method: 'PUT', headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) fetchAllData();
        } catch (e) { console.error(e); }
    };

    // --- LOGIC GỐC: CHỈNH SỬA SẢN PHẨM ---
    const handleEditProduct = (product) => {
        setProductForm({
            id: product.id, name: product.name, price: product.price, importPrice: product.importPrice || 0,
            stockQuantity: product.stockQuantity || 0, description: product.description || '',
            imageUrl: product.imageUrls?.[0] || '', sizes: product.sizes ? product.sizes.join(',') : '',
            colors: product.colors ? product.colors.map(c => c.name).join(',') : '', active: product.active
        });
        setShowProductModal(true);
    };

    const handleSaveProductUpdate = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('accessToken');
        const payload = {
            name: productForm.name, price: parseInt(productForm.price), importPrice: parseInt(productForm.importPrice),
            stockQuantity: parseInt(productForm.stockQuantity), description: productForm.description,
            imageUrls: [productForm.imageUrl], sizes: productForm.sizes ? productForm.sizes.split(',') : [], colors: productForm.colors ? productForm.colors.split(',').map(c => ({ name: c.trim(), code: '#000' })) : [], active: productForm.active
        };
        try {
            const res = await fetch(`http://localhost:8080/api/v1/products/${productForm.id}`, {
                method: 'PUT', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) { setShowProductModal(false); fetchAllData(); }
        } catch (e) { console.error(e); }
    };

    const handleLogout = () => {
        if (window.confirm("Đăng xuất khỏi trang Nhân viên?")) {
            localStorage.removeItem('accessToken');
            navigate('/staff');
        }
    };

    const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    const formatDate = (dateString) => new Date(dateString).toLocaleString('vi-VN');

    const totalRevenue = ordersList.filter(o => getDisplayStatus(o) === 'Đã Giao Hàng').reduce((sum, order) => sum + order.totalAmount, 0);

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <StaffDashboardOverview />;
            case 'orders':
                const filteredOrders = ordersList.filter(order => {
                    const status = getDisplayStatus(order);
                    if (orderSubTab === 'confirm') return status === 'Chờ Xác Nhận';
                    if (orderSubTab === 'pickup') return ['Chờ Giao Hàng', 'Đã Thanh Toán'].includes(status);
                    if (orderSubTab === 'shipping') return status === 'Đang Giao Hàng';
                    return false;
                });

                return (
                    <div className="content-section">
                        <div className="section-header">
                            <h2>Quản Lý Đơn Hàng</h2>
                            <div className="order-tabs">
                                <button className={`tab-btn ${orderSubTab === 'confirm' ? 'active' : ''}`} onClick={() => setOrderSubTab('confirm')}>Xác nhận</button>
                                <button className={`tab-btn ${orderSubTab === 'pickup' ? 'active' : ''}`} onClick={() => setOrderSubTab('pickup')}>Chờ lấy hàng</button>
                                <button className={`tab-btn ${orderSubTab === 'shipping' ? 'active' : ''}`} onClick={() => setOrderSubTab('shipping')}>Đang giao</button>
                            </div>
                        </div>
                        <div className="table-responsive">
                            <table className="staff-table">
                                <thead><tr><th>Mã Đơn</th><th>Khách Hàng</th><th>Ngày Đặt</th><th>Tổng Tiền</th><th>Thao Tác</th></tr></thead>
                                <tbody>
                                    {filteredOrders.length === 0 ? (
                                        <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>Không có đơn hàng</td></tr>
                                    ) : (
                                        filteredOrders.map(order => (
                                            <tr key={order.id}>
                                                <td>#{order.orderCode}</td>
                                                <td>{order.fullName}</td>
                                                <td>{formatDate(order.createdAt)}</td>
                                                <td style={{ color: '#d90429', fontWeight: 'bold' }}>{formatPrice(order.totalAmount)}</td>
                                                <td>
                                                    <button className="btn-small btn-view" onClick={() => setSelectedOrder(order)}><Eye size={14} /> Xem</button>
                                                    {orderSubTab === 'confirm' && <button className="btn-small btn-confirm" onClick={() => updateOrderStatus(order.id, 'Chờ Giao Hàng')}><CheckCircle size={14} /> Xác nhận</button>}
                                                    {orderSubTab === 'pickup' && <button className="btn-small btn-pickup" onClick={() => updateOrderStatus(order.id, 'Đang Giao Hàng')}><Truck size={14} /> Đi đơn</button>}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 'invoices':
                const invoices = ordersList.filter(order => getDisplayStatus(order) === 'Đã Giao Hàng');
                return (
                    <div className="content-section">
                        <div className="section-header"><h2>Hóa Đơn Hoàn Tất</h2></div>
                        <div className="table-responsive">
                            <table className="staff-table">
                                <thead><tr><th>Mã HĐ</th><th>Khách Hàng</th><th>Ngày Hoàn Tất</th><th>Tổng Tiền</th><th>Chi Tiết</th></tr></thead>
                                <tbody>
                                    {invoices.length === 0 ? (
                                        <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>Chưa có hóa đơn</td></tr>
                                    ) : (
                                        invoices.map(order => (
                                            <tr key={order.id}>
                                                <td>#{order.orderCode}</td>
                                                <td>{order.fullName}</td>
                                                <td>{formatDate(order.createdAt)}</td>
                                                <td style={{ color: '#28a745', fontWeight: 'bold' }}>{formatPrice(order.totalAmount)}</td>
                                                <td><button className="btn-small btn-view" onClick={() => setSelectedOrder(order)}><Eye size={14} /> Chi tiết</button></td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            // --- TRẢ LẠI GIAO DIỆN SẢN PHẨM CŨ ---
            case 'products':
                return (
                    <div className="content-section">
                        <div className="section-header"><h2>Sản Phẩm Đang Bán</h2></div>
                        <div className="table-responsive">
                            <table className="staff-table">
                                <thead><tr><th>ID</th><th>Ảnh</th><th>Tên SP</th><th>Giá Bán</th><th>Tồn</th><th>Hành Động</th></tr></thead>
                                <tbody>
                                    {activeProducts.map(p => (
                                        <tr key={p.id}>
                                            <td>#{p.id}</td>
                                            <td><img src={p.imageUrls?.[0] || 'https://placehold.co/40'} alt="" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} /></td>
                                            <td style={{ fontWeight: '500' }}>{p.name}</td>
                                            <td style={{ color: '#007bff' }}>{formatPrice(p.price)}</td>
                                            <td>{p.stockQuantity}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '5px' }}>
                                                    <button className="btn-small btn-edit" onClick={() => handleEditProduct(p)}><Edit size={14} /> Sửa</button>
                                                    <button className="btn-small btn-delete" onClick={() => toggleProductStatus(p, false)}><EyeOff size={14} /> Gỡ</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            // --- TRẢ LẠI GIAO DIỆN KHO HÀNG CŨ ---
            case 'inventory':
                return (
                    <div className="content-section">
                        <div className="section-header"><h2>Kho Hàng Tổng</h2><button className="btn-small btn-view" onClick={fetchInventory}>Làm mới</button></div>
                        <div className="table-responsive">
                            <table className="staff-table">
                                <thead><tr><th>ID</th><th>Sản Phẩm</th><th>Tồn Kho</th><th>Trạng Thái</th><th>Thao Tác</th></tr></thead>
                                <tbody>
                                    {inventoryList.map(p => (
                                        <tr key={p.id}>
                                            <td>#{p.id}</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <img src={p.imageUrls?.[0] || 'https://placehold.co/30'} alt="" style={{ width: '30px', height: '30px', borderRadius: '50%' }} />
                                                    <span>{p.name}</span>
                                                </div>
                                            </td>
                                            <td style={{ color: p.stockQuantity < 10 ? '#dc3545' : '#28a745', fontWeight: 'bold' }}>{p.stockQuantity}</td>
                                            <td>{p.active ? <span className="status-badge completed">Đang bán</span> : <span className="status-badge pending">Chưa bán</span>}</td>
                                            <td>
                                                {p.active ? (
                                                    <button className="btn-small btn-disabled" disabled><Check size={14} /> Đã Lấy</button>
                                                ) : (
                                                    <button className="btn-small btn-take" onClick={() => toggleProductStatus(p, true)}><PlusCircle size={14} /> LẤY</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 'chat': return <div className="content-section"><div className="section-header"><h2>Hỗ Trợ Khách Hàng</h2></div><StaffChat /></div>;
            case 'vip':
                return <StaffVipDashboard />;
            default: return null;
        }
    };

    return (
        <div className={`staff-layout ${isSidebarOpen ? '' : 'sidebar-collapse'}`}>
            {/* HEADER TỐI MÀU (GIỮNG NGUYÊN ADMIN THEME) */}
            <nav className="main-header">
                <div className="header-left"><button className="menu-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}><Menu size={20} /></button><span className="page-title">Cổng Thông Tin Nhân Viên</span></div>
                <div className="header-right">
                    <div className="user-profile-top">
                        <span>Xin chào, {staffInfo.fullName || 'Staff'}</span>
                    </div>
                </div>
            </nav>

            {/* SIDEBAR TỐI MÀU */}
            <aside className="main-sidebar">
                <div className="brand-link">
                    <div className="brand-logo">O</div>
                    <span className="brand-text">ORGANIC STAFF</span>
                </div>
                <nav className="sidebar-nav">
                    <ul className="nav-sidebar">
                        <li className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}><LayoutDashboard size={18} /> <p>Bảng điều khiển</p></li>
                        <li className={`nav-item ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}><Package size={18} /> <p>Quản lý Sản phẩm</p></li>
                        <li className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}><ShoppingCart size={18} /> <p>Quản lý Đơn hàng</p></li>
                        <li className={`nav-item ${activeTab === 'invoices' ? 'active' : ''}`} onClick={() => setActiveTab('invoices')}><ClipboardList size={18} /> <p>Quản lý Hóa đơn</p></li>
                        <li className={`nav-item ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => setActiveTab('inventory')}><Warehouse size={18} /> <p>Kho hàng (Tổng)</p></li>
                        <li className={`nav-item ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}><MessageCircle size={18} /> <p>CSKH / Chat</p></li>
                        <li className={`nav-item ${activeTab === 'vip' ? 'active' : ''}`} onClick={() => setActiveTab('vip')}><Crown size={18} /> <p>Quản lý VIP</p></li>
                        <li className="nav-item logout" onClick={handleLogout}><LogOut size={18} /> <p>Đăng xuất</p></li>
                    </ul>
                </nav>
            </aside>

            <div className="content-wrapper">
                <section className="content">{renderContent()}</section>
            </div>

            {/* MODAL ĐƠN HÀNG */}
            {selectedOrder && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '700px' }}>
                        <div className="modal-header"><h3>Chi Tiết Đơn Hàng #{selectedOrder.orderCode || selectedOrder.id}</h3><button className="close-btn" onClick={() => setSelectedOrder(null)}><X size={20} /></button></div>
                        <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                            <p><strong>Khách hàng:</strong> {selectedOrder.fullName} - {selectedOrder.phoneNumber}</p>
                            <p><strong>Địa chỉ:</strong> {selectedOrder.shippingAddress}</p>
                            <table className="order-items-table" style={{ width: '100%', marginTop: '10px', borderCollapse: 'collapse' }}>
                                <thead style={{ background: '#f8f9fa' }}><tr><th style={{ padding: '8px', textAlign: 'left' }}>Sản phẩm</th><th style={{ padding: '8px' }}>SL</th><th style={{ padding: '8px', textAlign: 'right' }}>Đơn giá</th></tr></thead>
                                <tbody>{selectedOrder.items && selectedOrder.items.map((item, idx) => (<tr key={idx} style={{ borderBottom: '1px solid #eee' }}><td style={{ padding: '8px' }}>{item.productName} ({item.size})</td><td style={{ padding: '8px', textAlign: 'center' }}>x{item.quantity}</td><td style={{ padding: '8px', textAlign: 'right' }}>{formatPrice(item.price)}</td></tr>))}</tbody>
                            </table>
                            <div style={{ marginTop: '20px', textAlign: 'right', fontWeight: 'bold', color: '#d90429' }}>Tổng: {formatPrice(selectedOrder.totalAmount)}</div>
                        </div>
                        <div className="modal-footer"><button className="btn-small btn-view" onClick={() => setSelectedOrder(null)}>Đóng</button></div>
                    </div>
                </div>
            )}

            {/* MODAL SỬA SẢN PHẨM */}
            {showProductModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header"><h3>Cập Nhật Sản Phẩm</h3><button className="close-btn" onClick={() => setShowProductModal(false)}><X size={20} /></button></div>
                        <form onSubmit={handleSaveProductUpdate}>
                            <div className="form-grid">
                                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', marginBottom: '10px' }}><label>Tên SP</label><input style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} type="text" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required /></div>
                                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', marginBottom: '10px' }}><label>Giá Bán</label><input style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} type="number" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required /></div>
                                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', marginBottom: '10px' }}><label>Tồn Kho</label><input style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} type="number" value={productForm.stockQuantity} onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })} required /></div>
                            </div>
                            <div className="modal-footer" style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button type="button" className="btn-small btn-view" onClick={() => setShowProductModal(false)}>Hủy</button>
                                <button type="submit" className="btn-small btn-confirm">Lưu thay đổi</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StaffDashboard;