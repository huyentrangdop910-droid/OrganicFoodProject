

package com.rentzy.backend.service;

import com.rentzy.backend.model.Product;
import com.rentzy.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }
    
    public List<Product> getPublicProducts() {
        return productRepository.findByIsActiveTrue();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id).orElse(null);
    }

    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    public List<Product> searchProducts(String keyword) {
        return productRepository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(keyword, keyword);
    }

    public void updateStatus(Long id, boolean isActive) {
        Product product = productRepository.findById(id).orElse(null);
        if (product != null) {
            product.setActive(isActive);
            productRepository.save(product);
        }
    }
    /**
     * Logic Gợi ý sản phẩm tương tự (Content-Based)
     */
    @Transactional(readOnly = true)
    public List<Product> getSimilarProducts(Long productId) {
        Product currentProduct = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm với ID: " + productId));
        
        if (currentProduct.getCategory() == null) {
            return List.of(); // Trả về danh sách rỗng nếu sản phẩm chưa phân loại danh mục
        }

        return productRepository.findTop4ByCategoryIdAndIdNot(currentProduct.getCategory().getId(), productId);
    }

    /**
     * Logic Gợi ý sản phẩm thường được mua kèm (Collaborative Filtering)
     * Kết hợp cơ chế xử lý thông minh khi hệ thống chưa đủ dữ liệu đơn hàng
     */
    @Transactional(readOnly = true)
    public List<Product> getBoughtTogetherProducts(Long productId) {
        // 1. Chạy thuật toán lọc cộng tác dựa trên dữ liệu giỏ hàng/đơn hàng thực tế
        List<Product> recommendedProducts = productRepository.recommendProductsBoughtTogether(productId);
        
        // 2. Cơ chế Fallback (Xử lý thông minh): Nếu sản phẩm mới chưa có lịch sử mua kèm,
        // tự động chuyển hướng gợi ý sang các sản phẩm cùng danh mục để giao diện không bị trống.
        if (recommendedProducts.isEmpty()) {
            Product currentProduct = productRepository.findById(productId).orElse(null);
            if (currentProduct != null && currentProduct.getCategory() != null) {
                recommendedProducts = productRepository.findTop4ByCategoryIdAndIdNot(currentProduct.getCategory().getId(), productId);
            }
        }
        
        return recommendedProducts;
    }
    @Transactional(readOnly = true)
public List<Product> getTabRecommendations(Long lastViewedId) {
    // 1. Trường hợp khách mới hoàn toàn (chưa xem sản phẩm nào)
    if (lastViewedId == null) {
        return productRepository.findTop8RandomProducts();
    }

    // 2. Tìm thông tin sản phẩm xem gần đây nhất bằng câu lệnh if-else tường minh
    Product product = productRepository.findById(lastViewedId).orElse(null);
    if (product == null) {
        return productRepository.findTop8RandomProducts(); // Fallback nếu ID không tồn tại
    }

    // 3. Bóc tách danh mục
    Long categoryId = (product.getCategory() != null) ? product.getCategory().getId() : null;
    
    // 4. Ép kiểu tường minh giá từ int sang double nguyên thủy để khớp khớp với Repository
    double currentPrice = (double) product.getPrice(); 

    // 5. Trả về kết quả gợi ý tối ưu theo danh mục và tầm giá
    return productRepository.findPersonalizedRecommendations(
        product.getId(), 
        categoryId, 
        currentPrice
    );
}
    /// api tìm kiếm và sản phẩm nổi bật 
    // Thêm vào ProductService.java
@Transactional
public Product getProductByIdAndIncrementView(Long id) {
    Product product = productRepository.findById(id).orElse(null);
    if (product != null) {
        product.setViewCount(product.getViewCount() + 1);
        productRepository.save(product);
    }
    return product;
}

public List<Product> getBestSellers() {
    return productRepository.getBestSellerProducts();
}

public List<Product> getTopSearches() {
    return productRepository.getTopTrendingProducts();
}
}