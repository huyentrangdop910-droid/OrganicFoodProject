

export const MOCK_COLLECTIONS = [
  {
    id: 1,
    title: 'Rau Củ Tươi Sạch',
    description: 'Nguồn cung cấp rau củ đạt chuẩn hữu cơ, hái tại vườn.',
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1974&auto=format&fit=crop'
  },
  {
    id: 2,
    title: 'Trái Cây Theo Mùa',
    description: 'Trái cây nhiệt đới ngọt ngào, giàu vitamin tự nhiên.',
    imageUrl: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 3,
    title: 'Thịt & Hải Sản',
    description: 'Đảm bảo tiêu chuẩn khắt khe nhất về vệ sinh an toàn thực phẩm.',
    imageUrl: 'https://images.unsplash.com/photo-1607006411066-411400dc9494?q=80&w=1000&auto=format&fit=crop'
  }
];

// ==========================================
// DỮ LIỆU DANH MỤC MENU (MENU_CATEGORIES)
// ==========================================
export const MENU_CATEGORIES = [
  { name: 'Rau Ăn Lá', icon: 'Newspaper' }, // Có thể thay Icon phù hợp sau
  { name: 'Củ & Quả', icon: 'Ruler' },
  { name: 'Trái Cây Tráng Miệng', icon: 'Percent' },
  { name: 'Thịt Bò & Lợn', icon: 'Shirt' },
  { name: 'Thủy Hải Sản', icon: 'Redo' },
  { name: 'Đồ Uống Hữu Cơ', icon: 'Gift' },
  { name: 'Đồ Ăn Vặt Lành Mạnh', icon: 'HomeIcon' },
  { name: 'Gia Vị Tự Nhiên', icon: 'Zap' },
  { name: 'Khuyến Mãi Cuối Tuần', icon: 'Flame' },
];

// ==========================================
// DỮ LIỆU CHỦ ĐỀ NỔI BẬT (TOPICS_DATA)
// ==========================================
export const TOPICS_DATA = [
  {
    title: 'WEEKLY RECOMMENDATION',
    description: 'Xem ngay gợi ý thực đơn xanh tươi và ngon miệng mỗi tuần.',
    imageUrl: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1000&auto=format&fit=crop'
  },
  {
    title: 'GIAO HÀNG TẬN CỬA',
    description: 'Đóng gói cẩn thận, giữ trọn độ tươi mát đến tận tay gia đình bạn.',
    imageUrl: 'https://images.unsplash.com/photo-1588611840899-724d271f28b5?q=80&w=1000&auto=format&fit=crop'
  }
];

// ==========================================
// DỮ LIỆU SẢN PHẨM MẪU (MOCK_PRODUCTS)
// Dùng để test giao diện TrangDSSP trước khi kết nối Backend
// ==========================================
export const MOCK_PRODUCTS = [
  {
    id: 201,
    collectionId: 1,
    name: 'Rau Xà Lách Hữu Cơ Thủy Canh',
    price: '45.000',
    sizes: ['TÚI 500G', 'TÚI 1KG'],
    rating: { stars: 5, count: 150 },
    imageUrls: ['https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?q=80&w=900&auto=format&fit=crop'],
    colors: [
      { name: 'Xanh Lá', code: '#4ade80' }
    ],
    description: 'Rau xà lách thủy canh giòn ngọt, trồng trong môi trường khép kín không sử dụng thuốc trừ sâu.',
    details: 'Bảo quản ngăn mát tủ lạnh từ 3-5 ngày. Rửa sạch trước khi ăn.'
  },
  {
    id: 202,
    collectionId: 1,
    name: 'Cà Chua Cherry Hữu Cơ Đà Lạt',
    price: '60.000',
    sizes: ['HỘP 300G', 'HỘP 500G'],
    rating: { stars: 4.8, count: 210 },
    imageUrls: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?q=80&w=900&auto=format&fit=crop'],
    colors: [
      { name: 'Đỏ Tươi', code: '#ef4444' }
    ],
    description: 'Cà chua chín mọng, vị ngọt thanh mát, giàu Vitamin C, rất phù hợp làm salad hoặc ăn trực tiếp.',
    details: 'Xuất xứ: Nông trại hữu cơ Đà Lạt. Đạt chuẩn VietGAP.'
  },
  {
    id: 203,
    collectionId: 1,
    name: 'Thịt Bò Úc Tươi Nhập Khẩu (Ribeye)',
    price: '350.000',
    sizes: ['KHAY 300G', 'KHAY 500G'],
    rating: { stars: 4.9, count: 89 },
    imageUrls: ['https://images.unsplash.com/photo-1603048297172-c92544798d5e?q=80&w=900&auto=format&fit=crop'],
    colors: [
      { name: 'Đỏ Thịt', code: '#991b1b' }
    ],
    description: 'Thịt bò Úc thượng hạng với vân mỡ xen kẽ hoàn hảo, vô cùng mềm mọng khi làm bít tết.',
    details: 'Giao hàng cấp đông. Cần rã đông trước khi chế biến.'
  },
  {
    id: 204,
    collectionId: 1,
    name: 'Táo Fuji Hữu Cơ Mộc Châu',
    price: '120.000',
    sizes: ['1KG', 'THÙNG 3KG'],
    rating: { stars: 4.7, count: 320 },
    imageUrls: ['https://images.unsplash.com/photo-1560806887-1e4cd0b6fac6?q=80&w=900&auto=format&fit=crop'],
    colors: [
      { name: 'Đỏ Táo', code: '#dc2626' }
    ],
    description: 'Táo Fuji Mộc Châu giòn, ngọt lịm, được chăm bón bằng phân vi sinh tự nhiên.',
    details: 'Bảo quản: Nơi khô ráo hoặc ngăn mát tủ lạnh.'
  },
  {
    id: 205,
    collectionId: 1,
    name: 'Nấm Đùi Gà Hữu Cơ',
    price: '35.000',
    sizes: ['KHAY 250G', 'KHAY 500G'],
    rating: { stars: 4.6, count: 112 },
    imageUrls: ['https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1974&auto=format&fit=crop'],
    colors: [
      { name: 'Trắng Ngà', code: '#fef3c7' }
    ],
    description: 'Nấm đùi gà thịt dai, giòn, giàu đạm thực vật, thích hợp nấu lẩu, xào chay.',
    details: 'Sản xuất tại nông trại nấm công nghệ cao.'
  },
  {
    id: 206,
    collectionId: 1,
    name: 'Sữa Tươi Hữu Cơ Nguyên Kem',
    price: '48.000',
    sizes: ['LỐC 4 HỘP', 'THÙNG 24 HỘP'],
    rating: { stars: 4.9, count: 504 },
    imageUrls: ['https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=900&auto=format&fit=crop'],
    colors: [
      { name: 'Trắng Sữa', code: '#ffffff' }
    ],
    description: 'Sữa tươi 100% vắt từ những cô bò sữa chăn thả tự nhiên trên đồng cỏ hữu cơ.',
    details: 'Sử dụng tốt nhất trong 5 ngày sau khi mở nắp.'
  }
];