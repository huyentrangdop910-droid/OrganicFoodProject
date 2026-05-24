package com.rentzy.backend.controller;

import com.rentzy.backend.model.*;
import com.rentzy.backend.repository.OrderRepository;
import com.rentzy.backend.repository.UserRepository;
import com.rentzy.backend.repository.VipSubscriptionRepository;
import com.rentzy.backend.repository.VipWeeklyMenuRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/v1/vip-weekly")
@RequiredArgsConstructor
@CrossOrigin("*")
public class VipWeeklyMenuController {

    private final VipWeeklyMenuRepository vipWeeklyMenuRepository;
    private final VipSubscriptionRepository vipSubscriptionRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    // =========================================================================
    // 1. DÀNH CHO KHÁCH HÀNG (CUSTOMER)
    // =========================================================================

    // 1.1 Lấy toàn bộ thực đơn 4 tuần của gói VIP đang hoạt động
    @GetMapping("/my-menus")
    public ResponseEntity<?> getMyWeeklyMenus(Principal principal) {
        if (principal == null) return ResponseEntity.status(401).body("Chưa đăng nhập");

        User user = userRepository.findByEmail(principal.getName()).orElseThrow();

        // Lấy gói VIP đang Active của user
        VipSubscription activeSub = vipSubscriptionRepository.findFirstByUserIdAndStatusOrderByIdDesc(user.getId(), SubscriptionStatus.ACTIVE).orElse(null);

        if (activeSub == null) {
            return ResponseEntity.ok(Collections.emptyList());
        }

        // Trả về danh sách các tuần dưới dạng Map để tránh lỗi LazyInitializationException
        List<VipWeeklyMenu> myMenus = vipWeeklyMenuRepository.findByVipSubscriptionId(activeSub.getId());
        List<Map<String, Object>> result = new ArrayList<>();
        for (VipWeeklyMenu m : myMenus) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", m.getId());
            map.put("weekNumber", m.getWeekNumber());
            map.put("deliveryDays", m.getDeliveryDays());
            map.put("customerNote", m.getCustomerNote());
            map.put("staffMenuDetails", m.getStaffMenuDetails());
            map.put("deadlineTime", m.getDeadlineTime());
            map.put("status", m.getStatus());
            result.add(map);
        }
        return ResponseEntity.ok(result);
    }

    // 1.2 Khách hàng cập nhật ngày giao & ghi chú cho 1 tuần cụ thể (Ví dụ: Tuần 1)
    @PutMapping("/{id}/submit-preferences")
    public ResponseEntity<?> submitPreferences(@PathVariable Long id, @RequestBody Map<String, String> request) {
        VipWeeklyMenu menu = vipWeeklyMenuRepository.findById(id).orElseThrow();
        
        menu.setDeliveryDays(request.get("deliveryDays"));
        menu.setCustomerNote(request.get("customerNote"));
        menu.setStatus(MenuStatus.PENDING_STAFF); // Gửi cho Staff lên thực đơn
        
        vipWeeklyMenuRepository.save(menu);
        return ResponseEntity.ok(Map.of("message", "Đã gửi yêu cầu tuần " + menu.getWeekNumber() + " cho hệ thống!"));
    }

    // 1.3 Khách hàng duyệt thực đơn (Chốt đơn)
    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approveMenu(@PathVariable Long id) {
        VipWeeklyMenu menu = vipWeeklyMenuRepository.findById(id).orElseThrow();
        menu.setStatus(MenuStatus.APPROVED);
        vipWeeklyMenuRepository.save(menu);
        return ResponseEntity.ok(Map.of("message", "Bạn đã chốt thực đơn tuần " + menu.getWeekNumber() + " thành công!"));
    }

    // 1.4 Khách hàng yêu cầu đổi món
    @PutMapping("/{id}/request-change")
    public ResponseEntity<?> requestChangeMenu(@PathVariable Long id, @RequestBody Map<String, String> request) {
        VipWeeklyMenu menu = vipWeeklyMenuRepository.findById(id).orElseThrow();
        
        // Cập nhật lại note để staff đọc được yêu cầu đổi
        String oldNote = menu.getCustomerNote() != null ? menu.getCustomerNote() : "";
        String feedback = request.get("feedback");
        menu.setCustomerNote(oldNote + " | YÊU CẦU ĐỔI: " + feedback);
        
        menu.setStatus(MenuStatus.CUSTOMER_MODIFIED); // Trạng thái khách đòi đổi món
        vipWeeklyMenuRepository.save(menu);
        
        return ResponseEntity.ok(Map.of("message", "Đã gửi yêu cầu đổi món cho Nhân viên!"));
    }


    // =========================================================================
    // 2. DÀNH CHO NHÂN VIÊN (STAFF/ADMIN)
    // =========================================================================

    // 2.1 Staff lấy toàn bộ các tuần đang cần xử lý (Khách vừa gửi yêu cầu HOẶC khách đòi đổi món)
    @GetMapping("/pending-tasks")
    public ResponseEntity<?> getPendingMenusForStaff() {
        List<VipWeeklyMenu> allMenus = vipWeeklyMenuRepository.findAll();
        
        // Lọc ra những đơn đang cần Staff giải quyết
        List<Map<String, Object>> result = new ArrayList<>();
        for (VipWeeklyMenu m : allMenus) {
            // Hiển thị tất cả các trạng thái Staff cần theo dõi:
            // PENDING_STAFF   -> Khách vừa gửi, cần Staff lên thực đơn
            // CUSTOMER_MODIFIED -> Khách đòi đổi món, cần Staff chỉnh lại
            // WAITING_CUSTOMER -> Staff đã gửi, đang chờ khách duyệt
            // APPROVED        -> Khách đã chốt, Staff cần tạo đơn giao hàng
            if (m.getStatus() == MenuStatus.PENDING_STAFF
                    || m.getStatus() == MenuStatus.CUSTOMER_MODIFIED
                    || m.getStatus() == MenuStatus.WAITING_CUSTOMER
                    || m.getStatus() == MenuStatus.APPROVED) {

                Map<String, Object> map = new HashMap<>();
                map.put("id", m.getId());
                map.put("weekNumber", m.getWeekNumber());
                map.put("deliveryDays", m.getDeliveryDays());
                map.put("customerNote", m.getCustomerNote());
                map.put("staffMenuDetails", m.getStaffMenuDetails());
                map.put("status", m.getStatus());

                // Kéo thêm thông tin khách hàng từ VipSubscription
                User u = m.getVipSubscription().getUser();
                Map<String, String> customerMap = new HashMap<>();
                customerMap.put("fullName", u.getFullName());
                customerMap.put("email", u.getEmail());
                customerMap.put("phone", u.getPhone());
                map.put("customer", customerMap);

                result.add(map);
            }
        }
        return ResponseEntity.ok(result);
    }

    // 2.2 Staff điền thực đơn và Gửi cho Khách duyệt
    @PutMapping("/{id}/send-menu")
    public ResponseEntity<?> sendMenuToCustomer(@PathVariable Long id, @RequestBody Map<String, String> request) {
        VipWeeklyMenu menu = vipWeeklyMenuRepository.findById(id).orElseThrow();
        
        menu.setStaffMenuDetails(request.get("staffMenuDetails"));
        menu.setStatus(MenuStatus.WAITING_CUSTOMER);
        
        // Set hạn chót phản hồi (Ví dụ: 2 ngày sau kể từ lúc staff gửi)
        menu.setDeadlineTime(LocalDateTime.now().plusDays(2));
        
        vipWeeklyMenuRepository.save(menu);
        return ResponseEntity.ok(Map.of("message", "Đã gửi thực đơn tuần " + menu.getWeekNumber() + " cho khách hàng duyệt!"));
    }

    // 2.3 Staff Tạo Đơn Hàng Thật để Shipper đi giao (Khi thực đơn đã được APPROVED)
    @PostMapping("/{id}/create-order")
    public ResponseEntity<?> createRealOrderForVip(@PathVariable Long id) {
        VipWeeklyMenu menu = vipWeeklyMenuRepository.findById(id).orElseThrow();

        if (menu.getStatus() != MenuStatus.APPROVED && menu.getStatus() != MenuStatus.AUTO_APPROVED) {
            return ResponseEntity.badRequest().body("Chỉ có thể tạo đơn giao hàng khi thực đơn đã được chốt (APPROVED)!");
        }

        User user = menu.getVipSubscription().getUser();

        Order order = Order.builder()
                .orderCode("VIP-W" + menu.getWeekNumber() + "-" + (System.currentTimeMillis() % 10000))
                .user(user)
                .totalAmount(0L) // Giá = 0 vì khách đã thanh toán gói VIP từ đầu
                .paymentMethod("GÓI THÀNH VIÊN VIP")
                .status("Chờ Xác Nhận") 
                .createdAt(LocalDateTime.now())
                .shippingName(user.getFullName() != null ? user.getFullName() : user.getUsername())
                .shippingPhone(user.getPhone() != null ? user.getPhone() : "Chưa cập nhật")                
                // Nhét lịch giao và thực đơn tuần vào địa chỉ để Shipper dễ nhìn
                .shippingAddress("LỊCH GIAO: " + menu.getDeliveryDays() + " | THỰC ĐƠN TUẦN " + menu.getWeekNumber() + ": " + menu.getStaffMenuDetails())
                .build();

        orderRepository.save(order);

        return ResponseEntity.ok(Map.of("message", "Đã tạo đơn giao hàng thật cho tuần " + menu.getWeekNumber() + " thành công!"));
    }
}