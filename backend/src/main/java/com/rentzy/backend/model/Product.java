package com.rentzy.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private int price;       // Giá bán
    private int importPrice; // Giá nhập
    private int stockQuantity; // Tồn kho

    @Builder.Default 
    private boolean isActive = true; 

    // 🔥 ĐÂY CHÍNH LÀ CHỖ QUAN TRỌNG NHẤT ĐÃ ĐƯỢC SỬA 🔥
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    private Category category;    // Liên kết với bảng Category (Không còn là String nữa)

    private String unit;          // Đơn vị (VD: Kg, Khay 500g, Bó)
    private String origin;        // Xuất xứ (VD: Đà Lạt, Mộc Châu)
    private String certification; // Chứng nhận (VD: VietGAP, USDA Organic)
    private String expiryDate;    // Hạn sử dụng (VD: 7 ngày, 3 tháng)

    @Column(length = 2048)
    private String nutritionalInfo; // Thông tin dinh dưỡng

    @ElementCollection
    @Column(columnDefinition = "LONGTEXT") 
    private List<String> imageUrls;

    @Embedded
    private ProductRating rating; // Giữ lại Rating vì món ăn cũng cần đánh giá

    @Column(length = 2048) 
    private String description;

    @Column(length = 2048) 
    private String details;

    @Enumerated(EnumType.STRING) 
    @Column(name = "product_type", nullable = false) 
    @Builder.Default
    private ProductType productType = ProductType.NORMAL;

    @Column(name = "duration_months")
    private Integer durationMonths;  


    // tính lượt xem 
    // Thêm trường này vào model Product
    @Column(name = "view_count", columnDefinition = "integer default 0")
    private int viewCount = 0;
    public int getViewCount() { return viewCount; }
public void setViewCount(int viewCount) { this.viewCount = viewCount; }
}