package com.rentzy.backend.controller;

import com.rentzy.backend.model.Product;
import com.rentzy.backend.service.ProductService;
import com.rentzy.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final ProductRepository productRepository;

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        return ResponseEntity.ok(productService.getPublicProducts());
    }

    @GetMapping("/admin-list")
    public ResponseEntity<List<Product>> getAdminProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    // @GetMapping("/{id}")
    // public ResponseEntity<Product> getProductDetails(@PathVariable Long id) {
    //     try {
    //         Product product = productService.getProductById(id);
    //         if (product == null) return ResponseEntity.notFound().build();
    //         return ResponseEntity.ok(product);
    //     } catch (Exception e) {
    //         return ResponseEntity.notFound().build();
    //     }
    // }
    @GetMapping("/{id}")
public ResponseEntity<Product> getProductDetails(@PathVariable Long id) {
    Product product = productService.getProductByIdAndIncrementView(id);
    return product != null ? ResponseEntity.ok(product) : ResponseEntity.notFound().build();
}

    // ĐÃ FIX: Đổi Double thành int
    @GetMapping("/search")
    public ResponseEntity<List<Product>> searchProducts(
            @RequestParam(required = false, defaultValue = "") String query,
            @RequestParam(required = false, defaultValue = "0") int min,
            @RequestParam(required = false, defaultValue = "2000000000") int max) {
        try {
            List<Product> products;
            if (query != null && !query.trim().isEmpty()) {
                products = productRepository.findByNameContainingIgnoreCaseAndPriceBetween(query, min, max);
            } else {
                products = productRepository.findByPriceBetween(min, max);
            }
            return ResponseEntity.ok(products);
        } catch (Exception e) {
            e.printStackTrace(); 
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        product.setActive(false); 
        return ResponseEntity.ok(productService.saveProduct(product));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product productDetails) {
        try {
            Product existingProduct = productService.getProductById(id);
            if (existingProduct == null) return ResponseEntity.notFound().build();

            // Cập nhật thông tin cơ bản
            existingProduct.setName(productDetails.getName());
            existingProduct.setPrice(productDetails.getPrice());
            existingProduct.setImportPrice(productDetails.getImportPrice());
            existingProduct.setStockQuantity(productDetails.getStockQuantity());
            existingProduct.setDescription(productDetails.getDescription());
            existingProduct.setDetails(productDetails.getDetails());
            existingProduct.setImageUrls(productDetails.getImageUrls());
            
            // CẬP NHẬT THUỘC TÍNH THỰC PHẨM
            // existingProduct.setCategory(productDetails.getCategory());
            existingProduct.setUnit(productDetails.getUnit());
            existingProduct.setOrigin(productDetails.getOrigin());
            existingProduct.setCertification(productDetails.getCertification());
            existingProduct.setExpiryDate(productDetails.getExpiryDate());
            existingProduct.setNutritionalInfo(productDetails.getNutritionalInfo());
            
            if (productDetails.isActive() != existingProduct.isActive()) {
                existingProduct.setActive(productDetails.isActive());
            }
            
            return ResponseEntity.ok(productService.saveProduct(existingProduct));
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateProductStatus(@PathVariable Long id, @RequestParam boolean active) {
        try {
            productService.updateStatus(id, active);
            return ResponseEntity.ok("Cập nhật trạng thái thành công");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi: " + e.getMessage());
        }
    }

    // ĐÃ FIX: Đổi Double thành int
    @GetMapping("/filter")
    public ResponseEntity<List<Product>> filterByPrice(
            @RequestParam(required = false, defaultValue = "0") int min,
            @RequestParam(required = false, defaultValue = "2000000000") int max) {
        List<Product> products = productRepository.findByPriceBetween(min, max);
        return ResponseEntity.ok(products);
    }
    
    // API Endpoint phục vụ tính năng "Sản phẩm tương tự" tại trang chi tiết
    @GetMapping("/{id}/similar")
    public ResponseEntity<List<Product>> getSimilarProducts(@PathVariable Long id) {
        List<Product> recommendations = productService.getSimilarProducts(id);
        return ResponseEntity.ok(recommendations);
    }

    // API Endpoint phục vụ tính năng "Thường được mua kèm" tại giỏ hàng
    @GetMapping("/{id}/bought-together")
    public ResponseEntity<List<Product>> getBoughtTogetherProducts(@PathVariable Long id) {
        List<Product> recommendations = productService.getBoughtTogetherProducts(id);
        return ResponseEntity.ok(recommendations);
    }
    
    @GetMapping("/tab-recommendations")
    public ResponseEntity<List<Product>> getTabRecommendations(@RequestParam(required = false) Long lastViewedId) {
        List<Product> recommendations = productService.getTabRecommendations(lastViewedId);
        return ResponseEntity.ok(recommendations);
    }

    
// Thêm 2 API mới
@GetMapping("/best-sellers")
public ResponseEntity<List<Product>> getBestSellers() {
    return ResponseEntity.ok(productService.getBestSellers());
}

@GetMapping("/top-searches")
public ResponseEntity<List<Product>> getTopSearches() {
    return ResponseEntity.ok(productService.getTopSearches());
}
}