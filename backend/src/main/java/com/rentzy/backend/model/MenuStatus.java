package com.rentzy.backend.model;

public enum MenuStatus {
    PENDING_STAFF,       // Khách vừa gửi form yêu cầu, chờ Staff lên thực đơn
    WAITING_CUSTOMER,    // Staff đã lên thực đơn, chờ Khách duyệt trước giờ G
    CUSTOMER_MODIFIED,   // Khách không chịu món nào đó, gửi yêu cầu đổi món
    APPROVED,            // Khách chủ động ấn "Đồng ý" chốt thực đơn
    AUTO_APPROVED        // Khách bơ quá hạn chót, hệ thống tự động chốt đơn
}