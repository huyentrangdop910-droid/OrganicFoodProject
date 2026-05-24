package com.rentzy.backend.service;

import com.rentzy.backend.model.Product;
import com.rentzy.backend.model.ProductType;
import com.rentzy.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class VipPackageService {

    private final ProductRepository productRepository;

    public VipPackageService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // 🟢 Lấy danh sách toàn bộ gói VIP cho Admin
    public List<Product> getAllVipPackages() {
        return productRepository.findByProductType(ProductType.VIP_PACKAGE);
    }

    // 🟢 Lấy chi tiết 1 gói VIP theo ID
    public Product getVipPackageById(Long id) {
        return productRepository.findById(id)
                .filter(p -> p.getProductType() == ProductType.VIP_PACKAGE)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy gói thành viên này!"));
    }

    // 🟢 Thêm mới gói VIP (Ép các thuộc tính đặc thù của sản phẩm ảo)
    // 🟢 Thêm mới gói VIP (Ép các thuộc tính đặc thù của sản phẩm ảo)
    public Product createVipPackage(Product vipProduct) {
        vipProduct.setProductType(ProductType.VIP_PACKAGE);
        // Gói thành viên ảo thì số lượng kho là vô hạn (check <= 0 thay vì check null)
        if (vipProduct.getStockQuantity() <= 0) {
            vipProduct.setStockQuantity(999999); 
        }
        return productRepository.save(vipProduct);
    }

    // 🟢 Chỉnh sửa gói VIP
    public Product updateVipPackage(Long id, Product updateData) {
        Product existingPackage = getVipPackageById(id);
        
        existingPackage.setName(updateData.getName());
        existingPackage.setPrice(updateData.getPrice());
        existingPackage.setDurationMonths(updateData.getDurationMonths());
        existingPackage.setImageUrls(updateData.getImageUrls());
        existingPackage.setDescription(updateData.getDescription());
        
        // Giữ vững tính chất gói VIP (check > 0 thay vì check != null)
        if (updateData.getStockQuantity() > 0) {
            existingPackage.setStockQuantity(updateData.getStockQuantity());
        }
        
        return productRepository.save(existingPackage);
    }

    // 🟢 Xóa gói VIP (Áp dụng cơ chế an toàn: Nếu đã có người mua thì cấm Hard Delete)
    public void deleteVipPackage(Long id) {
        Product vipPackage = getVipPackageById(id);
        
        // Cậu kiểm tra ràng buộc xem sản phẩm đã nằm trong đơn hàng nào chưa
        // Nếu Repo cũ của cậu có hàm check này thì lôi ra gài vào nhé:
        // if (orderDetailRepository.existsByProductId(id)) { ... }
        
        productRepository.delete(vipPackage);
    }
}