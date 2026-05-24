import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Warehouse, LogOut, Menu, Tags, Search,
    PlusCircle, Edit, X, Users, ShieldAlert, Trash2, RotateCcw, Eye, Lock, Unlock, Crown
} from 'lucide-react';
import { getUserProfile } from '../../services/authService';
import DashboardOverview from './DashboardOverview';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [adminInfo, setAdminInfo] = useState({ fullName: '', role: '', email: '' });
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // --- STATE DỮ LIỆU ---
    const [inventoryList, setInventoryList] = useState([]);
    const [categories, setCategories] = useState([]);
    const [staffList, setStaffList] = useState([]);
    const [customerList, setCustomerList] = useState([]);

    // --- STATE TÌM KIẾM ---
    const [inventorySearchTerm, setInventorySearchTerm] = useState('');
    const [userSearchTerm, setUserSearchTerm] = useState('');

    // --- STATE QUẢN LÝ SẢN PHẨM ---
    const [showProductModal, setShowProductModal] = useState(false);
    const [productForm, setProductForm] = useState({
        id: null, name: '', price: 0, importPrice: 0, stockQuantity: 0,
        categoryId: '', unit: '', origin: '', active: false, imageUrl: ''
    });

    // --- STATE QUẢN LÝ DANH MỤC ---
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [categoryForm, setCategoryForm] = useState({ id: null, name: '' });
    const [viewCategoryProducts, setViewCategoryProducts] = useState(null);

    // --- STATE QUẢN LÝ NHÂN SỰ ---
    const [showUserModal, setShowUserModal] = useState(false);
    const [userModalMode, setUserModalMode] = useState('create');
    const [userForm, setUserForm] = useState({ id: null, password: '', fullName: '', email: '', phone: '', address: '' });

    // --- STATE QUẢN LÝ GÓI VIP ---
    const [vipList, setVipList] = useState([]);
    const [showVipModal, setShowVipModal] = useState(false);
    const [vipForm, setVipForm] = useState({
        id: null, name: '', price: 0, durationMonths: 1, description: '', imageUrl: ''
    });

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = localStorage.getItem('accessToken');
                if (!token) { navigate('/admin/login'); return; }
                const profile = await getUserProfile();
                if (profile.role !== 'ADMIN') {
                    localStorage.removeItem('accessToken');
                    navigate('/admin/login');
                } else {
                    setAdminInfo(profile);
                    fetchAllData();
                }
            } catch (error) {
                navigate('/admin/login');
            }
        };
        checkAuth();
    }, [navigate]);

    const fetchAllData = () => {
        fetchCategories();
        fetchInventory();
        fetchStaffs();
        fetchCustomers();
        fetchVipPackages(); /// Vip
    };
    ////// Vip 
    const fetchVipPackages = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('http://localhost:8080/api/admin/vip-packages', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setVipList(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchCategories = async () => {
        try {
            const res = await fetch('http://localhost:8080/api/v1/categories');
            if (res.ok) setCategories(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchInventory = async () => {
        try {
            const res = await fetch('http://localhost:8080/api/v1/products/admin-list');
            if (res.ok) setInventoryList(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchStaffs = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('http://localhost:8080/api/v1/users/staffs', { headers: { 'Authorization': `Bearer ${token}` } });
            if (res.ok) setStaffList(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchCustomers = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('http://localhost:8080/api/v1/users/customers', { headers: { 'Authorization': `Bearer ${token}` } });
            if (res.ok) setCustomerList(await res.json());
        } catch (e) { console.error(e); }
    };

    const handleSearchInventory = async () => {
        if (!inventorySearchTerm.trim()) { fetchInventory(); return; }
        try {
            const url = `http://localhost:8080/api/v1/products/search?query=${encodeURIComponent(inventorySearchTerm)}&min=0&max=2000000000`;
            const res = await fetch(url);
            if (res.ok) setInventoryList(await res.json());
        } catch (error) { console.error("Lỗi tìm kiếm:", error); }
    };

    // --- LOGIC NHÂN SỰ ---
    const handleOpenUserModal = (mode, staff = null) => {
        setUserModalMode(mode);
        if (mode === 'create') {
            setUserForm({ id: null, password: '', fullName: '', email: '', phone: '', address: '' });
        } else {
            setUserForm({ id: staff.id, password: '', fullName: staff.fullName, email: staff.email, phone: staff.phoneNumber || staff.phone || '', address: staff.address || '' });
        }
        setShowUserModal(true);
    };

    const handleSaveUser = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('accessToken');

        const payload = {
            password: userForm.password, fullName: userForm.fullName,
            email: userForm.email, phone: userForm.phone, address: userForm.address
        };

        let url = 'http://localhost:8080/api/v1/users/staffs';
        let method = 'POST';
        if (userModalMode === 'edit') {
            url = `http://localhost:8080/api/v1/users/${userForm.id}`;
            method = 'PUT';
        }

        try {
            const res = await fetch(url, {
                method: method, headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                alert(userModalMode === 'create' ? "Thêm nhân sự thành công!" : "Cập nhật thành công!");
                setShowUserModal(false);
                fetchStaffs();
            } else {
                const errorText = await res.text();
                alert(`Lỗi: ${errorText}`);
            }
        } catch (e) { alert("Lỗi kết nối server!"); }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa nhân viên này khỏi hệ thống?")) return;
        const token = localStorage.getItem('accessToken');
        try {
            const res = await fetch(`http://localhost:8080/api/v1/users/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
            if (res.ok) {
                setStaffList(staffList.filter(s => s.id !== id));
                alert("Đã xóa nhân viên!");
            }
        } catch (e) { alert("Lỗi server"); }
    };

    // --- LOGIC FORM SẢN PHẨM (ĐÃ KHÔI PHỤC UPLOAD ẢNH CHUẨN CỦA BẠN) ---
    const handleAddProduct = () => {
        setProductForm({ id: null, name: '', price: 0, importPrice: 0, stockQuantity: 0, categoryId: '', unit: '', origin: '', active: false, imageUrl: '' });
        setShowProductModal(true);
    };
    const handleEditProduct = (product) => {
        setProductForm({
            id: product.id, name: product.name, price: product.price, importPrice: product.importPrice || 0,
            stockQuantity: product.stockQuantity || 0, categoryId: product.category ? product.category.id : '',
            unit: product.unit || '', origin: product.origin || '', active: product.active,
            imageUrl: product.imageUrls?.[0] || ''
        });
        setShowProductModal(true);
    };

    // ĐÃ KHÔI PHỤC LOGIC FILEREADER CỦA BẠN 
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setProductForm({ ...productForm, imageUrl: reader.result });
            reader.readAsDataURL(file);
        }
    };

    const handleSaveProduct = async (e) => {
        e.preventDefault();
        if (!productForm.categoryId) { alert("Vui lòng chọn danh mục!"); return; }
        const token = localStorage.getItem('accessToken');
        const selectedCategory = categories.find(c => c.id === parseInt(productForm.categoryId));

        // GỬI CHUỖI ẢNH THẬT LÊN SERVER (KHÔNG CÒN ẢNH PLACEHOLDER NỮA)
        const payload = {
            name: productForm.name, price: parseInt(productForm.price), importPrice: parseInt(productForm.importPrice),
            stockQuantity: parseInt(productForm.stockQuantity), imageUrls: [productForm.imageUrl],
            category: selectedCategory, unit: productForm.unit, origin: productForm.origin, active: productForm.active
        };
        try {
            const url = productForm.id ? `http://localhost:8080/api/v1/products/${productForm.id}` : 'http://localhost:8080/api/v1/products';
            const method = productForm.id ? 'PUT' : 'POST';
            const res = await fetch(url, { method: method, headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            if (res.ok) { alert("Lưu sản phẩm thành công!"); setShowProductModal(false); fetchInventory(); }
        } catch (e) { console.error(e); }

    };
    const handleDeleteProduct = async (id) => {
        if (!window.confirm("Xóa sản phẩm?")) return;
        const token = localStorage.getItem('accessToken');
        try { const res = await fetch(`http://localhost:8080/api/v1/products/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } }); if (res.ok) fetchInventory(); } catch (e) { alert("Lỗi server"); }
    };

    // --- LOGIC DANH MỤC ---
    const handleAddCategory = () => { setCategoryForm({ id: null, name: '' }); setShowCategoryModal(true); };
    const handleEditCategory = (cat) => { setCategoryForm({ id: cat.id, name: cat.name }); setShowCategoryModal(true); };
    const handleSaveCategory = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('accessToken');
        const url = categoryForm.id ? `http://localhost:8080/api/v1/categories/${categoryForm.id}` : 'http://localhost:8080/api/v1/categories';
        const method = categoryForm.id ? 'PUT' : 'POST';
        try {
            const res = await fetch(url, { method: method, headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(categoryForm) });
            if (res.ok) { setShowCategoryModal(false); fetchCategories(); }
        } catch (error) { console.error(error); }
    };
    const handleDeleteCategory = async (id) => {
        if (!window.confirm("Xóa danh mục?")) return;
        const token = localStorage.getItem('accessToken');
        try { const res = await fetch(`http://localhost:8080/api/v1/categories/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } }); if (res.ok) fetchCategories(); } catch (e) { alert("Lỗi server"); }
    };
    const handleViewCategoryProducts = (category) => {
        const prods = inventoryList.filter(p => p.category && p.category.id === category.id);
        setViewCategoryProducts({ categoryName: category.name, products: prods });
    };

    const handleLogout = () => {
        if (window.confirm("Đăng xuất khỏi trang Quản trị hệ thống?")) {
            // Quét sạch mọi loại token để đảm bảo không bị kẹt session
            localStorage.removeItem('accessToken');
            localStorage.removeItem('userToken');

            // Điều hướng thẳng về trang đăng nhập Admin gốc của bạn
            navigate('/admin');
        }
    };
    /////// LOGIC VIP

    const handleSaveVip = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('accessToken');
        const payload = {
            name: vipForm.name, price: parseInt(vipForm.price), durationMonths: parseInt(vipForm.durationMonths),
            description: vipForm.description, imageUrls: [vipForm.imageUrl]
        };
        try {
            const url = vipForm.id ? `http://localhost:8080/api/admin/vip-packages/${vipForm.id}` : 'http://localhost:8080/api/admin/vip-packages';
            const method = vipForm.id ? 'PUT' : 'POST';
            const res = await fetch(url, { method: method, headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            if (res.ok) { alert("Lưu gói VIP thành công!"); setShowVipModal(false); fetchVipPackages(); }
            else { alert("Lưu thất bại!"); }
        } catch (e) { console.error(e); }
    };

    const handleDeleteVip = async (id) => {
        if (!window.confirm("Xóa gói thành viên này?")) return;
        const token = localStorage.getItem('accessToken');
        try { const res = await fetch(`http://localhost:8080/api/admin/vip-packages/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } }); if (res.ok) fetchVipPackages(); } catch (e) { alert("Lỗi server"); }
    };
    // --- LOGIC UPLOAD ẢNH GÓI VIP ---
    const handleVipImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setVipForm({ ...vipForm, imageUrl: reader.result });
            reader.readAsDataURL(file);
        }
    };
    //////////////////////////

    const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);



    /////////////////////////////////////////////////////////////

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <DashboardOverview />;

            case 'categories':
                return (
                    <div className="content-section">
                        <div className="section-header"><h2>Quản Lý Danh Mục</h2><button className="btn-take" onClick={handleAddCategory}><PlusCircle size={14} /> Thêm Danh Mục</button></div>
                        <div className="table-responsive">
                            <table className="staff-table">
                                <thead><tr><th>ID</th><th>Tên Danh Mục</th><th>Số Sản Phẩm</th><th>Thao Tác</th></tr></thead>
                                <tbody>
                                    {categories.map(cat => {
                                        const count = inventoryList.filter(p => p.category && p.category.id === cat.id).length;
                                        return (
                                            <tr key={cat.id}>
                                                <td>#{cat.id}</td><td style={{ fontWeight: 'bold' }}>{cat.name}</td><td><span className="status-badge pending">{count} sản phẩm</span></td>
                                                <td>
                                                    <div className="action-flex">
                                                        <button className="btn-small btn-view" onClick={() => handleViewCategoryProducts(cat)}><Eye size={14} /> Xem</button>
                                                        <button className="btn-small btn-edit" onClick={() => handleEditCategory(cat)}><Edit size={14} /> Sửa</button>
                                                        <button className="btn-small btn-delete" onClick={() => handleDeleteCategory(cat.id)}><Trash2 size={14} /> Xóa</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 'inventory':
                return (
                    <div className="content-section">
                        <div className="section-header"><h2>Quản Lý Kho Hàng</h2><button className="btn-take" onClick={handleAddProduct}><PlusCircle size={14} /> Thêm Sản Phẩm</button></div>
                        <div className="search-bar">
                            <div className="search-input"><Search size={18} className="search-icon" /><input type="text" placeholder="Tìm tên sản phẩm..." value={inventorySearchTerm} onChange={(e) => setInventorySearchTerm(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearchInventory()} /></div>
                            <button className="btn-confirm" onClick={handleSearchInventory}>Tìm kiếm</button>
                            <button className="btn-view" onClick={() => { setInventorySearchTerm(''); fetchInventory(); }}><RotateCcw size={18} /></button>
                        </div>
                        <div className="table-responsive">
                            <table className="staff-table">
                                <thead><tr><th>ID</th><th>Sản Phẩm</th><th>Danh Mục</th><th>Giá Bán</th><th>Tồn Kho</th><th>Thao Tác</th></tr></thead>
                                <tbody>
                                    {inventoryList.map(p => (
                                        <tr key={p.id}>
                                            <td>#{p.id}</td>
                                            {/* ĐÃ KHÓA SIZE 40x40 CHO ẢNH ĐỂ KHÔNG BỊ TRÀN BẢNG NỮA */}
                                            <td><div className="product-cell"><img src={p.imageUrls?.[0] || 'https://placehold.co/40'} alt="" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ddd' }} /><span>{p.name}</span></div></td>
                                            <td>{p.category ? p.category.name : 'Chưa phân loại'}</td><td>{formatPrice(p.price)}</td><td style={{ color: p.stockQuantity < 10 ? '#dc3545' : '#28a745', fontWeight: 'bold' }}>{p.stockQuantity}</td>
                                            <td><div className="action-flex"><button className="btn-small btn-edit" onClick={() => handleEditProduct(p)}><Edit size={14} /> Sửa</button><button className="btn-small btn-delete" onClick={() => handleDeleteProduct(p.id)}><Trash2 size={14} /> Xóa</button></div></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 'staff':
                const displayStaff = staffList.filter(u => u.email?.toLowerCase().includes(userSearchTerm.toLowerCase()) || u.fullName?.toLowerCase().includes(userSearchTerm.toLowerCase()));
                return (
                    <div className="content-section">
                        <div className="section-header"><h2>Quản Lý Nhân Viên</h2><button className="btn-take" onClick={() => handleOpenUserModal('create')}><PlusCircle size={14} /> Thêm Nhân Viên</button></div>
                        <div className="search-bar">
                            <div className="search-input"><Search size={18} className="search-icon" /><input type="text" placeholder="Tìm theo tên hoặc email..." value={userSearchTerm} onChange={(e) => setUserSearchTerm(e.target.value)} /></div>
                        </div>
                        <div className="table-responsive">
                            <table className="staff-table">
                                <thead><tr><th>ID</th><th>Họ Tên</th><th>Email</th><th>SĐT</th><th>Thao Tác</th></tr></thead>
                                <tbody>
                                    {displayStaff.length === 0 ? <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>Không tìm thấy nhân viên.</td></tr> :
                                        displayStaff.map(u => (
                                            <tr key={u.id}>
                                                <td>#{u.id}</td><td style={{ fontWeight: 'bold' }}>{u.fullName}</td><td style={{ color: '#2563eb' }}>{u.email}</td><td>{u.phoneNumber || u.phone || '---'}</td>
                                                <td>
                                                    <div className="action-flex">
                                                        <button className="btn-small btn-edit" onClick={() => handleOpenUserModal('edit', u)}><Edit size={14} /> Sửa</button>
                                                        <button className="btn-small btn-delete" onClick={() => handleDeleteUser(u.id)}><Trash2 size={14} /> Xóa</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 'customers':
                const displayCustomers = customerList.filter(u => u.email?.toLowerCase().includes(userSearchTerm.toLowerCase()) || u.fullName?.toLowerCase().includes(userSearchTerm.toLowerCase()));
                return (
                    <div className="content-section">
                        <div className="section-header"><h2>Quản Lý Khách Hàng</h2></div>
                        <div className="search-bar">
                            <div className="search-input"><Search size={18} className="search-icon" /><input type="text" placeholder="Tìm theo tên hoặc email khách hàng..." value={userSearchTerm} onChange={(e) => setUserSearchTerm(e.target.value)} /></div>
                        </div>
                        <div className="table-responsive">
                            <table className="staff-table">
                                <thead><tr><th>ID</th><th>Họ Tên</th><th>Email</th><th>SĐT</th><th>Địa chỉ</th></tr></thead>
                                <tbody>
                                    {displayCustomers.length === 0 ? <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>Không có khách hàng.</td></tr> :
                                        displayCustomers.map(u => (
                                            <tr key={u.id}>
                                                <td>#{u.id}</td><td style={{ fontWeight: 'bold' }}>{u.fullName}</td><td>{u.email}</td><td>{u.phoneNumber || u.phone || '---'}</td>
                                                <td>{u.address || '---'}</td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 'vip-packages':
                return (
                    <div className="content-section">
                        <div className="section-header">
                            <h2>Quản Lý Gói Thành Viên</h2>
                            <button className="btn-take" onClick={() => { setVipForm({ id: null, name: '', price: 0, durationMonths: 1, description: '', imageUrl: '' }); setShowVipModal(true); }}>
                                <PlusCircle size={14} /> Thêm Gói VIP
                            </button>
                        </div>
                        <div className="table-responsive">
                            <table className="staff-table">
                                <thead><tr><th>ID</th><th>Ảnh</th><th>Tên Gói</th><th>Thời Hạn</th><th>Giá Bán</th><th>Thao Tác</th></tr></thead>
                                <tbody>
                                    {vipList.length === 0 ? <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>Chưa có gói VIP nào.</td></tr> :
                                        vipList.map(vip => (
                                            <tr key={vip.id}>
                                                <td>#{vip.id}</td>
                                                <td><div><img src={vip.imageUrls?.[0] || 'https://placehold.co/40'} alt="" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ddd' }} /></div></td>
                                                <td style={{ fontWeight: 'bold', color: '#faad14' }}>{vip.name}</td>
                                                <td>{vip.durationMonths} Tháng</td>
                                                <td style={{ color: '#dc3545', fontWeight: 'bold' }}>{formatPrice(vip.price)}</td>
                                                <td>
                                                    <div className="action-flex">
                                                        <button className="btn-small btn-edit" onClick={() => { setVipForm({ id: vip.id, name: vip.name, price: vip.price, durationMonths: vip.durationMonths, description: vip.description, imageUrl: vip.imageUrls?.[0] || '' }); setShowVipModal(true); }}><Edit size={14} /> Sửa</button>
                                                        <button className="btn-small btn-delete" onClick={() => handleDeleteVip(vip.id)}><Trash2 size={14} /> Xóa</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            default: return null;
        }
    };

    return (
        <div className={`staff-layout ${isSidebarOpen ? '' : 'sidebar-collapse'}`}>
            <nav className="main-header">
                <div className="header-left"><button className="menu-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}><Menu size={20} /></button><span className="page-title">Cổng Quản Trị (ADMIN)</span></div>
                <div className="header-right"><div className="user-profile-top"><span>Xin chào, {adminInfo.fullName || 'Admin'}</span></div></div>
            </nav>

            <aside className="main-sidebar">
                <div className="brand-link"><div className="brand-logo">O</div><span className="brand-text">ORGANIC FOOD</span></div>
                <nav className="sidebar-nav">
                    <ul className="nav-sidebar">
                        <li className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}><LayoutDashboard size={18} /> <p>Thống kê</p></li>
                        <li className={`nav-item ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}><Tags size={18} /> <p>Danh mục</p></li>
                        <li className={`nav-item ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => setActiveTab('inventory')}><Warehouse size={18} /> <p>Kho hàng</p></li>
                        <li className={`nav-item ${activeTab === 'vip-packages' ? 'active' : ''}`} onClick={() => setActiveTab('vip-packages')} style={activeTab === 'vip-packages' ? {} : { color: '#faad14' }}>
                            <Crown size={18} /> <p style={{ fontWeight: 'bold' }}>Gói VIP</p>
                        </li>
                        <li className={`nav-item ${activeTab === 'staff' ? 'active' : ''}`} onClick={() => setActiveTab('staff')}><ShieldAlert size={18} /> <p>Nhân viên</p></li>
                        <li className={`nav-item ${activeTab === 'customers' ? 'active' : ''}`} onClick={() => setActiveTab('customers')}><Users size={18} /> <p>Khách hàng</p></li>
                        <li className="nav-item logout" onClick={handleLogout}><LogOut size={18} /> <p>Đăng xuất</p></li>
                    </ul>
                </nav>
            </aside>

            <div className="content-wrapper"><section className="content">{renderContent()}</section></div>

            {/* --- CÁC MODALS --- */}

            {/* 1. MODAL DANH MỤC */}
            {showCategoryModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '400px' }}>
                        <div className="modal-header"><h3>{categoryForm.id ? 'Cập Nhật Danh Mục' : 'Thêm Danh Mục'}</h3><button className="close-btn" onClick={() => setShowCategoryModal(false)}><X size={20} /></button></div>
                        <form onSubmit={handleSaveCategory}>
                            <div className="neat-form-grid">
                                <div className="neat-form-group full-width">
                                    <label>Tên Danh Mục</label>
                                    <input type="text" value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} required placeholder="Nhập tên danh mục..." />
                                </div>
                            </div>
                            <div className="modal-footer" style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button type="button" className="btn-view" onClick={() => setShowCategoryModal(false)}>Hủy</button>
                                <button type="submit" className="btn-confirm">Lưu Danh Mục</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 2. MODAL NHÂN VIÊN */}
            {showUserModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '500px' }}>
                        <div className="modal-header">
                            <h3>{userModalMode === 'create' ? "Thêm Nhân Viên Mới" : "Cập Nhật Nhân Viên"}</h3>
                            <button className="close-btn" onClick={() => setShowUserModal(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSaveUser}>
                            <div className="neat-form-grid" style={{ gridTemplateColumns: '1fr' }}>
                                <div className="neat-form-group full-width">
                                    <label>Họ và Tên *</label>
                                    <input type="text" value={userForm.fullName} onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })} required placeholder="Nhập họ tên nhân viên" />
                                </div>
                                <div className="neat-form-group full-width">
                                    <label>Email nội bộ *</label>
                                    <input type="email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} disabled={userModalMode === 'edit'} required placeholder="vd: nhanvien@organicfood.vn" />
                                </div>
                                {userModalMode === 'create' && (
                                    <div className="neat-form-group full-width">
                                        <label>Mật khẩu khởi tạo *</label>
                                        <input type="password" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} required placeholder="Nhập mật khẩu" />
                                    </div>
                                )}
                                <div className="neat-form-group full-width">
                                    <label>Số điện thoại</label>
                                    <input type="text" value={userForm.phone} onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })} placeholder="Nhập số điện thoại liên hệ" />
                                </div>
                            </div>
                            <div className="modal-footer" style={{ marginTop: '25px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button type="button" className="btn-view" onClick={() => setShowUserModal(false)}>Hủy</button>
                                <button type="submit" className="btn-confirm">Lưu Nhân Viên</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 3. MODAL SẢN PHẨM & UPLOAD ẢNH CHUẨN FORM CHỮ NHẬT */}
            {showProductModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '700px' }}>
                        <div className="modal-header"><h3>{productForm.id ? 'Cập Nhật Sản Phẩm' : 'Thêm Sản Phẩm Mới'}</h3><button className="close-btn" onClick={() => setShowProductModal(false)}><X size={20} /></button></div>
                        <form onSubmit={handleSaveProduct}>
                            <div className="neat-form-grid">
                                <div className="neat-form-group full-width">
                                    <label>Tên Sản Phẩm *</label>
                                    <input type="text" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required placeholder="Nhập tên sản phẩm..." />
                                </div>

                                <div className="neat-form-group full-width">
                                    <label>Danh Mục *</label>
                                    <select value={productForm.categoryId} onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })} required>
                                        <option value="">-- Chọn danh mục --</option>
                                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>

                                <div className="neat-form-group">
                                    <label>Giá Nhập (VNĐ) *</label>
                                    <input type="number" value={productForm.importPrice} onChange={(e) => setProductForm({ ...productForm, importPrice: e.target.value })} required min="0" />
                                </div>

                                <div className="neat-form-group">
                                    <label>Giá Bán (VNĐ) *</label>
                                    <input type="number" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required min="0" />
                                </div>

                                <div className="neat-form-group">
                                    <label>Số Lượng Tồn Kho *</label>
                                    <input type="number" value={productForm.stockQuantity} onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })} required min="0" />
                                </div>

                                <div className="neat-form-group">
                                    <label>Đơn Vị (Kg, Khay...)</label>
                                    <input type="text" value={productForm.unit} onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })} placeholder="VD: Khay 500g" />
                                </div>

                                <div className="neat-form-group full-width">
                                    <label>Xuất Xứ</label>
                                    <input type="text" value={productForm.origin} onChange={(e) => setProductForm({ ...productForm, origin: e.target.value })} placeholder="VD: Đà Lạt, Việt Nam" />
                                </div>

                                {/* ĐÃ KHÔI PHỤC UPLOAD ẢNH CHUẨN */}
                                <div className="neat-form-group full-width upload-group">
                                    <label>Hình Ảnh Sản Phẩm</label>
                                    <div className="upload-area">
                                        <input type="file" accept="image/*" onChange={handleImageUpload} />
                                        {productForm.imageUrl && <img src={productForm.imageUrl} alt="Preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ddd' }} />}
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer" style={{ marginTop: '25px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button type="button" className="btn-view" onClick={() => setShowProductModal(false)}>Hủy</button>
                                <button type="submit" className="btn-confirm">Lưu Sản Phẩm</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 4. MODAL XEM SẢN PHẨM TRONG DANH MỤC */}
            {viewCategoryProducts && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '700px' }}>
                        <div className="modal-header"><h3>Danh sách: {viewCategoryProducts.categoryName}</h3><button className="close-btn" onClick={() => setViewCategoryProducts(null)}><X size={20} /></button></div>
                        <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                            {viewCategoryProducts.products.length === 0 ? <p style={{ textAlign: 'center', padding: '20px' }}>Danh mục trống.</p> : (
                                <table className="staff-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead style={{ background: '#f8f9fa' }}><tr><th style={{ padding: '8px', textAlign: 'left' }}>ID</th><th style={{ padding: '8px', textAlign: 'left' }}>Tên SP</th><th style={{ padding: '8px', textAlign: 'center' }}>Tồn kho</th></tr></thead>
                                    <tbody>{viewCategoryProducts.products.map((p, idx) => (<tr key={idx} style={{ borderBottom: '1px solid #eee' }}><td style={{ padding: '8px' }}>#{p.id}</td><td style={{ padding: '8px' }}>{p.name}</td><td style={{ padding: '8px', textAlign: 'center', color: p.stockQuantity < 10 ? 'red' : 'green' }}>{p.stockQuantity}</td></tr>))}</tbody>
                                </table>
                            )}
                        </div>
                        <div className="modal-footer" style={{ marginTop: '20px', textAlign: 'right' }}><button className="btn-view" onClick={() => setViewCategoryProducts(null)}>Đóng</button></div>
                    </div>
                </div>
            )}
            {/* 5. MODAL QUAN LY GOI THANH VIEN */}
            {showVipModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '600px' }}>
                        <div className="modal-header"><h3>{vipForm.id ? 'Cập Nhật Gói VIP' : 'Thêm Gói VIP Mới'}</h3><button className="close-btn" onClick={() => setShowVipModal(false)}><X size={20} /></button></div>
                        <form onSubmit={handleSaveVip}>
                            <div className="neat-form-grid">
                                <div className="neat-form-group full-width">
                                    <label>Tên Gói VIP *</label>
                                    <input type="text" value={vipForm.name} onChange={(e) => setVipForm({ ...vipForm, name: e.target.value })} required placeholder="VD: Gói Thành Viên 3 Tháng" />
                                </div>
                                <div className="neat-form-group">
                                    <label>Giá Bán (VNĐ) *</label>
                                    <input type="number" value={vipForm.price} onChange={(e) => setVipForm({ ...vipForm, price: e.target.value })} required min="0" />
                                </div>
                                <div className="neat-form-group">
                                    <label>Thời Hạn (Tháng) *</label>
                                    <select value={vipForm.durationMonths} onChange={(e) => setVipForm({ ...vipForm, durationMonths: e.target.value })} required style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', width: '100%' }}>
                                        <option value="1">1 Tháng</option>
                                        <option value="3">3 Tháng</option>
                                        <option value="6">6 Tháng</option>
                                        <option value="12">1 Năm</option>
                                    </select>
                                </div>
                                {/* ĐÃ THAY THẾ TEXT INPUT BẰNG UPLOAD ẢNH THẬT */}
                                <div className="neat-form-group full-width upload-group">
                                    <label>Hình Ảnh Gói VIP *</label>
                                    <div className="upload-area">
                                        <input type="file" accept="image/*" onChange={handleVipImageUpload} />
                                        {vipForm.imageUrl && <img src={vipForm.imageUrl} alt="Preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ddd' }} />}
                                    </div>
                                </div>
                                <div className="neat-form-group full-width">
                                    <label>Mô Tả Quyền Lợi</label>
                                    <textarea rows={3} value={vipForm.description} onChange={(e) => setVipForm({ ...vipForm, description: e.target.value })} placeholder="Quyền lợi của gói này..." style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                                </div>
                            </div>
                            <div className="modal-footer" style={{ marginTop: '25px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button type="button" className="btn-view" onClick={() => setShowVipModal(false)}>Hủy</button>
                                <button type="submit" className="btn-confirm">Lưu Gói VIP</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default AdminDashboard;