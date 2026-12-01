-- =============================================================================
-- BEEFTOWN CRM — 0129 · THỰC ĐƠN CHỐT 01/12/2026 CÓ GIÁ (bảng giá John 30/11)
-- 33 món công khai, giá đã duyệt, đã công bố · 25 món của 0096 thu hồi (lẩu, món đã tắt, soju)
-- =============================================================================
-- PHẢI CHẠY SAU 0096 (danh mục cuốn bản sáng) và 0122 (trigger mon_an_kiem_duyet — bỏ qua lời gọi không phiên).
--
-- NGUỒN DỮ LIỆU
--
-- Khánh chốt giá cuối ngày 30/11/2026 (bảng giá của John) trên FABi và menu QR; ngày 01/12/2026 nhóm làm nội dung ghi
-- lại vào file sự thật thuc_don.toml (36 món, `ma` là mã FABi; 3 soju cong_khai = false). Khánh 01/12/2026: "Ghi tên +
-- giá"; "Bỏ soju, giữ phần còn lại". Ba món đổi tên 30/11 (Canh đậu phụ mala, Khoai tây chiên kimchi bò, Bánh gạo phô
-- mai) chưa có mô tả bếp chốt → chỉ tên + giá. File toml nằm ngoài repo nên MIGRATION NÀY LÀ NGUỒN SỰ THẬT của danh
-- mục trong database. Bò tại quầy KHÔNG có ở đây và không bao giờ có giá trên web (giá theo khay, xem trên nhãn tại
-- quầy — trigger mon_an_kiem_tra_nhom của 0011 vẫn chặn).
--
-- Mã món: giữ mã F / D của 0096 khi là CÙNG món (để giữ ảnh minh họa của món trong web/src/lib/anh.ts), mã mới khi là
-- món mới hoặc món đổi tên mà công thức đổi. Bảng mã món ↔ mã FABi (thuc_don.toml):
--
--   S02 ITEM-3G5K Rau cuốn              S03 ITEM-G0Y4 Sốt phô mai          S04 ITEM-W7OS Sốt Tare Nhật Bản
--   S05 ITEM-JJST Sốt Ssamjang Hàn Quốc S06 ITEM-8XXA Dầu ớt cay           S07 ITEM-F86Q Kimchi
--   F03 ITEM-G9WM Tartare bò hoa tuyết  F01 ITEM-UOO7 Caesar Salad         F24 ITEM-B122 Salad bò
--   F04 ITEM-3VOW Cơm trứng cá phô mai  F19 ITEM-BTVZ Cơm trộn bò sống cay F05 ITEM-YT4E Cơm trộn Hàn Quốc
--   F06 ITEM-W522 Cơm chiên kimchi bò   F25 ITEM-LUKE Mì Ý sốt kem bò Bulgogi
--   F09 ITEM-RF9L Mì Ý bò bằm sốt cà chua                                  F26 ITEM-QIRW Mì Ý tôm sốt kem cà chua
--   F10 ITEM-C9NF Miến xào chảo nóng    F11 ITEM-TMH6 Mì lạnh cay đặc trưng
--   F12 ITEM-CQ9L Canh kimchi           F27 ITEM-OZXA Canh đậu phụ mala    F13 ITEM-RBOJ Canh tương đậu
--   F28 ITEM-3RKF Khoai tây chiên kimchi bò                                F30 ITEM-XIMJ Kem
--   F29 ITEM-1HQD Bánh gạo phô mai
--   D13 ITEM-Q6LC Milky Cloud Makgeolli D01 ITEM-3RN6 Strawberry Crush     D29 ITEM-VROE Ruby Rouge
--   D16 ITEM-XPG5 Bia tươi Sapporo      D30 ITEM-491M Ade dâu              D31 ITEM-S8B8 Ade yuzu
--   D24 ITEM-V9A0 Cola                  D25 ITEM-VTB3 Cola không đường     D27 ITEM-HAIE Nước không ga
--   Soju, KHÔNG công khai: D18 ITEM-8THC Soju nguyên bản · D19 ITEM-KL8Z Soju nho xanh · D20 ITEM-Z6M1 Soju mận
--
-- Món đổi tên mà KHÔNG giữ mã (công thức hoặc loại đồ uống đổi, ảnh cũ không còn đúng món): F14 Đậu phụ hầm → F27,
-- F23 Khoai tây chiên sốt bò → F28, F18 Bánh gạo chiên phô mai → F29, F07 Mì carbonara → F25 (bò Bulgogi, hành, nấm),
-- D14 Berry Rouge Highball → D29 Ruby Rouge (cocktail rượu vang).
--
-- FILE NÀY LÀM GÌ
--
--   1. CHECK mon_an_cong_bo_phai_sach (0011): món công bố được khi CHƯA có mô tả (Khánh: "Ghi tên + giá"). Vẫn chặn
--      tên rỗng / còn [ngoặc vuông], mô tả còn [ngoặc vuông], món sống thiếu câu cảnh báo. Cùng tên ràng buộc, nên màn
--      /noi-bo/thuc-don (web/src/lib/thuc-don-noi-bo.ts) vẫn nhận ra câu lỗi.
--   2. nhom_mon: 13 nhóm của thực đơn chốt (tên mới, thứ tự mới); bật lại mien-mi; TẮT dac-trung, lau, highball, soju,
--      makgeolli — không xóa.
--   3. mon_an: 33 món — 17 dòng của 0096 giữ mã, 16 dòng mới — tên vi / en theo toml, mô tả vi / en theo toml (ta /
--      ta_anh; ô trống → null), giá = gia của toml (ĐÃ DUYỆT), mức cay của toml (đã duyệt; món không ghi → null),
--      trạng thái 'da_cong_bo'. Tên tiếng Hàn: giữ tên của 0096 khi món không đổi; món mới / đổi tên → null, máy dịch
--      điền (luật bản dịch của 0036: ô trống là việc của máy dịch, lần tới có người mở /noi-bo).
--      Mô tả tiếng Hàn → null cho mọi món (chữ tiếng Việt mới — máy dịch điền). Năm câu toml chỉ có tiếng Việt
--      (bốn sốt "Sốt gọi riêng.", kimchi "Kimchi nhà làm gọi riêng.") có bản tiếng Anh Claude dịch ở đây, để trang
--      tiếng Anh không lùi về chữ Việt.
--   4. Câu cảnh báo của hai món sống (F03, F19), ba thứ tiếng.
--   5. 25 món của 0096 không còn trong thực đơn → 'da_thu_hoi' kèm lý do ở can_xac_nhan (KHÔNG xóa). Ba soju vẫn bán
--      tại quán nhưng không bao giờ lên web (Khánh 01/12: ≥ 15 độ) — thu hồi VÀ nhóm soju tắt, hai lớp. Mọi món
--      đã thu hồi còn nằm trong nhóm đang dùng sang nhóm tắt mới 'da-tat' — công bố nhầm cũng không lên trang.
--   6. Phiên bản thực đơn 'v3.0', hiệu lực 01/12/2026 (trang in "Thực đơn cập nhật 01/12/2026").
--   7. Sổ bản dịch (0036): ô dịch đã có chữ → bản TAY của đúng chữ tiếng Việt hiện tại (máy không dịch đè); ô trống →
--      bỏ khỏi sổ (máy dịch).
--
-- FILE NÀY KHÔNG LÀM GÌ
--
--   · KHÔNG bật công tắc nào. Trang Thực đơn chỉ hiện món khi hien_thuc_don bật; đồ uống có cồn (ba ly signature, bia
--     Sapporo) còn cần hien_do_uong_co_con. Hai công tắc chỉ chủ bật — web/THUC-DON.md, Bước 3. Nếu hien_thuc_don ĐÃ
--     bật trên production thì món hiện ngay khi file này chạy xong (kiểm trước: khối "kiem-cong-tac" của THUC-DON.md).
--   · KHÔNG đụng bò tại quầy, Kho, menu bán lẻ (0099), FABi.
--   · KHÔNG tạo hàm, không câu delete.
--
-- CHẠY MỘT LẦN, CẢ FILE (SQL Editor: dán cả file — một giao dịch; psql cũng được; KHÔNG dùng apply_migration của
-- Supabase MCP), chỉ SAU khi PR được gộp, rồi `npm run doi-chieu` phải báo KHỚP (nó thấy CHECK đổi). Chạy lại: mục 1 làm
-- lại y hệt, mục 2–7 BỎ QUA (khối dữ liệu dừng khi đã có món S02 — tức file đã chạy), nên sửa tay sau đó ở /noi-bo
-- không bị xóa. Đổi danh mục lần sau: viết migration mới.
-- =============================================================================


-- =============================================================================
-- 1 · CHECK: CÔNG BỐ ĐƯỢC KHI CHƯA CÓ MÔ TẢ
-- =============================================================================
-- Trước (0011):  not la_van_ban_tam(ten_vi) and not la_van_ban_tam(mo_ta_vi) and (not la_mon_song or …canh_bao)
-- Nay:           mo_ta_vi được null / rỗng; có chữ thì không được còn [ngoặc vuông] (chữ chờ duyệt).
-- -----------------------------------------------------------------------------
alter table mon_an drop constraint if exists mon_an_cong_bo_phai_sach;
alter table mon_an add constraint mon_an_cong_bo_phai_sach check (
  trang_thai <> 'da_cong_bo' or (
        not la_van_ban_tam(ten_vi)
    and coalesce(mo_ta_vi, '') !~ '\[.*\]'
    and (not la_mon_song or not la_van_ban_tam(canh_bao))));


-- =============================================================================
-- 2–7 · DỮ LIỆU — một khối, bỏ qua khi file đã chạy
-- =============================================================================
do $$
begin
  if exists (select 1 from mon_an where ma = 'S02') then
    raise notice '0129 đã chạy (đã có món S02): bỏ qua phần dữ liệu, không ghi đè chỗ đã sửa ở /noi-bo.';
    return;
  end if;

  -- ---------------------------------------------------------------------------
  -- 2 · NHÓM MÓN
  -- ---------------------------------------------------------------------------
  -- Tên tiếng Hàn null = nhóm đổi tên → máy dịch điền. khong_niem_yet_gia chỉ dùng khi THÊM nhóm (không nhóm nào mới).
  insert into nhom_mon (ma, ten_vi, ten_en, ten_ko, loai, thu_tu)
  select d.ma, d.ten_vi, d.ten_en, d.ten_ko, d.loai::loai_nhom_mon, d.thu_tu::smallint
  from (values
    ('goi-them',          'Bộ sốt',                   'Sauces & sides',   null,              'goi_them',  3),
    ('salad',             'Tartare & Salad',          'Tartare & salad',  null,              'khai_vi',   5),
    ('com',               'Cơm',                      'Rice',             '밥',              'mon_chinh', 6),
    ('mi-y',              'Mì Ý',                     'Pasta',            null,              'mon_chinh', 7),
    ('mien-mi',           'Miến & Mì',                'Noodles',          null,              'mon_chinh', 8),
    ('canh',              'Canh Hàn Quốc',            'Korean stews',     '찌개',            'mon_chinh', 9),
    ('mon-them',          'Món ăn kèm & Tráng miệng', 'Sides & dessert',  null,              'khai_vi',   10),
    ('do-uong-signature', 'Signature',                'Signature drinks', '시그니처 드링크', 'do_uong',   12),
    ('bia',               'Bia',                      'Beer',             '맥주',            'do_uong',   13),
    ('khong-con',         'Ade',                      'Ades',             null,              'do_uong',   14),
    ('nuoc-ngot',         'Nước ngọt',                'Soft drinks',      '탄산음료',        'do_uong',   15),
    ('nuoc-suoi',         'Nước suối',                'Water',            '생수',            'do_uong',   16)
  ) as d(ma, ten_vi, ten_en, ten_ko, loai, thu_tu)
  on conflict (ma) do update set
    ten_vi    = excluded.ten_vi,
    ten_en    = excluded.ten_en,
    ten_ko    = excluded.ten_ko,
    loai      = excluded.loai,
    thu_tu    = excluded.thu_tu,
    dang_dung = true;

  -- Món đặc trưng (F03 sang Tartare & Salad, F19 sang Cơm), Lẩu, Highball, Soju, Makgeolli: tắt, không xóa.
  -- thuc_don_cong_khai() bỏ qua nhóm đã tắt — kể cả khi ai đó công bố lại một soju.
  update nhom_mon set dang_dung = false
  where ma in ('dac-trung', 'lau', 'highball', 'soju', 'makgeolli');

  -- ---------------------------------------------------------------------------
  -- 3 · 33 MÓN CÔNG KHAI
  -- ---------------------------------------------------------------------------
  -- (mã, nhóm, thứ tự, tên vi, tên en, tên ko, mô tả vi, mô tả en, có cồn, món sống, mức cay, giá)
  -- Mức cay theo toml: Không cay 0 · Cay nhẹ 1 · Cay vừa 2 · Cay 3; món toml không ghi → null.
  -- left join: gõ sai mã nhóm thì nhom_mon_id null → NOT NULL từ chối cả file.
  insert into mon_an (ma, nhom_mon_id, thu_tu, ten_vi, ten_en, ten_ko, mo_ta_vi, mo_ta_en, mo_ta_ko,
                      co_con, la_mon_song,
                      muc_cay, muc_cay_da_duyet, muc_cay_de_xuat,
                      gia, gia_da_duyet, gia_de_xuat, gia_duyet_luc,
                      copy_nhap, nguyen_van_nguon, can_xac_nhan, trang_thai)
  select d.ma, g.id, d.thu_tu::smallint, d.ten_vi, d.ten_en, d.ten_ko, d.mo_ta_vi, d.mo_ta_en, null,
         d.co_con, d.la_mon_song,
         d.muc_cay::smallint, d.muc_cay is not null, null,
         d.gia::bigint, true, null, now(),
         null, null, null,
         -- Món sống công bố ở mục 4, cùng câu cảnh báo (CHECK đòi cảnh báo trước khi công bố).
         case when d.la_mon_song then 'nhap' else 'da_cong_bo' end::trang_thai_cong_bo
  from (values
    -- Bộ sốt
    ('S02', 'goi-them', 10, 'Rau cuốn', 'Vegetable Set', null,
     'Rau tươi ăn kèm thịt nướng.', 'Fresh vegetables to wrap with your grilled beef.', false, false, null, 20000),
    ('S03', 'goi-them', 20, 'Sốt phô mai', 'Cheese Fondue', null,
     'Sốt gọi riêng.', 'Sauce, ordered separately.', false, false, null, 15000),
    ('S04', 'goi-them', 30, 'Sốt Tare Nhật Bản', 'Japanese Tare Sauce', null,
     'Sốt gọi riêng.', 'Sauce, ordered separately.', false, false, null, 15000),
    ('S05', 'goi-them', 40, 'Sốt Ssamjang Hàn Quốc', 'Korean Ssamjang', null,
     'Sốt gọi riêng.', 'Sauce, ordered separately.', false, false, null, 15000),
    ('S06', 'goi-them', 50, 'Dầu ớt cay', 'Spicy Chili Oil', null,
     'Sốt gọi riêng.', 'Sauce, ordered separately.', false, false, null, 15000),
    ('S07', 'goi-them', 60, 'Kimchi', 'House-made Kimchi', null,
     'Kimchi nhà làm gọi riêng.', 'House-made kimchi, ordered separately.', false, false, null, 25000),
    -- Tartare & Salad
    ('F03', 'salad', 10, 'Tartare bò hoa tuyết', 'Snow Flower Flank Tartare', '눈꽃치즈 소고기 타르타르',
     'Tartare từ phần thịt bụng bò tươi, trộn cùng sốt đặc trưng và phủ phô mai bào mịn, mang đến hương vị đậm đà, tinh tế.',
     'Fresh flank beef tartare seasoned with our signature sauce and topped with finely grated cheese for a rich, delicate flavor.',
     false, true, 2, 239000),
    ('F01', 'salad', 20, 'Caesar Salad', 'Caesar Salad', '시저 샐러드',
     'Xà lách romaine tươi cùng phô mai Parmesan và bánh mì nướng giòn, trộn sốt Caesar béo.',
     'Fresh romaine lettuce with Parmesan cheese and crispy croutons, tossed in a creamy Caesar.',
     false, false, null, 89000),
    ('F24', 'salad', 30, 'Salad bò', 'Beef Salad', null,
     'Bò thái lát kết hợp xà lách tươi, cà chua bi, dưa leo, trộn cùng sốt chua nhẹ.',
     'Beef with fresh lettuce, cherry tomatoes, cucumber, tossed in a light, tangy dressing.',
     false, false, null, 109000),
    -- Cơm
    ('F04', 'com', 10, 'Cơm trứng cá phô mai', 'Cheese Al-bap', '치즈 알밥',
     'Cơm kiểu Hàn với kimchi, rong biển và phô mai tan chảy, đậm vị và béo thơm.',
     'Korean rice with kimchi, seaweed, and melted cheese, offering rich flavors and a delightful variety of textures.',
     false, false, 0, 137000),
    ('F19', 'com', 20, 'Cơm trộn bò sống cay', 'Spicy Flank Tartare Rice Bowl', '매콤 육회비빔밥',
     'Tartare bò tươi cùng rau củ nhiều màu trên nền cơm, dùng kèm sốt bibimbap Hàn Quốc đặc trưng của quán.',
     'Fresh flank beef tartare served over rice with colorful vegetables and our signature Korean bibimbap sauce.',
     false, true, 2, 169000),
    ('F05', 'com', 30, 'Cơm trộn Hàn Quốc', 'Bibimbap', '비빔밥',
     'Thịt bò mềm và rau củ nhiều màu trên nền cơm, dùng cùng sốt bibimbap Hàn Quốc đặc trưng của quán.',
     'Tender beef and colorful vegetables served over rice with our signature Korean bibimbap sauce.',
     false, false, 1, 139000),
    ('F06', 'com', 40, 'Cơm chiên kimchi bò', 'Beef Kimchi Fried Rice', '소고기 김치볶음밥',
     'Cơm chiên cùng thịt bò mềm và kimchi lên men, cân bằng vị chua nhẹ và cay dịu.',
     'Savory fried rice with tender beef and fermented kimchi, bringing a delicious balance of tangy and mildly spicy flavors.',
     false, false, 1, 129000),
    -- Mì Ý
    ('F25', 'mi-y', 10, 'Mì Ý sốt kem bò Bulgogi', 'Bulgogi Carbonara', null,
     'Mì Ý sốt kem béo mịn cùng bò Bulgogi, hành tây và nấm, phủ phô mai bào.',
     'Pasta in a creamy sauce with bulgogi beef, onions and mushrooms, finished with grated cheese.',
     false, false, 0, 127000),
    ('F09', 'mi-y', 20, 'Mì Ý bò bằm sốt cà chua', 'Bolognese', '비프 토마토 파스타',
     'Thịt bò đậm vị kết hợp với sốt cà chua thơm ngon, tạo nên món mì Ý ngon miệng, cân bằng hương vị.',
     'Savory beef and flavorful tomato sauce come together in a delicious, well-balanced pasta.',
     false, false, 0, 133000),
    ('F26', 'mi-y', 30, 'Mì Ý tôm sốt kem cà chua', 'Shrimp Rosé Pasta', null,
     'Mì Ý sốt kem cà chua hồng cam, kết hợp tôm mọng ngọt, nấm và phô mai bào.',
     'Pasta with succulent shrimp and mushrooms in a creamy tomato rosé sauce, finished with grated cheese.',
     false, false, 1, 135000),
    -- Miến & Mì
    ('F10', 'mien-mi', 10, 'Miến xào chảo nóng', 'Hot Plate Japchae', '철판 잡채',
     'Miến Hàn Quốc xào cùng thịt bò mềm và rau củ nhiều màu, dọn nóng hổi trên chảo.',
     'Korean glass noodles stir-fried with tender beef and colorful vegetables, served sizzling on a hot plate.',
     false, false, 0, 129000),
    ('F11', 'mien-mi', 20, 'Mì lạnh cay đặc trưng', 'Signature Spicy Cold Noodles', '시그니처 매운 냉면',
     'Mì Hàn Quốc dai ngon, trộn cùng sốt đặc trưng với vị ngọt, chua và cay.',
     'Chewy Korean noodles tossed in our signature sweet, tangy, and spicy sauce.',
     false, false, 3, 119000),
    -- Canh Hàn Quốc
    ('F12', 'canh', 10, 'Canh kimchi', 'Kimchi Jjigae', '김치찌개',
     'Canh Hàn Quốc đậm đà, cay nồng, nấu từ kimchi ủ chín và thịt heo mềm.',
     'A rich and spicy Korean stew made with aged kimchi and tender pork.',
     false, false, 2, 132000),
    ('F27', 'canh', 20, 'Canh đậu phụ mala', 'Korean Mala Tofu Stew', null,
     null, null, false, false, null, 137000),
    ('F13', 'canh', 30, 'Canh tương đậu', 'Doenjang Jjigae', '된장찌개',
     'Canh tương đậu Hàn Quốc đậm đà, nấu với thịt bò, đậu phụ và rau củ tươi.',
     'A savory Korean soybean paste stew with beef, tofu, and fresh vegetables.',
     false, false, 1, 137000),
    -- Món ăn kèm & Tráng miệng
    ('F28', 'mon-them', 10, 'Khoai tây chiên kimchi bò', 'Beef Kimchi Fries', null,
     null, null, false, false, null, 99000),
    ('F30', 'mon-them', 20, 'Kem', 'Ice Cream', null,
     'Kem mát lạnh, béo mịn, dùng kèm syrup chocolate hoặc caramel tùy chọn.',
     'Smooth, creamy ice cream served with your choice of chocolate or caramel syrup.',
     false, false, null, 49000),
    ('F29', 'mon-them', 30, 'Bánh gạo phô mai', 'Cheesy Rice Cake', null,
     null, null, false, false, null, 99000),
    -- Đồ uống signature (có cồn, dưới 15 độ)
    ('D13', 'do-uong-signature', 10, 'Milky Cloud Makgeolli', 'Milky Cloud Makgeolli', '밀키 클라우드 막걸리',
     'Makgeolli, sữa, kẹo cứng.', 'Makgeolli, milk, crushed hard candy.', true, false, null, 79000),
    ('D01', 'do-uong-signature', 20, 'Strawberry Crush', 'Strawberry Crush', '스트로베리 크러시',
     'Siro dâu, soda, whisky, dâu sấy.', 'Strawberry syrup, soda, whisky, dried strawberry.', true, false, null, 79000),
    ('D29', 'do-uong-signature', 30, 'Ruby Rouge', 'Ruby Rouge', null,
     'Cocktail rượu vang. Hương quả mọng, chua nhẹ, ngọt dịu.', 'Wine cocktail. Deep berry, bright acidity, soft sweetness.',
     true, false, null, 79000),
    -- Bia
    ('D16', 'bia', 10, 'Bia tươi Sapporo', 'Sapporo Draft', null,
     null, null, true, false, null, 79000),
    -- Ade, nước ngọt, nước
    ('D30', 'khong-con', 10, 'Ade dâu', 'Strawberry Ade', null, null, null, false, false, null, 63000),
    ('D31', 'khong-con', 20, 'Ade yuzu', 'Yuzu Ade', null, null, null, false, false, null, 63000),
    ('D24', 'nuoc-ngot', 10, 'Cola', 'Cola', '콜라', null, null, false, false, null, 30000),
    ('D25', 'nuoc-ngot', 20, 'Cola không đường', 'Zero Cola', '제로 콜라', null, null, false, false, null, 30000),
    ('D27', 'nuoc-suoi', 10, 'Nước không ga', 'Still Water', '생수', null, null, false, false, null, 15000)
  ) as d(ma, nhom, thu_tu, ten_vi, ten_en, ten_ko, mo_ta_vi, mo_ta_en, co_con, la_mon_song, muc_cay, gia)
  left join nhom_mon g on g.ma = d.nhom
  on conflict (ma) do update set
    nhom_mon_id      = excluded.nhom_mon_id,
    thu_tu           = excluded.thu_tu,
    ten_vi           = excluded.ten_vi,
    ten_en           = excluded.ten_en,
    ten_ko           = excluded.ten_ko,
    mo_ta_vi         = excluded.mo_ta_vi,
    mo_ta_en         = excluded.mo_ta_en,
    mo_ta_ko         = null,
    khau_phan        = null,
    khau_phan_en     = null,
    khau_phan_ko     = null,
    co_con           = excluded.co_con,
    la_mon_song      = excluded.la_mon_song,
    muc_cay          = excluded.muc_cay,
    muc_cay_da_duyet = excluded.muc_cay_da_duyet,
    muc_cay_de_xuat  = null,
    gia              = excluded.gia,
    gia_da_duyet     = true,
    gia_de_xuat      = null,
    gia_nguoi_duyet  = null,
    gia_duyet_luc    = excluded.gia_duyet_luc,
    -- Bản nháp, câu nguồn, điều chờ xác nhận, trang in, mã ảnh của 0096 là của cuốn bản sáng — không còn đúng.
    copy_nhap        = null,
    nguyen_van_nguon = null,
    can_xac_nhan     = null,
    trang_in         = null,
    shot_id          = null,
    trang_thai       = excluded.trang_thai;

  -- ---------------------------------------------------------------------------
  -- 4 · CÂU CẢNH BÁO CỦA HAI MÓN SỐNG — rồi mới công bố hai món đó
  -- ---------------------------------------------------------------------------
  -- Mô tả mới (toml) không còn nhắc lòng đỏ trứng → câu chỉ nói điều chắc chắn: bò sống. Bếp xác nhận có trứng sống
  -- thì sửa câu ở /noi-bo/thuc-don (đủ ba thứ tiếng).
  update mon_an set
    canh_bao    = 'Món có thịt bò sống. Người đang mang thai, trẻ nhỏ, người lớn tuổi nên hỏi nhân viên trước khi gọi.',
    canh_bao_en = 'Contains raw beef. If you are pregnant, or ordering for a child or an older guest, please ask our staff first.',
    canh_bao_ko = '생소고기가 들어간 메뉴예요. 임산부, 어린이, 어르신은 주문 전에 직원에게 문의해 주세요.',
    trang_thai  = 'da_cong_bo'
  where ma in ('F03', 'F19');

  -- ---------------------------------------------------------------------------
  -- 5 · 25 MÓN THU HỒI — không xóa
  -- ---------------------------------------------------------------------------
  update mon_an m set
    trang_thai   = 'da_thu_hoi',
    can_xac_nhan = d.ly_do
  from (values
    ('S01', 'Bộ sốt đặc trưng (Set 4 sốt) đã tắt trên FABi từ 30/11/2026 — sốt nay gọi riêng (S03–S06).'),
    ('F15', 'Lẩu đã tắt trên FABi từ 30/11/2026 (sẽ quay lại thành món mới sau) — không có trong thực đơn chốt 01/12/2026.'),
    ('F16', 'Lẩu đã tắt trên FABi từ 30/11/2026 (sẽ quay lại thành món mới sau) — không có trong thực đơn chốt 01/12/2026.'),
    ('F20', 'Lẩu không có trong thực đơn chốt 01/12/2026.'),
    ('F21', 'Không có trong thực đơn chốt 01/12/2026.'),
    ('F22', 'Không có trong thực đơn chốt 01/12/2026.'),
    ('F08', 'Mì Ý tôm nấm sốt kem (Toowoomba) đã tắt trên FABi từ 30/11/2026.'),
    ('F07', 'Thay bằng F25 Mì Ý sốt kem bò Bulgogi (thực đơn chốt 01/12/2026).'),
    ('F14', 'Đổi thành F27 Canh đậu phụ mala (30/11/2026).'),
    ('F23', 'Đổi thành F28 Khoai tây chiên kimchi bò (30/11/2026).'),
    ('F18', 'Đổi thành F29 Bánh gạo phô mai (30/11/2026).'),
    ('D14', 'Đổi thành D29 Ruby Rouge, cocktail rượu vang (30/11/2026).'),
    ('D02', 'Highball cổ điển đã tắt trên FABi từ 30/11/2026.'),
    ('D15', 'Highball chanh đã tắt trên FABi từ 30/11/2026.'),
    ('D17', 'Bia chai đã tắt trên FABi từ 30/11/2026.'),
    ('D21', 'Makgeolli nguyên bản đã tắt trên FABi từ 30/11/2026.'),
    ('D09', 'Nước ép cam đã tắt trên FABi từ 30/11/2026.'),
    ('D22', 'Nước ép xoài đã tắt trên FABi từ 30/11/2026.'),
    ('D10', 'Ade chanh đã tắt trên FABi từ 30/11/2026.'),
    ('D23', 'Ade chanh dây đã tắt trên FABi từ 30/11/2026.'),
    ('D26', 'Soda chanh vàng chanh xanh đã tắt trên FABi từ 30/11/2026.'),
    ('D28', 'Nước có ga đã tắt trên FABi từ 30/11/2026.'),
    ('D18', 'Soju nguyên bản (ITEM-8THC): vẫn bán tại quán nhưng KHÔNG đưa lên web hay Google — soju từ 15 độ (Khánh 01/12/2026). Đừng công bố lại.'),
    ('D19', 'Soju nho xanh (ITEM-KL8Z): vẫn bán tại quán nhưng KHÔNG đưa lên web hay Google — soju từ 15 độ (Khánh 01/12/2026). Đừng công bố lại.'),
    ('D20', 'Soju mận (ITEM-Z6M1): vẫn bán tại quán nhưng KHÔNG đưa lên web hay Google — soju từ 15 độ (Khánh 01/12/2026). Đừng công bố lại.')
  ) as d(ma, ly_do)
  where m.ma = d.ma;

  -- Món đã thu hồi mà vẫn nằm trong nhóm ĐANG DÙNG (của 0096 và 0129: bia chai, nước ép, ade cũ, soda, Set 4 sốt…)
  -- sang nhóm 'da-tat' (tắt). Vì sao: CHECK mới (mục 1) cho công bố món chỉ có tên, nên một cú "Lưu và công bố"
  -- nhầm ở /noi-bo/thuc-don sẽ đưa món đã tắt trên FABi lên trang. Ở nhóm tắt thì thuc_don_cong_khai() không bao giờ
  -- trả nó, như soju. Không xóa, không đổi trạng thái; lý do vẫn ở can_xac_nhan.
  insert into nhom_mon (ma, ten_vi, ten_en, ten_ko, loai, thu_tu, dang_dung)
  values ('da-tat', 'Đã tắt, không bán', 'Discontinued', null, 'mon_chinh', 99, false)
  on conflict (ma) do update set dang_dung = false;
  update mon_an m set nhom_mon_id = (select id from nhom_mon where ma = 'da-tat')
  from nhom_mon g
  where g.id = m.nhom_mon_id and g.dang_dung and m.trang_thai = 'da_thu_hoi';

  -- ---------------------------------------------------------------------------
  -- 6 · PHIÊN BẢN THỰC ĐƠN
  -- ---------------------------------------------------------------------------
  update phien_ban_thuc_don set dang_dung = false where dang_dung and ma <> 'v3.0';
  insert into phien_ban_thuc_don (ma, ngay_hieu_luc, ghi_chu, dang_dung)
  values ('v3.0', '2026-12-01', 'Thực đơn chốt 01/12/2026 theo bảng giá John 30/11 (FABi, menu QR) — migration 0129', true)
  on conflict (ma) do update set dang_dung = true, ngay_hieu_luc = excluded.ngay_hieu_luc, ghi_chu = excluded.ghi_chu;

  -- ---------------------------------------------------------------------------
  -- 7 · SỔ BẢN DỊCH — chữ đã có là bản tay của đúng câu tiếng Việt hiện tại; ô trống để máy dịch
  -- ---------------------------------------------------------------------------
  -- Trigger ghi_so_ban_dich (0036) chỉ ghi sổ khi ô dịch ĐỔI; ô giữ nguyên chữ trong khi tiếng Việt đổi thì sổ mang băm
  -- của câu CŨ và máy dịch đè (đầu mục 4 của 0096). Nên ghi sổ tường minh cho cả bốn cột dịch của 33 món.
  update mon_an m set ban_dich = jsonb_strip_nulls(jsonb_build_object(
      'ten', nullif(jsonb_strip_nulls(jsonb_build_object(
          'en', case when m.ten_en is not null then jsonb_build_object('bam', bam_nguon(m.ten_vi), 'cach', 'tay', 'tt', 'ok', 'luc', now()) end,
          'ko', case when m.ten_ko is not null then jsonb_build_object('bam', bam_nguon(m.ten_vi), 'cach', 'tay', 'tt', 'ok', 'luc', now()) end)),
        '{}'::jsonb),
      'mo_ta', case when m.mo_ta_vi is not null then nullif(jsonb_strip_nulls(jsonb_build_object(
          'en', case when m.mo_ta_en is not null then jsonb_build_object('bam', bam_nguon(m.mo_ta_vi), 'cach', 'tay', 'tt', 'ok', 'luc', now()) end)),
        '{}'::jsonb) end,
      'canh_bao', case when m.canh_bao is not null then jsonb_build_object(
          'en', jsonb_build_object('bam', bam_nguon(m.canh_bao), 'cach', 'tay', 'tt', 'ok', 'luc', now()),
          'ko', jsonb_build_object('bam', bam_nguon(m.canh_bao), 'cach', 'tay', 'tt', 'ok', 'luc', now())) end))
  where m.ma in ('S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'F03', 'F01', 'F24', 'F04', 'F19', 'F05', 'F06',
                 'F25', 'F09', 'F26', 'F10', 'F11', 'F12', 'F27', 'F13', 'F28', 'F30', 'F29',
                 'D13', 'D01', 'D29', 'D16', 'D30', 'D31', 'D24', 'D25', 'D27');

  -- Nhóm: chỉ thay mục 'ten' của sổ, giữ nguyên mục khác (mô tả nhóm, nếu có).
  update nhom_mon g set ban_dich = (coalesce(g.ban_dich, '{}'::jsonb) - 'ten') || jsonb_strip_nulls(jsonb_build_object(
      'ten', nullif(jsonb_strip_nulls(jsonb_build_object(
          'en', case when g.ten_en is not null then jsonb_build_object('bam', bam_nguon(g.ten_vi), 'cach', 'tay', 'tt', 'ok', 'luc', now()) end,
          'ko', case when g.ten_ko is not null then jsonb_build_object('bam', bam_nguon(g.ten_vi), 'cach', 'tay', 'tt', 'ok', 'luc', now()) end)),
        '{}'::jsonb)))
  where g.ma in ('goi-them', 'salad', 'com', 'mi-y', 'mien-mi', 'canh', 'mon-them',
                 'do-uong-signature', 'bia', 'khong-con', 'nuoc-ngot', 'nuoc-suoi');
end
$$;

-- File này không tạo hàm, bảng hay view nào → không có khối chốt quyền.
