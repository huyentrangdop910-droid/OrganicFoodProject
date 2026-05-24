package com.rentzy.backend.controller;

import com.rentzy.backend.dto.ChartStatDTO;
import com.rentzy.backend.dto.DashboardStats;
import com.rentzy.backend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // Tránh lỗi CORS nếu chạy khác cổng
public class DashboardController {

    private final DashboardService dashboardService;

    // API lấy dữ liệu tổng quan cho Cards
    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> getDashboardStats() {
        try {
            return ResponseEntity.ok(dashboardService.getDashboardData());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // API lấy riêng lẻ dữ liệu biểu đồ theo bộ lọc Năm/Tháng độc lập
    @GetMapping("/chart")
    public ResponseEntity<List<ChartStatDTO>> getChartStats(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        try {
            return ResponseEntity.ok(dashboardService.getChartData(year, month));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
}