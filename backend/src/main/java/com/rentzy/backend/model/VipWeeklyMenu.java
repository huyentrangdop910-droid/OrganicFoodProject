package com.rentzy.backend.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "vip_weekly_menus")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VipWeeklyMenu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Thuộc về gói đăng ký VIP nào
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subscription_id", nullable = false)
    private VipSubscription vipSubscription;

    @Column(name = "week_number", nullable = false)
    private Integer weekNumber; // Tuần thứ mấy (Tuần 1, Tuần 2,...) tính từ ngày mua

    @Column(name = "delivery_days", nullable = false)
    private String deliveryDays; // Lưu chuỗi dạng "T3, T6" hoặc "T2, T5" khách chọn

    @Column(name = "customer_note", columnDefinition = "TEXT")
    private String customerNote; // Khách note: "Tôi muốn ăn healthy, có cá có thịt"

    @Column(name = "staff_menu_details", columnDefinition = "TEXT")
    private String staffMenuDetails; // Danh sách món do Staff lên gửi cho khách

    @Column(name = "deadline_time")
    private LocalDateTime deadlineTime; // Hạn chót bắt buộc khách phải chốt (VD: 20:00 tối CN)

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private MenuStatus status = MenuStatus.PENDING_STAFF;
}
