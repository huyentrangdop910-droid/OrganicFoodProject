package com.rentzy.backend.dto;

import lombok.Data;

@Data
public class ChatAIRequest {
    private String message; // Câu hỏi khách hàng nhập vào (VD: "Tối nay ăn gì?")
}