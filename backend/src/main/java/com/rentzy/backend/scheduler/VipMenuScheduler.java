package com.rentzy.backend.scheduler;

import com.rentzy.backend.model.MenuStatus;
import com.rentzy.backend.model.VipWeeklyMenu;
import com.rentzy.backend.repository.VipWeeklyMenuRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class VipMenuScheduler {

    private final VipWeeklyMenuRepository vipWeeklyMenuRepository;

    // Chạy ngầm mỗi 30 phút (1.800.000 milliseconds)
    @Scheduled(fixedRate = 1800000)
    @Transactional
    public void autoApproveExpiredMenus() {
        // Tìm toàn bộ các đơn Staff đã gửi và đang chờ khách duyệt
        List<VipWeeklyMenu> waitingMenus = vipWeeklyMenuRepository.findByStatus(MenuStatus.WAITING_CUSTOMER);
        LocalDateTime now = LocalDateTime.now();
        
        for (VipWeeklyMenu menu : waitingMenus) {
            // Nếu có deadline và thời gian hiện tại đã vượt quá deadline
            if (menu.getDeadlineTime() != null && now.isAfter(menu.getDeadlineTime())) {
                menu.setStatus(MenuStatus.AUTO_APPROVED);
                vipWeeklyMenuRepository.save(menu);
                System.out.println("Hệ thống tự động chốt đơn tuần " + menu.getWeekNumber() + " của ID: " + menu.getId() + " do quá hạn phản hồi.");
            }
        }
    }
}