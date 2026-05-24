package com.rentzy.backend.controller;

import com.rentzy.backend.model.SubscriptionStatus;
import com.rentzy.backend.model.User;
import com.rentzy.backend.repository.UserRepository;
import com.rentzy.backend.repository.VipSubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/vip-subscriptions")
@RequiredArgsConstructor
@CrossOrigin("*") 
public class VipSubscriptionController {

    private final VipSubscriptionRepository vipSubscriptionRepository;
    private final UserRepository userRepository;

    @GetMapping("/my-active")
    public ResponseEntity<?> checkMyVipStatus(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(403).body(Map.of("isActive", false));
        }

        try {
            User user = userRepository.findByEmail(principal.getName()).orElseThrow();

            // 🔥 ĐÃ TỐI ƯU: Chỉ 1 câu lệnh gọi thẳng xuống DB
            boolean isActive = vipSubscriptionRepository.existsByUserIdAndStatus(user.getId(), SubscriptionStatus.ACTIVE);

            return ResponseEntity.ok(Map.of("isActive", isActive));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.ok(Map.of("isActive", false));
        }
    }
}