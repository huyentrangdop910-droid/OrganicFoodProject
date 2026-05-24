package com.rentzy.backend.controller;

import com.rentzy.backend.model.Product;
import com.rentzy.backend.model.ProductType;
import com.rentzy.backend.repository.ProductRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/vip-packages") // API công khai cho khách xem gói
public class CustomerVipPackageController {

    private final ProductRepository productRepository;

    public CustomerVipPackageController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @GetMapping
    public ResponseEntity<List<Product>> getVipPackagesForCustomer() {
        // Khách hàng vãng lai hay thành viên đều xem được danh sách các gói VIP để nhấn Đăng ký
        List<Product> vipPackages = productRepository.findByProductType(ProductType.VIP_PACKAGE);
        return ResponseEntity.ok(vipPackages);
    }
}