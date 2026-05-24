// package com.rentzy.backend.repository;

// import java.time.LocalDateTime;
// import com.rentzy.backend.model.Order;
// import org.springframework.data.jpa.repository.JpaRepository;
// import org.springframework.data.jpa.repository.Query;
// import org.springframework.data.repository.query.Param;
// import org.springframework.stereotype.Repository;

// import java.util.List;

// @Repository
// public interface OrderRepository extends JpaRepository<Order, Long> {

//     List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
//     List<Order> findAllByOrderByCreatedAtDesc();
//     long count();
//     List<Order> findAllByStatus(String status);
//     List<Order> findByCreatedAtAfterOrderByCreatedAtDesc(LocalDateTime dateTime);
//     List<Order> findTop20ByOrderByCreatedAtDesc();

//     // 1. Tổng doanh thu chuẩn
//     @Query(value = "SELECT SUM(total_amount) FROM orders WHERE status IN ('Đã Thanh Toán', 'Đã Giao Hàng')", nativeQuery = true)
//     Long calculateExactTotalRevenue();

//     // 2. Tổng lợi nhuận tổng quan (Đã fix triệt để lỗi NULL của gói VIP bằng cách tính lợi nhuận từng dòng rồi mới SUM)
//     @Query(value = "SELECT CAST(SUM((od.price - COALESCE(p.import_price, 0)) * od.quantity) AS SIGNED) " +
//            "FROM order_details od " +
//            "JOIN orders o ON od.order_id = o.id " +
//            "JOIN products p ON od.product_id = p.id " +
//            "WHERE o.status IN ('Đã Thanh Toán', 'Đã Giao Hàng')", nativeQuery = true)
//     Long calculateExactTotalProfit();

//     // 3. Dữ liệu biểu đồ nhóm theo THÁNG trong NĂM
//     @Query(value = "SELECT DATE_FORMAT(o.created_at, '%Y-%m') as label, " +
//            "CAST(SUM(od.price * od.quantity) AS SIGNED) as totalRevenue, " +
//            "CAST(SUM((od.price - COALESCE(p.import_price, 0)) * od.quantity) AS SIGNED) as totalProfit, " +
//            "CAST(COUNT(DISTINCT o.id) AS SIGNED) as totalOrders " +
//            "FROM orders o " +
//            "JOIN order_details od ON o.id = od.order_id " +
//            "JOIN products p ON od.product_id = p.id " +
//            "WHERE o.status IN ('Đã Thanh Toán', 'Đã Giao Hàng') AND YEAR(o.created_at) = :year " +
//            "GROUP BY DATE_FORMAT(o.created_at, '%Y-%m') ORDER BY label ASC", nativeQuery = true)
//     List<Object[]> getRevenueByYear(@Param("year") int year);

//     // 4. Dữ liệu biểu đồ nhóm theo NGÀY trong THÁNG
//     @Query(value = "SELECT DATE_FORMAT(o.created_at, '%Y-%m-%d') as label, " +
//            "CAST(SUM(od.price * od.quantity) AS SIGNED) as totalRevenue, " +
//            "CAST(SUM((od.price - COALESCE(p.import_price, 0)) * od.quantity) AS SIGNED) as totalProfit, " +
//            "CAST(COUNT(DISTINCT o.id) AS SIGNED) as totalOrders " +
//            "FROM orders o " +
//            "JOIN order_details od ON o.id = od.order_id " +
//            "JOIN products p ON od.product_id = p.id " +
//            "WHERE o.status IN ('Đã Thanh Toán', 'Đã Giao Hàng') AND YEAR(o.created_at) = :year AND MONTH(o.created_at) = :month " +
//            "GROUP BY DATE_FORMAT(o.created_at, '%Y-%m-%d') ORDER BY label ASC", nativeQuery = true)
//     List<Object[]> getRevenueByMonthAndYear(@Param("year") int year, @Param("month") int month);
// }
package com.rentzy.backend.repository;

import java.time.LocalDateTime;
import com.rentzy.backend.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Order> findAllByOrderByCreatedAtDesc();
    long count();
    List<Order> findAllByStatus(String status);
    List<Order> findByCreatedAtAfterOrderByCreatedAtDesc(LocalDateTime dateTime);
    List<Order> findTop20ByOrderByCreatedAtDesc();

    // 1. Tổng doanh thu chuẩn
    @Query(value = "SELECT SUM(total_amount) FROM orders WHERE status IN ('Đã Thanh Toán', 'Đã Giao Hàng')", nativeQuery = true)
    Long calculateExactTotalRevenue();

    // 2. Tổng lợi nhuận: Dùng LEFT JOIN để không bỏ sót bất kỳ đơn nào (kể cả không có order_details)
    @Query(value = "SELECT CAST(SUM(COALESCE(o.total_amount, 0) - COALESCE(cost.total_cost, 0)) AS SIGNED) " +
           "FROM orders o " +
           "LEFT JOIN (" +
           "  SELECT od.order_id, SUM(COALESCE(p.import_price, 0) * COALESCE(od.quantity, 0)) as total_cost " +
           "  FROM order_details od JOIN products p ON od.product_id = p.id GROUP BY od.order_id" +
           ") cost ON o.id = cost.order_id " +
           "WHERE o.status IN ('Đã Thanh Toán', 'Đã Giao Hàng')", nativeQuery = true)
    Long calculateExactTotalProfit();

    // 3. Dữ liệu biểu đồ nhóm theo NĂM
    @Query(value = "SELECT DATE_FORMAT(o.created_at, '%Y-%m') as label, " +
           "CAST(SUM(COALESCE(o.total_amount, 0)) AS SIGNED) as totalRevenue, " +
           "CAST(SUM(COALESCE(o.total_amount, 0) - COALESCE(cost.total_cost, 0)) AS SIGNED) as totalProfit, " +
           "CAST(COUNT(o.id) AS SIGNED) as totalOrders " +
           "FROM orders o " +
           "LEFT JOIN (" +
           "  SELECT od.order_id, SUM(COALESCE(p.import_price, 0) * COALESCE(od.quantity, 0)) as total_cost " +
           "  FROM order_details od JOIN products p ON od.product_id = p.id GROUP BY od.order_id" +
           ") cost ON o.id = cost.order_id " +
           "WHERE o.status IN ('Đã Thanh Toán', 'Đã Giao Hàng') AND YEAR(o.created_at) = :year " +
           "GROUP BY DATE_FORMAT(o.created_at, '%Y-%m') ORDER BY label ASC", nativeQuery = true)
    List<Object[]> getRevenueByYear(@Param("year") int year);

    // 4. Dữ liệu biểu đồ nhóm theo THÁNG
    @Query(value = "SELECT DATE_FORMAT(o.created_at, '%Y-%m-%d') as label, " +
           "CAST(SUM(COALESCE(o.total_amount, 0)) AS SIGNED) as totalRevenue, " +
           "CAST(SUM(COALESCE(o.total_amount, 0) - COALESCE(cost.total_cost, 0)) AS SIGNED) as totalProfit, " +
           "CAST(COUNT(o.id) AS SIGNED) as totalOrders " +
           "FROM orders o " +
           "LEFT JOIN (" +
           "  SELECT od.order_id, SUM(COALESCE(p.import_price, 0) * COALESCE(od.quantity, 0)) as total_cost " +
           "  FROM order_details od JOIN products p ON od.product_id = p.id GROUP BY od.order_id" +
           ") cost ON o.id = cost.order_id " +
           "WHERE o.status IN ('Đã Thanh Toán', 'Đã Giao Hàng') AND YEAR(o.created_at) = :year AND MONTH(o.created_at) = :month " +
           "GROUP BY DATE_FORMAT(o.created_at, '%Y-%m-%d') ORDER BY label ASC", nativeQuery = true)
    List<Object[]> getRevenueByMonthAndYear(@Param("year") int year, @Param("month") int month);
}