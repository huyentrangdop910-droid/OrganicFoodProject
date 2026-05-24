package com.rentzy.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendResetPinEmail(String toEmail, String pin) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("organicfood.cskh@gmail.com"); // Trùng với email ở Bước 2
        message.setTo(toEmail);
        message.setSubject("[Organic Food] Mã PIN Khôi phục mật khẩu");
        message.setText("Chào bạn,\n\n" +
                "Mã PIN khôi phục mật khẩu của bạn là: " + pin + "\n\n" +
                "Mã này sẽ hết hạn sau 15 phút. Vui lòng không chia sẻ mã này cho bất kỳ ai.\n\n" +
                "Trân trọng,\nĐội ngũ Organic Food.");
        
        mailSender.send(message);
    }
}