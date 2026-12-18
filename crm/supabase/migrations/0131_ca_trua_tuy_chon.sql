-- =============================================================================
-- 0131 · CA TRƯA KHÔNG BẮT BUỘC — quán tạm nghỉ trưa từ 07/12/2026, chỉ mở 17:00–23:00
-- =============================================================================
-- PHẢI CHẠY SAU 0001 (bảng chi_nhanh, ràng buộc chi_nhanh_gio_trua_hop_le). Không phụ thuộc migration nào khác.
--
-- CÁCH CHẠY: chỉ chạy lên production SAU khi PR được gộp, bằng SQL Editor hoặc psql (không dùng apply_migration của
-- Supabase MCP), cả file một lần (SQL Editor chạy cả file trong một giao dịch), rồi `npm run doi-chieu` phải báo KHỚP.
-- Chạy migration TRƯỚC, deploy web SAU: web mới ghi null vào hai cột trưa khi chủ chọn "Không mở ca trưa" — chạy trên
-- database chưa có file này thì database từ chối (cột NOT NULL) và màn Cài đặt báo CHƯA lưu, không hỏng gì khác. Web cũ
-- chạy trên database đã có file này vẫn đúng: nó luôn gửi đủ bốn giờ. Chạy lại file lần hai vô hại (drop not null và
-- drop constraint if exists rồi add lại cùng điều kiện).
--
-- Vì sao: từ 07/12/2026 Beeftown tạm đóng ca trưa, chỉ mở 17:00–23:00 mỗi ngày, chưa biết ngày mở lại (mở lại thì vẫn
-- 11:00–14:00). Bảng chi_nhanh bắt buộc có đủ giờ trưa (NOT NULL từ 0001), nên trang đặt bàn, bot Messenger, chân trang
-- và JSON-LD (giờ trên Google) vẫn mời khách tới buổi trưa. Ca trưa phải TÙY CHỌN, không bị xóa: cột vẫn còn, chủ bật
-- lại ở /noi-bo/cai-dat bằng cách bỏ chọn "Không mở ca trưa".
--
-- File này làm ĐÚNG MỘT việc: hai cột trua_bat_dau, trua_ket_thuc của chi_nhanh nhận null; ràng buộc
-- chi_nhanh_gio_trua_hop_le (giữ tên cũ) đổi thành: cả hai null (không mở ca trưa), HOẶC cả hai có giờ và giờ đóng sau
-- giờ mở như trước. Một đầu có, một đầu trống thì vẫn bị chặn. Ca tối giữ nguyên NOT NULL (quán luôn có ít nhất một ca).
--   · KHÔNG đổi dữ liệu: dòng q1 vẫn 11:00–14:00 / 17:00–23:00 sau file này. Chủ chọn "Không mở ca trưa" ở
--     /noi-bo/cai-dat sau khi deploy web — lúc đó hai cột trưa mới thành null.
--   · KHÔNG đổi mặc định của cột (11:00, 14:00): dòng chi nhánh mới không ghi giờ trưa vẫn có ca trưa như trước.
--   · KHÔNG thay thân hàm nào. Hai hàm đọc giờ trưa đã đúng khi cột null:
--       - khung_gio_trong_ngay (0004) sinh khung trưa bằng generate_series(trưa mở, trưa đóng − bước, bước);
--         generate_series là hàm strict, gặp null thì trả 0 dòng → không có khung trưa nào. Mọi thứ dựng trên nó
--         (lich_trong_theo_ngay, lich_trong_theo_ma — form /dat-ban và bot Messenger) chỉ còn khung tối.
--       - chi_nhanh_cong_khai (0013) trả nguyên giá trị cột qua `case when … then c.trua_bat_dau end` → trả null; web
--         (gio-mo-cua.ts khungGioCongBo, messenger-anon.ts) bỏ qua ca có cả hai đầu trống.
--     Kiểm thử chứng minh cả hai trên database dựng từ mọi migration: crm/test/test-dat-ban-ca-trua.mjs.
--   · Không có câu delete, không drop function, không đổi quyền.
-- =============================================================================

alter table chi_nhanh
  alter column trua_bat_dau  drop not null,
  alter column trua_ket_thuc drop not null;

alter table chi_nhanh drop constraint if exists chi_nhanh_gio_trua_hop_le;
alter table chi_nhanh add constraint chi_nhanh_gio_trua_hop_le check (
  (trua_bat_dau is null and trua_ket_thuc is null)
  or (trua_bat_dau is not null and trua_ket_thuc is not null and trua_ket_thuc > trua_bat_dau)
);

comment on column chi_nhanh.trua_bat_dau is
  'Giờ mở ca trưa. Null cùng trua_ket_thuc = không mở ca trưa (0131): không khung trưa ở đặt bàn, không in, không khai lên Google.';
comment on column chi_nhanh.trua_ket_thuc is
  'Giờ đóng ca trưa. Null cùng trua_bat_dau = không mở ca trưa (0131).';
