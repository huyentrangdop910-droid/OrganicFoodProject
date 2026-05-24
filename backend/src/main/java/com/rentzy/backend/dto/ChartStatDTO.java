package com.rentzy.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ChartStatDTO {
    private String label; // VD: "2026-05"
    private Long totalRevenue; 
    private Long totalProfit;  
    private Long totalOrders;
}