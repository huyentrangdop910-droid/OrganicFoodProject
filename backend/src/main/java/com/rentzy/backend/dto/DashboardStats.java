package com.rentzy.backend.dto;

import lombok.Builder;
import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor 
@AllArgsConstructor
public class DashboardStats {
    
    // 1. DỮ LIỆU TỔNG QUAN (Dùng cho các thẻ Card ở trên cùng)
    private Long totalRevenue;           // Tổng doanh thu
    private Long totalProfit;            // Tổng lợi nhuận
    private long totalCustomers;         // Tổng số khách hàng
    private long totalStaff;             // Tổng số nhân viên
    private long totalOrders;            // Tổng số đơn hàng
    private long totalProductsActive;    // Số sản phẩm đang bán
    private long totalStockQuantity;     // Tổng số lượng hàng trong kho

    // 2. DỮ LIỆU BIỂU ĐỒ (Dùng cho các Chart Recharts)
    // Biểu đồ Doanh thu & Lợi nhuận theo thời gian
    private List<ChartStatDTO> revenueAndProfitChart; 
    
    // Biểu đồ Tỷ lệ đơn hàng theo tháng
    private List<ChartStatDTO> orderRatioChart;

    // Biểu đồ Top sản phẩm bán chạy nhất
    private List<ProductStatDTO> topSellingProducts;

    // Biểu đồ Tròn: Top sản phẩm không bán được (ế)
    private List<ProductStatDTO> worstSellingProducts;
    
    // Lượt truy cập (Nếu cậu định fake data hoặc lưu trong DB thì nhét vào đây)
    private List<ChartStatDTO> trafficChart; 
}