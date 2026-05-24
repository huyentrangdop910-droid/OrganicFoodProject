
package com.rentzy.backend.service;

import com.rentzy.backend.dto.AddToCartRequest;
import com.rentzy.backend.dto.CartDto;
import com.rentzy.backend.dto.CartItemDto;
import com.rentzy.backend.exception.NotFoundException;
import com.rentzy.backend.model.Cart;
import com.rentzy.backend.model.CartItem;
import com.rentzy.backend.model.Product;
import com.rentzy.backend.model.User;
import com.rentzy.backend.repository.CartItemRepository;
import com.rentzy.backend.repository.CartRepository;
import com.rentzy.backend.repository.ProductRepository;
import com.rentzy.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Transactional
    public CartItemDto addToCart(AddToCartRequest request, String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy sản phẩm"));

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Cart newCart = Cart.builder().user(user).build();
                    return cartRepository.save(newCart);
                });

        // Chỉ cần lọc trùng Product ID (Bỏ size/color)
        Optional<CartItem> existingItem = cart.getItems().stream()
                .filter(item -> item.getProduct().getId().equals(request.getProductId()))
                .findFirst();

        CartItem savedItem;

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + request.getQuantity());
            savedItem = cartItemRepository.save(item);
        } else {
            CartItem newItem = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(request.getQuantity())
                    .build(); // Bỏ size, color
            cart.getItems().add(newItem);
            Cart savedCart = cartRepository.save(cart);
            savedItem = savedCart.getItems().get(savedCart.getItems().size() - 1);
        }
        return mapToCartItemDto(savedItem);
    }
   
    @Transactional
    public CartItemDto buyNow(AddToCartRequest request, String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy sản phẩm"));

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Cart newCart = Cart.builder().user(user).build();
                    return cartRepository.save(newCart);
                });

        Optional<CartItem> existingItem = cart.getItems().stream()
                .filter(item -> item.getProduct().getId().equals(request.getProductId()))
                .findFirst();

        CartItem savedItem;

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(request.getQuantity()); 
            savedItem = cartItemRepository.save(item);
        } else {
            CartItem newItem = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(request.getQuantity())
                    .build();
            cart.getItems().add(newItem);
            Cart savedCart = cartRepository.save(cart);
            savedItem = savedCart.getItems().get(savedCart.getItems().size() - 1);
        }
        return mapToCartItemDto(savedItem);
    }

    public CartDto getCart(String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Cart newCart = Cart.builder().user(user).build();
                    return cartRepository.save(newCart);
                });

        List<CartItemDto> itemDtos = cart.getItems().stream()
                .map(this::mapToCartItemDto) 
                .toList();

        return CartDto.builder()
                .id(cart.getId())
                .items(itemDtos)
                .build();
    }

    @Transactional
    public void deleteCartItem(Long cartItemId, String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));

        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy món hàng"));
        
        if (!item.getCart().getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("Bạn không có quyền xóa món hàng này");
        }
        cartItemRepository.delete(item);
    }

    @Transactional
    public CartItemDto updateItemQuantity(Long cartItemId, int changeAmount, String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));

        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy món hàng"));

        if (!item.getCart().getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("Bạn không có quyền sửa món hàng này");
        }

        int newQuantity = item.getQuantity() + changeAmount;
        if (newQuantity <= 0) {
            cartItemRepository.delete(item);
            return null; 
        } else {
            item.setQuantity(newQuantity);
            CartItem updatedItem = cartItemRepository.save(item);
            return mapToCartItemDto(updatedItem); 
        }
    }

    // --- ĐÃ BỎ HÀM updateCartItemVariant (sửa màu/size) ---

    // Chuyển đổi CartItem -> CartItemDto
    private CartItemDto mapToCartItemDto(CartItem item) {
        return CartItemDto.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .productImageUrl(item.getProduct().getImageUrls() != null && !item.getProduct().getImageUrls().isEmpty() 
                        ? item.getProduct().getImageUrls().get(0) : "") 
                .price(item.getProduct().getPrice())
                .quantity(item.getQuantity())
                .unit(item.getProduct().getUnit()) // Lấy unit từ Product
                // Kiểm tra Category an toàn
                .categoryName(item.getProduct().getCategory() != null ? item.getProduct().getCategory().getName() : "Chưa phân loại")
                .build();
    }
}

