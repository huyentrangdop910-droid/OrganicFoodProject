
package com.rentzy.backend.repository;

import com.rentzy.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.rentzy.backend.model.Role;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    // Đổi tìm kiếm bằng Username sang tìm bằng Email
    Optional<User> findByEmail(String email);

    long countByRole(Role role);

    // Lấy danh sách user dựa theo quyền (VD: Lấy tất cả EMPLOYEE/MANAGER)
    List<User> findByRole(Role role);
    
    // Đã xóa existsByUsername, chỉ giữ lại kiểm tra Email
    boolean existsByEmail(String email);
}