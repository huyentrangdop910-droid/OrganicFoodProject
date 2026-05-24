
package com.rentzy.backend.service;

import com.rentzy.backend.dto.ChartStatDTO;
import com.rentzy.backend.dto.DashboardStats;
import com.rentzy.backend.model.Role;
import com.rentzy.backend.repository.OrderDetailRepository;
import com.rentzy.backend.repository.OrderRepository;
import com.rentzy.backend.repository.ProductRepository;
import com.rentzy.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final OrderRepository orderRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public DashboardStats getDashboardData() {
        DashboardStats stats = new DashboardStats();

        stats.setTotalRevenue(orderRepository.calculateExactTotalRevenue() != null ? orderRepository.calculateExactTotalRevenue() : 0L);
        stats.setTotalProfit(orderRepository.calculateExactTotalProfit() != null ? orderRepository.calculateExactTotalProfit() : 0L);
        stats.setTotalOrders(orderRepository.count());
        stats.setTotalCustomers(userRepository.countByRole(Role.USER));
        stats.setTotalStaff(userRepository.countByRole(Role.STAFF)); 
        
        long activeProductsCount = productRepository.countByIsActive(true);
        stats.setTotalProductsActive(activeProductsCount);
        stats.setTotalStockQuantity(activeProductsCount); 

        Pageable top5 = PageRequest.of(0, 5);
        stats.setTopSellingProducts(orderDetailRepository.getTopSellingProducts(top5));
        stats.setWorstSellingProducts(orderDetailRepository.getWorstSellingProducts(top5));

        return stats;
    }

    // Logic Tự Động Fill 0Đ cho các ngày/tháng không có doanh thu để biểu đồ không bị trắng
    public List<ChartStatDTO> getChartData(Integer year, Integer month) {
        List<Object[]> queryData;
        List<ChartStatDTO> chartData = new ArrayList<>();

        if (year != null && month != null) {
            queryData = orderRepository.getRevenueByMonthAndYear(year, month);
            
            // Khởi tạo trước 30/31 ngày của tháng với giá trị 0đ
            YearMonth ym = YearMonth.of(year, month);
            for (int i = 1; i <= ym.lengthOfMonth(); i++) {
                String label = String.format("%04d-%02d-%02d", year, month, i);
                chartData.add(new ChartStatDTO(label, 0L, 0L, 0L));
            }
        } else {
            int targetYear = year != null ? year : LocalDate.now().getYear();
            queryData = orderRepository.getRevenueByYear(targetYear);
            
            // Khởi tạo trước 12 tháng với giá trị 0đ
            for (int i = 1; i <= 12; i++) {
                String label = String.format("%04d-%02d", targetYear, i);
                chartData.add(new ChartStatDTO(label, 0L, 0L, 0L));
            }
        }

        // Đổ dữ liệu thật từ DB vào đúng vị trí của ngày/tháng đó
        for (Object[] row : queryData) {
            String label = (String) row[0];
            Long totalRev = row[1] != null ? ((Number) row[1]).longValue() : 0L;
            Long totalProf = row[2] != null ? ((Number) row[2]).longValue() : 0L;
            Long totalOrd = row[3] != null ? ((Number) row[3]).longValue() : 0L;

            for (ChartStatDTO dto : chartData) {
                if (dto.getLabel().equals(label)) {
                    dto.setTotalRevenue(totalRev);
                    dto.setTotalProfit(totalProf);
                    dto.setTotalOrders(totalOrd);
                    break;
                }
            }
        }
        return chartData;
    }
}