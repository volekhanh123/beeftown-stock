-- =============================================================================
-- BEEFTOWN KHO — 0130 · iPOS: MÓN CÂN ĐỂ ĐƠN VỊ GAM TRÊN FABi — KHO ĐỔI RA KG THEO ĐƠN VỊ CỦA TỪNG DÒNG
-- =============================================================================
-- PHẢI CHẠY SAU 0106 (bản cuối của kho_ipos_ghi_dong).
--
-- Khánh muốn hóa đơn FABi in thịt bò theo gam ("120") thay vì kg ("0,12") — 05/12/2026, cùng đợt Beeftown Cân 2.19
-- in tem theo gam. Hóa đơn in số lượng theo đơn vị tính của món FABi, nên món bò trên FABi phải đổi từ "Kg" (mã đơn
-- vị KG) sang "Gram" (mã GR), giá từ đồng/kg sang đồng/g. Khi đó webhook iPOS DW gửi quantity 120, unit_id "GR".
-- Trước 0130 kho đọc quantity của món cân luôn là kg (0042, 0051, 0103), và bậc "mã món = mã cân" (0103) bỏ qua dòng
-- có đơn vị khác KG: dòng bán theo gam nằm "Chưa khớp", hay bị trừ 120 kg nếu món đã ghép tay.
--
-- Từ 0130 kho đọc đơn vị FABi của TỪNG DÒNG (raw iPOS DW sale_detail[].unit_id — kho_ipos_don_vi_dong, 0103) và đổi
-- quantity ra kg bằng hàm nội bộ mới kho_ipos_kg_mot_don_vi_fabi: KG → × 1; GR ("Gram") → × 0,001; 100G ("100g"),
-- 100GR ("1 Lạng (100gr)"), LANG ("Lạng") → × 0,1. Mã đơn vị đọc từ danh sách đơn vị của FABi CMS ngày 05/12/2026
-- (món Ribeye 01011 đang để KG — đúng unit_id mà webhook thật gửi 27/10/2026). Vì đơn vị đi theo từng dòng:
--   · hóa đơn cũ (KG) không đổi gì và không bị đổi hai lần: dòng đã ghi sổ không bao giờ ghi lại; dòng đang chờ /
--     thiếu hàng / chưa khớp / lỗi thì lần thử lại đọc đúng đơn vị của chính dòng đó;
--   · đổi món trên FABi từng món một, hay giữa ca, đều đúng — không có công tắc nào phải bật cùng lúc;
--   · hủy / sửa hóa đơn: kho_ipos_dao_dong đảo đúng các dòng sổ đã ghi (kg), không đọc lại quantity.
-- Đổi trong kho_ipos_ghi_dong (chỗ đổi ghi 0130):
--   1. bậc "mã món = mã cân" (0103) nhận dòng có đơn vị cân nặng (KG, GR, 100G, 100GR, LANG) hay không rõ đơn vị —
--      trước chỉ KG hay không rõ. Đơn vị khác (hộp, chai…) vẫn không tự nhận, như 0103;
--   2. dòng chỉ có số lượng, bán theo kg: kg = quantity × kg của một đơn vị, làm tròn 3 số lẻ (gam nguyên). Đơn vị
--      không phải cân nặng (ghép tay "theo kg" với món FABi để đơn vị khác) hay không rõ: quantity là kg như cũ;
--   3. lưới an toàn: đơn vị KHÔNG RÕ (không raw) hay LẠ (không phải năm mã trên — mã gam khác, hộp, món…) mà quantity
--      từ 20 trở lên → dòng "Lỗi", không trừ kho. 20 kg một dòng thì không có ở quầy (khay nặng nhất chỉ vài kg), còn
--      dòng gam nào cũng từ vài chục trở lên — đoán chiều nào sai cũng làm sai sổ, nên báo để người xem. Trước 0130
--      dòng như vậy thành "Thiếu hàng" (cần 120 kg). GR mà quantity dưới 1 (số kg lọt vào món để gam — máy quầy đọc
--      tem theo kg) → "Lỗi", không trừ;
--   4. đơn vị GR / 100G / 100GR / LANG luôn là khối lượng, không bao giờ là số gói: món đếm khay ghép tay mà chưa chọn
--      "Bán theo" thì đọc theo kg (trước: số gói — 120 g thành 120 khay); ghép tay "bán theo gói" → "Lỗi", không trừ.
-- Dòng bán theo gói của món FABi để KG hay đơn vị khác, dòng có nhãn cân (kho tự đọc kg trên mã vạch) không đổi.
-- Bản web đi kèm (web/src/lib/kho/ipos.ts, rawGon): raw quá 20.000 ký tự (trước 30.000 — jsonb ≈ 1,3 × số ký tự, mà
-- 0108 bỏ raw trên 32.000 byte: hóa đơn ~80 dòng mất raw) thì vẫn giữ sale_detail_id + unit_id của từng dòng (trước
-- bỏ cả raw) — hóa đơn lớn cũng biết đơn vị, không rơi vào lưới an toàn.
-- Không bảng, cột mới; một hàm nội bộ mới. create or replace giữ quyền cũ; khối cuối thu lại cho chắc.
--
-- Triển khai: chạy migration TRƯỚC, deploy web SAU, đổi món trên FABi SAU CÙNG. Database mới với web cũ, hay web
-- mới với database cũ, vẫn đúng với món KG; món GR chỉ đúng khi cả hai đã lên. Không có câu xoá: chạy bằng SQL
-- Editor hoặc psql. Chỉ chạy lên production sau khi PR được gộp, rồi `npm run doi-chieu` phải báo KHỚP (0130 là
-- file cuối định nghĩa kho_ipos_ghi_dong; tạo kho_ipos_kg_mot_don_vi_fabi).
-- =============================================================================


-- =============================================================================
-- 1 · KG CỦA MỘT ĐƠN VỊ FABi (hàm nội bộ mới)
-- =============================================================================
-- Mã đơn vị FABi (unit_id của dòng bán, kho_ipos_don_vi_dong) → số kg của một đơn vị đó. Chỉ các đơn vị cân nặng
-- trong danh sách đơn vị của FABi (05/12/2026: KG "Kg", GR "Gram", 100G "100g", 100GR "1 Lạng (100gr)", LANG
-- "Lạng"). Đơn vị khác, không rõ (null) → null. Không phân biệt hoa thường, bỏ khoảng trắng hai đầu.
-- security invoker: chỉ kho_ipos_ghi_dong (security definer) gọi.
create or replace function kho_ipos_kg_mot_don_vi_fabi(p_don_vi text)
returns numeric
language sql
immutable
set search_path = public
as $$
  select case upper(btrim(p_don_vi))
           when 'KG'    then 1::numeric
           when 'GR'    then 0.001
           when '100G'  then 0.1
           when '100GR' then 0.1
           when 'LANG'  then 0.1
         end
$$;

comment on function kho_ipos_kg_mot_don_vi_fabi(text) is
  'NỘI BỘ (0130). Mã đơn vị FABi của dòng bán → kg của một đơn vị: KG 1, GR 0,001, 100G / 100GR / LANG 0,1; đơn vị khác hay không rõ → null.';


-- =============================================================================
-- 2 · GHI MỘT DÒNG — thay THÂN kho_ipos_ghi_dong (cùng chữ ký)
-- =============================================================================
-- kho_ipos_ghi_dong — chép 0106; chỗ đổi ghi 0130: đọc đơn vị FABi của dòng (đầu khối), bậc "mã món = mã cân"
-- (0103), "bán theo" mặc định và số kg của dòng chỉ có số lượng (0042), chặn "bán theo gói" với đơn vị gam / 100 g.
create or replace function kho_ipos_ghi_dong(p_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_d     kho_ipos_dong;
  v_h     kho_ipos_hoa_don;
  v_c     kho_ipos_cau_hinh;
  v_cd    kho_cai_dat;
  v_mp    kho_ipos_ma_hang;
  v_mh    kho_mat_hang;
  v_doc   record;
  v_ma    text;
  v_kg    numeric;
  v_goi   int;
  v_pb    jsonb;
  v_px    record;
  v_e     jsonb;
  v_n     int;
  v_i     int := 0;
  v_so    numeric;
  v_con   numeric;
  v_phan  numeric;
  v_ngay  date;
  v_nv    uuid;
  v_tu_sl boolean := false;   -- 0042: số lượng suy từ so_luong (callback, không nhãn)
  v_dv    text;
  v_o     uuid;               -- 0051: ô mã của dòng bán
  v_om    kho_o_ma;
  v_lo_o  uuid;               -- 0051: lô đang gắn với ô lúc bán
  v_lech  boolean := false;   -- 0051: có ô mà không trừ được lô của ô
  v_mg    kho_ma_giam;        -- 0054: mã giảm giá của dòng bán
  v_tu_ma boolean := false;   -- 0103: mã món iPOS chưa ghép = mã cân của món
  v_t_kg  numeric;            -- 0104: tồn của lô ở quầy trước dòng này
  v_t_goi int;
  v_chenh numeric;            -- 0104: chênh lệch cân (chỉ gói cuối của lô ở quầy / kg vượt lô)
  v_lo_tem uuid;              -- 0106: lô có khay tem đúng kg bán, chưa bán (kho_ipos_lo_theo_tem)
  v_dv_fabi text;             -- 0130: đơn vị FABi của dòng (unit_id; null = không rõ)
  v_kg_dv  numeric;           -- 0130: kg của một đơn vị FABi đó (null = không phải đơn vị cân nặng / không rõ)
begin
  select * into v_d from kho_ipos_dong where id = p_id for update;
  if not found then
    return null;
  end if;
  if v_d.trang_thai not in ('cho', 'thieu_hang', 'chua_khop', 'loi') then
    return v_d.trang_thai;
  end if;

  begin
    select * into v_h  from kho_ipos_hoa_don where id = v_d.hoa_don_id;
    select * into v_c  from kho_ipos_cau_hinh where chi_nhanh_id = v_d.chi_nhanh_id;
    select * into v_cd from kho_cai_dat where chi_nhanh_id = v_d.chi_nhanh_id;
    -- 0130: đơn vị FABi của dòng (raw iPOS DW) và kg của một đơn vị đó — KG 1, GR 0,001, 100G / 100GR / LANG 0,1.
    v_dv_fabi := upper(kho_ipos_don_vi_dong(v_h.raw, v_d.khoa_dong));
    v_kg_dv := kho_ipos_kg_mot_don_vi_fabi(v_dv_fabi);

    if v_h.da_huy then
      update kho_ipos_dong set trang_thai = 'da_huy', ly_do = 'Hóa đơn đã hủy trên iPOS' where id = p_id;
      return 'da_huy';
    end if;

    -- Chưa chuyển sang trừ kho theo iPOS: quầy còn "thiếu = đã bán". Để chờ.
    if v_cd.chi_nhanh_id is null or v_cd.nguon_so_ban <> 'ipos' or v_c.ipos_tu_luc is null then
      update kho_ipos_dong set trang_thai = 'cho', ly_do = 'Chưa chuyển sang trừ kho theo iPOS' where id = p_id;
      return 'cho';
    end if;
    if v_d.thoi_diem_ban < v_c.ipos_tu_luc then
      update kho_ipos_dong set trang_thai = 'bo_qua', so_lan_thu = so_lan_thu + 1,
        ly_do = 'Bán trước mốc chuyển sang iPOS — đã tính trong lần đếm quầy'
      where id = p_id;
      return 'bo_qua';
    end if;

    -- ---- Khớp món ------------------------------------------------------------
    if v_d.ma_ipos is not null then
      select * into v_mp from kho_ipos_ma_hang where chi_nhanh_id = v_d.chi_nhanh_id and ma_ipos = v_d.ma_ipos;
    end if;
    if v_mp.kieu = 'bo_qua' then
      update kho_ipos_dong set trang_thai = 'bo_qua', so_lan_thu = so_lan_thu + 1,
        ly_do = case when v_mp.don_vi_ban = 'suat' then 'Món chế biến — chỉ đếm suất, không trừ kho'
                     else 'Không phải hàng kho' end
      where id = p_id;
      return 'bo_qua';
    end if;

    v_ma := v_d.ma_can;
    v_kg := v_d.so_kg;
    if v_d.ma_vach is not null and v_cd.mau_ma_vach is not null then
      select * into v_doc from kho_doc_ma_vach(v_d.ma_vach, v_cd.mau_ma_vach, v_cd.so_le_kg);
      if v_doc.loi is null then
        v_ma := coalesce(v_ma, v_doc.ma_can);
        v_kg := coalesce(v_kg, v_doc.so_kg);
      end if;
    end if;

    -- 0051 · Ô mã: ghép thẳng (kho_ipos_ma_hang.o_ma_id); hoặc chưa ghép mà mã
    -- món iPOS trùng mã ô (món ô trên FABi đặt mã = mã cân); hoặc nhãn cân in
    -- bằng mã ô. Ghép "mon" không kèm ô thì không suy ô từ nhãn.
    v_o := v_mp.o_ma_id;
    if v_o is null and v_mp.id is null and v_d.ma_ipos is not null then
      select o.id into v_o from kho_o_ma o where o.ma_can = nullif(ltrim(btrim(v_d.ma_ipos), '0'), '');
    end if;
    if v_o is null and v_ma is not null and (v_mp.id is null or v_mp.kieu = 'goi_can') then
      select o.id into v_o from kho_o_ma o where o.ma_can = v_ma;
    end if;
    if v_o is not null then
      select * into v_om from kho_o_ma where id = v_o;
    end if;

    -- 0054 · Mã giảm giá: như ô — mã món iPOS chưa ghép trùng một mã giảm (món
    -- giảm trên FABi đặt mã = mã cân giảm), hoặc nhãn cân in bằng mã giảm.
    -- Mã giảm đã tắt vẫn nhận: tem in trước khi tắt vẫn bán được.
    if v_o is null and v_mp.id is null and v_d.ma_ipos is not null then
      select * into v_mg from kho_ma_giam g where g.ma_can = nullif(ltrim(btrim(v_d.ma_ipos), '0'), '');
    end if;
    if v_o is null and v_mg.id is null and v_ma is not null and (v_mp.id is null or v_mp.kieu = 'goi_can') then
      select * into v_mg from kho_ma_giam g where g.ma_can = v_ma;
    end if;

    if v_mp.kieu = 'mon' or (v_mp.kieu = 'goi_can' and v_mp.mat_hang_id is not null) then
      select * into v_mh from kho_mat_hang where id = v_mp.mat_hang_id;
    elsif v_om.id is not null then
      select * into v_mh from kho_mat_hang where id = v_om.mat_hang_id and dang_dung;
    elsif v_mg.id is not null then
      select * into v_mh from kho_mat_hang where id = v_mg.mat_hang_id and dang_dung;   -- 0054
    elsif v_ma is not null then
      select * into v_mh from kho_mat_hang_theo_ma_can(v_ma);   -- 0051: nhận cả mã ô (0049)
    elsif v_mp.id is null and btrim(v_d.ma_ipos) ~ '^[0-9]+$'
          and (v_dv_fabi is null or v_kg_dv is not null) then   -- 0130: mọi đơn vị cân nặng (trước: chỉ KG)
      -- 0103 · Mã món iPOS chưa ghép là MÃ CÂN của một món đang dùng (FABi đặt mã món
      -- = mã cân, thường thêm số 0 đầu cho đủ 5 số: 01011): kho tự nhận như ô / mã giảm.
      -- Chỉ mã cân của chính món — ô và mã giảm đã nhận ở trên; nhãn cân (v_ma) đi trước;
      -- ghép tay (kể cả goi_can, bo_qua) luôn thắng; đơn vị FABi không phải cân nặng (0130 —
      -- món hộp, chai… trùng số) thì không nhận. Không ghi ma_can vào dòng: lần thử lại vẫn đọc quantity
      -- như lần đầu (v_tu_sl).
      select * into v_mh from kho_mat_hang
      where ma_can = nullif(ltrim(btrim(v_d.ma_ipos), '0'), '') and dang_dung;
      v_tu_ma := v_mh.id is not null;
    end if;
    if v_om.id is not null and v_om.mat_hang_id is distinct from v_mh.id then
      v_o := null;   -- ô của món khác: bỏ, trừ theo món đã khớp
      v_om := null;
    end if;
    if v_mg.id is not null and v_mg.mat_hang_id is distinct from v_mh.id then
      v_mg := null;   -- 0054: mã giảm của món khác: bỏ
    end if;
    if v_mh.id is null then
      update kho_ipos_dong set trang_thai = 'chua_khop', so_lan_thu = so_lan_thu + 1, ma_can = coalesce(ma_can, v_ma),
        ly_do = case when v_mp.kieu = 'goi_can' then 'Mã cân ' || coalesce(v_ma, '(không đọc được)') || ' chưa gán cho món nào'
                     else 'Chưa ghép mã iPOS với món trong kho' end
      where id = p_id;
      return 'chua_khop';
    end if;

    if v_c.vi_tri_ban_id is null then
      raise exception 'Chưa chọn quầy bán trong Kết nối iPOS';
    end if;

    -- 0051: lô gắn với ô lúc bán (tảng đang dùng ô đó).
    if v_o is not null then
      v_lo_o := kho_ipos_lo_cua_o(v_d.chi_nhanh_id, v_o, v_d.thoi_diem_ban);
    end if;

    -- ---- 0042 · Dòng chỉ có số lượng iPOS (không nhãn cân) ------------------
    v_tu_sl := v_d.so_luong is not null and v_d.ma_vach is null and v_d.ma_can is null;
    if v_tu_sl then
      -- 0051: món có ô mã là món cân trên FABi — mặc định quantity là số kg.
      -- 0103: mã món = mã cân cũng là món cân (FABi đọc kg từ tem) — kg.
      -- 0130: FABi để gam / 100 g (không phải KG) thì quantity là khối lượng, không bao giờ là số gói — mặc định kg.
      v_dv := coalesce(v_mp.don_vi_ban, case when v_o is not null or v_mg.id is not null or v_tu_ma or not v_mh.dem_goi
                                                  or coalesce(v_kg_dv, 1) <> 1 then 'kg' else 'goi' end);
      if v_d.so_luong <= 0 then
        raise exception 'Số lượng bán trên iPOS phải lớn hơn 0';
      end if;
      if v_dv = 'kg' then
        -- 0130 · quantity theo đơn vị FABi của dòng: KG như cũ; GR (gam), 100G / 100GR / LANG (100 g) đổi ra kg.
        -- Không rõ đơn vị, hay đơn vị lạ, mà từ 20 trở lên: không đoán kg hay gam — báo lỗi, không trừ.
        if v_kg_dv = 0.001 and v_d.so_luong < 1 then
          -- Gam mà dưới 1: số kg lọt vào món để gam (máy quầy đọc tem theo kg) — 600 g thành 0,6 "gam". Không trừ.
          raise exception 'iPOS báo bán % gam "%" — dưới 1 gam, giống số kg (máy quầy đọc tem cân theo kg?). Kho không trừ dòng này',
            replace(trim_scale(v_d.so_luong)::text, '.', ','), v_mh.ten;
        elsif v_kg_dv is not null then
          v_kg := round(v_d.so_luong * v_kg_dv, 3);
          if v_kg <= 0 then
            raise exception 'Số lượng bán trên iPOS phải lớn hơn 0';
          end if;
        elsif v_dv_fabi is null and v_d.so_luong >= 20 then
          raise exception 'iPOS báo bán % "%" mà hóa đơn không ghi đơn vị — quá lớn để là kg (món trên FABi để theo gam?). Kho không trừ dòng này',
            replace(trim_scale(v_d.so_luong)::text, '.', ','), v_mh.ten;
        elsif v_d.so_luong >= 20 then
          -- Đơn vị lạ (không phải KG / GR / 100G / 100GR / LANG — mã gam khác, hộp, món…) mà số lớn: không đoán.
          raise exception 'iPOS báo bán % "%" theo đơn vị % — kho không đổi được đơn vị này ra kg, và số này quá lớn để là kg. Kho không trừ dòng này',
            replace(trim_scale(v_d.so_luong)::text, '.', ','), v_mh.ten, v_dv_fabi;
        else
          v_kg := v_d.so_luong;
        end if;
        if v_mh.dem_goi then
          -- 0104: kg đúng bằng tem một khay đã quét lúc cắt → một khay; không thì số gói có tổng kg gần nhất.
          v_goi := case when kho_ipos_mot_khay_quet(v_c.vi_tri_ban_id, v_mh.id, v_lo_o, v_kg) then 1
                        else coalesce(kho_ipos_goi_theo_kg_lo(v_c.vi_tri_ban_id, v_lo_o, v_kg),
                                      kho_ipos_goi_theo_kg(v_c.vi_tri_ban_id, v_mh.id, v_kg)) end;
        end if;
      else
        -- 0130: Ghép món để "bán theo gói" mà FABi bán theo gam / 100 g — quantity là khối lượng, không đếm gói được.
        if coalesce(v_kg_dv, 1) <> 1 then
          raise exception 'FABi bán "%" theo đơn vị % (khối lượng) mà Ghép món để bán theo gói — đổi "Bán theo" ở Ghép món thành kg',
            v_mh.ten, v_dv_fabi;
        end if;
        if v_d.so_luong <> trunc(v_d.so_luong) then
          raise exception 'iPOS báo bán % gói "%" — số gói phải là số nguyên. Món này bán theo kg thì đổi "Bán theo" ở Ghép món',
            replace(trim_scale(v_d.so_luong)::text, '.', ','), v_mh.ten;
        end if;
        v_goi := v_d.so_luong::int;
        if v_mh.dem_goi then
          v_kg := null;   -- kg lấy theo sổ của gói bán ra
        elsif v_mp.kg_moi_don_vi is not null then
          v_kg := round(v_d.so_luong * v_mp.kg_moi_don_vi, 3);
        else
          raise exception '"%" tính theo kg mà iPOS bán theo gói — điền "mỗi gói = … kg" ở Ghép món', v_mh.ten;
        end if;
      end if;
    end if;

    if v_mh.dem_goi then
      v_goi := coalesce(v_goi, v_d.so_goi, 1);
      if v_goi <= 0 then
        raise exception 'Số gói bán phải lớn hơn 0';
      end if;
    else
      if v_kg is null or v_kg <= 0 then
        raise exception '"%" tính theo kg mà dòng iPOS không có số kg', v_mh.ten;
      end if;
    end if;

    -- ---- Lấy lô; thiếu thì tự nhận hàng đang mang ra quầy --------------------
    -- 0051: có ô → lấy đúng lô của ô trước; lô đó thiếu (hoặc ô chưa gắn lô)
    -- thì trừ theo hạn gần nhất như cũ và đánh dấu lech_o để đối soát.
    -- 0106: không ô, bán một khay có kg → lô có khay tem đúng kg đó chưa bán (tem quét lúc cắt) trước
    -- lô hạn gần nhất — khay của tảng nào trừ đúng lô tảng đó.
    if v_mh.dem_goi and v_o is null and v_goi = 1 and v_kg is not null then
      v_lo_tem := kho_ipos_lo_theo_tem(v_c.vi_tri_ban_id, v_mh.id, v_kg);
    end if;
    v_pb := kho_ipos_lay_lo_cua_lo(v_c.vi_tri_ban_id, v_mh.id, v_lo_o, v_goi, v_kg);
    v_lech := v_pb is null and v_o is not null;
    if v_pb is null and v_lo_tem is not null then
      v_pb := kho_ipos_lay_lo_cua_lo(v_c.vi_tri_ban_id, v_mh.id, v_lo_tem, v_goi, v_kg);   -- 0106
    end if;
    if v_pb is null then
      v_pb := kho_ipos_lay_lo(v_c.vi_tri_ban_id, v_mh.id, v_goi, v_kg);
    end if;
    if v_pb is null then
      for v_px in
        select x.id from kho_phieu_xuat x
        where x.chi_nhanh_id = v_d.chi_nhanh_id and x.loai = 'chuyen' and x.trang_thai = 'dang_chuyen'
          and x.vi_tri_den_id = v_c.vi_tri_ban_id
          and exists (select 1 from kho_chuyen_tren_duong(x.id) t where t.mat_hang_id = v_mh.id)
        order by x.created_at, x.id
      loop
        perform kho_ipos_tu_nhan(v_px.id);
        if v_tu_sl and v_dv = 'kg' and v_mh.dem_goi then
          v_goi := case when kho_ipos_mot_khay_quet(v_c.vi_tri_ban_id, v_mh.id, v_lo_o, v_kg) then 1   -- 0104
                        else coalesce(kho_ipos_goi_theo_kg_lo(v_c.vi_tri_ban_id, v_lo_o, v_kg),
                                      kho_ipos_goi_theo_kg(v_c.vi_tri_ban_id, v_mh.id, v_kg)) end;
        end if;
        if v_mh.dem_goi and v_o is null and v_goi = 1 and v_kg is not null then   -- 0106
          v_lo_tem := kho_ipos_lo_theo_tem(v_c.vi_tri_ban_id, v_mh.id, v_kg);
        end if;
        v_pb := kho_ipos_lay_lo_cua_lo(v_c.vi_tri_ban_id, v_mh.id, v_lo_o, v_goi, v_kg);
        v_lech := v_pb is null and v_o is not null;
        if v_pb is null and v_lo_tem is not null then
          v_pb := kho_ipos_lay_lo_cua_lo(v_c.vi_tri_ban_id, v_mh.id, v_lo_tem, v_goi, v_kg);   -- 0106
        end if;
        if v_pb is null then
          v_pb := kho_ipos_lay_lo(v_c.vi_tri_ban_id, v_mh.id, v_goi, v_kg);
        end if;
        exit when v_pb is not null;
      end loop;
    end if;
    if v_pb is null then
      update kho_ipos_dong set trang_thai = 'thieu_hang', so_lan_thu = so_lan_thu + 1,
        mat_hang_id = v_mh.id, ma_can = coalesce(ma_can, v_ma), o_ma_id = v_o, lo_o_id = v_lo_o, ma_giam_id = v_mg.id,
        so_kg = case when v_tu_sl then v_kg else coalesce(so_kg, v_kg) end,
        so_goi = case when v_tu_sl then v_goi else so_goi end,
        ly_do = 'Quầy không đủ "' || v_mh.ten || '" trên sổ: cần '
          || case when v_mh.dem_goi then v_goi || ' ' || v_mh.don_vi_goi
                    || case when v_tu_sl and v_kg is not null then ' (' || replace(trim_scale(v_kg)::text, '.', ',') || ' kg)' else '' end
                  else replace(trim_scale(v_kg)::text, '.', ',') || ' kg' end
      where id = p_id;
      return 'thieu_hang';
    end if;

    -- ---- Ghi sổ --------------------------------------------------------------
    v_ngay := ((v_d.thoi_diem_ban at time zone 'utc') + interval '7 hours')::date;
    v_nv := (nhan_su_hien_tai()).id;
    v_n := jsonb_array_length(v_pb -> 'lo');
    select coalesce(sum((x ->> 'so_kg')::numeric), 0) into v_so from jsonb_array_elements(v_pb -> 'lo') x;
    v_con := v_kg;
    for v_e in select x from jsonb_array_elements(v_pb -> 'lo') x loop
      v_i := v_i + 1;
      if v_mh.dem_goi and v_kg is not null then
        -- Kg bán chia cho các lô theo kg sổ; lô cuối nhận phần dư.
        v_phan := case when v_i = v_n then v_con
                       when v_so > 0 then round(v_kg * (v_e ->> 'so_kg')::numeric / v_so, 3)
                       else 0 end;
        v_con := v_con - v_phan;
        -- 0104 · Trừ ĐÚNG kg bán (kg trên tem), không theo kg trung bình của gói: lô giữ phần kg còn
        -- lại — khi cắt có quét tem từng khay, đó đúng là tổng các khay chưa bán. Hao hụt ghi ở nhập /
        -- trim / pha lóc, không ở lúc bán. Chỉ hai chỗ ghi MỘT dòng chênh lệch cân (ghi trước dòng ban —
        -- tồn không âm): bán gói CUỐI của lô ở quầy → lô về đúng 0/0; kg bán từ hết kg còn lại của lô trở
        -- lên mà lô còn gói → các gói còn lại giữ kg trung bình trước lần bán (không để gói 0 kg).
        select t.so_kg, t.so_goi into v_t_kg, v_t_goi from kho_ton t
        where t.lo_id = (v_e ->> 'lo_id')::uuid and t.vi_tri_id = v_c.vi_tri_ban_id
        for update;
        v_chenh := case when (v_e ->> 'so_goi')::int >= coalesce(v_t_goi, 0) then v_phan - coalesce(v_t_kg, 0)
                        when v_phan >= v_t_kg
                          then v_phan - round(v_t_kg * (v_e ->> 'so_goi')::int / v_t_goi, 3)
                        else 0 end;
        if v_chenh <> 0 then
          insert into kho_so_cai
            (chi_nhanh_id, lo_id, vi_tri_id, mat_hang_id, loai, so_kg, so_goi,
             chung_tu_loai, chung_tu_id, ghi_chu, nguoi_ghi, ngay)
          values
            (v_d.chi_nhanh_id, (v_e ->> 'lo_id')::uuid, v_c.vi_tri_ban_id, v_mh.id, 'hao_hut', v_chenh, 0,
             'ban_hang', p_id,
             case when (v_e ->> 'so_goi')::int >= coalesce(v_t_goi, 0) then 'Chênh lệch cân khi bán hết lô ở quầy · iPOS '
                  else 'Kg bán vượt kg còn lại của lô · iPOS ' end || v_h.ma_hd,
             v_nv, v_ngay);
        end if;
      else
        v_phan := (v_e ->> 'so_kg')::numeric;
      end if;
      if v_phan <> 0 or (v_e ->> 'so_goi')::int <> 0 then
        insert into kho_so_cai
          (chi_nhanh_id, lo_id, vi_tri_id, mat_hang_id, loai, so_kg, so_goi,
           chung_tu_loai, chung_tu_id, ghi_chu, nguoi_ghi, ngay)
        values
          (v_d.chi_nhanh_id, (v_e ->> 'lo_id')::uuid, v_c.vi_tri_ban_id, v_mh.id, 'ban',
           -v_phan, -(v_e ->> 'so_goi')::int,
           'ban_hang', p_id, 'iPOS ' || v_h.ma_hd, v_nv, v_ngay);
      end if;
    end loop;

    update kho_ipos_dong set
      trang_thai = 'da_ghi', so_lan_thu = so_lan_thu + 1, mat_hang_id = v_mh.id,
      ma_can = coalesce(ma_can, v_ma),
      so_kg = case when v_tu_sl then coalesce(v_kg, v_so) else coalesce(so_kg, v_kg) end,
      so_goi = case when v_tu_sl then v_goi else so_goi end,
      lo_het_han = (v_pb ->> 'het_han')::boolean, ghi_luc = now(),
      o_ma_id = v_o, lo_o_id = v_lo_o, lech_o = v_lech, ma_giam_id = v_mg.id,
      ly_do = nullif(concat_ws(' · ',
                case when (v_pb ->> 'het_han')::boolean then 'Đã bán gói thuộc lô HẾT HẠN' end,
                case when v_lech then 'Ô ' || v_om.so_o || ' (mã ' || v_om.ma_can || '): '
                  || case when v_lo_o is null then 'ô chưa gắn tảng lúc bán' else 'lô của tảng không đủ' end
                  || ' — đã trừ theo hạn gần nhất' end), '')
    where id = p_id;
    return 'da_ghi';
  exception when others then
    update kho_ipos_dong set trang_thai = 'loi', so_lan_thu = so_lan_thu + 1, ly_do = left(sqlerrm, 300)
    where id = p_id;
    return 'loi';
  end;
end;
$$;



-- =============================================================================
-- 3 · THU QUYỀN — đúng hai hàm của file này (0008 mục 6)
-- =============================================================================
-- create or replace giữ quyền cũ; thu lại cho chắc như 0106. Cả hai hàm nội bộ: thu cả authenticated
-- (test-kho-quyen.mjs NOI_BO). Danh sách anon không đổi.
do $$
begin
  execute 'revoke execute on function kho_ipos_kg_mot_don_vi_fabi(text) from public';
  execute 'revoke execute on function kho_ipos_ghi_dong(uuid) from public';
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke execute on function kho_ipos_kg_mot_don_vi_fabi(text) from anon';
    execute 'revoke execute on function kho_ipos_ghi_dong(uuid) from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke execute on function kho_ipos_kg_mot_don_vi_fabi(text) from authenticated';
    execute 'revoke execute on function kho_ipos_ghi_dong(uuid) from authenticated';
  end if;
end
$$;
