import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  // Hàm trợ giúp định dạng tiền tệ VNĐ cho đẹp mắt
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} className="product-image-link">
        {/* Kiểm tra an toàn mảng ảnh để tránh lỗi crash */}
        <img
          src={product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : 'https://placehold.co/300'}
          alt={product.name}
          className="product-image"
        />
      </Link>

      <div className="product-details">
        {/* ĐÃ ĐỔI: Hiển thị Đơn vị tính và Xuất xứ thay cho Màu sắc/Kích cỡ cũ */}
        <div className="product-food-meta" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
          <span className="product-unit" style={{ background: '#e8f5e9', color: '#2e7d32', padding: '2px 6px', borderRadius: '4px', fontWeight: '600' }}>
            {product.unit || '1Kg'}
          </span>
          <span className="product-origin" style={{ color: '#6b7280' }}>
            {product.origin || 'Việt Nam'}
          </span>
        </div>

        <h3 className="product-name" style={{ fontSize: '15px', fontWeight: '600', margin: '6px 0', color: '#333' }}>
          {product.name}
        </h3>

        <p className="product-price" style={{ color: '#d90429', fontWeight: 'bold', fontSize: '16px', margin: '4px 0' }}>
          {formatCurrency(product.price)}
        </p>

        {/* Tối ưu hiển thị Đánh giá theo cấu trúc dữ liệu thực phẩm */}
        <div className="product-rating" style={{ display: 'flex', alignItems: 'center', gap: '2px', marginTop: '6px' }}>
          {[...Array(5)].map((_, i) => {
            const stars = product.rating ? product.rating.stars : 0;
            return (
              <Star
                key={i}
                size={13}
                fill={i < Math.round(stars) ? "#facc15" : "#e5e5e5"}
                stroke="none"
              />
            );
          })}
          <span className="rating-count" style={{ fontSize: '12px', color: '#888', marginLeft: '4px' }}>
            ({product.rating ? product.rating.count : 0})
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;