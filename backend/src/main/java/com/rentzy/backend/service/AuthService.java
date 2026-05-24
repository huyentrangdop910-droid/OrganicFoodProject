
package com.rentzy.backend.service;

import com.rentzy.backend.dto.AuthResponse;
import com.rentzy.backend.dto.LoginRequest;
import com.rentzy.backend.dto.RegisterRequest;
import com.rentzy.backend.model.Role;
import com.rentzy.backend.model.User;
import com.rentzy.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.rentzy.backend.repository.ResetPinRepository;
import com.rentzy.backend.model.ResetPin;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final ResetPinRepository resetPinRepository;
    private final EmailService emailService;

    /**
     * Xử lý logic Đăng Ký
     */
    public AuthResponse register(RegisterRequest request) {
        // 1. Kiểm tra xem Email đã tồn tại chưa (Thay vì Username)
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email này đã được sử dụng!");
        }

        // 2. Tạo đối tượng User mới (Dùng dữ liệu từ request mới)
        var user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword())) // Mã hóa mật khẩu
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .address(request.getAddress())
                .role(Role.USER) // Gán vai trò mặc định là USER
                .build();

        // 3. Lưu user vào database
        userRepository.save(user);

        // 4. Tạo bộ đôi Token và trả về
        var accessToken = jwtService.generateToken(user);
        var refreshToken = jwtService.generateRefreshToken(user);
        
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .build();
    }

    /**
     * Xử lý logic Đăng Nhập
     */
    public AuthResponse login(LoginRequest request) {
        // 1. Xác thực người dùng bằng EMAIL và Password
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(), // Quan trọng: Đổi thành getEmail()
                        request.getPassword()
                )
        );

        // 2. Nếu xác thực thành công, tìm lại user trong DB bằng EMAIL
        var user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Lỗi xác thực: Không tìm thấy người dùng"));

        // 3. Tạo bộ đôi Token và trả về
        var accessToken = jwtService.generateToken(user);
        var refreshToken = jwtService.generateRefreshToken(user);
        
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .build();
    }
    
    /**
     * Xử lý logic CẤP LẠI TOKEN (Silent Refresh)
     */
    public AuthResponse refreshToken(String refreshToken) {
        // 1. Giải mã email từ refreshToken (bên trong JwtService, Subject lúc này là Email)
        String userEmail = jwtService.extractUsername(refreshToken);
        
        if (userEmail != null) {
            var user = userRepository.findByEmail(userEmail)
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng sở hữu thẻ này"));
                    
            // 2. Kiểm tra Refresh Token còn hạn không và có đúng của user này không
            if (jwtService.isTokenValid(refreshToken, user)) {
                // 3. Cấp Access Token mới tinh (sống thêm 15 phút nữa)
                var accessToken = jwtService.generateToken(user);
                
                return AuthResponse.builder()
                        .accessToken(accessToken)
                        .refreshToken(refreshToken) // Thường thì giữ nguyên refresh token cũ cho đến khi nó hết 7 ngày
                        .build();
            }
        }
        throw new IllegalArgumentException("Refresh Token không hợp lệ hoặc đã hết hạn!");
    }
    public void forgotPassword(String email) {
        // 1. Kiểm tra email có tồn tại không
        userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Email không tồn tại trong hệ thống."));

        // 2. Xóa các mã PIN cũ của email này (nếu có)
        resetPinRepository.deleteByEmail(email);

        // 3. Tạo mã PIN 6 số ngẫu nhiên
        String pin = String.format("%06d", new java.util.Random().nextInt(999999));

        // 4. Lưu vào DB (Sống 15 phút)
        resetPinRepository.save(ResetPin.builder()
                .email(email)
                .pin(pin)
                .expiryDate(java.time.LocalDateTime.now().plusMinutes(15))
                .build());

        // 5. Gửi email
        emailService.sendResetPinEmail(email, pin);
    }

    public void resetPassword(String email, String pin, String newPassword) {
        // 1. Tìm mã PIN hợp lệ
        ResetPin resetPin = resetPinRepository.findByEmailAndPin(email, pin)
                .orElseThrow(() -> new IllegalArgumentException("Mã PIN không đúng."));

        // 2. Kiểm tra hạn sử dụng
        if (resetPin.getExpiryDate().isBefore(java.time.LocalDateTime.now())) {
            throw new IllegalArgumentException("Mã PIN đã hết hạn. Vui lòng yêu cầu mã mới.");
        }

        // 3. Cập nhật mật khẩu mới
        User user = userRepository.findByEmail(email).get();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // 4. Xóa mã PIN sau khi dùng xong
        resetPinRepository.deleteByEmail(email);
    }
    
}