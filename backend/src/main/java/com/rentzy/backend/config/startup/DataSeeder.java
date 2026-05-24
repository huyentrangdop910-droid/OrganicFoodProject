
package com.rentzy.backend.config.startup;

import com.rentzy.backend.model.Category;
import com.rentzy.backend.model.Product;
import com.rentzy.backend.model.Role;
import com.rentzy.backend.model.User;
import com.rentzy.backend.repository.CategoryRepository;
import com.rentzy.backend.repository.ProductRepository;
import com.rentzy.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        
        // ==========================================
        // 1. TẠO TÀI KHOẢN ADMIN MẶC ĐỊNH
        // ==========================================
        String adminEmail = "huyentrangphamt9102004@gmail.com"; 
        String defaultPassword = "admin";           
        
        if (userRepository.findByEmail(adminEmail).isEmpty()) {
            User admin = User.builder()
                    .email(adminEmail)
                    .password(passwordEncoder.encode(defaultPassword))
                    .fullName("Quản Lý Hệ Thống")
                    .phone("0987654321")
                    .address("Trụ sở Organic Food")
                    .role(Role.ADMIN) 
                    .build();
            userRepository.save(admin);
            System.out.println(">>>>> ĐÃ TẠO TÀI KHOẢN ADMIN: " + adminEmail + " / " + defaultPassword + " <<<<<");
        }

        // ==========================================
        // 2. GIEO HẠT 80 SẢN PHẨM HỮU CƠ
        // ==========================================
        if (productRepository.count() == 0) {
            System.out.println("🛒 Kho hàng trống! Đang tiến hành gieo hạt 80 sản phẩm siêu xịn...");

            // 1. TRÁI CÁY THEO MÙA
            seedCategory("Trái Cây Theo Mùa", "Trái cây tươi ngon, hái tận vườn", new String[][]{
                {"Táo Đỏ Mộc Châu", "120000", "90000", "1Kg", "Mộc Châu", "https://cdn.hstatic.net/products/200000423303/t_o_848188b2e7cb4addaa6149422a814209_large.jpg"},
                {"Dưa Lưới Ngọc Bích", "350000", "280000", "1 Quả (1kg-2kg)", "Đà Lạt", "https://product.hstatic.net/200000423303/product/anh_chup_man_hinh_2024-04-07_luc_17.38.27_babd42a38cd342a8bb4177f4c79ba37c_large.png"},
                {"Dưa Hấu Không Hạt", "45000", "30000", "1 Quả (1kg-2kg)", "Long An", "https://cdn.hstatic.net/products/200000423303/z7429709486050_6e4f686c84c419c73eddf4a697b000ed_88459c5b6b324d45b8e79e131178dc4e_large.jpg"},
                {"Xoài Cát Hòa Lộc", "85000", "60000", "1Kg", "Tiền Giang", "https://cdn.hstatic.net/products/200000423303/screenshot_2026-05-14_at_17.17.48_6a5a43cbdecf44a9951f3937113fe8fa_large.png"},
                {"Cam Sành Hữu Cơ", "55000", "40000", "1Kg", "Hà Giang", "https://product.hstatic.net/200000423303/product/anh_chup_man_hinh_2025-06-06_luc_16.13.29_fa90b02bcd544c48acc8d195db23deb1_large.png"},
                {"Dâu Tây Chín Mọng", "200000", "150000", "Hộp 500g", "Đà Lạt", "https://cdn.hstatic.net/products/200000423303/anh_chup_man_hinh_2025-11-19_luc_15.41.02_1c0a78b5301740ab9fab055341c7e980_large.png"},
                {"Bưởi da xanh hữu cơ", "180000", "130000", "1 Quả (2-3kg)", "Nhập khẩu", "https://cdn.hstatic.net/products/200000423303/b__i_da_xanh_8dd21609c79d4029b541a2b50c447927_large.png"},
                {"Bơ Sáp 034", "95000", "70000", "1Kg", "Đắk Lắk", "https://product.hstatic.net/200000423303/product/anh_chup_man_hinh_2025-05-24_luc_18.20.35_9c491ba7a1284afdaca042fc47a9358b_large.png"},
                {"Chuối Laba", "35000", "25000", "Nải 1kg", "Lâm Đồng", "https://product.hstatic.net/200000423303/product/add_a_heading_9b34415e7c19413392dc5d48fe06992c_large.jpg"},
                {"Măng Cụt Bảo Lộc", "40000", "28000", "1Kg", "Gia Lai", "https://product.hstatic.net/200000423303/product/mang-cut_31120191ba594851ae750c675616fcb3_large.jpeg"}
            });

            // 2. RAU CỦ QUẢ
            seedCategory("Rau Củ Quả", "Rau sạch chuẩn VietGAP", new String[][]{
                {"Xà Lách Thủy Canh", "45000", "30000", "Túi 500g", "Đà Lạt", "https://cdn.hstatic.net/products/200000423303/0849694720_n___d__s_a_e1f3208589eb4608b6cc6c96d3c92d5d_grande_-_edited_ddea2fb187114e018e6cb9125833b413_large.png"},
                {"Cà Chua", "60000", "45000", "Hộp 300g", "Đà Lạt", "https://product.hstatic.net/200000423303/product/ca-chua-beef-huu-co_c78e7c53d66b46b288318569f3866694_large.jpg"},
                {"Khoai Tây Hữu Cơ", "35000", "20000", "1Kg", "Mộc Châu", "https://product.hstatic.net/200000423303/product/khoai-tay-vang-huu-co_dda09b99ce344826bf3060fc1e0d9281_large.jpg"},
                {"Bông Cải Xanh", "50000", "35000", "Bông 500g", "Đà Lạt", "https://product.hstatic.net/200000423303/product/bong_cai_xanh_baby_huu_co_e7962ebc7b5c45b686bbbdb1d411c673_large.jpeg"},
                {"Cà Rốt BaBy", "40000", "25000", "Túi 500g", "Đà Lạt", "https://product.hstatic.net/200000423303/product/ca-rot-baby-huu-co_5e6a67ea790d4023a2a9a3197ad46fc8_large.jpg"},
                {"Bắp Cải Trắng", "38000", "22000", "1 Bắp", "Sapa", "https://product.hstatic.net/200000423303/product/bap-cai-huu-co_203a09f5391b4cb59bbad82f94c1cd7d_large.jpg"},
                {"Chanh Vàng", "70000", "50000", "Khay 1kg", "Lâm Đồng", "https://product.hstatic.net/200000423303/product/chanh-vang_49d0a0eed2f64de39773602c0f675292_large.jpeg"},
                {"Hành Tây Sạch", "25000", "15000", "1Kg", "Hải Dương", "https://product.hstatic.net/200000423303/product/hanh-tay-baby-huu-co_fcd7cf2b5e7d4ef0b4b1e4d14c5267e1_large.png"},
                {"Rau Ngót", "45000", "30000", "Túi 500g", "Đà Lạt", "https://product.hstatic.net/200000423303/product/rau_ngot_ta_huu_co_-_300g_422916eae9844a969ba31b74a5a8d9fb_large.jpeg"},
                {"Giá Đỗ", "30000", "18000", "Túi 1kg", "Hòa Bình", "https://product.hstatic.net/200000423303/product/anh_chup_man_hinh_2025-05-24_luc_07.09.34_0282a29f32d6460ea1663d5691c1e29a_large.png"}
            });

            // 3. TƯƠI SỐNG
            seedCategory("Tươi Sống", "Thịt cá tươi ngon trong ngày", new String[][]{
                {"Thịt Bò Ribeye Úc", "350000", "280000", "Khay 500g", "Nhập khẩu Úc", "https://images.unsplash.com/photo-1603048297172-c92544798d5e?w=500"},
                {"Cá Hồi Cắt Lát", "280000", "220000", "Khay 300g", "Nhập khẩu Na Uy", "https://product.hstatic.net/200000423303/product/anh_chup_man_hinh_2025-05-21_luc_19.13.39_f1e649e5bfa347adb7861d5e1adf19aa_large.png"},
                {"Thịt Heo Iberico", "250000", "190000", "Khay 500g", "Nhập khẩu Tây Ban Nha", "https://images.unsplash.com/photo-1602499699623-1497277873bc?w=500"},
                {"Gà Ta Thả Vườn", "150000", "110000", "1 Con (1.2kg)", "Hòa Bình", "https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=500"},
                {"Tôm Sú Sinh Thái", "320000", "260000", "Khay 500g", "Cà Mau", "https://images.unsplash.com/photo-1559742811-822873691df8?w=500"},
                {"Mực Ống Tươi", "220000", "170000", "Khay 500g", "Phan Thiết", "https://images.unsplash.com/photo-1591340156972-e1d5218d6e32?w=500"},
                {"Sườn Cừu Úc", "450000", "360000", "Khay 500g", "Nhập khẩu Úc", "https://images.unsplash.com/photo-1608828945417-ebdb81916325?w=500"},
                {"Thịt Vịt Làm Sạch", "130000", "90000", "1 Con", "Bắc Giang", "https://images.unsplash.com/photo-1614398751058-eb2e0bf63e53?w=500"},
                {"Cua Biển Thịt", "450000", "380000", "1Kg (3 con)", "Cà Mau", "https://images.unsplash.com/photo-1554907106-963d3cc4045f?w=500"},
                {"Nghêu Sạch Cát", "60000", "40000", "1Kg", "Nam Định", "https://images.unsplash.com/photo-1589133469145-ab9fca6e001f?w=500"}
            });

            // 4. THỰC PHẨM KHÔ
            seedCategory("Thực Phẩm Khô", "Đồ khô sạch, dinh dưỡng", new String[][]{
                {"Kỳ Tử Altavie", "120000", "90000", "Túi 1Kg", "Sóc Trăng", "https://cdn.hstatic.net/products/200000423303/altavie.vn__14__2f077e8d0ee844f4a176cd2ac147e7c0_large.png"},
                {"Hạt Mè Đen", "250000", "190000", "Túi 500g", "Mỹ", "https://cdn.hstatic.net/products/200000423303/hat-me-den-huu-co-altavie_51f2b0117e0b47b2839a1238f98367a3_large.png"},
                {"Hạt Và Trái Cây Sấy Khô", "220000", "160000", "Hộp 500g", "Úc", "https://cdn.hstatic.net/products/200000423303/1_a4f65aaa88b64e988e50ce38d2fabebd_large.png"},
                {"Mỳ Rau Củ", "180000", "130000", "Gói 200g", "Sapa", "https://product.hstatic.net/200000423303/product/anh_chup_man_hinh_2025-06-14_luc_17.58.27_0653b13e69554fc685f0789109b0a8d7_large.png"},
                {"Yến Mạch Hight Protein Gluten", "85000", "55000", "Túi", "Đắk Nông", "https://product.hstatic.net/200000423303/product/thiet_ke_chua_co_ten__2__58a8f0c9ef0243c79a0e79b9a2a7c189_large.png"},
                {"Ngũ Cốc Gạo Jasmine hữu cơ Zvof vị truyền thống 35g x 7 gói (Từ 18 tháng tuổi)", "150000", "110000", "Gói 500g", "Peru", "https://product.hstatic.net/200000423303/product/2_copy_94c3f30aa71240bba3402c3b0687efc9_large.png"},
                {"Ngũ cốc gạo tím hữu cơ Zvof vị ca cao 35g x 7 gói (Từ 18 tháng tuổi)", "110000", "80000", "Túi", "Nhập khẩu Úc", "https://product.hstatic.net/200000423303/product/1_copy_a5e0f421474f4c59abe1196a687efc0e_large.png"},
                {"Lạc Đỏ", "65000", "45000", "Gói 500g", "Việt Nam", "https://product.hstatic.net/200000423303/product/snapedit_1700578482181_a434b3dc0c1f459390bbbd0b30e0319f_large.png"},
                {"Cốm Gạo Đỏ Hữu Cơ Rong Biển", "550000", "450000", "Túi 500g", "Phú Quốc", "https://product.hstatic.net/200000423303/product/2_388e24ffd7eb41b0ad9b6d6d5b84efdf_large.jpg"},
                {"Thạch Dinh Dưỡng Ngũ Cốc", "140000", "100000", "Hộp 300g", "Đà Lạt", "https://product.hstatic.net/200000423303/product/3_6332de7dde2a4306b789e7b8f3846a20_large.jpg"}
            });

            // 5. GIA VỊ & PHỤ LIỆU
            seedCategory("Gia Vị & Phụ Liệu", "Hương vị đậm đà từ thiên nhiên", new String[][]{
                {"Bột Bắp Markal", "180000", "140000", "Gói 500g", "Ý", "https://product.hstatic.net/200000423303/product/thiet_ke_chua_co_ten__31__cc0662abc1094b818a59ee5a07f8087b_large.jpg"},
                {"Bột Chiên Xù", "95000", "70000", "Gói 500g", "Phú Quốc", "https://product.hstatic.net/200000423303/product/bot-chien-xu_684be46fcf5840629a59255755bfd764_large.png"},
                {"Bột Gạo Tẻ", "65000", "45000", "Gói 500g", "Nhập khẩu", "https://product.hstatic.net/200000423303/product/bot-gao-te-huu-co-500gr-flotaing-lotus-500x500_effc921f9cd249a5bd58efdebc24e841_large.jpeg"},
                {"Bột Gừng Dace", "45000", "30000", "Lọ 40g", "Nghệ An", "https://product.hstatic.net/200000423303/product/bot_gung_dace_huu_co_40g_452d9be17ebf40f8b297ba63ea08dea2_large.png"},
                {"Bột Hành", "250000", "180000", "Lọ 50g", "Tây Nguyên", "https://product.hstatic.net/200000423303/product/bot_hanh_vinasamex_50g_10c7b5e8326d455e902b5ff1a5599242_large.jpg"},
                {"Bột Hành Tím", "80000", "60000", "Lọ 50g", "Phú Quốc", "https://product.hstatic.net/200000423303/product/bot_hanh_tim_huu_co_dace_65g_77c51152790d4d32a55f26673d113523_large.jpg"},
                {"Bột Hoa Hồi", "150000", "120000", "Lọ 40g", "Quảng Ngãi", "https://product.hstatic.net/200000423303/product/bot_hoa_hoi_vipep_40g_7341104d897e4ca99cabbdc6e9a0de3a_large.jpg"},
                {"Bột Hồi Hữu Cơ", "110000", "85000", "Lọ 40g", "Mỹ", "https://product.hstatic.net/200000423303/product/bot_hoi_huu_co_vinasamex_40g_096e4759d123406b9d2495232facde31_large.jpg"},
                {"Bột Lá Chanh", "90000", "65000", "Lọ 50g", "Hưng Yên", "https://product.hstatic.net/200000423303/product/bot-la-chanh-huu-co-lum-lum-500x500_7a34ef80dfea49a6ada4d3ca2d3b4772_large.jpg"},
                {"Bột Nêm Rau Củ", "75000", "50000", "Gói 290g", "Nhật Bản", "https://product.hstatic.net/200000423303/product/bot-nem-rau-cu-dm-bio-290g_76d407314a2642a49a4aeb76c5d1d6cc_large.png"},
                {"Bột Nếp Floating Lotus","60000","20000","Gói 100g","Việt Nam","https://product.hstatic.net/200000423303/product/bot-gao-nep-huu-co-500gr-flotaing-lotus-500x500_3b5151714e9d4079979983ecf4d4d798_large.jpeg"},
                {"Bột Nghệ","70000","25000","Lọ 50g","Nghệ An","https://product.hstatic.net/200000423303/product/bot_nghe_huu_co_lumlum_30g_9c7b584bd7ee4502a93a2575b36438d2_large.jpg"},
                {"Bột Nở","40000","10000","Gói 17g","Quảng NGãi","https://product.hstatic.net/200000423303/product/bot-no-huu-co-bio-vegan-500x500_c8bd7c221426452186ad2352a01cd5c2_large.jpeg"},
                {"Bột Ớt","45000","10000","Lọ 50g","Quảng Ninh","https://product.hstatic.net/200000423303/product/8c2f5da327ccb95b7968a94ec9f4ea9f_tn_a4306e6f07ea40768f1377e337d9c2da_large.jpg"},
                {"Bột Quế","65000","15000","Lọ 50g","Tây Nguyên","https://product.hstatic.net/200000423303/product/organfood-bot-que-huu-co-vinasamex-40g_ea411d6f71a6431ba05749f30ecc7660_large.png"},
                {"Bột Rau Câu","100000","20000","Bịch 100g","Hưng Yên","https://product.hstatic.net/200000423303/product/bot_rau_cau_huu_co_agar_agar_biovegan_30g_c0bb4975768c4139a93547d95c306115_large.png"},
                {"Bột Riềng","85000","25000","Lọ 50g","Nghệ An","https://product.hstatic.net/200000423303/product/bot-rieng-lum-lum-500x500_fdf9761753f34728bc74b22be8e18866_large.jpg"},
                {"Bột Sả","75000","15000","Lọ 50g","Quảng Ngãi","https://product.hstatic.net/200000423303/product/bot_sa_vinasamex_50g_4e2380c22f1143d384f38cdd5cc06da4_large.png"},   
                {"Bột Thì Là","88000","20000","Lọ 50g","Phú Quốc","https://product.hstatic.net/200000423303/product/bot_thi_la_vipep_40g_0ab375db1b28444ab9a76d702cfed7d8_large.jpg"},
                {"Bột Tiêu Đen","90000","25000","Lọ 50g","Nghệ An","https://product.hstatic.net/200000423303/product/bot-tieu-den-huu-co-lum-lum-500x500_b40de8a17e06413e8246d04058ae013f_large.jpg"},
                {"Bột Tỏi","80000","25000","Lọ 50g","Nghệ An","https://product.hstatic.net/200000423303/product/bot_toi_huu_co_vinasamex_50g_b02fae9fda5f457da058b7730e3644ae_large.jpg"},
                {"Dầu Olive","200000","90000","Chai 200ml","Phú Quốc","https://product.hstatic.net/200000423303/product/dau_extra_virgin_olive_ep_lanh_huu_co_bragg_473ml_60cc08da86aa491c8d7aa3023c9bee41_large.png"},
                {"Dầu Đậu Phộng","210000","120000","Chai 190ml","Phú Quốc","https://product.hstatic.net/200000423303/product/dau_dau_phong_nguyen_chat_datfoods_9e5bf3b877d842dc8b848671d34aba2f_large.png"},
                {"Dầu Dừa","200000","90000","Chai 300ml","Phú Quốc","https://product.hstatic.net/200000423303/product/dau-dua-nau-an-thuc-duong-cocovie-450ml-500x500_1e1ba4fea3ca415e85ff181082a3ccd5_large.jpg"},
                {"Dầu Hào","150000","50000","Chai 100ml","Phú Quốc","https://product.hstatic.net/200000423303/product/thiet_ke_chua_co_ten__39__7ae7b87329f84141bbcd144f1ccbd824_large.jpg"},
            });

            // 6. ĐỒ UỐNG TỐT SỨC KHOẺ
            seedCategory("Đồ Uống Tốt Sức Khoẻ", "Giải khát và thanh lọc cơ thể", new String[][]{
                {"Trà Kombucha Vị Đào", "45000", "30000", "Chai 250ml", "Việt Nam", "https://images.unsplash.com/photo-1581452295627-862d2bcafb0e?w=500"},
                {"Nước Dừa Tươi Ép", "35000", "22000", "Chai 330ml", "Bến Tre", "https://images.unsplash.com/photo-1601614749363-22877a5b3a88?w=500"},
                {"Sữa Hạnh Nhân Không Đường", "120000", "90000", "Hộp 1 Lít", "Úc", "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500"},
                {"Nước Ép Cần Tây Mật Ong", "55000", "35000", "Chai 300ml", "Đà Lạt", "https://images.unsplash.com/photo-1608670732867-b50a2624c965?w=500"},
                {"Trà Gạo Lứt Rang", "85000", "60000", "Túi 500g", "Việt Nam", "https://images.unsplash.com/photo-1594631252845-29fc4cc8cbf9?w=500"},
                {"Nước Ép Lựu Nguyên Chất", "150000", "110000", "Chai 1 Lít", "Hàn Quốc", "https://images.unsplash.com/photo-1613478881439-d3e913ec9a84?w=500"},
                {"Sữa Đậu Nành Hữu Cơ", "65000", "45000", "Hộp 1 Lít", "Việt Nam", "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500"},
                {"Trà Hoa Cúc Mật Ong", "95000", "70000", "Hộp 20 Gói", "Việt Nam", "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=500"},
                {"Nước Nha Đam Đường Phèn", "25000", "15000", "Chai 350ml", "Việt Nam", "https://images.unsplash.com/photo-1595955610850-2bcad319800d?w=500"},
                {"Sữa Hạt Điều Macca", "140000", "100000", "Hộp 1 Lít", "Úc", "https://images.unsplash.com/photo-1596649280922-b5b8d2d6d84f?w=500"}
            });

            // 7. BƠ - SỮA
            seedCategory("Bơ - Sữa", "Sản phẩm từ sữa bò sạch", new String[][]{
                {"Sữa Tươi Thanh Trùng", "45000", "35000", "Hộp 1 Lít", "Mộc Châu", "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500"},
                {"Sữa Chua Hy Lạp", "120000", "90000", "Hũ 500g", "Việt Nam", "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500"},
                {"Phô Mai Mozzarella", "180000", "140000", "Khối 500g", "Ý", "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500"},
                {"Bơ Lạt Tự Nhiên", "95000", "75000", "Thỏi 250g", "New Zealand", "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500"},
                {"Váng Sữa Nguyên Chất", "85000", "65000", "Lốc 4 Hũ", "Đức", "https://images.unsplash.com/photo-1616401671987-a2f07324c4e7?w=500"},
                {"Sữa Đặc Hữu Cơ", "70000", "50000", "Tuýp 300g", "Thụy Sĩ", "https://images.unsplash.com/photo-1628045610427-4dd3df71fb8d?w=500"},
                {"Kem Tươi Whipping", "110000", "85000", "Hộp 1 Lít", "Pháp", "https://images.unsplash.com/photo-1563805042-7684c8a9e9cb?w=500"},
                {"Bơ Đậu Phộng Không Đường", "80000", "60000", "Hũ 300g", "Mỹ", "https://images.unsplash.com/photo-1605151515228-5690b23f2f0d?w=500"},
                {"Phô Mai Cheddar Bào", "150000", "120000", "Gói 500g", "Úc", "https://images.unsplash.com/photo-1611599537845-1c7ce0005d6c?w=500"},
                {"Sữa Chua Trái Cây", "55000", "40000", "Lốc 4 Hũ", "Việt Nam", "https://images.unsplash.com/photo-1571212515416-f09dfa9eb642?w=500"}
            });

            // 8. MẸ & BÉ
            seedCategory("Mẹ & Bé", "Dinh dưỡng an toàn tuyệt đối", new String[][]{
                {"Bột Ăn Dặm Hữu Cơ", "120000", "90000", "Hộp 250g", "Đức", "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=500"},
                {"Ruốc Cá Hồi Trẻ Em", "250000", "190000", "Hũ 100g", "Nhật Bản", "https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=500"},
                {"Bánh Quy Ăn Dặm", "85000", "65000", "Hộp 150g", "Hàn Quốc", "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500"},
                {"Dầu Óc Chó Ép Lạnh", "280000", "220000", "Chai 250ml", "Pháp", "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500"},
                {"Trái Cây Nghiền Heinz", "45000", "35000", "Túi 120g", "Úc", "https://images.unsplash.com/photo-1609805562723-5e7e174b1eb4?w=500"},
                {"Nui Sao Hữu Cơ", "95000", "70000", "Gói 250g", "Ý", "https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=500"},
                {"Trà Lợi Sữa HiPP", "150000", "110000", "Hộp 200g", "Thụy Sĩ", "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=500"},
                {"Hạt Nêm Rau Củ Cho Bé", "110000", "85000", "Gói 150g", "Nhật Bản", "https://images.unsplash.com/photo-1598466635235-cb2f1119b9bc?w=500"},
                {"Sữa Non Hữu Cơ", "450000", "360000", "Hộp 300g", "New Zealand", "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500"},
                {"Yến Mạch Cán Mỏng", "130000", "95000", "Hộp 500g", "Mỹ", "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=500"}
            });

            System.out.println("Đã hoàn tất gieo hạt! 80 sản phẩm siêu đẹp đã sẵn sàng lên kệ!");
        } else {
            System.out.println(" Kho hàng đã có dữ liệu. Bỏ qua gieo hạt để tránh trùng lặp.");
        }
    }

    private void seedCategory(String categoryName, String description, String[][] productsData) {
        Category category = categoryRepository.findByName(categoryName)
                .orElseGet(() -> categoryRepository.save(
                        Category.builder()
                                .name(categoryName)
                                .description(description)
                                .build()
                ));

        for (String[] p : productsData) {
            Product product = Product.builder()
                    .name(p[0])
                    .price(Integer.parseInt(p[1]))
                    .importPrice(Integer.parseInt(p[2]))
                    .unit(p[3])
                    .origin(p[4])
                    .imageUrls(List.of(p[5]))
                    .category(category)
                    .stockQuantity(100) 
                    .isActive(true) 
                    .description("Sản phẩm hữu cơ được tuyển chọn kỹ lưỡng, đảm bảo an toàn vệ sinh thực phẩm.")
                    .build();
            productRepository.save(product);
        }
    }
}