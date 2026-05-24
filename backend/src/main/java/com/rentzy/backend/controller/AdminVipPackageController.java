package com.rentzy.backend.controller;

import com.rentzy.backend.model.Product;
import com.rentzy.backend.model.ProductType;
import com.rentzy.backend.service.VipPackageService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/vip-packages")
@PreAuthorize("hasAuthority('ADMIN') or hasRole('ADMIN')") // 🔒 CHỐT CHẶN: Chỉ Admin tối cao mới được gọi API này
public class AdminVipPackageController {

    private final VipPackageService vipPackageService;

    public AdminVipPackageController(VipPackageService vipPackageService) {
        this.vipPackageService = vipPackageService;
    }

    @GetMapping
    public ResponseEntity<List<Product>> getAllPackages() {
        return ResponseEntity.ok(vipPackageService.getAllVipPackages());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getPackageById(@PathVariable Long id) {
        return ResponseEntity.ok(vipPackageService.getVipPackageById(id));
    }

    @PostMapping
    public ResponseEntity<Product> createPackage(@RequestBody Product vipProduct) {
        vipProduct.setProductType(ProductType.VIP_PACKAGE);
        return ResponseEntity.ok(vipPackageService.createVipPackage(vipProduct));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> updatePackage(@PathVariable Long id, @RequestBody Product updateData) {
        return ResponseEntity.ok(vipPackageService.updateVipPackage(id, updateData));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePackage(@PathVariable Long id) {
        vipPackageService.deleteVipPackage(id);
        return ResponseEntity.noContent().build();
    }
}


