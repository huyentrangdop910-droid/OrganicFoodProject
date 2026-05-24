
package com.rentzy.backend.controller;

import com.rentzy.backend.dto.AddToCartRequest;
import com.rentzy.backend.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import com.rentzy.backend.dto.CartDto;
import com.rentzy.backend.dto.CartItemDto;

@RestController
@RequestMapping("/api/v1/cart") 
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping("/add")
    public ResponseEntity<?> addToCart(
            @RequestBody AddToCartRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body("Yêu cầu đăng nhập");
        }
        try {
            CartItemDto newItem = cartService.addToCart(request, userDetails.getUsername());
            return ResponseEntity.ok(newItem); 
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/buy-now")
    public ResponseEntity<?> buyNow(
            @RequestBody AddToCartRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        if (userDetails == null) return ResponseEntity.status(401).body("Yêu cầu đăng nhập");
        try {
            CartItemDto item = cartService.buyNow(request, userDetails.getUsername());
            return ResponseEntity.ok(item);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> getCart(
            @AuthenticationPrincipal UserDetails userDetails 
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body("Yêu cầu đăng nhập");
        }
        try {
            CartDto cartDto = cartService.getCart(userDetails.getUsername());
            return ResponseEntity.ok(cartDto); 
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/item/{itemId}")
    public ResponseEntity<String> deleteCartItem(
            @PathVariable Long itemId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        if (userDetails == null) return ResponseEntity.status(401).body("Yêu cầu đăng nhập");
        try {
            cartService.deleteCartItem(itemId, userDetails.getUsername());
            return ResponseEntity.ok("Đã xóa khỏi giỏ hàng");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/item/{itemId}")
    public ResponseEntity<?> updateCartItem(
            @PathVariable Long itemId,
            @RequestParam int change, 
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        if (userDetails == null) return ResponseEntity.status(401).body("Yêu cầu đăng nhập");
        try {
            CartItemDto updatedItem = cartService.updateItemQuantity(itemId, change, userDetails.getUsername());
            if (updatedItem == null) {
                return ResponseEntity.ok("Đã xóa (số lượng về 0)");
            }
            return ResponseEntity.ok(updatedItem);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    // Đã xóa hàm updateItemVariant (sửa màu/size) vì không còn cần thiết nữa.
}