package com.rentzy.backend.controller;

import com.rentzy.backend.dto.ChatAIRequest;
import com.rentzy.backend.dto.ChatAIResponse;
import com.rentzy.backend.service.GeminiChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/chat")
@RequiredArgsConstructor
public class ChatAIController {

    private final GeminiChatService chatService;

    @PostMapping("/ask")
    public ResponseEntity<ChatAIResponse> askChef(@RequestBody ChatAIRequest request) {
        ChatAIResponse response = chatService.getRecipeAndProducts(request.getMessage());
        return ResponseEntity.ok(response);
    }
}