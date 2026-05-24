package com.rentzy.backend.repository;

import com.rentzy.backend.model.ResetPin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

public interface ResetPinRepository extends JpaRepository<ResetPin, Long> {
    Optional<ResetPin> findByEmailAndPin(String email, String pin);
    
    @Transactional
    void deleteByEmail(String email); // Xóa PIN cũ nếu họ ấn gửi lại nhiều lần
}