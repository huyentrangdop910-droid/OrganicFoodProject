package com.rentzy.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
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
@Table(name = "categories")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name; // Tên danh mục (VD: Rau củ hữu cơ, Thịt sạch, Trái cây)

    @Column(length = 1000)
    private String description; // Mô tả danh mục

    private String imageUrl; // Ảnh đại diện cho danh mục (nếu cần hiển thị trên UI)

    // Mối quan hệ 1-N: 1 Danh mục chứa nhiều Sản phẩm
    @OneToMany(mappedBy = "category", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore // Quan trọng: Giúp tránh lỗi vòng lặp vô hạn khi trả dữ liệu JSON về Frontend
    private List<Product> products;
}