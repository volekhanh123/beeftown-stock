-- 0136 · GIÁ GÓI BÁN LẺ NHẬN SỐ LẺ 500 ĐỒNG (Khánh 22/12/2026)
-- ==================================================================
-- Khánh chốt giá gói mang về 150 g và 250 g đúng bằng giá quầy × khối lượng, không làm tròn: 373.500, 298.500,
-- 253.500, 208.500 đ... Bản 0099 chỉ nhận giá tròn nghìn, ở hai chỗ:
--   · ràng buộc ban_le_goi_gia_rieng_hop_le: nới từ chia hết 1.000 thành chia hết 500 (mọi giá đang có vẫn đúng);
--   · ban_le_luu_san_pham: thân chép nguyên văn 0099, chỉ đổi phép kiểm và câu lỗi đi kèm (chỗ có chú thích 0136).
-- Giá TỰ TÍNH từ giá mỗi kg (ban_le_gia_goi) vẫn làm tròn nghìn như cũ. Không đổi giá nào, không chốt giá nào.
-- Quyền gọi hàm giữ nguyên (create or replace). Không enum, không delete. Chạy trước hay sau deploy web đều được:
-- web cũ chặn 500 đ ở form, web mới gặp database cũ thì nhận câu từ chối của 0099.

alter table ban_le_goi
  drop constraint ban_le_goi_gia_rieng_hop_le,
  add constraint ban_le_goi_gia_rieng_hop_le check (
    gia_rieng is null or (gia_rieng between 1000 and 100000000 and gia_rieng % 500 = 0));

create or replace function ban_le_luu_san_pham(p_id uuid, p_phien_ban timestamptz, p_du_lieu jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cu        ban_le_san_pham;           -- dòng đang có (đã khóa)
  v_moi       ban_le_san_pham;           -- dòng sẽ ghi
  v_mh        kho_mat_hang;              -- mặt hàng kho sản phẩm sẽ gắn
  v_khoa      text;
  v_chu       text;
  v_so        numeric;
  v_gia_kg    bigint;                    -- giá mỗi kg mới
  v_gia_hien  bigint;                    -- giá mỗi kg trong kho lúc lưu
  v_doi_gia   boolean := false;
  v_goi_cu    jsonb := '{}'::jsonb;      -- gói đang có, khóa là id
  v_goi_moi   jsonb := '{}'::jsonb;      -- gói sau khi áp danh sách; gói thêm có khóa 'moi-<thứ tự>'
  v_bo        jsonb := '[]'::jsonb;      -- gói bị bỏ: [{so_gam, ma_fabi}]
  v_bo_id     uuid[] := '{}';
  v_g         jsonb;
  v_thu_tu    bigint;
  v_dong      jsonb;
  v_trung     int;
  v_luc       timestamptz;
  v_kq        jsonb;
begin
  if not co_vai_tro(array['chu_so_huu', 'quan_ly']::vai_tro[]) then
    raise exception 'Chỉ chủ và quản lý được sửa menu bán lẻ.' using errcode = 'insufficient_privilege';
  end if;
  if jsonb_typeof(p_du_lieu) is distinct from 'object' then
    raise exception 'Dữ liệu lưu không hợp lệ — tải lại trang.';
  end if;

  -- 1 · Khóa dòng: hai lần lưu cùng sản phẩm đi lần lượt.
  select * into v_cu from ban_le_san_pham where id = p_id for update;
  if not found then
    raise exception 'Không thấy sản phẩm này.';
  end if;

  -- 2 · Phiên bản.
  if v_cu.updated_at is distinct from p_phien_ban then
    return jsonb_build_object('ok', false, 'ly_do', 'nguoi_khac_sua', 'updated_at', v_cu.updated_at);
  end if;

  -- 3 · Giá trị đích.
  for v_khoa in select jsonb_object_keys(p_du_lieu) loop
    if v_khoa not in ('ten_vi', 'ten_en', 'ten_ko', 'mo_ta_vi', 'mo_ta_en', 'mo_ta_ko', 'cach_dung_vi',
                      'cach_dung_en', 'cach_dung_ko', 'loai', 'cach_ban', 'bao_quan', 'nguon_goi', 'trang_thai',
                      'kenh_mini_app', 'kenh_web', 'thu_tu', 'mat_hang_id', 'gia_ban_kg', 'gia_ban_kg_cu', 'goi') then
      raise exception 'Không nhận ô "%" — tải lại trang.', v_khoa;
    end if;
  end loop;

  v_moi := v_cu;
  if p_du_lieu ? 'ten_vi' then
    v_moi.ten_vi := ban_le_doc_chu(p_du_lieu -> 'ten_vi');
    if v_moi.ten_vi is null then
      raise exception 'Chưa điền tên sản phẩm.';
    end if;
    if char_length(v_moi.ten_vi) > 120 then
      raise exception 'Tên sản phẩm dài quá 120 ký tự.';
    end if;
  end if;
  if p_du_lieu ? 'mo_ta_vi' then
    v_moi.mo_ta_vi := ban_le_doc_chu(p_du_lieu -> 'mo_ta_vi');
    if char_length(v_moi.mo_ta_vi) > 500 then
      raise exception 'Mô tả dài quá 500 ký tự.';
    end if;
  end if;
  if p_du_lieu ? 'cach_dung_vi' then
    v_moi.cach_dung_vi := ban_le_doc_chu(p_du_lieu -> 'cach_dung_vi');
    if char_length(v_moi.cach_dung_vi) > 500 then
      raise exception 'Cách dùng dài quá 500 ký tự.';
    end if;
  end if;
  -- Bản en / ko người gõ tay: trigger ghi_so_ban_dich ghi sổ là bản 'tay'. Không giới hạn độ dài ở đây (xem
  -- ràng buộc của bảng).
  if p_du_lieu ? 'ten_en'       then v_moi.ten_en       := ban_le_doc_chu(p_du_lieu -> 'ten_en');       end if;
  if p_du_lieu ? 'ten_ko'       then v_moi.ten_ko       := ban_le_doc_chu(p_du_lieu -> 'ten_ko');       end if;
  if p_du_lieu ? 'mo_ta_en'     then v_moi.mo_ta_en     := ban_le_doc_chu(p_du_lieu -> 'mo_ta_en');     end if;
  if p_du_lieu ? 'mo_ta_ko'     then v_moi.mo_ta_ko     := ban_le_doc_chu(p_du_lieu -> 'mo_ta_ko');     end if;
  if p_du_lieu ? 'cach_dung_en' then v_moi.cach_dung_en := ban_le_doc_chu(p_du_lieu -> 'cach_dung_en'); end if;
  if p_du_lieu ? 'cach_dung_ko' then v_moi.cach_dung_ko := ban_le_doc_chu(p_du_lieu -> 'cach_dung_ko'); end if;

  if p_du_lieu ? 'loai' then
    v_moi.loai := p_du_lieu ->> 'loai';
    if v_moi.loai is null or v_moi.loai not in ('thit', 'kim_chi') then
      raise exception 'Loại sản phẩm phải là thịt bò hoặc kim chi.';
    end if;
  end if;
  if p_du_lieu ? 'cach_ban' then
    v_moi.cach_ban := p_du_lieu ->> 'cach_ban';
    if v_moi.cach_ban is null or v_moi.cach_ban not in ('theo_can', 'theo_hop') then
      raise exception 'Cách bán phải là theo cân hoặc theo hộp.';
    end if;
  end if;
  if p_du_lieu ? 'bao_quan' then
    v_moi.bao_quan := p_du_lieu ->> 'bao_quan';
    if v_moi.bao_quan is null or v_moi.bao_quan not in ('mat', 'dong_lanh', 'giu_lanh') then
      raise exception 'Cách bảo quản không hợp lệ.';
    end if;
  end if;
  if p_du_lieu ? 'nguon_goi' then
    v_moi.nguon_goi := p_du_lieu ->> 'nguon_goi';
    if v_moi.nguon_goi is null or v_moi.nguon_goi not in ('cat_tai_quay', 'dong_san') then
      raise exception 'Cách làm gói phải là cắt tại quầy hoặc đóng gói sẵn.';
    end if;
  end if;
  if p_du_lieu ? 'trang_thai' then
    v_moi.trang_thai := p_du_lieu ->> 'trang_thai';
    if v_moi.trang_thai is null or v_moi.trang_thai not in ('dang_ban', 'tam_ngung') then
      raise exception 'Trạng thái phải là Đang bán hoặc Tạm ngưng.';
    end if;
  end if;
  foreach v_khoa in array array['kenh_mini_app', 'kenh_web'] loop
    if p_du_lieu ? v_khoa and jsonb_typeof(p_du_lieu -> v_khoa) is distinct from 'boolean' then
      raise exception 'Ô "%" phải là Có hoặc Không.', v_khoa;
    end if;
  end loop;
  if p_du_lieu ? 'kenh_mini_app' then v_moi.kenh_mini_app := (p_du_lieu ->> 'kenh_mini_app')::boolean; end if;
  if p_du_lieu ? 'kenh_web'      then v_moi.kenh_web      := (p_du_lieu ->> 'kenh_web')::boolean;      end if;
  if p_du_lieu ? 'thu_tu' then
    v_so := ban_le_doc_so_nguyen(p_du_lieu -> 'thu_tu');
    if v_so is null or abs(v_so) > 1000000 then
      raise exception 'Thứ tự phải là số nguyên.';
    end if;
    v_moi.thu_tu := v_so::int;
  end if;
  if p_du_lieu ? 'mat_hang_id' then
    v_chu := ban_le_doc_chu(p_du_lieu -> 'mat_hang_id');
    if v_chu is not null and v_chu !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      raise exception 'Không thấy mặt hàng kho này.';
    end if;
    v_moi.mat_hang_id := v_chu::uuid;
  end if;
  if v_moi.mat_hang_id is not null then
    select * into v_mh from kho_mat_hang where id = v_moi.mat_hang_id;
    if v_mh.id is null and v_moi.mat_hang_id is distinct from v_cu.mat_hang_id then
      raise exception 'Không thấy mặt hàng kho này.';
    end if;
  end if;

  -- 4 · Giá mỗi kg (ô của Kho → Mặt hàng).
  if p_du_lieu ? 'gia_ban_kg' then
    if v_moi.mat_hang_id is distinct from v_cu.mat_hang_id then
      raise exception 'Lưu mặt hàng kho trước, rồi mới sửa giá mỗi kg.';
    end if;
    if not kho_co_quyen('danh_muc') then
      raise exception 'Tài khoản này không sửa được giá mỗi kg ở Kho → Mặt hàng.' using errcode = 'insufficient_privilege';
    end if;
    if v_mh.id is null or not v_mh.dang_dung then
      raise exception 'Sản phẩm chưa gắn mặt hàng kho đang dùng, chưa sửa được giá mỗi kg.';
    end if;
    v_so := ban_le_doc_so_nguyen(p_du_lieu -> 'gia_ban_kg');
    if v_so is null or v_so < 1000 then
      raise exception 'Giá mỗi kg phải từ 1.000 đ.';
    end if;
    if v_so > 100000000 then
      raise exception 'Giá mỗi kg tối đa 100.000.000 đ.';
    end if;
    v_gia_kg := v_so::bigint;
    -- Khóa dòng mặt hàng: lần sửa nhanh / màn Mặt hàng chạy cùng lúc không bị ghi đè lặng lẽ.
    select gia_ban_kg into v_gia_hien from kho_mat_hang where id = v_mh.id for update;
    if v_gia_hien is distinct from ban_le_doc_so_nguyen(p_du_lieu -> 'gia_ban_kg_cu')::bigint then
      return jsonb_build_object('ok', false, 'ly_do', 'gia_kho_vua_doi', 'gia_ban_kg', v_gia_hien);
    end if;
    v_doi_gia := v_gia_kg is distinct from v_gia_hien;
  end if;

  -- 5 · Gói.
  select coalesce(jsonb_object_agg(g.id::text, jsonb_build_object(
           'id', g.id, 'so_gam', g.so_gam, 'gia_rieng', g.gia_rieng, 'ma_fabi', g.ma_fabi, 'ma_vach', g.ma_vach,
           'mat_hang_id', g.mat_hang_id, 'dang_ban', g.dang_ban, 'thu_tu', g.thu_tu)), '{}'::jsonb)
    into v_goi_cu
  from ban_le_goi g where g.san_pham_id = p_id;
  v_goi_moi := v_goi_cu;

  if p_du_lieu ? 'goi' then
    if jsonb_typeof(p_du_lieu -> 'goi') is distinct from 'array' then
      raise exception 'Danh sách gói không hợp lệ — tải lại trang.';
    end if;
    if jsonb_array_length(p_du_lieu -> 'goi') > 20 then
      raise exception 'Một sản phẩm có tối đa 20 gói.';
    end if;

    for v_g, v_thu_tu in select e, n from jsonb_array_elements(p_du_lieu -> 'goi') with ordinality as x(e, n) loop
      if jsonb_typeof(v_g) is distinct from 'object' then
        raise exception 'Danh sách gói không hợp lệ — tải lại trang.';
      end if;
      for v_khoa in select jsonb_object_keys(v_g) loop
        if v_khoa not in ('id', 'so_gam', 'gia_rieng', 'ma_fabi', 'ma_vach', 'mat_hang_id', 'dang_ban', 'thu_tu', 'xoa') then
          raise exception 'Không nhận ô "%" — tải lại trang.', v_khoa;
        end if;
      end loop;

      v_khoa := ban_le_doc_chu(v_g -> 'id');
      if v_khoa is not null then
        -- id phải là id THẬT của một gói đang có của sản phẩm này: khóa của v_goi_cu (gói trước lần lưu) là
        -- g.id::text, nên chuỗi nào không phải id gói (khóa tạm 'moi-<thứ tự>' của gói thêm trong chính lần này,
        -- chữ bất kỳ) đều rơi ở đây — trước khi có phép đổi ::uuid nào, không sửa lặng lẽ gói vừa thêm. Gói đã
        -- bỏ ở dòng trước của cùng danh sách (không còn trong v_goi_moi) cũng là "không thấy".
        if not (v_goi_cu ? v_khoa) or not (v_goi_moi ? v_khoa) then
          raise exception 'Không thấy gói này — tải lại trang.';
        end if;
        if v_g -> 'xoa' = 'true'::jsonb then
          v_bo := v_bo || jsonb_build_array(jsonb_build_object(
                    'so_gam', (v_goi_cu -> v_khoa ->> 'so_gam')::int, 'ma_fabi', v_goi_cu -> v_khoa ->> 'ma_fabi'));
          v_bo_id := v_bo_id || v_khoa::uuid;
          v_goi_moi := v_goi_moi - v_khoa;
          continue;
        end if;
        v_dong := v_goi_moi -> v_khoa;
      else
        if v_g -> 'xoa' = 'true'::jsonb then
          continue;   -- dòng trống người dùng chọn "Bỏ gói này": không có gì để bỏ
        end if;
        v_khoa := 'moi-' || v_thu_tu;
        v_dong := jsonb_build_object('id', null, 'so_gam', null, 'gia_rieng', null, 'ma_fabi', null,
                                     'ma_vach', null, 'mat_hang_id', null, 'dang_ban', true, 'thu_tu', 0);
      end if;

      if v_g ? 'so_gam' then
        v_so := ban_le_doc_so_nguyen(v_g -> 'so_gam');
        if v_so is null or v_so < 50 or v_so > 5000 then
          raise exception 'Trọng lượng gói phải từ 50 đến 5.000 g.';
        end if;
        v_dong := v_dong || jsonb_build_object('so_gam', v_so::int);
      end if;
      if v_g ? 'gia_rieng' then
        if ban_le_doc_chu(v_g -> 'gia_rieng') is null then
          v_dong := v_dong || jsonb_build_object('gia_rieng', null);
        else
          v_so := ban_le_doc_so_nguyen(v_g -> 'gia_rieng');
          if v_so is null or v_so < 1000 or v_so > 100000000 then
            raise exception 'Giá gói phải từ 1.000 đ đến 100.000.000 đ.';
          end if;
          -- 0136 · giá gói lẻ 500 đ (trước: tròn nghìn).
          if v_so % 500 <> 0 then
            raise exception 'Giá gói phải tròn 500 đồng.';
          end if;
          v_dong := v_dong || jsonb_build_object('gia_rieng', v_so::bigint);
        end if;
      end if;
      if v_g ? 'ma_fabi' then
        v_chu := ban_le_doc_chu(v_g -> 'ma_fabi');
        if v_chu is not null and v_chu !~ '^[A-Za-z0-9_.-]{1,40}$' then
          raise exception 'Mã FABi chỉ gồm chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang, tối đa 40 ký tự.';
        end if;
        if v_chu is not null and v_chu !~ '[A-Za-z]' then
          raise exception 'Mã FABi phải có ít nhất một chữ cái — mã toàn số dễ trùng mã cân.';
        end if;
        v_dong := v_dong || jsonb_build_object('ma_fabi', v_chu);
      end if;
      if v_g ? 'ma_vach' then
        v_chu := ban_le_doc_chu(v_g -> 'ma_vach');
        if v_chu is not null and v_chu !~ '^[0-9]{8,14}$' then
          raise exception 'Mã vạch phải gồm 8 đến 14 chữ số.';
        end if;
        v_dong := v_dong || jsonb_build_object('ma_vach', v_chu);
      end if;
      if v_g ? 'mat_hang_id' then
        v_chu := ban_le_doc_chu(v_g -> 'mat_hang_id');
        if v_chu is not null
           and (v_chu !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
                or (v_chu is distinct from v_dong ->> 'mat_hang_id'
                    and not exists (select 1 from kho_mat_hang m where m.id = v_chu::uuid))) then
          raise exception 'Không thấy mặt hàng kho này.';
        end if;
        v_dong := v_dong || jsonb_build_object('mat_hang_id', v_chu::uuid);
      end if;
      if v_g ? 'dang_ban' then
        if jsonb_typeof(v_g -> 'dang_ban') is distinct from 'boolean' then
          raise exception 'Ô "%" phải là Có hoặc Không.', 'dang_ban';
        end if;
        v_dong := v_dong || jsonb_build_object('dang_ban', v_g -> 'dang_ban');
      end if;
      if v_g ? 'thu_tu' then
        v_so := ban_le_doc_so_nguyen(v_g -> 'thu_tu');
        if v_so is null or abs(v_so) > 1000000 then
          raise exception 'Thứ tự phải là số nguyên.';
        end if;
        v_dong := v_dong || jsonb_build_object('thu_tu', v_so::int);
      end if;
      if (v_dong ->> 'so_gam') is null then
        raise exception 'Trọng lượng gói phải từ 50 đến 5.000 g.';
      end if;
      v_goi_moi := v_goi_moi || jsonb_build_object(v_khoa, v_dong);
    end loop;

    if (select count(*) from jsonb_object_keys(v_goi_moi)) > 20 then
      raise exception 'Một sản phẩm có tối đa 20 gói.';
    end if;

    select (e.value ->> 'so_gam')::int into v_trung
    from jsonb_each(v_goi_moi) e
    group by 1 having count(*) > 1 order by 1 limit 1;
    if v_trung is not null then
      raise exception 'Hai gói cùng trọng lượng % g.', v_trung;
    end if;

    -- Mã FABi và mã vạch không trùng gói nào — cả của sản phẩm khác. Khóa chung cho mọi lần lưu có gói: hai
    -- sản phẩm cùng lúc nhận một mã thì lần sau thấy lần trước, không vấp ràng buộc ở cuối giao dịch.
    perform pg_advisory_xact_lock(hashtext('ban_le_goi_ma'));
    select x.ma into v_chu
    from (select e.value ->> 'ma_fabi' as ma from jsonb_each(v_goi_moi) e where e.value ->> 'ma_fabi' is not null) x
    group by x.ma
    having count(*) > 1
        or exists (select 1 from ban_le_goi g where g.ma_fabi = x.ma and g.san_pham_id <> p_id)
    order by x.ma limit 1;
    if v_chu is not null then
      raise exception 'Mã FABi % đã dùng cho gói khác.', v_chu;
    end if;
    select x.ma into v_chu
    from (select e.value ->> 'ma_vach' as ma from jsonb_each(v_goi_moi) e where e.value ->> 'ma_vach' is not null) x
    group by x.ma
    having count(*) > 1
        or exists (select 1 from ban_le_goi g where g.ma_vach = x.ma and g.san_pham_id <> p_id)
    order by x.ma limit 1;
    if v_chu is not null then
      raise exception 'Mã vạch % đã dùng cho gói khác.', v_chu;
    end if;
  end if;

  -- Khay nguyên: mặt hàng đếm theo khay thì FABi trừ NGUYÊN một khay (theo số kg trên sổ) cho mỗi gói online
  -- bán theo gói (0054: kg_moi_don_vi bị bỏ qua) — sổ kho sai ngay từ đơn đầu. Chỉ chặn lần lưu ĐƯA sản phẩm
  -- Đang bán vào cấu hình đó: chuyển sang Đang bán, hoặc (đã Đang bán) đổi mặt hàng kho / cách làm gói / cách
  -- bán. So GIÁ TRỊ cũ và mới, không so ô có mặt: form gửi lại đủ ô, kể cả ô không đổi. Mặt hàng bị đổi sang
  -- đếm theo khay ở Kho → Mặt hàng SAU khi Đang bán thì lần lưu khác vẫn được (canh_bao khay_nguyen) — chặn cả
  -- những lần đó là khóa luôn việc sửa mô tả, hay chuyển Tạm ngưng qua chính màn này. Bị chặn thì cả lần lưu
  -- bị hủy, trang giữ chữ đã gõ.
  if v_moi.trang_thai = 'dang_ban' and v_moi.cach_ban = 'theo_can' and v_moi.nguon_goi = 'cat_tai_quay'
     and v_mh.id is not null and v_mh.dang_dung and v_mh.dem_goi
     and (v_cu.trang_thai <> 'dang_ban'
          or v_moi.mat_hang_id is distinct from v_cu.mat_hang_id
          or v_moi.nguon_goi is distinct from v_cu.nguon_goi
          or v_moi.cach_ban is distinct from v_cu.cach_ban) then
    raise exception 'Chưa lưu được: gói online "Cắt tại quầy khi có đơn" trên mặt hàng kho đếm theo khay thì FABi sẽ trừ nguyên một khay cho mỗi gói. Chọn "Đóng gói sẵn", đổi mặt hàng sang cân theo kg, hoặc để Tạm ngưng.';
  end if;

  -- 6 · Ghi. Luôn cập nhật dòng sản phẩm (trigger đẩy updated_at) — kể cả khi chỉ gói đổi: phiên bản của
  -- trang phải đổi theo.
  update ban_le_san_pham set
    ten_vi = v_moi.ten_vi, ten_en = v_moi.ten_en, ten_ko = v_moi.ten_ko,
    mo_ta_vi = v_moi.mo_ta_vi, mo_ta_en = v_moi.mo_ta_en, mo_ta_ko = v_moi.mo_ta_ko,
    cach_dung_vi = v_moi.cach_dung_vi, cach_dung_en = v_moi.cach_dung_en, cach_dung_ko = v_moi.cach_dung_ko,
    loai = v_moi.loai, cach_ban = v_moi.cach_ban, bao_quan = v_moi.bao_quan, nguon_goi = v_moi.nguon_goi,
    trang_thai = v_moi.trang_thai, kenh_mini_app = v_moi.kenh_mini_app, kenh_web = v_moi.kenh_web,
    thu_tu = v_moi.thu_tu, mat_hang_id = v_moi.mat_hang_id
  where id = p_id
  returning updated_at into v_luc;

  if p_du_lieu ? 'goi' then
    -- Danh sách đích đã kiểm đủ ở trên; hoãn ba ràng buộc duy nhất tới hết phần ghi để đổi chỗ cỡ / mã giữa
    -- các gói không vấp ở dòng giữa chừng, rồi kiểm lại ngay trong hàm.
    set constraints ban_le_goi_trong_luong_duy_nhat, ban_le_goi_ma_fabi_duy_nhat, ban_le_goi_ma_vach_duy_nhat deferred;
    if cardinality(v_bo_id) > 0 then
      delete from ban_le_goi where id = any(v_bo_id) and san_pham_id = p_id;
    end if;
    for v_khoa, v_dong in select e.key, e.value from jsonb_each(v_goi_moi) e loop
      if v_khoa like 'moi-%' then
        insert into ban_le_goi (san_pham_id, so_gam, gia_rieng, ma_fabi, ma_vach, mat_hang_id, dang_ban, thu_tu)
        values (p_id, (v_dong ->> 'so_gam')::int, (v_dong ->> 'gia_rieng')::bigint, v_dong ->> 'ma_fabi',
                v_dong ->> 'ma_vach', (v_dong ->> 'mat_hang_id')::uuid, (v_dong ->> 'dang_ban')::boolean,
                (v_dong ->> 'thu_tu')::int);
      elsif v_dong is distinct from v_goi_cu -> v_khoa then
        update ban_le_goi set
          so_gam = (v_dong ->> 'so_gam')::int, gia_rieng = (v_dong ->> 'gia_rieng')::bigint,
          ma_fabi = v_dong ->> 'ma_fabi', ma_vach = v_dong ->> 'ma_vach',
          mat_hang_id = (v_dong ->> 'mat_hang_id')::uuid, dang_ban = (v_dong ->> 'dang_ban')::boolean,
          thu_tu = (v_dong ->> 'thu_tu')::int
        where id = v_khoa::uuid;
      end if;
    end loop;
    set constraints ban_le_goi_trong_luong_duy_nhat, ban_le_goi_ma_fabi_duy_nhat, ban_le_goi_ma_vach_duy_nhat immediate;
  end if;

  if v_doi_gia then
    update kho_mat_hang set gia_ban_kg = v_gia_kg where id = v_mh.id;
  end if;

  v_kq := ban_le_san_pham_json(p_id, null, false);
  return jsonb_build_object(
    'ok', true,
    'updated_at', v_luc,
    'gia_kho_doi', v_doi_gia,
    'da_bo', v_bo,
    'canh_bao', v_kq -> 'canh_bao',
    'mat_hang', v_kq -> 'mat_hang');
end;
$$;
