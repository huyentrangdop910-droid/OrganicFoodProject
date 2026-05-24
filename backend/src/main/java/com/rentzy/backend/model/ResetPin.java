package com.rentzy.backend.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Table(name = "reset_pins")
public class ResetPin {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String email;
    private String pin; // Mã 6 số
    private LocalDateTime expiryDate; // Hạn sử dụng
}