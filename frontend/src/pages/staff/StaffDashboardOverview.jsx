import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { Warehouse, ShoppingCart, DollarSign } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];
const PIE_COLORS = ['#ff4d4f', '#ff7875', '#ffa39e', '#ffccc7', '#fff1f0'];

const StaffDashboardOverview = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem('accessToken');
                // Gọi chung API thống kê đã được viết cực chuẩn ở Backend
                const response = await axios.get('http://localhost:8080/api/v1/dashboard/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStats(response.data);
            } catch (error) {
                console.error("Lỗi khi tải dữ liệu thống kê Staff:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
    };

    if (loading) return <div style={{ padding: '20px' }}>Đang tải bảng điều khiển...</div>;
    if (!stats) return <div style={{ padding: '20px' }}>Không có dữ liệu.</div>;

    return (
        <div style={{ padding: '20px', backgroundColor: '#f0f2f5', minHeight: '100vh' }}>

            {/* DÃY 1: 3 THẺ THỐNG KÊ CHÍNH CHO STAFF */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '30px' }}>

                <div style={{ ...cardStyle, borderLeft: '5px solid #faad14' }}>
                    <div style={cardFlex}>
                        <div>
                            <h3 style={cardTitleStyle}>Tổng Sản Phẩm Trong Kho</h3>
                            <p style={cardDataStyle}>{stats.totalStockQuantity}</p>
                        </div>
                        <Warehouse size={36} color="#faad14" opacity={0.8} />
                    </div>
                </div>

                <div style={{ ...cardStyle, borderLeft: '5px solid #52c41a' }}>
                    <div style={cardFlex}>
                        <div>
                            <h3 style={cardTitleStyle}>Sản Phẩm Đang Bán</h3>
                            <p style={cardDataStyle}>{stats.totalProductsActive}</p>
                        </div>
                        <ShoppingCart size={36} color="#52c41a" opacity={0.8} />
                    </div>
                </div>

                <div style={{ ...cardStyle, borderLeft: '5px solid #722ed1' }}>
                    <div style={cardFlex}>
                        <div>
                            <h3 style={cardTitleStyle}>Tổng Doanh Thu Hệ Thống</h3>
                            <p style={{ ...cardDataStyle, color: '#722ed1' }}>{formatCurrency(stats.totalRevenue)}</p>
                        </div>
                        <DollarSign size={36} color="#722ed1" opacity={0.8} />
                    </div>
                </div>

            </div>

            {/* DÃY 2: 2 BIỂU ĐỒ SẢN PHẨM */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>

                {/* Biểu đồ bán chạy */}
                <div style={chartSectionStyle}>
                    <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>Top 5 Sản Phẩm Bán Chạy Nhất</h3>
                    <ResponsiveContainer width="100%" height={320}>
                        <BarChart layout="vertical" data={stats.topSellingProducts} margin={{ left: 10, right: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" allowDecimals={false} />
                            <YAxis dataKey="productName" type="category" width={120} tick={{ fontSize: 13 }} />
                            <Tooltip formatter={(value) => [`${value} sản phẩm`, 'Đã bán']} />
                            <Bar dataKey="totalSold" radius={[0, 4, 4, 0]} barSize={25}>
                                {stats.topSellingProducts?.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Biểu đồ bán chậm / tồn kho */}
                <div style={chartSectionStyle}>
                    <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>Sản Phẩm Bán Chậm (Tồn Kho)</h3>
                    <ResponsiveContainer width="100%" height={320}>
                        <PieChart>
                            <Pie
                                data={stats.worstSellingProducts}
                                cx="50%" cy="50%" innerRadius={70} outerRadius={110}
                                dataKey="totalSold" nameKey="productName"
                                label={(entry) => entry.productName}
                            >
                                {stats.worstSellingProducts?.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => [`${value} sản phẩm`, 'Đã bán']} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

            </div>
        </div>
    );
};

// CSS Inline
const cardStyle = {
    backgroundColor: '#fff', padding: '25px', borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column',
    justifyContent: 'center'
};
const cardFlex = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
};
const cardTitleStyle = { fontSize: '15px', color: '#8c8c8c', marginBottom: '8px', fontWeight: '500', marginTop: 0 };
const cardDataStyle = { fontSize: '28px', fontWeight: 'bold', color: '#262626', margin: 0 };

const chartSectionStyle = {
    backgroundColor: '#fff', padding: '25px', borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
};

export default StaffDashboardOverview;