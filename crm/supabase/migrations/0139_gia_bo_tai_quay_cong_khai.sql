-- 0139 · TRANG THỰC ĐƠN ĐỌC GIÁ BÒ TẠI QUẦY (26/12/2026)
-- ==================================================================
-- Trang /thuc-don có khối "Giá bò mỗi 100g". Giá đọc từ đúng một nguồn: kho_mat_hang.gia_ban_kg — giá Beeftown Cân
-- gửi xuống cân tại quầy, in trên tem của từng khay. Đổi giá ở Kho hàng thì trang đổi theo, không ai chép tay.
--
-- gia_bo_tai_quay_cong_khai() chỉ trả hai cột: mã cân và giá mỗi 100g, của phần cắt đang dùng, có mã cân, có giá. Không
-- tên nội bộ, không tồn kho, không giá vốn, không ngày. Hai cột đó khách đã thấy trên tem của khay
-- (0019: "gia_ban_kg là giá bán công khai ở quầy"). Phần nào được lên trang, tên ba thứ tiếng và ảnh nằm ở web
-- (web/src/lib/gia-bo-quay.ts): mã cân không có trong bảng đó thì trang không hiện.
--
-- Không đổi bảng, không đổi giá, không enum, không delete. Chạy TRƯỚC deploy web; web chạy trước thì trang Thực đơn chưa
-- có khối giá, mọi phần khác như cũ. Kiểm thử: crm/test/test-gia-bo-tai-quay.mjs.

create or replace function gia_bo_tai_quay_cong_khai()
returns table (
  ma_can   text,
  gia_100g bigint
)
language sql
stable
security definer
set search_path = public
as $$
  -- Cân tính theo 100g nên chỉ nhận giá mỗi kg chia hết cho 10 (can-tma.ts); giá lẻ hơn thì cân cũng không nhận.
  select m.ma_can, m.gia_ban_kg / 10
  from kho_mat_hang m
  where m.loai = 'phan_cat'
    and m.dang_dung
    and m.ma_can is not null
    and m.gia_ban_kg > 0
    and m.gia_ban_kg % 10 = 0
  order by m.ma_can
$$;

comment on function gia_bo_tai_quay_cong_khai() is
  'CÔNG KHAI (0139): mã cân và giá mỗi 100g của phần cắt đang dùng, cho khối "Giá bò mỗi 100g" ở trang Thực đơn. Cùng số với tem cân. Không tồn, không giá vốn.';

revoke all on function gia_bo_tai_quay_cong_khai() from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'grant execute on function gia_bo_tai_quay_cong_khai() to anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function gia_bo_tai_quay_cong_khai() to authenticated';
  end if;
end
$$;
