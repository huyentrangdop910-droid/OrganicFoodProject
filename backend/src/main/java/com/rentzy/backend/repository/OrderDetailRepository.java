package com.rentzy.backend.repository;

import com.rentzy.backend.dto.ProductStatDTO; 
import com.rentzy.backend.model.OrderDetail;
import org.springframework.data.domain.Pageable; 
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderDetailRepository extends JpaRepository<OrderDetail, Long> {

    // 1. Thống kê top sản phẩm BÁN CHẠY NHẤT (Bỏ chữ LIMIT 5 đi, thêm Pageable)
    @Query("SELECT new com.rentzy.backend.dto.ProductStatDTO(p.name, SUM(od.quantity)) " +
           "FROM OrderDetail od JOIN od.product p " +
           "GROUP BY p.id, p.name ORDER BY SUM(od.quantity) DESC")
    List<ProductStatDTO> getTopSellingProducts(Pageable pageable);

    // 2. Thống kê top sản phẩm Ế NHẤT (Bỏ chữ LIMIT 5 đi, thêm Pageable)
    @Query("SELECT new com.rentzy.backend.dto.ProductStatDTO(p.name, SUM(od.quantity)) " +
           "FROM OrderDetail od JOIN od.product p " +
           "GROUP BY p.id, p.name ORDER BY SUM(od.quantity) ASC")
    List<ProductStatDTO> getWorstSellingProducts(Pageable pageable);
}