

package com.rentzy.backend.repository;

import com.rentzy.backend.model.Product;
import com.rentzy.backend.model.ProductType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // --- CÁC HÀM TÌM KIẾM ĐÃ FIX KIỂU DỮ LIỆU THÀNH INT ---
    List<Product> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String name, String description);
    List<Product> findByNameContainingIgnoreCaseAndPriceBetween(String name, int min, int max);
    List<Product> findByPriceBetween(int minPrice, int maxPrice);

    // Lấy hàng đang bán
    List<Product> findByIsActiveTrue();

    // Thuật toán 1: Lọc theo nội dung (Content-Based)
    List<Product> findTop4ByCategoryIdAndIdNot(Long categoryId, Long productId);

    // Thuật toán 2: Lọc cộng tác (Collaborative Filtering) - ĐÃ FIX TÊN BẢNG THÀNH order_details
    @Query(value = "SELECT p.* FROM products p " +
           "JOIN order_details oi1 ON p.id = oi1.product_id " +
           "JOIN order_details oi2 ON oi1.order_id = oi2.order_id " +
           "WHERE oi2.product_id = :productId AND p.id != :productId " +
           "GROUP BY p.id " +
           "ORDER BY COUNT(oi1.order_id) DESC " +
           "LIMIT 4", nativeQuery = true)
    List<Product> recommendProductsBoughtTogether(@Param("productId") Long productId);

    // Query 1: Lấy 8 sản phẩm ngẫu nhiên
    @Query(value = "SELECT * FROM products ORDER BY RAND() LIMIT 8", nativeQuery = true)
    List<Product> findTop8RandomProducts();

    // Query 2: Lấy sản phẩm ưu tiên cùng danh mục, cùng tầm giá
    @Query(value = "SELECT * FROM products p WHERE p.id != :productId " +
           "ORDER BY CASE WHEN p.category_id = :categoryId THEN 1 ELSE 2 END, " +
           "ABS(p.price - :currentPrice) ASC LIMIT 8", nativeQuery = true)
    List<Product> findPersonalizedRecommendations(
           @Param("productId") Long productId,
           @Param("categoryId") Long categoryId,
           @Param("currentPrice") double currentPrice // Chỗ này truyền double vào hàm ABS() của SQL thì không sao
    );

    // Xử lý gói thành viên VIP
    List<Product> findByProductType(ProductType productType);

    // --- 2 HÀM BỔ SUNG CHO DASHBOARD ADMIN ---
    long countByIsActive(boolean isActive);
    
    @Query("SELECT SUM(p.stockQuantity) FROM Product p")
    Long sumTotalStock();

    //// top tìm kiếm và sản phẩm nổi bật 
    // --- API 1: SẢN PHẨM NỔI BẬT (TOP 30 BÁN CHẠY NHẤT) ---
    @Query(value = "SELECT p.* FROM products p " +
           "JOIN order_details od ON p.id = od.product_id " +
           "JOIN orders o ON od.order_id = o.id " +
           "WHERE p.is_active = true AND o.status IN ('Đã Thanh Toán', 'Đã Giao Hàng', 'Hoàn Tất', 'Thành Công') " +
           "GROUP BY p.id " +
           "ORDER BY SUM(od.quantity) DESC " +
           "LIMIT 30", nativeQuery = true)
    List<Product> getBestSellerProducts();

    // --- API 2: TÌM KIẾM HÀNG ĐẦU (TOP 15 TRUY CẬP NHIỀU NHẤT) ---
    // Sắp xếp giảm dần theo lượt click xem (view_count)
    @Query(value = "SELECT * FROM products p " +
           "WHERE p.is_active = true " +
           "ORDER BY p.view_count DESC " +
           "LIMIT 15", nativeQuery = true)
    List<Product> getTopTrendingProducts();
}