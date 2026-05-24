package com.rentzy.backend.repository;

import com.rentzy.backend.model.VipSubscription;
import com.rentzy.backend.model.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VipSubscriptionRepository extends JpaRepository<VipSubscription, Long> {
    
    // Lấy toàn bộ lịch sử mua gói VIP của 1 user
    List<VipSubscription> findByUserId(Long userId);

    // Kiểm tra xem user này có gói VIP nào đang ACTIVE không (Dùng để check quyền truy cập trang Member VIP)
    Optional<VipSubscription> findFirstByUserIdAndStatusOrderByIdDesc(Long userId, SubscriptionStatus status);

    ///TỐI ƯU HIỆU NĂNG CHO API CHECK VIP
    boolean existsByUserIdAndStatus(Long userId, SubscriptionStatus status);
}