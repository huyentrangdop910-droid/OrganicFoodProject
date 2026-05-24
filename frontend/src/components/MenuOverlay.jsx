import React, { useState, useEffect } from 'react';
import { X, Leaf } from 'lucide-react';
import { TOPICS_DATA } from '../duLieu.js'; // Đã bỏ MENU_CATEGORIES ảo đi
import './MenuOverlay.css';
import { Link } from 'react-router-dom';

const MenuOverlay = ({ isOpen, onClose, onMenuLeave }) => {
  const [categories, setCategories] = useState([]);

  // Gọi API lấy danh mục từ Backend khi mở Menu
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/v1/categories');
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch (error) {
        console.error("Lỗi lấy danh mục:", error);
      }
    };

    if (isOpen && categories.length === 0) {
      fetchCategories();
    }
  }, [isOpen, categories.length]);

  if (!isOpen) return null;

  return (
    <div className="menu-overlay" onMouseLeave={onMenuLeave}>
      {/* Header của Menu */}
      <div className="menu-header">
        <span className="header-logo" style={{ color: 'rgb(0, 68, 15)', fontWeight: 'bold' }}>ORGANIC FOOD</span>
        <button onClick={onClose} className="close-button">
          <X size={24} />
        </button>
      </div>

      {/* Grid Menu: Đổ dữ liệu thật từ Database */}
      <nav className="menu-nav-grid">
        {categories.map((cat) => (
          <Link
            to={`/category/${cat.id}`} // Truyền ID danh mục lên thanh URL
            key={cat.id}
            className="menu-nav-item"
            onClick={onClose}
          >
            <div className="menu-item-icon-wrapper" style={{ color: '#2e7d32' }}>
              <Leaf size={20} /> {/* Icon chiếc lá hữu cơ chung cho các danh mục */}
            </div>
            <span style={{ fontWeight: 500, fontSize: '15px' }}>{cat.name}</span>
          </Link>
        ))}
      </nav>

      {/* Phần TOPICS (Vẫn giữ nguyên lấy từ Mock Data nếu bạn muốn có tin tức) */}
      <section className="topics-section">
        <h2 className="topics-title" style={{ color: '#333' }}>TIN TỨC & GỢI Ý MÓN NGON</h2>
        <div className="topics-grid">
          {TOPICS_DATA && TOPICS_DATA.map((topic) => (
            <a href="#/" key={topic.title} className="topic-card">
              <img src={topic.imageUrl} alt={topic.title} />
              <div className="topic-card-content">
                <h3>{topic.title}</h3>
                <p>{topic.description}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};

export default MenuOverlay;