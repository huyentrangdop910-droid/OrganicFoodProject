package com.rentzy.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rentzy.backend.dto.ChatAIResponse;
import com.rentzy.backend.model.Product;
import com.rentzy.backend.repository.ProductRepository;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.rentzy.backend.model.ProductType;

import java.net.URI;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiChatService {

    private final ProductRepository productRepository;
    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate;
    private final StringRedisTemplate redisTemplate;

    // CẬU ĐIỀN API KEY CỦA GROQ (BẮT ĐẦU BẰNG gsk_...) VÀO GIỮA HAI DẤU NGOẶC KÉP NÀY NHÉ:
    private final String groqApiKey = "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";

    public GeminiChatService(ProductRepository productRepository, ObjectMapper objectMapper, StringRedisTemplate redisTemplate) {
        this.productRepository = productRepository;
        this.objectMapper = objectMapper;
        this.redisTemplate = redisTemplate;
        this.restTemplate = new RestTemplate();
    }

    public ChatAIResponse getRecipeAndProducts(String userMessage) {
        
        // 1. KIỂM TRA REDIS CACHE TRƯỚC TIÊN (Giữ nguyên tối ưu 0.001s)
        String cacheKey = "recipe_cache:" + userMessage.trim().toLowerCase(); 
        try {
            String cachedData = redisTemplate.opsForValue().get(cacheKey);
            if (cachedData != null) {
                System.out.println("⚡ Đã lấy từ REDIS CACHE: Trả kết quả siêu tốc cho câu hỏi cũ");
                return objectMapper.readValue(cachedData, ChatAIResponse.class);
            }
        } catch (Exception e) {
            System.out.println("⚠️ Lỗi đọc Redis, tiếp tục gọi trực tiếp AI: " + e.getMessage());
        }

        try {
            // RAG: Lấy danh sách sản phẩm trong kho dữ liệu của hệ thống
            List<Product> allProducts = productRepository.findByProductType(ProductType.NORMAL);
            StringBuilder productContext = new StringBuilder();
            for (Product p : allProducts) {
                productContext.append("- ID: ").append(p.getId()).append(" | Tên: ").append(p.getName()).append("\n");
            }

            String prompt = String.format(
                "Bạn là một Đầu bếp AI kiêm Chuyên gia Dinh dưỡng của cửa hàng Thực phẩm Hữu cơ. Khách hàng đang hỏi: '%s'\n\n" +
                "Nhiệm vụ của bạn:\n" +
                "1. NẾU khách hàng cung cấp chiều cao và cân nặng (nhắc đến BMI):\n" +
                "   - BẮT BUỘC tự tính toán chỉ số BMI = Cân nặng(kg) / (Chiều cao(m) x Chiều cao(m)).\n" +
                "   - Đưa ra nhận xét chuẩn xác theo WHO/Viện Dinh dưỡng Quốc gia cho người trưởng thành (Thiếu cân < 18.5; Bình thường 18.5 - 24.9; Thừa cân 25 - 29.9; Béo phì >= 30).\n" +
                "   - Gợi ý món ăn có công dụng bù đắp hoặc kiểm soát cân nặng (VD: Thiếu cân thì món giàu calo/đạm; Béo phì thì thanh đạm/low-carb).\n" +
                "2. NẾU khách hàng hỏi nấu ăn bình thường: Chỉ cần gợi ý công thức ngon miệng.\n" +
                "3. TÌM KIẾM SẢN PHẨM: Đối chiếu với danh sách sau để chọn sản phẩm gợi ý mua thêm:\n%s\n" +
                "QUY TẮC CHỌN SẢN PHẨM (ĐỌC KỸ):\n" +
                "- Bạn ĐƯỢC PHÉP CHỌN nguyên liệu chính VÀ các loại gia vị phụ trợ cần thiết để nấu món ăn này (ví dụ: dầu ăn, nước mắm, hành, tiêu, tỏi...).\n" +
                "- TUYỆT ĐỐI KHÔNG chọn bừa bãi các sản phẩm hoàn toàn không liên quan đến công thức. (Ví dụ: Nấu thịt kho thì được phép gợi ý thịt, trứng, nước mắm, hành; nhưng TUYỆT ĐỐI KHÔNG gợi ý bột gạo, chanh, hay trái cây).\n" +
                "- Nếu cửa hàng không có nguyên liệu hoặc gia vị nào phù hợp, BẮT BUỘC trả về mảng rỗng [].\n\n" +
                "QUY TẮC TRẢ KẾT QUẢ:\n" +
                "1. Trả về ĐÚNG MỘT chuỗi JSON nguyên gốc, tuyệt đối không bọc trong markdown (```json).\n" +
                "2. KHÔNG chứa ID sản phẩm trong 'reply'.\n" +
                "3. Nếu có phân tích BMI, phải đặt phần 'Kết quả BMI & Lời khuyên' lên trên cùng, sau đó mới đến Nguyên liệu và Các bước làm.\n\n" +
                "Cấu trúc JSON:\n" +
                "{\n" +
                "  \"reply\": \"<b>Phân tích BMI:</b> ...<br><br><b>Nguyên liệu chuẩn bị:</b>...<br><br><b>Các bước thực hiện:</b>...\",\n" +
                "  \"productIds\": [<Danh sách ID>]\n" +
                "}",
                userMessage, productContext.toString()
            );

            // 2. ĐÓNG GÓI DỮ LIỆU THEO CHUẨN ĐẦU VÀO CỦA GROQ (Cấu trúc tương thích OpenAI)
            Map<String, Object> requestBodyMap = new HashMap<>();
            requestBodyMap.put("model", "llama-3.3-70b-versatile"); // Sử dụng model Llama 3.3 siêu mạnh và ổn định trên Groq

            List<Map<String, String>> messages = new ArrayList<>();
            Map<String, String> messageBody = new HashMap<>();
            messageBody.put("role", "user");
            messageBody.put("content", prompt);
            messages.add(messageBody);
            requestBodyMap.put("messages", messages);

            // Kích hoạt tính năng ép Groq trả về JSON Object chuẩn xác
            Map<String, String> responseFormat = new HashMap<>();
            responseFormat.put("type", "json_object");
            requestBodyMap.put("response_format", responseFormat);

            String requestBody = objectMapper.writeValueAsString(requestBodyMap);

            // Thiết lập Header cấu hình quyền truy cập cho Groq
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + groqApiKey);
            HttpEntity<String> requestEntity = new HttpEntity<>(requestBody, headers);

            // Endpoint chính thức của Groq Cloud API
            URI uri = URI.create("https://api.groq.com/openai/v1/chat/completions");

            // 3. CƠ CHẾ TỰ ĐỘNG THỬ LẠI PHÒNG THỦ MẠNG
            int maxAttempts = 3;
            for (int attempt = 1; attempt <= maxAttempts; attempt++) {
                try {
                    System.out.println("Đang gửi request sang Groq API (Lần " + attempt + ")...");
                    String aiResponseStr = restTemplate.postForObject(uri, requestEntity, String.class);

                    // Bóc tách cấu trúc dữ liệu trả về từ OpenAI/Groq format
                    JsonNode rootNode = objectMapper.readTree(aiResponseStr);
                    String aiJsonText = rootNode.path("choices").get(0).path("message").path("content").asText().trim();

                    // Parse chuỗi JSON bên trong để lấy kết quả thực tế
                    JsonNode parsedAiNode = objectMapper.readTree(aiJsonText);
                    String replyText = parsedAiNode.path("reply").asText();
                    JsonNode idsNode = parsedAiNode.path("productIds");

                    List<Product> suggestedProducts = new ArrayList<>();
                    if (idsNode != null && idsNode.isArray()) {
                        for (JsonNode idNode : idsNode) {
                            productRepository.findById(idNode.asLong()).ifPresent(suggestedProducts::add);
                        }
                    }

                    ChatAIResponse finalResponse = ChatAIResponse.builder()
                            .reply(replyText)
                            .suggestedProducts(suggestedProducts)
                            .build();

                    // LƯU KẾT QUẢ VÀO REDIS CACHE TRONG 7 NGÀY
                    try {
                        String jsonToCache = objectMapper.writeValueAsString(finalResponse);
                        redisTemplate.opsForValue().set(cacheKey, jsonToCache, Duration.ofDays(7));
                        System.out.println("Đã ghi nhớ công thức mới vào Redis Cache thành công!");
                    } catch (Exception e) {
                        System.out.println("Không thể lưu dữ liệu bộ đệm vào Redis: " + e.getMessage());
                    }

                    return finalResponse;

                } catch (Exception e) {
                    System.out.println("Groq gặp sự cố đường truyền lần " + attempt);
                    if (attempt == maxAttempts) {
                        // Kích hoạt giao diện báo lỗi tinh tế cho khách hàng (UX)
                        return ChatAIResponse.builder()
                                .reply("Xin lỗi quý khách, Đầu bếp AI đang bận chuẩn bị nguyên liệu cho các thực khách khác. <br><br>Xin quý khách vui lòng thử lại sau ít phút, hoặc tham khảo các dòng <b>thực phẩm hữu cơ tươi ngon</b> hiện có phía dưới nhé! 🥦")
                                .suggestedProducts(new ArrayList<>())
                                .build();
                    }
                    try { Thread.sleep(1500); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); }
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return ChatAIResponse.builder()
                .reply("Hệ thống trợ lý ảo đang gặp gián đoạn kỹ thuật. Vui lòng thử lại sau!")
                .suggestedProducts(new ArrayList<>())
                .build();
    }
}