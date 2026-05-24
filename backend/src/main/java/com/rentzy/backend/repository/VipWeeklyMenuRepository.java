package com.rentzy.backend.repository;

import com.rentzy.backend.model.VipWeeklyMenu;
import com.rentzy.backend.model.MenuStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface VipWeeklyMenuRepository extends JpaRepository<VipWeeklyMenu, Long> {

    // Lấy toàn bộ lịch sử thực đơn theo 1 gói VIP cụ thể
    List<VipWeeklyMenu> findByVipSubscriptionId(Long subscriptionId);

    // Lấy thực đơn của 1 tuần cụ thể trong gói VIP đó
    Optional<VipWeeklyMenu> findByVipSubscriptionIdAndWeekNumber(Long subscriptionId, Integer weekNumber);

    // BÍ KÍP CRONJOB: Tìm tất cả các thực đơn đang chờ khách duyệt mà ĐÃ QUÁ HẠN chót
    // Hàm này sẽ được Spring Boot @Scheduled gọi tự động để chốt đơn (AUTO_APPROVED)
    List<VipWeeklyMenu> findByStatusAndDeadlineTimeBefore(MenuStatus status, LocalDateTime currentTime);

    //TÌM CÁC ĐƠN ĐANG CHỜ KHÁCH DUYỆT
    List<VipWeeklyMenu> findByStatus(MenuStatus status);
}