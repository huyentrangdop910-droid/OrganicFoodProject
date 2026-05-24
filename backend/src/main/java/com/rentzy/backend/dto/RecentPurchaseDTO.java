package com.rentzy.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecentPurchaseDTO {
    private Long productId; 
    private String productName;
    private String productImageUrl;
    private LocalDateTime purchasedAt; 
}