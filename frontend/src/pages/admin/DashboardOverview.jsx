import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];
const PIE_COLORS = ['#ff4d4f', '#ff7875', '#ffa39e', '#ffccc7', '#fff1f0'];

const DashboardOverview = () => {
    const [stats, setStats] = useState(null);
    const [loadingStats, setLoadingStats] = useState(true);

    // --- BỘ LỌC ĐỘC LẬP CHO BIỂU ĐỒ 1 (DOANH THU & LỢI NHUẬN) ---
    const [chart1FilterType, setChart1FilterType] = useState('year'); // 'year' hoặc 'month'
    const [chart1Year, setChart1Year] = useState('2026');
    const [chart1Month, setChart1Month] = useState('05');
    const [chart1Data, setChart1Data] = useState([]);
    const [loadingChart1, setLoadingChart1] = useState(false);

    // --- BỘ LỌC ĐỘC LẬP CHO BIỂU ĐỒ 2 (LƯỢNG ĐƠN ĐẶT HÀNG) ---
    const [chart2FilterType, setChart2FilterType] = useState('year'); // 'year' hoặc 'month'
    const [chart2Year, setChart2Year] = useState('2026');
    const [chart2Month, setChart2Month] = useState('05');
    const [chart2Data, setChart2Data] = useState([]);
    const [loadingChart2, setLoadingChart2] = useState(false);

    const token = localStorage.getItem('accessToken');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    // 1. Tải dữ liệu các thẻ thông số tổng quan (Chỉ chạy 1 lần)
    useEffect(() => {
        const fetchGlobalStats = async () => {
            try {
                const response = await axios.get('http://localhost:8080/api/v1/dashboard/stats', config);
                setStats(response.data);
            } catch (error) {
                console.error("Lỗi tải thông số cards:", error);
            } finally {
                setLoadingStats(false);
            }
        };
        fetchGlobalStats();
    }, []);

    // 2. Theo dõi và nạp dữ liệu cho Biểu đồ Doanh Thu & Lợi Nhuận (Biểu đồ 1)
    useEffect(() => {
        const fetchChart1 = async () => {
            setLoadingChart1(true);
            try {
                let url = `http://localhost:8080/api/v1/dashboard/chart?year=${chart1Year}`;
                if (chart1FilterType === 'month') {
                    url += `&month=${chart1Month}`;
                }
                const response = await axios.get(url, config);
                setChart1Data(response.data);
            } catch (error) {
                console.error("Lỗi tải dữ liệu biểu đồ 1:", error);
            } finally {
                setLoadingChart1(false);
            }
        };
        fetchChart1();
    }, [chart1FilterType, chart1Year, chart1Month]);

    // 3. Theo dõi và nạp dữ liệu cho Biểu đồ Đơn Hàng (Biểu đồ 2)
    useEffect(() => {
        const fetchChart2 = async () => {
            setLoadingChart2(true);
            try {
                let url = `http://localhost:8080/api/v1/dashboard/chart?year=${chart2Year}`;
                if (chart2FilterType === 'month') {
                    url += `&month=${chart2Month}`;
                }
                const response = await axios.get(url, config);
                setChart2Data(response.data);
            } catch (error) {
                console.error("Lỗi tải dữ liệu biểu đồ 2:", error);
            } finally {
                setLoadingChart2(false);
            }
        };
        fetchChart2();
    }, [chart2FilterType, chart2Year, chart2Month]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
    };

    // Hàm rút gọn nhãn ngày tháng để hiển thị biểu đồ đẹp mắt không chồng chéo chữ
    const formatXAxisLabel = (label) => {
        if (!label) return '';
        if (label.length > 7) { // Định dạng yyyy-MM-dd -> Trích lấy ngày dd
            return `Ngày ${label.substring(8)}`;
        }
        return `Tháng ${label.substring(5)}`; // Định dạng yyyy-MM -> Trích lấy tháng MM
    };

    const yearsList = ['2024', '2025', '2026', '2027'];
    const monthsList = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));

    if (loadingStats) return <div style={{ padding: '20px' }}>Đang tải dữ liệu tổng quan hệ thống...</div>;
    if (!stats) return <div style={{ padding: '20px' }}>Không thể kết nối tới máy chủ dữ liệu.</div>;

    return (
        <div style={{ padding: '20px', backgroundColor: '#f0f2f5', height: '100vh', overflowY: 'auto', paddingBottom: '100px' }}>

            {/* DÃY 1: CÁC THẺ THỐNG KÊ (Đã đồng bộ Kho = Đang Bán) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <div style={cardStyle}>
                    <h3 style={cardTitleStyle}>Sản Phẩm Trong Kho</h3>
                    <p style={cardDataStyle}>{stats.totalStockQuantity} <span style={subtextStyle}>sản phẩm</span></p>
                </div>
                <div style={cardStyle}>
                    <h3 style={cardTitleStyle}>Sản Phẩm Đang Bán</h3>
                    <p style={cardDataStyle}>{stats.totalProductsActive} <span style={subtextStyle}>sản phẩm</span></p>
                </div>
                <div style={cardStyle}>
                    <h3 style={cardTitleStyle}>Tổng Doanh Thu</h3>
                    <p style={{ ...cardDataStyle, color: '#389e0d' }}>{formatCurrency(stats.totalRevenue)}</p>
                </div>
                <div style={cardStyle}>
                    <h3 style={cardTitleStyle}>Tổng Lợi Nhuận</h3>
                    <p style={{ ...cardDataStyle, color: '#096dd9' }}>{formatCurrency(stats.totalProfit)}</p>
                </div>
                <div style={cardStyle}>
                    <h3 style={cardTitleStyle}>Tổng Nhân Viên</h3>
                    <p style={cardDataStyle}>{stats.totalStaff} <span style={subtextStyle}>người</span></p>
                </div>
                <div style={cardStyle}>
                    <h3 style={cardTitleStyle}>Tổng Khách Hàng</h3>
                    <p style={cardDataStyle}>{stats.totalCustomers} <span style={subtextStyle}>người</span></p>
                </div>
            </div>

            {/* DÃY 2: BIỂU ĐỒ DOANH THU & LỢI NHUẬN + BỘ LỌC RIÊNG BIỆT */}
            <div style={chartSectionStyle}>
                <div style={chartHeaderStyle}>
                    <h3 style={{ margin: 0 }}>Biểu đồ Doanh Thu & Lợi Nhuận</h3>

                    {/* Thanh lọc thời gian đặt ngay trước biểu đồ 1 */}
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', color: '#666' }}>Lọc:</span>
                        <select style={inputStyle} value={chart1FilterType} onChange={(e) => setChart1FilterType(e.target.value)}>
                            <option value="year">Theo Năm</option>
                            <option value="month">Theo Tháng</option>
                        </select>
                        <select style={inputStyle} value={chart1Year} onChange={(e) => setChart1Year(e.target.value)}>
                            {yearsList.map(y => <option key={y} value={y}>Năm {y}</option>)}
                        </select>
                        {chart1FilterType === 'month' && (
                            <select style={inputStyle} value={chart1Month} onChange={(e) => setChart1Month(e.target.value)}>
                                {monthsList.map(m => <option key={m} value={m}>Tháng {m}</option>)}
                            </select>
                        )}
                    </div>
                </div>
                {loadingChart1 ? <div style={{ height: 350, textAlign: 'center', paddingTop: '100px' }}>Đang tính toán lại số liệu...</div> : (
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={chart1Data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="label" tickFormatter={formatXAxisLabel} />
                            <YAxis tickFormatter={(val) => `${val / 1000000}Tr`} />
                            <Tooltip labelFormatter={formatXAxisLabel} formatter={(value) => formatCurrency(value)} />
                            <Legend />
                            <Bar dataKey="totalRevenue" name="Doanh Thu" fill="#36cfc9" radius={[4, 4, 0, 0]} barSize={35} />
                            <Bar dataKey="totalProfit" name="Lợi Nhuận" fill="#1890ff" radius={[4, 4, 0, 0]} barSize={35} />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>

            {/* DÃY 3: BIỂU ĐỒ LƯỢNG ĐƠN ĐẶT HÀNG + BỘ LỌC RIÊNG BIỆT */}
            <div style={chartSectionStyle}>
                <div style={chartHeaderStyle}>
                    <h3 style={{ margin: 0 }}>Biểu Đồ Lượng Đơn Đặt Hàng</h3>

                    {/* Thanh lọc thời gian đặt ngay trước biểu đồ 2 */}
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', color: '#666' }}>Lọc:</span>
                        <select style={inputStyle} value={chart2FilterType} onChange={(e) => setChart2FilterType(e.target.value)}>
                            <option value="year">Theo Năm</option>
                            <option value="month">Theo Tháng</option>
                        </select>
                        <select style={inputStyle} value={chart2Year} onChange={(e) => setChart2Year(e.target.value)}>
                            {yearsList.map(y => <option key={y} value={y}>Năm {y}</option>)}
                        </select>
                        {chart2FilterType === 'month' && (
                            <select style={inputStyle} value={chart2Month} onChange={(e) => setChart2Month(e.target.value)}>
                                {monthsList.map(m => <option key={m} value={m}>Tháng {m}</option>)}
                            </select>
                        )}
                    </div>
                </div>
                {loadingChart2 ? <div style={{ height: 300, textAlign: 'center', paddingTop: '100px' }}>Đang nạp mốc dữ liệu...</div> : (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chart2Data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="label" tickFormatter={formatXAxisLabel} />
                            <YAxis allowDecimals={false} />
                            <Tooltip labelFormatter={formatXAxisLabel} formatter={(value) => `${value} Đơn hàng`} />
                            <Legend />
                            <Line type="monotone" dataKey="totalOrders" name="Số lượng đơn hàng hoàn thành" stroke="#ff7300" strokeWidth={3} dot={{ r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>

            {/* DÃY 4: THỐNG KÊ TOP SẢN PHẨM */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <div style={chartSectionStyle}>
                    <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>Top 5 Sản phẩm Bán Chạy Nhất</h3>
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart layout="vertical" data={stats.topSellingProducts} margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" allowDecimals={false} />
                            <YAxis dataKey="productName" type="category" width={100} />
                            <Tooltip formatter={(value) => `${value} SP`} />
                            <Bar dataKey="totalSold" name="Số lượng bán" radius={[0, 4, 4, 0]} barSize={25}>
                                {stats.topSellingProducts?.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div style={chartSectionStyle}>
                    <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>Top Sản phẩm Bán Chậm (Tồn Kho)</h3>
                    <ResponsiveContainer width="100%" height={350}>
                        <PieChart>
                            <Pie
                                data={stats.worstSellingProducts}
                                cx="50%" cy="50%" innerRadius={60} outerRadius={120}
                                dataKey="totalSold" nameKey="productName"
                                label={(entry) => entry.productName}
                            >
                                {stats.worstSellingProducts?.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => `${value} SP`} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

// CSS Inline
const cardStyle = {
    backgroundColor: '#fff', padding: '25px 20px', borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column',
    justifyContent: 'center', borderLeft: '5px solid #1890ff'
};
const cardTitleStyle = { fontSize: '15px', color: '#8c8c8c', marginBottom: '10px', fontWeight: '500' };
const cardDataStyle = { fontSize: '26px', fontWeight: '700', color: '#262626', margin: 0 };
const subtextStyle = { fontSize: '13px', fontWeight: 'normal', color: '#bfbfbf' };

const chartSectionStyle = {
    backgroundColor: '#fff', padding: '25px', borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)', marginBottom: '30px'
};
const chartHeaderStyle = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: '20px', borderBottom: '1px solid #f0f0f0', paddingBottom: '15px'
};
const inputStyle = {
    padding: '6px 10px', borderRadius: '6px', border: '1px solid #d9d9d9', outline: 'none',
    fontSize: '14px', cursor: 'pointer', backgroundColor: '#fff'
};

export default DashboardOverview;