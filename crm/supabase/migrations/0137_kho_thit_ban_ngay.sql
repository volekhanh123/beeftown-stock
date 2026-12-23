-- =============================================================================
-- 0137 · THỊT BÁN MỖI NGÀY · TEAM XEM SỐ MIẾNG VÀ GRAM (Khánh 23/12/2026)
-- =============================================================================
-- PHẢI CHẠY SAU 0037 (kho_ipos_hoa_don, kho_ipos_dong), 0103 (kho_ipos_don_vi_dong), 0018 (duoc_truy_cap_chi_nhanh,
-- kho_duoc). Chạy trước hay sau deploy web đều được: web chưa thấy hàm thì trang báo "chưa đọc được", không báo số 0.
--
-- Khánh 23/12/2026: "viết 1 website nhỏ cho team biết là hôm nay bán được mỗi loại thịt bao nhiêu miếng và gram nào nhé
-- (mỗi ngày ấy)".
--
-- VÌ SAO CẦN HÀM: dòng bán iPOS có tiền, RLS chỉ cho vai xem_gia (chủ, quản lý, kế toán) đọc. Người đứng quầy, thu
-- ngân cần đúng hai con số không có tiền: bao nhiêu miếng, mỗi miếng bao nhiêu gram. Hàm này trả đúng chừng đó:
-- KHÔNG tiền, KHÔNG mã hóa đơn, KHÔNG thông tin khách.
--
-- ĐẾM THẾ NÀO
--   · Một dòng hóa đơn bán theo KG (đơn vị FABi là KG) = một lần cân = MỘT miếng; gram = số kg trên hóa đơn × 1000.
--     Không đọc so_goi của dòng kg: số đó kho suy từ kg trung bình của gói để trừ tồn (0104), không phải số miếng.
--   · Dòng bán theo gói (đơn vị khác KG, đã ghép với món thịt của kho): so_goi miếng. Chưa có kg thì gam = null —
--     trang ghi "chưa rõ gram", không đoán.
--   · Món cân mới mà kho chưa ghép vẫn hiện, bằng tên trên iPOS — thiếu một loại thịt trên trang là báo sai cho team.
--   · Hóa đơn đã hủy (kể cả bản cũ của hóa đơn sửa): không tính. Miếng tặng 0 đồng: vẫn tính, vì đã ra khỏi quầy.
--   · Món nấu sẵn (tartare, mì, cơm…), phí tẩm ướp, sốt, đồ uống: không tính.
--   · Ngày = ngày tính tiền theo giờ Việt Nam (ngay_vn), khớp báo cáo D08 của FABi (đã so 04/12–22/12/2026).
--
-- Không bảng mới, không enum, không câu xóa, không đổi dữ liệu.
-- =============================================================================

create or replace function kho_thit_ban_ngay(p_chi_nhanh_id uuid, p_ngay date default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ngay  date := coalesce(p_ngay, hom_nay_vn());
  v_so_hd int;
  v_cuoi  timestamptz;
  v_mon   jsonb;
begin
  -- Bảy vai người đang làm ở chi nhánh này (chủ: mọi chi nhánh): bốn vai CRM, ba vai kho. Học viên, tài khoản máy: không.
  -- Không gửi chi nhánh: từ chối, không trả một ngày rỗng trông như "không bán miếng nào".
  if p_chi_nhanh_id is null or not coalesce(duoc_truy_cap_chi_nhanh(p_chi_nhanh_id) or kho_duoc(p_chi_nhanh_id, 'xem'), false) then
    raise exception 'Không có quyền xem số thịt bán của chi nhánh này' using errcode = 'insufficient_privilege';
  end if;

  select count(*), max(h.thoi_diem_ban) into v_so_hd, v_cuoi
  from kho_ipos_hoa_don h
  where h.chi_nhanh_id = p_chi_nhanh_id and not h.da_huy and ngay_vn(h.thoi_diem_ban) = v_ngay;

  with dong as (
    select d.mat_hang_id, d.ma_ipos, d.ten_ipos, d.trang_thai, d.so_kg, d.so_goi, d.so_luong,
           -- Raw thiếu đơn vị (nhãn cân, hóa đơn cũ): dòng có kg là dòng cân, như kho_ipos_ghi_dong (0103).
           coalesce(upper(kho_ipos_don_vi_dong(h.raw, d.khoa_dong)), case when d.so_kg is not null then 'KG' end, '') = 'KG' as can
    from kho_ipos_hoa_don h
    join kho_ipos_dong d on d.hoa_don_id = h.id
    where h.chi_nhanh_id = p_chi_nhanh_id and not h.da_huy and ngay_vn(h.thoi_diem_ban) = v_ngay
      and d.trang_thai <> 'da_huy'
  ), mieng as (
    select coalesce(m.id::text, 'ipos:' || coalesce(x.ma_ipos, x.ten_ipos, '')) as khoa,
           coalesce(m.ten, x.ten_ipos, x.ma_ipos, '') as ten,
           case when x.can then 1 else coalesce(nullif(x.so_goi, 0), greatest(trunc(x.so_luong)::int, 1), 1) end as so_mieng,
           case when x.can then coalesce(x.so_kg, x.so_luong) else x.so_kg end as kg
    from dong x
    left join kho_mat_hang m on m.id = x.mat_hang_id
    where m.loai::text in ('phan_cat', 'phu_pham', 'tang')
       -- Chưa ghép món kho: chỉ dòng cân, và không phải món người quản lý đã đánh dấu "Không phải hàng kho" (bo_qua).
       or (m.id is null and x.can and x.trang_thai <> 'bo_qua')
  ), theo_gam as (
    select khoa, max(ten) as ten, round(kg * 1000 / so_mieng)::int as gam, sum(so_mieng)::int as so_mieng, sum(kg) as kg
    from mieng
    group by khoa, round(kg * 1000 / so_mieng)::int
  ), theo_mon as (
    select khoa, max(ten) as ten, sum(so_mieng)::int as so_mieng, coalesce(sum(kg), 0) as kg,
           jsonb_agg(jsonb_build_object('gam', gam, 'so_mieng', so_mieng) order by gam nulls last) as gam
    from theo_gam
    group by khoa
  )
  select coalesce(jsonb_agg(jsonb_build_object('ten', ten, 'so_mieng', so_mieng, 'tong_kg', kg, 'gam', gam)
                            order by so_mieng desc, kg desc, ten), '[]'::jsonb)
    into v_mon
  from theo_mon;

  return jsonb_build_object('ngay', v_ngay, 'so_hoa_don', v_so_hd, 'hoa_don_cuoi', v_cuoi, 'mon', v_mon);
end;
$$;

comment on function kho_thit_ban_ngay is
  'Thịt bán trong một ngày giờ VN (0137, bảy vai người): mỗi loại thịt số miếng, tổng kg, từng mức gram. Từ hóa đơn iPOS chưa hủy; dòng KG là một miếng. Không tiền, không mã hóa đơn.';

-- Thu quyền — đúng hàm của file này (0008 mục 6): authenticated gọi được (tự kiểm vai), anon thì không.
do $$
begin
  execute 'revoke execute on function kho_thit_ban_ngay(uuid, date) from public';
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke execute on function kho_thit_ban_ngay(uuid, date) from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function kho_thit_ban_ngay(uuid, date) to authenticated';
  end if;
end
$$;
