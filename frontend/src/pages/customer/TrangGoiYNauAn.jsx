import React, { useState, useEffect } from 'react';
import { Tabs, Button, Input, Card, Form, InputNumber, Typography, Spin } from 'antd';
// Đã thêm DeleteOutlined cho nút Xóa thêm phần chuyên nghiệp
import { SendOutlined, FireOutlined, CoffeeOutlined, RobotOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { chatWithGemini } from '../../services/authService';
import './TrangGoiYNauAn.scss';

// ⚠️ CẬU NHỚ KIỂM TRA ĐƯỜNG DẪN ĐẾN COMPONENT FOOTER CỦA CẬU Ở ĐÂY NHÉ:
import Footer from '../../components/Footer';

const { Title, Text } = Typography;
const { Search } = Input;

const TrangGoiYNauAn = () => {
    const navigate = useNavigate();
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);

    const [chatHistory, setChatHistory] = useState(() => {
        const savedChat = sessionStorage.getItem('aiChatHistory');
        if (savedChat) return JSON.parse(savedChat);
        return [{
            isUser: false,
            reply: "Chào quý khách! Tôi là Đầu bếp AI của Organic Food. Bạn muốn nấu ăn theo bữa linh hoạt, hay muốn thiết kế thực đơn theo chỉ số BMI?",
            suggestedProducts: []
        }];
    });

    useEffect(() => {
        sessionStorage.setItem('aiChatHistory', JSON.stringify(chatHistory));
    }, [chatHistory]);

    const handleSendMessage = async (textToSend) => {
        const text = typeof textToSend === 'string' ? textToSend : inputMessage;
        if (!text.trim()) return;

        setChatHistory(prev => [...prev, { isUser: true, text: text }]);
        setInputMessage('');
        setIsTyping(true);

        try {
            const response = await chatWithGemini(text);
            setChatHistory(prev => [...prev, {
                isUser: false,
                reply: response.reply,
                suggestedProducts: response.suggestedProducts
            }]);
        } catch (error) {
            setChatHistory(prev => [...prev, {
                isUser: false,
                reply: "Đầu bếp AI đang tạm bận, quý khách vui lòng thử lại sau nhé!",
                suggestedProducts: []
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    const goToProductDetail = (productId) => {
        navigate(`/product/${productId}`);
    };

    const clearChatHistory = () => {
        sessionStorage.removeItem('aiChatHistory');
        setChatHistory([{
            isUser: false,
            reply: "Đã làm mới cuộc hội thoại. Bạn cần tôi giúp gì nào?",
            suggestedProducts: []
        }]);
    };

    const tabItems = [
        {
            key: '1',
            label: 'Nấu linh hoạt',
            children: (
                // Ép chiều cao tối thiểu 380px và dùng flex-col để đẩy nút Xóa xuống đáy
                <div style={{ display: 'flex', flexDirection: 'column', minHeight: '380px' }}>
                    <div>
                        <Button icon={<CoffeeOutlined />} className="action-btn fast-prompt-btn" onClick={() => handleSendMessage("Gợi ý cho tôi bữa sáng nhanh gọn, đủ chất")}>
                            Gợi ý bữa sáng
                        </Button>
                        <Button icon={<FireOutlined />} className="action-btn fast-prompt-btn" onClick={() => handleSendMessage("Hôm nay ăn gì cho bữa trưa gia đình 4 người?")}>
                            Thực đơn bữa trưa
                        </Button>
                        <Button icon={<CoffeeOutlined />} className="action-btn fast-prompt-btn" onClick={() => handleSendMessage("Gợi ý các món ăn vặt bữa chiều lành mạnh")}>
                            Ăn vặt bữa chiều
                        </Button>
                        <Button icon={<FireOutlined />} className="action-btn fast-prompt-btn" onClick={() => handleSendMessage("Gợi ý mâm cơm tối thanh đạm, dễ tiêu")}>
                            Bữa tối thanh đạm
                        </Button>
                    </div>

                    {/* marginTop: 'auto' sẽ đẩy khối này tụt hẳn xuống dưới cùng */}
                    <div style={{ marginTop: 'auto' }}>
                        <Button danger type="dashed" icon={<DeleteOutlined />} className="action-btn" style={{ marginBottom: 0 }} onClick={clearChatHistory}>
                            Làm mới cuộc trò chuyện
                        </Button>
                    </div>
                </div>
            ),
        },
        {
            key: '2',
            label: 'Theo chỉ số BMI',
            children: (
                // Tương tự, ép form thành flex-col và cao 380px bằng với Tab 1
                <Form layout="vertical" style={{ display: 'flex', flexDirection: 'column', minHeight: '380px' }} onFinish={(values) => {
                    const prompt = `Chiều cao của tôi là ${values.height}cm, cân nặng ${values.weight}kg. Hãy tính BMI và gợi ý thực đơn phù hợp.`;
                    handleSendMessage(prompt);
                }}>
                    <div>
                        <Form.Item label="Chiều cao (cm)" name="height" rules={[{ required: true, message: 'Vui lòng nhập chiều cao!' }]}>
                            <InputNumber style={{ width: '100%' }} placeholder="VD: 170" />
                        </Form.Item>
                        <Form.Item label="Cân nặng (kg)" name="weight" rules={[{ required: true, message: 'Vui lòng nhập cân nặng!' }]}>
                            <InputNumber style={{ width: '100%' }} placeholder="VD: 65" />
                        </Form.Item>
                    </div>

                    {/* marginTop: 'auto' đẩy cụm Ghi chú + Nút bấm xuống đáy ngang hàng Tab 1 */}
                    <div style={{ marginTop: 'auto' }}>
                        <Typography.Text type="secondary" style={{ fontSize: '11.5px', display: 'block', marginBottom: '16px', fontStyle: 'italic', lineHeight: '1.4' }}>
                            *Lưu ý: Chỉ số này được áp dụng theo Viện Dinh dưỡng Quốc gia và WHO, áp dụng cho người trưởng thành (trên 18 tuổi). Không dùng cho phụ nữ mang thai hoặc vận động viên.
                        </Typography.Text>
                        <Button type="primary" htmlType="submit" block style={{ backgroundColor: '#52c41a', height: '40px', borderRadius: '8px' }}>
                            Phân tích & Lên thực đơn
                        </Button>
                    </div>
                </Form>
            ),
        },
    ];

    return (
        <>
            <div className="ai-chef-container">

                <div className="sidebar">
                    <Title level={4} style={{ color: '#389e0d', marginBottom: 24 }}>
                        <RobotOutlined /> Nấu ăn cùng đầu bếp AI
                    </Title>
                    <Tabs defaultActiveKey="1" items={tabItems} />
                </div>

                <div className="chat-area">
                    <div className="chat-history">
                        {chatHistory.map((msg, index) => (
                            <div key={index} className={`msg-row ${msg.isUser ? 'user' : 'ai'}`}>
                                <div className={`msg-bubble ${msg.isUser ? 'user' : 'ai'}`}>

                                    {msg.isUser ? (
                                        <Text style={{ color: 'white' }}>{msg.text}</Text>
                                    ) : (
                                        <div>
                                            <div className="ai-html-content" dangerouslySetInnerHTML={{ __html: msg.reply || "" }} />

                                            {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                                                <div className="product-suggestions">
                                                    <div className="suggestion-title">Nguyên liệu gợi ý cho món này</div>
                                                    <div className="product-carousel">
                                                        {msg.suggestedProducts.map(product => {
                                                            const finalImageUrl = (product.imageUrls && product.imageUrls.length > 0)
                                                                ? product.imageUrls[0]
                                                                : "https://via.placeholder.com/150";

                                                            return (
                                                                <Card
                                                                    key={product.id}
                                                                    hoverable
                                                                    className="product-card"
                                                                    onClick={() => goToProductDetail(product.id)}
                                                                    cover={<img alt={product.name} src={finalImageUrl} />}
                                                                >
                                                                    <div className="prod-name">{product.name}</div>
                                                                    <div className="prod-price">{product.price?.toLocaleString()} ₫</div>
                                                                </Card>
                                                            )
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {isTyping && (
                            <div className="msg-row ai">
                                <div className="msg-bubble ai"><Spin size="small" /> AI đang suy nghĩ...</div>
                            </div>
                        )}
                    </div>

                    <div className="chat-input">
                        <Search
                            placeholder="Bạn muốn nấu món gì?"
                            allowClear
                            enterButton={<Button type="primary" icon={<SendOutlined />}>Gửi</Button>}
                            size="large"
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onSearch={(val) => handleSendMessage(val)}
                            disabled={isTyping}
                        />
                    </div>
                </div>
            </div>

            {/* Footer được đính kèm vào dưới cùng trang */}
            <Footer />
        </>
    );
};

export default TrangGoiYNauAn;