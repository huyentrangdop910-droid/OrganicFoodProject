


package com.rentzy.backend.service;

import com.rentzy.backend.dto.CartItemDto;
import com.rentzy.backend.dto.OrderResponse;
import com.rentzy.backend.dto.PlaceOrderRequest;
import com.rentzy.backend.exception.NotFoundException;
import com.rentzy.backend.model.*;
import com.rentzy.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.rentzy.backend.dto.RecentPurchaseDTO;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.Collections;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final VipSubscriptionRepository vipSubscriptionRepository;
    
    // 🔥 ĐÃ THÊM: Gọi Repo của Thực đơn tuần để tự động tạo 4 tuần
    private final VipWeeklyMenuRepository vipWeeklyMenuRepository;

    public List<OrderResponse> getAllOrders() {
        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc();
        return orders.stream().map(this::mapToOrderResponse).collect(Collectors.toList());
    }

    @Transactional
    public void updateOrderStatusByStaff(Long orderId, String newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Order not found"));
        order.setStatus(newStatus);
        orderRepository.save(order);
    }

    public List<OrderResponse> getMyOrders(String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new NotFoundException("User not found"));
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return orders.stream().map(this::mapToOrderResponse).collect(Collectors.toList());
    }

    private OrderResponse mapToOrderResponse(Order order) {
        return OrderResponse.builder()
                .id(order.getId())
                .orderCode(order.getOrderCode())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .createdAt(order.getCreatedAt())
                .shippingName(order.getShippingName())
                .shippingPhone(order.getShippingPhone())
                .shippingAddress(order.getShippingAddress())
                .fullName(order.getShippingName()) 
                .phoneNumber(order.getShippingPhone()) 
                .items(order.getOrderDetails().stream().map(detail -> CartItemDto.builder()
                        .productId(detail.getProduct().getId())
                        .productName(detail.getProduct().getName())
                        .productImageUrl(detail.getProduct().getImageUrls() != null && !detail.getProduct().getImageUrls().isEmpty() ? detail.getProduct().getImageUrls().get(0) : "")
                        .price(Math.toIntExact(detail.getPrice()))
                        .quantity(detail.getQuantity())
                        .unit(detail.getProduct().getUnit())
                        .categoryName(detail.getProduct().getCategory() != null ? detail.getProduct().getCategory().getName() : "Chưa phân loại")
                        .build()).collect(Collectors.toList()))
                .build();
    }

    @Transactional
    public void placeOrder(String username, PlaceOrderRequest request) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new NotFoundException("User not found"));
        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() -> new NotFoundException("Cart not found"));

        Address address = null;
        if (request.getAddressId() != null) {
             address = addressRepository.findById(request.getAddressId()).orElse(null);
        }

        List<CartItem> itemsToBuy = cart.getItems().stream()
                .filter(item -> request.getSelectedCartItemIds().contains(item.getId()))
                .collect(Collectors.toList());

        if (itemsToBuy.isEmpty()) return;

        // 🔥 1. CHUẨN HÓA KIỂM TRA GÓI VIP (Dùng enum ProductType thay vì check chuỗi)
        CartItem vipCartItem = itemsToBuy.stream()
                .filter(item -> item.getProduct().getProductType() == ProductType.VIP_PACKAGE)
                .findFirst()
                .orElse(null);
        
        boolean hasVipPackage = (vipCartItem != null);

        long totalAmount = itemsToBuy.stream()
                .mapToLong(item -> (long) item.getProduct().getPrice() * item.getQuantity())
                .sum();

        // 🔥 2. XỬ LÝ TRẠNG THÁI ĐƠN HÀNG (Nếu mua VIP qua VNPAY thì xong luôn)
        String orderStatus = request.getPaymentMethod().equals("VNPAY") ? "Đã Thanh Toán" : "Chờ Xác Nhận";
        if (hasVipPackage && request.getPaymentMethod().equals("VNPAY")) {
            orderStatus = "Hoàn Tất"; // Gói ảo, trả tiền xong coi như nhận xong
        }

        Order order = Order.builder()
                .orderCode("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .user(user)
                .totalAmount(totalAmount)
                .paymentMethod(request.getPaymentMethod())
                .status(orderStatus) 
                .createdAt(LocalDateTime.now())
                .build();

        if (address != null) {
            order.setShippingName(address.getFullName());
            order.setShippingPhone(address.getPhoneNumber());
            order.setShippingAddress(address.getStreetAddress() + ", " + address.getWard() + ", " + address.getDistrict() + ", " + address.getCity());
        }

        List<OrderDetail> details = new ArrayList<>();
        for (CartItem item : itemsToBuy) {
            OrderDetail detail = OrderDetail.builder()
                    .order(order) 
                    .product(item.getProduct())
                    .quantity(item.getQuantity())
                    .price((long) item.getProduct().getPrice())
                    .build();
            details.add(detail);
        }
        
        order.setOrderDetails(details);
        orderRepository.save(order);

        // =======================================================================
        // 🔥 3. KÍCH HOẠT QUYỀN VIP VÀ TỰ ĐỘNG ĐẺ RA THỰC ĐƠN TỪNG TUẦN
        // =======================================================================
        if (hasVipPackage && request.getPaymentMethod().equals("VNPAY")) {
            
            // Lấy thời hạn của gói (Mặc định 1 tháng nếu admin quên nhập)
            int months = (vipCartItem.getProduct().getDurationMonths() != null && vipCartItem.getProduct().getDurationMonths() > 0) 
                         ? vipCartItem.getProduct().getDurationMonths() 
                         : 1;
            int totalWeeks = months * 4; // Tính ra tổng số tuần (1 tháng = 4 tuần)

            // 3.1. Tạo gói Subscription
            VipSubscription sub = new VipSubscription();
            sub.setUser(user);
            sub.setStartDate(LocalDate.now());
            sub.setEndDate(LocalDate.now().plusMonths(months));
            sub.setStatus(SubscriptionStatus.ACTIVE); 
            sub = vipSubscriptionRepository.save(sub); // Lưu để lấy ID gốc

            // 3.2. Sinh ra các tuần chờ xử lý (Week 1, Week 2, Week 3, Week 4...)
            List<VipWeeklyMenu> weeklyMenusToSave = new ArrayList<>();
            for (int i = 1; i <= totalWeeks; i++) {
                VipWeeklyMenu weeklyMenu = VipWeeklyMenu.builder()
                        .vipSubscription(sub)
                        .weekNumber(i)
                        .deliveryDays("") // Để rỗng, chờ khách vào mục MemberVip điền
                        .status(MenuStatus.PENDING_STAFF)
                        .build();
                weeklyMenusToSave.add(weeklyMenu);
            }
            
            // Lưu toàn bộ danh sách 4 tuần vào Database
            vipWeeklyMenuRepository.saveAll(weeklyMenusToSave);
        }

        cart.getItems().removeIf(item -> request.getSelectedCartItemIds().contains(item.getId()));
        cartRepository.save(cart); 
    }

    @Transactional
    public void cancelOrder(Long orderId, String username) {
        User user = userRepository.findByEmail(username).orElseThrow();
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("Unauthorized");
        }
        if ("Chờ Xác Nhận".equals(order.getStatus()) || "Đã Thanh Toán".equals(order.getStatus())) {
            order.setStatus("Đã Hủy");
            orderRepository.save(order);
        } else {
            throw new IllegalStateException("Không thể hủy đơn hàng ở trạng thái này");
        }
    }

    @Transactional
    public void updateOrderAddress(Long orderId, Long addressId, String username) {
        User user = userRepository.findByEmail(username).orElseThrow();
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Order not found"));
        
        if (!order.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("Unauthorized");
        }
        if ("Chờ Xác Nhận".equals(order.getStatus())) {
            Address newAddress = addressRepository.findById(addressId)
                    .orElseThrow(() -> new NotFoundException("Address not found"));
            
            order.setShippingName(newAddress.getFullName());
            order.setShippingPhone(newAddress.getPhoneNumber());
            order.setShippingAddress(newAddress.getStreetAddress() + ", " + newAddress.getWard() + ", " + newAddress.getDistrict() + ", " + newAddress.getCity());
            
            orderRepository.save(order);
        } else {
            throw new IllegalStateException("Chỉ có thể sửa địa chỉ khi đơn hàng chưa thanh toán/đang chờ xác nhận.");
        }
    }

    @Transactional
    public void updateOrderPaymentMethod(Long orderId, String newMethod, String username) {
        User user = userRepository.findByEmail(username).orElseThrow();
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("Unauthorized");
        }
        if ("Chờ Xác Nhận".equals(order.getStatus())) {
            order.setPaymentMethod(newMethod);
            orderRepository.save(order);
        } else {
            throw new IllegalStateException("Không thể sửa phương thức thanh toán khi đơn hàng đã xử lý hoặc đã thanh toán.");
        }
    }

    @Transactional(readOnly = true)
    public List<RecentPurchaseDTO> getRandomRecentPurchasesInOneHour() {
        LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
        List<Order> recentOrders = orderRepository.findByCreatedAtAfterOrderByCreatedAtDesc(oneHourAgo);
        
        if (recentOrders.isEmpty()) {
            recentOrders = orderRepository.findTop20ByOrderByCreatedAtDesc();
        }
        
        List<RecentPurchaseDTO> productList = new ArrayList<>();

        for (Order order : recentOrders) {
            if (order.getOrderDetails() != null && !order.getOrderDetails().isEmpty()) {
                for (OrderDetail item : order.getOrderDetails()) {
                    String imageUrl = (item.getProduct().getImageUrls() != null && !item.getProduct().getImageUrls().isEmpty()) 
                            ? item.getProduct().getImageUrls().get(0) 
                            : "https://placehold.co/80";

                    productList.add(RecentPurchaseDTO.builder()
                            .productId(item.getProduct().getId()) 
                            .productName(item.getProduct().getName())
                            .productImageUrl(imageUrl)
                            .purchasedAt(order.getCreatedAt())
                            .build());
                }
            }
        }
        Collections.shuffle(productList);
        return productList.subList(0, Math.min(productList.size(), 10));
    }
    @Transactional
    public void updateOrderStatus(Long orderId, String newStatus, String username) {
        User user = userRepository.findByEmail(username).orElseThrow();
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("Unauthorized");
        }
        order.setStatus(newStatus);
        orderRepository.save(order);
    }
}