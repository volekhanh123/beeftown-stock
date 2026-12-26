# Thực đơn trên beeftown.vn

Ba trang `/thuc-don`, `/en/menu`, `/ko/menu` đọc món qua đúng một cửa: hàm `thuc_don_cong_khai()` của
database (migration 0011, 0036). Khối **Giá bò** đứng đầu trang (từ 0139, 26/12/2026): giá mỗi 100g của từng phần đang
bán, đọc từ giá trong Kho hàng — giá Beeftown Cân gửi xuống cân — qua `gia_bo_tai_quay_cong_khai()`. Đổi giá ở Kho hàng
thì trang đổi theo, không sửa mã. Kho hàng, tem khay và FABi giữ giá chưa gồm VAT; trang in giá **đã gồm VAT** và ghi mức
thuế, theo bảng ngày ở `src/lib/thue-vat.ts` (8% tới 31/12/2026, 10% từ 01/01/2027; đổi mức thuế thì sửa bảng này và FABi
cùng ngày); thêm hay bớt một phần thì sửa bảng `PHAN_THEO_MA_CAN` (`src/lib/gia-bo-quay.ts`). Không
đọc được giá thì trang không có khối này. Phần **Bò tại quầy** ở cuối luôn hiện (giải thích khay, nhãn, cách tính giá) và
không có giá: tiền của từng khay xem trên nhãn. Phần **Món ăn** và **Đồ uống** chỉ hiện
những món đã qua đủ ba lớp:

1. **Công tắc `hien_thuc_don`** đang bật. Tắt (hoặc chưa từng bật) thì cả hai phần chỉ có lời giới thiệu theo
   nhóm món, không tên món nào, không giá, JSON-LD không có khối `Menu`.
2. **Món ở trạng thái `da_cong_bo`**, thuộc nhóm đang dùng. Database chỉ cho công bố khi tên tiếng Việt đã
   viết xong, tên và mô tả không còn chữ trong ngoặc vuông kiểu `[Chờ…]`, và **món sống có câu cảnh báo**
   (CHECK `mon_an_cong_bo_phai_sach`, nới ở 0129: mô tả được để trống — Khánh 01/12/2026: "Ghi tên + giá").
3. **Đồ uống có cồn** còn cần thêm công tắc `hien_do_uong_co_con`. Tắt thì ba ly signature và bia Sapporo ẩn
   khỏi trang và khỏi JSON-LD (dữ liệu vẫn còn), dòng "không phục vụ đồ uống có cồn cho người dưới 18 tuổi"
   cũng ẩn theo.

## Danh mục: thực đơn chốt 01/12/2026 (migration 0129)

Khánh chốt giá ngày 30/11/2026 (bảng giá John) trên FABi và menu QR. Migration
`0129_thuc_don_chot_gia.sql` đưa database về đúng danh mục đó — **33 món công khai, đã công bố, giá đã duyệt**
(giá = giá FABi, cùng con số với menu in):

| Nhóm | Món (mã trong database · mã FABi · giá) |
|---|---|
| Bộ sốt (gọi thêm, khối Bộ sốt riêng) | S02 ITEM-3G5K Rau cuốn 20.000 · S03 ITEM-G0Y4 Sốt phô mai 15.000 · S04 ITEM-W7OS Sốt Tare Nhật Bản 15.000 · S05 ITEM-JJST Sốt Ssamjang Hàn Quốc 15.000 · S06 ITEM-8XXA Dầu ớt cay 15.000 · S07 ITEM-F86Q Kimchi 25.000 |
| Tartare & Salad | F03 ITEM-G9WM Tartare bò hoa tuyết 239.000 (món sống) · F01 ITEM-UOO7 Caesar Salad 89.000 · F24 ITEM-B122 Salad bò 109.000 |
| Cơm | F04 ITEM-3VOW Cơm trứng cá phô mai 137.000 · F19 ITEM-BTVZ Cơm trộn bò sống cay 169.000 (món sống) · F05 ITEM-YT4E Cơm trộn Hàn Quốc 139.000 · F06 ITEM-W522 Cơm chiên kimchi bò 129.000 |
| Mì Ý | F25 ITEM-LUKE Mì Ý sốt kem bò Bulgogi 127.000 · F09 ITEM-RF9L Mì Ý bò bằm sốt cà chua 133.000 · F26 ITEM-QIRW Mì Ý tôm sốt kem cà chua 135.000 |
| Miến & Mì | F10 ITEM-C9NF Miến xào chảo nóng 129.000 · F11 ITEM-TMH6 Mì lạnh cay đặc trưng 119.000 |
| Canh Hàn Quốc | F12 ITEM-CQ9L Canh kimchi 132.000 · F27 ITEM-OZXA Canh đậu phụ mala 137.000 · F13 ITEM-RBOJ Canh tương đậu 137.000 |
| Món ăn kèm & Tráng miệng | F28 ITEM-3RKF Khoai tây chiên kimchi bò 99.000 · F30 ITEM-XIMJ Kem 49.000 · F29 ITEM-1HQD Bánh gạo phô mai 99.000 |
| Signature (có cồn) | D13 ITEM-Q6LC Milky Cloud Makgeolli 79.000 · D01 ITEM-3RN6 Strawberry Crush 79.000 · D29 ITEM-VROE Ruby Rouge 79.000 |
| Bia (có cồn) | D16 ITEM-XPG5 Bia tươi Sapporo 79.000 |
| Ade | D30 ITEM-491M Ade dâu 63.000 · D31 ITEM-S8B8 Ade yuzu 63.000 |
| Nước ngọt | D24 ITEM-V9A0 Cola 30.000 · D25 ITEM-VTB3 Cola không đường 30.000 |
| Nước suối | D27 ITEM-HAIE Nước không ga 15.000 |

- **Soju không bao giờ lên web** (Khánh 01/12/2026: soju từ 15 độ). Ba soju (D18 ITEM-8THC, D19 ITEM-KL8Z,
  D20 ITEM-Z6M1) vẫn bán tại quán nhưng ở `da_thu_hoi` VÀ nhóm `soju` đã tắt — hai lớp. Đừng công bố lại.
- **Không lẩu, không món đã tắt trên FABi từ 30/11/2026.** 25 món của cuốn cũ (0096) đã thu hồi kèm lý do ở cột
  `can_xac_nhan`: Bộ sốt đặc trưng (S01), ba lẩu (F15, F16, F20), Salad nấm, Trứng hấp, Toowoomba, Carbonara
  cũ, highball, makgeolli nguyên bản, bia chai, nước ép, ade cũ, soda, nước có ga, ba soju. Nhóm Món đặc trưng,
  Lẩu, Highball, Soju, Makgeolli đã tắt; món đã thu hồi còn ở nhóm đang dùng sang nhóm tắt "Đã tắt, không bán"
  (`da-tat`) — lỡ bấm công bố lại ở `/noi-bo/thuc-don` cũng không lên trang. Lẩu quay lại thì là món mới,
  migration mới.
- **Mô tả** là chữ `ta` / `ta_anh` của file sự thật (menu in). Ba món đổi tên 30/11 (Canh đậu phụ mala, Khoai
  tây chiên kimchi bò, Bánh gạo phô mai) và bia, ade, nước chưa có mô tả: trang in tên và giá. Bếp chốt mô tả
  thì ghi ở `/noi-bo/thuc-don`.
- **Tiếng Hàn:** món và nhóm không đổi giữ tên tiếng Hàn của 0096 (Claude dịch 11/10/2026, chưa có người đọc
  tiếng Hàn xem). Món mới / đổi tên (17 tên món, 6 tên nhóm) và mọi mô tả tiếng Hàn để trống: **máy dịch điền**
  lần tới có người mở `/noi-bo` (luật bản dịch của 0036); trong lúc chờ, trang tiếng Hàn lùi về tiếng Anh.
  Sửa tay một tên ở `/noi-bo/thuc-don` (sửa tay thắng máy).
- **Ảnh món** (07/12/2026): ảnh của menu quán, 24 mã trong `ANH_CUA_MON` (`src/lib/anh.ts`) — 18 món ăn
  F01, F03, F04, F05, F06, F09, F10, F11, F12, F13, F19, F24–F30 và 6 món Bộ sốt S02–S07. 21 ảnh cắt từ menu in,
  S02 lấy từ menu QR, F04 và F09 là ảnh quán chụp. Đồ uống và bò tại quầy không có ảnh; món mới chưa có trong
  bảng thì ô món chỉ có chữ. Ảnh không gắn nhãn từng ảnh: trang in một dòng «Ảnh món là ảnh minh họa.» sau
  nhóm cuối có ảnh (`THIET-KE.md` mục 7). Bốn ảnh chưa khớp hẳn món sau lần đổi tên 30/11: F28, F29, F27, F30.
- **Món sống** F03, F19 có câu cảnh báo ba thứ tiếng ("Món có thịt bò sống…"). Bếp xác nhận món có trứng
  sống thì sửa câu ở `/noi-bo/thuc-don`.
- **Mức cay** của toml đã ghi vào database (đã duyệt) nhưng trang chưa in mức cay.

`crm/test/test-cong-khai-thuc-don.mjs` chạy **đúng các khối SQL dưới đây** (theo thứ tự, trên database thử
PGlite với đủ migration) và kiểm ba trang ra đúng 33 món, đúng giá, không soju, không món thu hồi, công tắc rượu
có tác dụng, chạy lại không đổi gì, thu hồi thì món biến mất. Mỗi khối có dòng `<!-- sql:tên -->` ngay trước để
kiểm thử tìm được — đổi tên thì sửa cả kiểm thử.

## Việc Khánh làm sau khi PR được gộp — theo đúng thứ tự

1. **Chạy migration `0129`** lên production theo "Chạy migration lên production" (README gốc): SQL Editor dán
   cả file một lần (hoặc psql), không dùng `apply_migration` của Supabase MCP. Rồi `npm run doi-chieu` phải báo
   KHỚP, rồi chạy khối "kiem-danh-muc" (Bước 0) — phải ra đúng số.
2. **Deploy web** (`npm run deploy` trong `web/`). Bản đang chạy in giá không có chữ "đ" và không có JSON-LD Menu.
3. **Bật hai công tắc** (Bước 2): `hien_thuc_don` và `hien_do_uong_co_con`. Chỉ khi đó trang mới hiện món và
   giá. Tắt `hien_do_uong_co_con` thì trang còn 29 món (không ba ly signature, không bia).
4. **Kiểm** (Bước 3): ba trang, quét chữ cấm trên trang thật, Rich Results Test của Google.

Trước bước 3 không gì hiện ra: trang vẫn như hôm nay — trừ khi `hien_thuc_don` **đã** bật trên production, khi
đó món hiện ngay sau bước 1 (khối "kiem-cong-tac" cho biết).

## Làm ở đâu

- Supabase → project → **SQL Editor**. Mỗi khối là **một lần bấm Run**; khối nào báo lỗi thì dừng, đọc câu
  lỗi (database từ chối cả khối, không ghi nửa chừng).
- **Chạy trên project Beeftown-thu trước** nếu muốn xem thử, rồi mới chạy trên production.
- Chạy lại một khối lần nữa không hỏng gì: khối bật công tắc tự thu hồi bản cũ trước khi thêm bản mới.
- Chạy lại cả file 0129 cũng không hỏng gì: phần dữ liệu tự bỏ qua khi đã có món S02, nên chỗ đã sửa ở
  `/noi-bo/thuc-don` không bị ghi đè.

## Bước 0 — Kiểm danh mục sau migration 0129

`npm run doi-chieu` chỉ so cấu trúc, không đọc dữ liệu. Khối này đếm dữ liệu migration vừa nạp:

<!-- sql:kiem-danh-muc -->
```sql
-- Phải ra: 13 · 8 · 33 · 35 · 0 · 33 · 0
select
  (select count(*) from nhom_mon where dang_dung)                as nhom_dang_dung,
  (select count(*) from nhom_mon where not dang_dung)            as nhom_da_tat,
  (select count(*) from mon_an where trang_thai = 'da_cong_bo')  as mon_da_cong_bo,
  (select count(*) from mon_an where trang_thai = 'da_thu_hoi')  as mon_da_thu_hoi,
  (select count(*) from mon_an where trang_thai = 'nhap')        as mon_nhap,
  (select count(*) from mon_an where trang_thai = 'da_cong_bo' and gia_da_duyet) as mon_co_gia,
  (select count(*) from mon_an m join nhom_mon g on g.id = m.nhom_mon_id
    where g.ma = 'soju' and (m.trang_thai = 'da_cong_bo' or g.dang_dung)) as soju_con_mo;
```

Ra số khác thì dừng, chưa bật công tắc — hỏi lại.

## Bước 1 — Xem công tắc đang thế nào

<!-- sql:kiem-cong-tac -->
```sql
-- Hai dòng; dang_bat = true là công tắc đang bật trên trang.
select k.khoa, cong_tac_bat(k.khoa) as dang_bat
from (values ('hien_thuc_don'), ('hien_do_uong_co_con')) as k(khoa);
```

## Bước 2 — Bật thực đơn và đồ uống có cồn

Sau khi web đã deploy. Khối này chỉ chủ chạy (SQL Editor).

<!-- sql:bat-thuc-don -->
```sql
begin;
-- Mỗi khóa chỉ có MỘT bản đang công bố: thu hồi bản cũ (nếu có) rồi thêm bản mới.
update noi_dung_cong_bo set trang_thai = 'da_thu_hoi'
where khoa = 'hien_thuc_don' and trang_thai = 'da_cong_bo';
insert into noi_dung_cong_bo (khoa, kieu, gia_tri_bool, trang_thai, ly_do)
values ('hien_thuc_don', 'bool', true, 'da_cong_bo', 'Mở thực đơn chốt 01/12/2026 trên trang công khai — web/THUC-DON.md');
commit;
```

Ba ly signature và bia Sapporo đều dưới 15 độ (luật quảng cáo đồ uống có cồn chỉ cấm từ 15 độ — vì vậy soju
không lên). Bật để trang có đủ 33 món:

<!-- sql:bat-do-uong-co-con -->
```sql
begin;
update noi_dung_cong_bo set trang_thai = 'da_thu_hoi'
where khoa = 'hien_do_uong_co_con' and trang_thai = 'da_cong_bo';
insert into noi_dung_cong_bo (khoa, kieu, gia_tri_bool, trang_thai, ly_do)
values ('hien_do_uong_co_con', 'bool', true, 'da_cong_bo', 'Hiện ba ly signature và bia Sapporo trên thực đơn — web/THUC-DON.md');
commit;
```

## Bước 3 — Kiểm ba trang

<!-- sql:kiem -->
```sql
-- Đúng những gì trang tiếng Việt sẽ hiện: 33 dòng, cột gia có số ở mọi dòng, không soju.
select nhom_ma, mon_ma, ten, gia, co_con, la_mon_song, canh_bao
from thuc_don_cong_khai('vi');
```

Rồi mở `https://beeftown.vn/thuc-don`, `/en/menu`, `/ko/menu`:

- đủ món theo bảng trên, đúng giá (dạng "239.000 đ"); phần Bò tại quầy không có giá nào;
- F03, F19 có nhãn "Món sống" và câu cảnh báo ở cả ba thứ tiếng;
- quét chữ cấm trên trang thật: `cd web && npm run quet -- --url https://beeftown.vn`;
- dán `https://beeftown.vn/thuc-don` vào Rich Results Test của Google (search.google.com/test/rich-results):
  thấy khối `Menu` (cùng `Restaurant`).

## Sửa món hằng ngày — màn `/noi-bo/thuc-don`

Làm được cho **từng món**, không cần SQL: sửa tên, mô tả, khẩu phần, câu cảnh báo (món sống) và thứ tự; sửa bản
tiếng Anh, tiếng Hàn (máy dịch sau mỗi lần lưu, sửa tay thắng máy); bấm **Lưu và công bố**, hoặc **Gỡ khỏi
trang**. Ai làm được: chủ nhà hàng, quản lý, marketing; thu ngân chỉ xem. Màn đó **không** đụng giá, mức cay,
cờ món sống / có cồn, nhóm. Đổi giá một món (chủ hoặc quản lý, SQL Editor — giá phải khớp FABi):

```sql
update mon_an set gia = 99000, gia_da_duyet = true, gia_duyet_luc = now() where ma = 'F28';
```

Món mới, nhóm mới, đổi danh mục: viết migration mới (như 0129).

## Thu hồi — khi cần gỡ ngay

Gỡ một món (trang thôi hiện món đó trong vài giây, dữ liệu vẫn còn):

<!-- sql:thu-hoi-mon -->
```sql
update mon_an set trang_thai = 'da_thu_hoi' where ma in ('F03');
```

Công bố lại: bấm **Lưu và công bố** ở `/noi-bo/thuc-don`, hoặc
`update mon_an set trang_thai = 'da_cong_bo' where ma = 'F03';`.

Ẩn đồ uống có cồn (ba ly signature, bia Sapporo):

<!-- sql:tat-do-uong-co-con -->
```sql
update noi_dung_cong_bo set trang_thai = 'da_thu_hoi'
where khoa = 'hien_do_uong_co_con' and trang_thai = 'da_cong_bo';
```

Gỡ cả phần Món ăn / Đồ uống (trang quay về lời giới thiệu theo nhóm; Bò tại quầy vẫn hiện):

<!-- sql:tat-thuc-don -->
```sql
update noi_dung_cong_bo set trang_thai = 'da_thu_hoi'
where khoa = 'hien_thuc_don' and trang_thai = 'da_cong_bo';
```
