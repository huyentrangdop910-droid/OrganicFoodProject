package com.rentzy.backend.dto;

import com.rentzy.backend.model.Product;
import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class ChatAIResponse {
    private String reply; // Câu trả lời của AI (Công thức nấu ăn)
    private List<Product> suggestedProducts; // Danh sách sản phẩm bóc ra từ DB để Frontend vẽ giao diện
}