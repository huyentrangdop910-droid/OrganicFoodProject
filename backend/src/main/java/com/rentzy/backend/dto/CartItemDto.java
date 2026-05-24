
package com.rentzy.backend.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CartItemDto {
    private Long id; 
    private Long productId; 
    private String productName;
    private String productImageUrl; 
    private int price;
    private int quantity;
    
    // --- THÊM THUỘC TÍNH THỰC PHẨM THAY VÌ COLOR/SIZE ---
    private String unit; 
    private String categoryName;
}