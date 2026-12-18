# Beeftown Cân — máy quầy: cân in tem, quầy, giảm giá cận date, tảng & ô, báo cáo

Chương trình Windows (`BeeftownCan.exe`) cho máy tính ở quầy, thay phần mềm của hãng cân. Đăng nhập bằng
**tài khoản kho của mình** (NV quầy, thủ kho, kế toán, quản lý, chủ) — thẻ hiện theo vai. Từ 2.11 có năm thẻ:
**Quầy · Cân · Giảm giá · Báo cáo · Thiết lập cân** (mục "Bản 2.11" bên dưới — bảng thẻ cũ → chỗ mới).

Máy quầy (từ 2.0.0, cần migration 0054):

- **Quầy** (mọi vai) — việc cần làm ngay: gói **hết hạn** → chọn lô, chụp ảnh, **tạo phiếu huỷ** (chờ quản lý
  duyệt); gói **cận date** → "xếp ra trước" và "cân lại bằng PLU n · mã 90001 · −30%"; món **dưới mức** →
  sửa số, **gửi yêu cầu lấy hàng** cho thủ kho. Tồn quầy từng món, yêu cầu đang chờ, hàng đang mang ra. Tự
  tải lại mỗi phút.
- **Tảng & ô mã** (mọi vai; từ 2.11 là mục gập ở cuối thẻ Quầy) — mỗi ô đang giữ tảng nào, lóc ra / đã bán / huỷ / còn, % bán, số lần lệch ô;
  báo **cân chưa đổi tên theo tảng** (so tên trên cân với tên kho muốn).
- **Giảm giá cận date** (thẻ Giảm giá; từ 2.11 chỉ quản lý, chủ thấy thẻ này) — FABi không đọc giá trên tem, nên mỗi mức giảm là **một mã cân riêng**. Quản lý / chủ
  tạo mã (món + mức, mã tự lấy từ 90001), bật / tắt; tải danh sách để tạo món trên FABi (mã món = mã cân,
  giá = giá đã giảm); mã lên cân ở lần gửi sau. Bán ra kho tự ghi là bán giảm giá.
- **Báo cáo** (chủ, quản lý, kế toán) — doanh thu / kg theo giờ, theo ngày, món bán chạy; bán giảm giá (tiền
  đã giảm, **giảm sớm** — gói còn hạn xa mà bán giảm); lệch ô; theo tảng (thu hồi, % bán). Tải Excel.

Với cân (quản lý, chủ):

- **Gửi giá từ kho** — đăng nhập kho Beeftown, lấy **mã cân, tên, giá bán/kg** từ Mặt hàng, xem trước thay đổi, bấm **Gửi xuống cân**. Không cần USB.
- **Tất cả hàng (SKU)** — mọi hàng đang có trên cân: số PLU, phím tắt, mã cân, **mã FABi** (5 số trong mã vạch), tên, giá, và đối chiếu với kho (khớp / khác kho / kho không có / còn nằm lại / chưa lên cân / không lên được). Có tìm kiếm, lọc, tải về Excel (CSV). Xem được cả khi chưa đăng nhập kho.
- **Mẫu tem** — sơ đồ tem đang dùng; chọn ô nào được in (tên hàng, số PLU, trọng lượng, đơn giá, thành tiền, mã vạch, ngày đóng gói, hạn dùng…) và sửa chữ cố định (tên quán, "Đơn giá", "HSD"…), rồi gửi xuống cân hoặc lưu file nạp USB. Từ 2.12 có nút **Xếp tem theo mẫu Beeftown** (mục "Bản 2.12"); từ 2.13 tem có logo (mục "Bản 2.13"); từ 2.14 nạp / tải mẫu tem bằng file (mục "Bản 2.14"); từ 2.15 tắt được đơn vị in sau số (mục "Bản 2.15").
- **Cân đổi địa chỉ** (từ 2.1.0) — nối cân không được thì chương trình tự dò WiFi tìm cân, dùng địa chỉ mới và gửi lại (xem mục bên dưới).

Từ 2.2.0 (quản lý, chủ — **chưa thử trên cân thật**, xem mục "Bản 2.2" bên dưới):

- **Cân & thông số** — hỏi cân qua cổng hai chiều 33581 (mã máy, loại máy, giờ trên cân: *chỉ đọc*), chỉnh giờ cân theo
  máy tính, **đọc dữ liệu từ cân qua WiFi** thay bước USB "Bắt đầu", **xoá hẳn hàng còn nằm lại qua WiFi** (thử), và
  vài thông số an toàn có tả tiếng Việt (kiểu ngày in, HSD chung, cách in tem mỗi lần cân, độ đậm…; thông số khác chỉ xem).
- **Phím tắt** — phím chữ nào (tầng 1 và tầng Shift) gọi hàng nào, đổi phím, gửi xuống cân.
- **Nhật ký cân** — nhật ký bán của cân (mỗi lần in tem, cả lần cân mà không in) đọc từ file lưu ra USB hoặc qua WiFi,
  gộp vào `nhat-ky-can.tsv` không trùng dòng; tóm tắt theo ngày / theo hàng, lọc, tải Excel (CSV).
- **Mẫu tem** sửa kỹ hơn — bấm chọn ô, kéo để dời (bước 1 mm), kéo góc để đổi cỡ, cỡ chữ, canh, xoay, khi nào in, thêm ô
  (ngày in, HSD, chữ cố định…), nút **Chỉ in HSD khi hàng có hạn dùng**; sơ đồ vẽ theo cỡ chữ, xoay, canh của cân.
- **HSD = số ngày còn lại của lô** (cách b, Khánh chọn 29/09/2026 — `web/src/lib/kho/danh-muc-can.ts`): cân in HSD = ngày in
  + số ngày, nên chương trình gửi **hạn của lô − hôm nay (giờ VN)** và phải gửi lại **mỗi ngày**. Ô mã đang giữ tảng theo lô
  lóc ra; món và ô trống theo lô sớm nhất còn tồn ở chi nhánh; chưa có lô thì theo hạn dùng của món; lô đã hết hạn và mã
  giảm giá không in HSD. Cột HSD ở Gửi giá từ kho và Tất cả hàng kèm nguồn ("lô L0012 hết hạn 03/10", "tảng #0142 · …").
  **Khung đỏ** ở ô Cân / Gửi giá / Tất cả hàng khi cân in HSD mà HSD trên cân tính cho ngày trước hôm nay. In HSD: chưa
  thử trên cân thật.
- Nút **Hướng dẫn** ở đầu trang: hướng dẫn dùng cân TM-A và chương trình (`src/huong-dan.html`, in được khổ A4).

Tên và giá hàng chỉ sửa ở kho (kho là gốc); chương trình không sửa tay SKU.

**Truy vết theo tảng:** phần cắt có **ô mã** (ví dụ 10011–10019) thì mỗi ô là một PLU trên cân. Khi bếp lóc
một tảng và bấm "Giao ô mã" trong kho, ô đó đổi tên thành "Thăn ngoại cắt lát #0142" ở lần gửi sau — tem in
ra có số tảng, FABi bán theo mã ô. Bật **Tự gửi xuống cân khi kho đổi** (Cài đặt) để chương trình tự gửi
mỗi phút khi kho có thêm / sửa (chỉ khi cửa sổ đang mở). Danh mục lấy từ `web/src/lib/kho/danh-muc-can.ts`,
dùng chung với màn Đồng bộ cân.

Phần tính "thêm / sửa / bỏ" là **đúng code của màn Đồng bộ cân** (`web/src/lib/kho/can-tma.ts`), nên hai nơi luôn ra cùng một kết quả.

## Tải BeeftownCan.exe về (không cần gõ lệnh)

**Từ bản 2.5 chỉ cần làm việc này một lần**: sau đó chương trình tự báo có bản mới và cập nhật bằng một nút (mục
"Bản 2.5 — tự cập nhật" bên dưới). Bản 2.4 trở về trước chưa có nút — cài 2.5 bằng tay theo các bước dưới đây.

GitHub tự đóng gói chương trình mỗi khi main có thay đổi cho Beeftown Cân. Cần đăng nhập GitHub bằng tài khoản vào
được repo này. File tải về là **file zip** (~39 MB): chuột phải → **Extract All…** (Giải nén tất cả) → được
`BeeftownCan.exe` (~83 MB), rồi làm tiếp như mục **Dùng** bên dưới.

**Bản dùng ở quán — Releases** (mỗi phiên bản một bản, giữ mãi):

1. Trang repo trên GitHub → cột bên phải, mục **Releases** → bấm bản mới nhất, ví dụ **Beeftown Cân 2.0.0**.
2. Mục **Assets** → bấm file zip mang số phiên bản, ví dụ **BeeftownCan-2.0.0.zip**. Không bấm "Source code" — đó là mã nguồn, không chạy được.

Release chỉ có thêm khi số phiên bản tăng. Từ 2.19 mỗi Release có thêm **BeeftownDongBoCan-2.19.0.zip**: chương trình
một nút "Beeftown Đồng bộ cân" để đưa cho người khác (mục "Bản 2.19" bên dưới). Tab Actions: file tải về có cả hai `.exe`.

**Bản mới nhất trên main — tab Actions** (có cả những sửa đổi chưa lên số phiên bản):

1. Tab **Actions** → cột trái bấm **Đóng gói Beeftown Cân**.
2. Bấm lượt chạy trên cùng có dấu ✓ xanh và nhánh **main** — bỏ qua lượt tên **🧪 Bản thử PR …** (bản thử, xem dưới).
3. Trang **Summary**: bấm dòng **⬇ Tải BeeftownCan-…** (ví dụ `BeeftownCan-2.0.0`), hoặc kéo xuống mục **Artifacts** → bấm tên đó.

Tab Actions chỉ giữ **một** bản chính thức, bản mới nhất: repo private có hạn mức dung lượng nên bản cũ tự xoá.
Dấu ✗ đỏ nghĩa là kiểm thử hoặc đóng gói hỏng, lượt đó không có file — báo người làm, tạm dùng bản ở Releases.

**Bản thử của một PR, trước khi gộp:**

1. Tab **Actions** → **Đóng gói Beeftown Cân** → nút **Run workflow** (bên phải).
2. Ô **Số PR muốn lấy bản thử** gõ số của PR (số sau dấu `#`, ví dụ `31`) → bấm nút xanh **Run workflow**.
3. Chờ chừng 1–2 phút, bấm lượt chạy mới, tải như bản trên main. Tên bản thử có chữ `thu` và số PR, ví dụ
   `BeeftownCan-2.0.0-thu-PR31-a1b2c3d`; giữ 7 ngày. Thử xong thì quay về bản ở Releases.

**Thay bản cũ ở quán:** đóng cửa sổ Beeftown Cân, chờ chừng 10 giây cho chương trình tắt hẳn, rồi chép file mới đè
lên file cũ. Cài đặt, đăng nhập, file gốc của cân không mất — chúng nằm ở `%APPDATA%` và `Tài liệu`, không nằm cạnh file .exe.

## Dùng

1. Chép `BeeftownCan.exe` (tải ở mục trên) vào máy tính ở quán (máy phải cùng WiFi với cân). Nháy đúp để mở.
   File không ký số: lần đầu Windows có thể báo *"Windows protected your PC"* → **More info** → **Run anyway**.
2. **Đăng nhập kho** bằng tài khoản kho (NV quầy, thủ kho chỉ thấy thẻ Quầy — cả Tảng & ô mã ở cuối thẻ; gửi giá xuống cân (thẻ Cân), tem (thẻ Thiết lập cân), mã giảm: quản lý hoặc chủ). Máy nhớ đăng nhập.
3. **Bắt đầu** (một lần): trên cân lưu dữ liệu ra USB (`Prog → ↓ V3 tới P4 → Accu/Confirm → Accu/Confirm → Amend`), chọn file `JHSCALE\A_000.TMS`.
4. Mỗi lần đổi giá / thêm món trong kho: mở chương trình → thẻ **Cân** → xem bảng thay đổi → **Gửi xuống cân** → gọi thử một hàng trên cân.
5. Đổi tem: thẻ **Thiết lập cân** → mục **Mẫu tem** → bỏ chọn / chọn ô, sửa chữ → **Gửi tem xuống cân** → cân thử một món, in một tem xem đã đổi chưa. Nếu chưa đổi: **Lưu file nạp USB**.
6. Việc mới của 2.2: thử theo thứ tự ở mục **"Thử bản 2.2 ở quán"** bên dưới — bắt đầu bằng việc chỉ đọc.

## Bản 2.2 — cổng hai chiều, thông số, phím, nhật ký, HSD, sửa tem

Dựng lại từ phần mềm TM-xA của hãng (đọc mã dịch ngược, không chạy). Tài liệu kỹ thuật đầy đủ (định dạng file,
giao thức, bảng mã tem, bảng "đã thử / chưa thử"): **`CAN-TMA.md`**; đặc tả dịch ngược gốc mà chú thích trong mã
trỏ tới (`net-protocol.md`, `spec-wizard.md`…): **`dac-ta/`**.

**2.2.1** (sửa sau rà soát, PR #34): không gửi lại khối giờ cũ (đồng hồ cân không bị lùi); hàng mới không thừa hưởng
HSD của món khác; nhật ký qua WiFi đọc tiếp từ giao dịch mới nhất sau khi cân đếm lại số; một giao dịch đọc qua USB
rồi WiFi không bị lưu hai lần; ô cổng hai chiều để trống thì về 33581. Bản **2.2.0** ở Releases chưa có các sửa này.

| Việc | Đường | Mã | Đã thử trên cân thật? |
|---|---|---|---|
| Gửi giá / tên (2.1) | TCP 33571, file như USB | `nghiep-vu.ts` `guiTcp` | **Đã thử** (26/09/2026): chỉ thêm / sửa, không xoá |
| Thông tin cân, giờ cân (chỉ đọc) | TCP 33581 — bắt tay MAC / INF, `UPL TIM` | `giao-thuc.ts` | Chưa thử |
| Đọc dữ liệu từ cân qua WiFi | 33581 — `UPL TMS…LAB`, ghép thành file như USB | `docTuCan` | Chưa thử |
| Chỉnh giờ cân | 33581 `DWL TIM` + đọc lại giờ; hỏng thì khối giờ qua 33571 | `chinhGioCan` | Chưa thử (cả hai đường) |
| Xoá hẳn hàng còn nằm lại | 33581 — đọc PLU (kiểm: không rỗng, không có PLU lạ), bản sao vào `da-gui`, `CLR PLU` + gửi lại cả danh sách, đọc lại để so | `xoaQuaWifi` | Chưa thử |
| Nhật ký bán | phần `REP` của file USB; hoặc 33581 `UPL REP -N` (đọc hai lần cho khớp) | `bao-cao-can.ts` | File USB: đã đối chiếu file thật; WiFi: chưa thử |
| Thông số, phím tắt | file nhỏ chỉ có khối `TMS` / `SCP` đổi, qua 33571 | `thong-so.ts` | Chưa thử |
| Chữ cài đặt chung (2.4) | file nhỏ chỉ có khối `TMT` đổi, qua 33571 | `thong-so.ts` `suaChuChung` | Chưa thử |
| Sửa / thêm ô tem | cả file như 2.1, qua 33571 | `tem.ts` | Chưa thử (tắt / bật ô, sửa chữ: như 2.1) |
| HSD trên dòng PLU | cột 27 / 32 (`web/src/lib/kho/can-tma.ts`) — số ngày còn lại của lô, tính mỗi ngày (`danh-muc-can.ts`) | `lapKeHoach`, `hangChoCan` | Chưa thử |

Quy tắc:

- **Không báo "đã đổi" khi cân chưa xác nhận.** Qua 33571 cân không trả lời → trang nói "đã gửi", chỉ cách kiểm trên cân
  và nút **Lưu file nạp USB**. Qua 33581 chương trình đọc lại (giờ, danh sách PLU) rồi mới báo xong.
- **Mọi lần gửi xuống cân bỏ phần `REP` (nhật ký bán) và `INF` (thông tin máy)** (`boPhanChiDoc`): TM-xA không bao giờ
  gửi hai phần này, và gửi lại nhật ký cũ có thể đè nhật ký mới trên cân. Vì vậy file USB có nhật ký thì chương trình
  gộp nhật ký vào `nhat-ky-can.tsv` **ngay lúc ghi nhận file** — file gốc sau lần gửi đầu không còn nhật ký.
- Việc ghi xuống cân và mọi việc qua 33581 chạy **lần lượt** qua hàng đợi của 2.1. Mỗi việc mở một kết nối 33581 rồi
  đóng (không giữ kết nối). Nối 33581 không được mà cân đã đổi địa chỉ (cổng 33571 ở địa chỉ mới) thì thử lại ở đó.
- Không bao giờ gửi qua 33581 (`kiemKhoiGhi`): `CLR` phần nào khác PLU, thông số mạng, tên / mật khẩu WiFi (TMT 15/16/19),
  `REP`, `INF`, `TIM`. Xoá cả danh sách PLU chỉ khi danh sách mới không rỗng.
- **Không file nào gửi xuống cân mang dòng `CLR`**: `ghiFileCan` bỏ mọi dòng `CLR` (33571, USB, dây, trang web); file của
  TM-xA tích "Clear Data" (có `CLR TMS` / `TMT`…) bị từ chối lúc đọc, và file gốc không nhận file có dòng `CLR` nào.
- Đường 33571 gửi **cả file gốc**: các dòng TMS / TMT trong file gốc (kể cả TMT 15/16/19 và thông số mạng nếu file lưu từ
  cân ra USB có) đi lại xuống cân mỗi lần gửi — `kiemKhoiGhi` không chặn đường này (CAN-TMA §8). File đọc qua WiFi
  (`docTuCan`) thì bỏ hẳn các dòng mạng: giá trị cân trả qua cổng chưa thử không được thành cài đặt gửi ngược xuống cân.
- **Xoá qua WiFi chỉ chạy khi chắc**: đúng kế hoạch đã xem trước (dấu `dauVan`), không kèm bật / tắt in HSD (HSD đếm ngược
  thì được — cả danh sách gửi lại mang số ngày tính hôm nay), cân đã biết mã máy
  (bấm **Đọc thông tin cân** trước; cân ở địa chỉ đó mà khác mã máy thì mọi việc 33581 dừng), danh sách đọc trước không rỗng
  và không có PLU chương trình không biết. Hỏng sau khi đã gửi lệnh xoá → `can-chua-ro.json`: tự gửi, Tất cả hàng, Xem trước
  không coi cân là "khớp kho", tự gửi gửi lại cả danh sách qua 33571, tới khi gửi đủ / nạp USB.
- **Đọc dữ liệu từ cân qua WiFi** không ghi nhận khi cân trả 0 hàng / 0 thông số, hay thiếu PLU đang có trên cân — dùng USB.
- **Tự gửi gửi HSD đếm ngược, không tự bật / tắt in HSD**: đổi số ngày (số → số: sang ngày mới, đổi lô) tự gửi gửi như đổi
  giá; bật / tắt in HSD của hàng trên cân (không in ↔ có số — lô hết hạn, món mới có hạn), hay bật HSD cho hàng mới khi cân
  chưa in HSD hàng nào, thì tự gửi **không gửi gì** và báo ở ô Cân — quản lý xem trước rồi bấm Gửi. Tự gửi kiểm và gửi trên
  cùng một lần đọc kho.
- **HSD = số ngày còn lại của lô** (`danh-muc-can.ts`): cân in HSD = ngày in tem (đồng hồ cân) + số ngày ở cột 32. Kho biết
  hạn của lô (`kho_lo.han_dung`, đọc từ `kho_v_ton` của chi nhánh bằng tài khoản đã đăng nhập), nên gửi hạn − hôm nay:
  ô mã đang giữ tảng → lô lóc ra (phiên lóc còn nháp: không muộn hơn hạn tảng); món, ô trống → lô **sớm nhất** còn tồn (mọi
  vị trí); chưa có lô → `han_dung_ngay` của món (không có → không in); hạn đã qua → không in + cảnh báo "xem thẻ Quầy";
  quá 999 ngày → không in; mã giảm giá → không in. Số này chỉ đúng **trong ngày tính**: mỗi sáng mở Beeftown Cân và gửi
  (hay bật tự gửi) **trước khi đóng gói**, đồng hồ cân phải đúng ngày.
- **Ngày tính HSD trên cân** — `Tài liệu › Beeftown Can › hsd-tinh-ngay.txt` (một dòng `YYYY-MM-DD`, ghi file tạm rồi đổi
  tên): ghi khi gửi đủ danh sách thành công (bấm Gửi, tự gửi), xoá qua WiFi đọc lại khớp, "đã nạp USB" file lưu từ phần Gửi
  giá của thẻ Cân (ngày lúc **lưu file**, ở `cho-usb/hsd-tinh-ngay.txt`), hay khi xem trước / tự gửi / Tất cả hàng thấy HSD trên cân
  đã đúng số tính hôm nay. Gửi hỏng thì không ghi. Cập nhật file gốc từ cân có HSD khác bản đã gửi → quên ngày (chưa
  biết). `/api/trang-thai` và `/api/can` trả `hsd: { homNay, tinhNgay, coInHsd, cu }` (hôm nay giờ VN của chương trình —
  trang không dùng đồng hồ trình duyệt); `cu` → khung đỏ "HSD trên cân tính cho ngày dd/mm — mỗi ngày chưa gửi lại là HSD
  in ra muộn thêm 1 ngày. Gửi xuống cân trước khi đóng gói." Hàng kho không đưa lên được (thiếu giá…) và hàng giữ lại
  ngoài kho: HSD trên cân của các hàng đó không được đếm ngược.
- **Nhật ký cân: tên hàng là tên trên cân lúc đọc**, không phải lúc bán; mã cân chỉ gắn khi đơn giá và cách bán của dòng
  khớp hàng đang ở số PLU đó (bảng PLU của cùng file USB, hoặc đọc qua WiFi ngay sau nhật ký). Đọc thường xuyên, và trước
  khi gửi giá / hàng mới. Gộp giữ bản đọc sớm nhất (khoá: mã máy + số giao dịch + giờ + dòng).

Quyền (phía máy chủ, `kiemQuyenCan`): mọi việc mới của 2.2 theo quy tắc của Mẫu tem — chưa đăng nhập kho thì làm được
(máy của quản lý chạy không cần kho; không đọc được kho vì mất mạng cũng coi như chưa đăng nhập), đã đăng nhập mà vai
không có `danh_muc` (NV quầy, thủ kho, kế toán) thì bị từ chối. Các phần mới (Cân & thông số, Phím tắt, Nhật ký cân — từ 2.11 là
mục gập của thẻ Thiết lập cân) chỉ hiện cho quản lý, chủ (hoặc khi chưa đăng nhập).

### Thử bản 2.2 ở quán (theo thứ tự — dừng ở bước nào hỏng thì dùng USB như 2.1)

Trước khi thử: **đóng TM-xA** trên mọi máy; quầy vắng; có sẵn USB và file lưu từ cân ra USB gần nhất. Từ 2.11 các bước dưới
đây nói theo năm thẻ mới (bảng thẻ cũ → chỗ mới: mục "Bản 2.11").

1. **Chỉ đọc:** thẻ Thiết lập cân → mục Cân & thông số → **Đọc thông tin cân**. Đúng khi hiện mã máy `0023F019CFCA`, loại máy
   `TM-xA UA006 V3.14E8` và giờ cân (chương trình nhớ mã máy này; xoá qua WiFi cần bước này). Không được: ghi lại câu báo
   nguyên văn (cổng 33581 có mở không — Spec166 = 33581, Spec43 = 1).
2. **Chỉ đọc:** **Đọc giờ cân** — so với màn hình cân (bấm **Time**).
3. **Chỉ đọc (cân), thay file gốc (máy tính):** **Đọc dữ liệu từ cân qua WiFi** — số hàng ở ô "Trên cân" khớp; thẻ Cân →
   mục Tất cả hàng đúng tên, giá. Không ghi gì xuống cân.
4. **Chỉ đọc:** thẻ Thiết lập cân → mục Nhật ký cân → **Đọc qua WiFi (thử)** — so vài dòng với tem đã in hôm nay.
5. **Ghi, đổi lại được:** **Chỉnh giờ cân theo giờ Việt Nam** (trước 2.9.2: "theo máy tính") — xem trang báo đường nào (33581: cân báo lại giờ; 33571: chưa
   xác nhận), rồi bấm **Time** trên cân.
6. **Ghi, đổi lại được:** đổi một thông số nhẹ (ví dụ Độ đậm khi in tem 9 → 10), gửi, in thử một tem; đổi lại.
7. **Ghi:** đổi một phím ít dùng ở tầng Shift, gửi, bấm thử trên cân; đổi lại.
8. **HSD, với một PLU thử** (CAN-TMA §13 — số PLU và mã cân không món thật nào dùng; **không** dùng thẻ Cân (gửi giá từ kho) cho
   việc này): trên cân đặt PLU thử PS-UD = 1, PC-UD = 3 (sửa nhanh `F-Prog` + `PLU`), hoặc bằng file USB. In một tem: HSD =
   hôm nay + 3, đúng kiểu ngày của cân (Spec104).
9. **Ghi:** thẻ Thiết lập cân → mục Mẫu tem → **Chỉ in HSD khi hàng có hạn dùng** (ô Hạn dùng và chữ "HSD" sang "chỉ khi có HSD") → gửi → in
   PLU thử (có HSD) và một món thật (không HSD): món thật không còn chữ "HSD" lẻ loi.
10. **Rủi ro nhất, làm sau cùng:** khi có hàng "còn nằm lại", **Xoá hẳn qua WiFi (thử)** (cần bước 1 trước). Chương trình
    kiểm danh sách trên cân trước khi xoá, đọc lại để so; lệch hay hỏng thì nạp USB ngay (khung đỏ có nút **Lưu file để nạp USB**).
11. **Ngoài giờ bán, sau các bước trên:** mở thẻ **Cân** (gửi giá từ kho) lần đầu với bản 2.2 — xem các dòng "Sửa" trước khi bấm Gửi:
    lần đầu này bật in HSD (số ngày còn lại của lô) cho các món có lô / hạn dùng, và tắt HSD của mã giảm giá. Để sẵn file USB
    lưu từ cân trước khi thử. Gửi xong in một tem món có lô: HSD trên tem phải đúng hạn của lô (thẻ Quầy / Tồn kho). Hôm sau
    (chưa gửi): ô Cân có khung đỏ; gửi (hay tự gửi) → số ngày giảm 1, HSD trên tem vẫn đúng hạn của lô.

Ghi lại bước nào được / không được (và câu báo nguyên văn) để sửa `CAN-TMA.md` mục "đã thử / chưa thử".

## Bản 2.20.1 — sửa: cổng COM báo bận ngay sau khi đọc cân

Thấy ở quán 09/12/2026: Beeftown Đồng bộ cân 2.20.0 đọc được cân qua dây (Prolific PL2303GT, COM9), sang bước gửi thì báo
"Cổng COM9 đang bị chương trình khác dùng", bấm lại lần nào cũng vậy. Không có chương trình nào khác mở cổng: chính chương
trình vừa đóng cổng sau bước đọc, Windows còn giữ cổng chừng 0,4 giây nữa, mà bước gửi đã mở lại sau chừng 0,25 giây.
Thử lại đúng nhịp đó trên COM9 thật (chỉ mở / đóng cổng, không gửi byte nào): 3 / 3 lần bận. Lần lỗi chưa ghi gì xuống cân.

Từ 2.20.1 (`src/day-rs232.ts`, mục "Windows thả cổng COM chậm"):

- Mỗi cổng COM nhớ lần mở gần nhất của chương trình; mở cổng lần sau thì **chờ lần trước thả hẳn cổng** (tối đa 5 giây).
- Windows vẫn báo cổng bận thì **thử lại** mỗi 0,25 giây, chừng 3 giây, rồi mới báo "đang bị chương trình khác dùng".
  Bận lúc mở cổng là chưa gửi byte nào, nên thử lại không gửi chồng.
- Áp cho mọi việc qua dây của cả hai chương trình: Beeftown Đồng bộ cân (đọc → gửi → đọc lại) và Beeftown Cân khi dùng dây
  làm đường chính (gửi rồi đọc lại để kiểm, Kiểm tra dây). Đường WiFi không đổi.

Kiểm thử: `test/thu-day-chinh.ts` 6m5 và `test/thu-mot-nut.ts` 6n6 dùng cầu nối giả là tiến trình thật giữ "cổng" bằng
file khoá như Windows (đóng xong còn giữ thêm một lúc). Cách mở của 2.20.0 báo bận đúng như ở quán; 2.20.1 thì xong.

**Thử ở quán (2.20.1):** cắm dây, trên cân bấm `Prog → 4 → 3`, mở Beeftown Đồng bộ cân 2.20.1, bấm **Đồng bộ cân**. Phải ra
"Xong: đã gửi …, cân đọc lại khớp kho" hay "Cân đã khớp kho". Rồi gọi thử một hàng vừa gửi trên cân, in một tem.

## Bản 2.20 — cân hiện và in khối lượng theo gam

Khánh 04/12/2026: "thay vì là 0.12 kí thành 12x gram", cả trên màn cân lẫn trên tem. Cân TM-A có thông số 212 "System
Weight Unit" (3 kg mặc định, 4 gam — `dac-ta/spec-wizard.md`); trước bản này Beeftown Cân không sửa được, và đổi riêng 212 sẽ
làm sai mã vạch, giá đơn vị 1 và bì khay.

- **Cân & thông số → Khối lượng (kg hay gam) → Đơn vị khối lượng** (thông số 212, mới sửa được): Kg (mặc định) / **Gam**.
  Chọn Gam thì trang đổi luôn **Số lẻ khối lượng** (201), **Số lẻ bì** (200) và **Số lẻ trọng lượng trong mã vạch** (208,
  nhóm Mã vạch — trước chỉ xem) về **0**; chọn Kg thì về 3 (`thong-so.ts` `LuaChon.kem`). Sửa lại được trước khi gửi.
- **Gửi 212 riêng trước** (`nghiep-vu.ts` `suaThongSo`): đọc lại thấy cân nhận 212 mới gửi 200 / 201 / 208. Gửi chung một khối
  mà cân chặn 212 (thông số ẩn 241) nhưng nhận số lẻ 0 thì cân vẫn kg mà bỏ số lẻ: 0,120 kg in 0, mã vạch `00000`, FABi
  0 đ. Cân chặn 212 → báo "cân CHƯA nhận", không gửi số lẻ, không ghi nhận. Không đọc lại được cân (chỉ gửi được qua 33571)
  → cũng dừng: không biết cân theo đơn vị nào. Vì vậy đổi kg ↔ gam **không đi bằng USB** (`taoFileUsbGoc` từ chối).
- **Chỉ đổi sang gam khi an toàn** (`kiemDoiSangGam`): cân để giá theo 100 g (211 = 8, như quán) và không còn hàng nào đơn
  vị 1 có giá — dòng giữ nguyên (hàng kho thiếu giá, hàng ngoài kho) chép từ cân y nguyên, mà dưới gam đơn vị 1 là giá cho
  1 g (đắt gấp 1000 lần). Dòng trống giá 0 không sao.
- **Mã vạch:** cân ghi khối lượng theo đơn vị đang hiện × 10^208 (`dac-ta/barcode-keys.md`; sách hãng khuyên 208 = 201).
  Kg: 0,120 × 1000 = `00120`; gam: 120 × 1 = `00120` — FABi đọc 0,120 kg như cũ. Đây là suy ra từ tài liệu hãng: thử một tem
  trước khi bán.
- **Dòng PLU:** đơn vị 1 là "đơn vị cân của hệ thống", nên dưới 212 = 4 nó thành gam (giá cho 1 g). Cân để gam thì Beeftown
  Cân không bao giờ ghi đơn vị 1: hàng cân ký ghi 8 (giá 100 g — như cân của quán, dòng PLU không đổi gì) hay 3 (kg, giá/kg)
  nếu giá theo kg; hàng thử của Chẩn đoán WiFi cũng ghi 3 (`can-tma.ts` `donViCanKy`, `DON_VI_KG`). Đọc file: dòng đơn vị 1
  dưới gam có giá × 1000 (đồng / kg).
- **Bì khay:** cột 7 theo đơn vị của hệ thống, nên dưới gam ghi `20,0` (20 g) thay `2,2` (`biVaoFileGam`, `biTuFileGam`).
  Bì ghi theo đơn vị cũ (`biSaiDonVi`: dưới gam cột 7 có số lẻ như `2,2` = 0,02 g; dưới kg bì quá 9.999 g như `20,0` = 20 kg)
  thì **tự gửi cũng ghi lại** (`ganBiKhay`) — khác 2.18 (tự gửi không đổi bì): không thì cân không trừ khay, hay trừ 20 kg.
  Bấm **Gửi xuống cân** ngay sau khi đổi vẫn là cách nhanh nhất. Không phân biệt được: bì kg tròn ký (`1,0`), bì gam dưới 10 g.
- **Mẫu tem Beeftown:** nhãn **"Khối lượng (g)"** (`NHAN_KHOI_LUONG_G`); tem đã theo mẫu mà đổi 212 thì nút Xếp tem theo
  mẫu Beeftown hiện lại. Tem mẫu trên trang vẽ khối lượng 215 / g. Sửa kèm: tem mẫu khi giá theo 100 g tính thành tiền thiếu
  10 lần (chỉ trên trang, tem thật không sai) — nhân 10 chỉ khi giá hàng mẫu là giá 100 g (`hangMau.gia100g`).
- **Nhật ký bán** (`bao-cao-can.ts`): dòng bán đơn vị 1 dưới gam là gam (× 0,001 kg), đơn giá × 1000; đơn vị 3, 4, 8 như cũ.
  Kho vẫn nhận kg.
- **Hoá đơn FABi vẫn in kg** (0,12): đó là đơn vị của món trên FABi, cân không đổi được. Muốn hoá đơn in gam phải cho món FABi
  bán theo gam và kho đọc số lượng FABi theo gam (migration 0104 đang coi là kg) — việc riêng, chưa làm.
- **Trang Đồng bộ cân trên web:** file không có phần thông số (TMS — ví dụ file xuất từ TM-xA chỉ có PLU) thì coi là kg và
  ghi đơn vị 1; cân để gam thì dùng file lưu đủ từ cân (có TMS 212).

**Chưa thử trên cân thật:** cân có nhận 212 = 4 không (thông số ẩn 241 "Weight Unit Allowed" của hãng có thể khoá — gửi xong
đọc lại vẫn là kg thì trang báo cân chưa nhận, không gửi số lẻ); mã vạch dưới gam đúng với 208 = 0 hay phải để 3; cột 7 (bì) cân đọc theo gam
hay vẫn theo kg; nhật ký bán ghi đơn vị nào; màn hình hiện bì `-20` hay `-20.000`.

**Thử ở quán (2.20)** — lúc vắng khách (nối dây thì cân ở Prog → 4 → 3 khi gửi). Sau khi bấm **Cập nhật**, đăng nhập quản lý
hoặc chủ:
1. Thẻ **Thiết lập cân** → **Cân & thông số** → nhóm **Khối lượng (kg hay gam)** → **Đơn vị khối lượng** chọn **Gam**. Ba dòng
   201, 200, 208 tự đổi về 0. Bấm **Gửi thông số đã đổi xuống cân**, chờ "Cân đã nhận". Báo cân chưa nhận: dừng, để kg.
2. **Mẫu tem** → **Xếp tem theo mẫu Beeftown** (nhãn "Khối lượng (g)") → **Gửi tem xuống cân**.
3. Thẻ **Cân** → **Xem lại thay đổi từ kho**: mọi hàng "Sửa", cột Bì "20 g (trước: 0 g)" → **Gửi xuống cân**.
4. Trên cân gọi một món, đặt **khay rỗng**: màn hiện **-20** (bì trừ đúng). Hiện 0, hay -20000 → bước 7.
5. Cho thịt vào khay (ví dụ 120 g), in một tem: tem ghi khối lượng **120**, nhãn "Khối lượng (g)", thành tiền như trước khi đổi
   (giá 100 g × 1,2).
6. Quét tem ở quầy: FABi ra **đúng món, 0,120 kg, đúng tiền**. FABi ra 120 kg hay 0 kg → **Số lẻ trọng lượng trong mã vạch**
   (nhóm Mã vạch) chọn 3, gửi, in, quét lại; vẫn sai → bước 7.
7. Quay lại kg: **Đơn vị khối lượng** → **Kg** (201, 200, 208 tự về 3) → gửi; thẻ Cân → **Gửi xuống cân** (bì về `2,2`);
   **Xếp tem theo mẫu Beeftown** → gửi tem. Chụp màn hình cân, tem và FABi gửi Claude.
## Bản 2.19 — Beeftown Đồng bộ cân: chương trình một nút

Khánh 08/12/2026: muốn một chương trình "siêu đơn giản" để đưa cho người khác — cắm dây RS232, bấm một nút là cân khớp kho,
"có ít điều chỉnh hơn để họ khỏi rối". Beeftown Cân giữ nguyên; đây là file thứ hai, **`BeeftownDongBoCan.exe`**
(`src/mot-nut.ts`, `src/may-chu-mot-nut.ts`, `src/mot-nut.html`), đóng gói cùng lượt, cùng số phiên bản.

Màn hình chỉ có: đăng nhập kho (một lần, máy nhớ), ba bước (cắm dây; trên cân bấm `Prog → 4 → 3`; bấm nút) và nút
**Đồng bộ cân**. Không thẻ, không cài đặt, không tem, không thông số. Mọi vai kho bấm được (như tự gửi: giá chỉ theo kho).

Một lần bấm (`UngDung.dongBoMotNut`, chừng 1 phút):
1. **Đọc kho** trước. Mất mạng thì dừng ngay: "Không đọc được kho Beeftown… Chưa đụng tới cân."
2. **Tìm dây**: hỏi Windows các cổng COM, bỏ Bluetooth / modem / hồng ngoại, thử cổng dây USB (CH340, Prolific, FTDI…) trước,
   cổng lần trước tìm được trước nữa; 9600 bit/giây. Không khoá theo mã máy cân (cắm sang cân khác vẫn được).
3. **Đọc cả cân** qua dây (như "Đọc cân" của Beeftown Cân) — kế hoạch theo đúng cân lúc này, không theo lần gửi trước, nên giá
   ai đó sửa trên bàn phím cân cũng được sửa lại. File cân lưu ở `%APPDATA%\BeeftownDongBoCan\du-lieu` (không ở Tài liệu, không
   đụng thư mục của Beeftown Cân).
4. **Gửi** hàng thêm / sửa (giá, tên, HSD theo lô, bật / tắt in HSD theo kho; bì khay đang trên cân giữ nguyên như tự gửi),
   rồi **đọc lại** — chỉ báo "Xong"
   khi cân đọc lại khớp kho. Đã khớp thì không gửi gì. Hàng trên cân không có trong kho: để nguyên, kể tên ra. Hàng kho
   không đưa lên cân được (chưa có giá; giá quá 999.999 đ/kg khi cân chưa đặt giá theo 100 g; mã cân dài quá…): kể tên kèm lý
   do, khung vàng, không bao giờ báo xanh "đã khớp".

Câu lỗi ngắn, có nút "Chi tiết" cho người làm: chưa thấy dây, cân không trả lời (chưa vào `Prog → 4 → 3`), cổng đang bị chương
trình khác dùng (Beeftown Cân, phần mềm hãng), cân thôi nghe giữa chừng, đọc lại thấy cân chưa nhận (bấm lại), chưa đọc lại
được (bấm lại để kiểm). Đóng cửa sổ giữa lúc đồng bộ: chương trình chờ xong mới tắt. Không tự cập nhật — bản mới thì chép
`.exe` mới đè lên.

**Chưa thử trên cân thật:** cả đường đọc cả cân và ghi PLU qua cầu nối dây (PowerShell ↔ cổng COM) của chương trình này; tìm
cổng tự động trên máy quầy (tên cổng của dây USB RS232 của quán); thời gian một lần bấm. Kiểm thử chỉ chạy với cân giả trên
`127.0.0.1` (`test/thu-mot-nut.ts`).

**Thử ở quán (2.19)** — lúc vắng khách, đóng Beeftown Cân trước (nó giữ cổng COM):
1. Tải `BeeftownDongBoCan-2.19.0.zip` ở Releases, giải nén, nháy đúp `BeeftownDongBoCan.exe`; đăng nhập kho.
2. Cắm dây RS232 vào cân và máy tính. Trên cân bấm `Prog` → `4` → `3` (màn chờ dây).
3. Bấm **Đồng bộ cân**, chờ. Đúng: "Xong: đã gửi …, cân đọc lại khớp kho" (hay "Cân đã khớp kho"). Chụp màn hình kết quả.
4. Bấm **Sale** trên cân, gọi một hàng vừa đổi giá, in một tem xem giá / tên / HSD.
5. Bấm **Đồng bộ cân** lần nữa: phải ra "Cân đã khớp kho, không cần gửi gì".
6. Hỏng: bấm **Chi tiết**, chụp cả câu lỗi và phần chi tiết gửi Claude. Cân vẫn bán được như cũ (chương trình không xoá hàng).

## Bản 2.18 — bì khay đặt sẵn: cân tự trừ khay, tem chỉ còn thịt

Khánh 04/12/2026: muốn cân tự trừ khay 20 g, để khối lượng trên tem (mã vạch `2XCCCCCWWWWWK`) là thịt. FABi tính tiền và
iPOS trừ kho theo khối lượng trên tem, nên khay phải trừ ở cân — không bao giờ trừ ở kho (màn "Quét nhãn vào tồn" cố ý không có ô bì).
Trước bản này nhân viên chỉ có phím Tare (giữ 4 giây để khoá bì — theo sách hãng, chưa thử).

- Cột 7 của dòng PLU ("Tare", PLU.06 trên cân) là bì đặt sẵn, kg, 0–9,999. Trước bản này luôn là `0,0`. Giờ mọi hàng gửi
  từ kho mang bì khay (`web/src/lib/kho/can-tma.ts` `COT_BI`, `biVaoFile`): ghi như phần mềm hãng — 20 g = 0,020 kg → `2,2`.
- **Thẻ Cân → Xem lại thay đổi từ kho → Bì khay** (quản lý, chủ): mặc định cả quán (**20 g** khi chưa cài) và bì riêng
  từng món (để trống = theo mặc định; ô mã và mã giảm của món theo bì của món). Lưu ở máy quầy:
  `Tài liệu › Beeftown Can › bi-khay.json` — bấm Cập nhật chỉ thay file `.exe` nên không mất.
- Xem trước có cột **Bì** (kèm "trước: …" khi đổi) và khung vàng khi bì đổi. Mục Tất cả hàng có cột Bì (đang ghi trên
  cân) và ghi "bì khay cài" khi khác.
- **Đổi giá, tên, HSD giữ bì:** dòng đã có trên cân chép cột 7 từ dòng gốc; chỉ ghi lại khi bì cài khác bì trên cân.
- **Tự gửi không đổi bì** (như bật / tắt HSD): hàng mà bì trên cân khác cài đặt thì tự gửi giữ nguyên bì, vẫn gửi giá / tên /
  HSD; ô Cân nhắc "Bì khay của N hàng khác cài đặt…". Bì chỉ xuống cân khi quản lý bấm **Gửi xuống cân**. Hàng mới khi trên
  cân chưa hàng nào có bì: tự gửi đưa lên bì 0, lần Gửi tay sau mang bì.
- Gửi xong đọc lại cân **so cả bì** (theo gam: `2,2` và `20,3` cùng 20 g) — cân bỏ qua cột 7 thì báo "cân chưa nhận", không
  ghi nhận.
- Dòng có cờ trọng lượng cố định / bì theo % (cột 65, cờ 2 / 4) thì cột 7 không phải bì khay: không ghi, kèm cảnh báo.
- Màn Đồng bộ cân của web (file USB) không biết bì khay: giữ nguyên cột 7 của hàng đã có, hàng mới bì 0.
- **Cân & thông số → Bì (trừ khay) → Bì đặt sẵn của hàng** (thông số 68, mới xem / sửa được): 0 = chỉ bì tay — cân bỏ qua
  bì đặt sẵn. Mặc định của hãng 1 = bì tay trước. Giá trị trên cân của quán: chưa biết.

**Chưa thử trên cân thật:** cân có trừ bì đặt sẵn khi gọi hàng không (thông số 68 của quán), màn hiện `-0.020` hay `0.000` với
khay rỗng, bì có bị làm tròn theo bước cân không (bì 22 g thành 20 g → đọc lại báo lệch), bấm Tare tay khi đã có bì đặt sẵn
thì ra sao (thông số 227 "Tare Update" mặc định của hãng là cấm đổi bì — có thể báo `E1.35`).

**Thử ở quán (2.18)** — lúc vắng khách. Sau khi bấm **Cập nhật**, đăng nhập quản lý hoặc chủ:
1. Thẻ **Cân** → **Xem lại thay đổi từ kho**: mọi hàng hiện "Sửa", cột Bì "20 g (trước: 0 g)". Chưa bấm Gửi.
2. Mở **Bì khay**, đặt bì riêng cho món thử nếu cần, **Lưu bì khay**. Bấm **Gửi xuống cân**; chờ "Cân đã nhận".
3. Trên cân gọi một hàng vừa gửi, đặt **khay rỗng** lên cân: ô khối lượng hiện khoảng **-0.020** (hay **0.000**), đèn NET sáng.
   Hiện **0.020**: cân chưa trừ — xem **Cân & thông số → Bì đặt sẵn của hàng**; "Chỉ bì tay" thì chọn "Bì tay trước", gửi, thử lại.
4. Cho thịt vào khay (ví dụ thịt 0,500 kg + khay): cân hiện **0.500**, in một tem: khối lượng trên tem và trong mã vạch là
   **0.500** (chỉ thịt), thành tiền đúng giá × 0,5. Quét tem ở quầy: FABi tính đúng khối lượng đó.
5. Sai (tem vẫn tính cả khay, hay trừ hai lần): **Bì khay** → mặc định **0** → Lưu → **Gửi xuống cân** (trả cột 7 về 0), chụp
   màn hình cân và tem gửi Claude.

## Bản 2.17 — giá trên cân theo 100 g

Khánh 02/11/2026: "tôi cần giá theo 100 gram, chứ nếu giá theo kg thì lỡ trên 1tr/kí thì sao" — ô đơn giá của cân có 6 chữ
số, giá/kg tối đa 999.999 đ; món đắt hơn trước đây không lên cân được.

- **Cân & thông số → Giá và số lẻ → Đơn vị của đơn giá** (thông số 211, mới sửa được): Theo kg (mặc định) / **Theo 100 g**.
- Cân để 211 = 8: mọi lần **Gửi giá xuống cân** (và trang Đồng bộ cân của kho) ghi dòng hàng cân ký với đơn vị 8 ("100 g"
  trong danh mục đơn vị của hãng) và **giá 100 g = giá/kg ÷ 10** (`web/src/lib/kho/can-tma.ts`, `DON_VI_100G`). Giá/kg đưa
  lên được tới **9.999.990 đ**; giá không chia hết cho 10 làm tròn tới đồng / 100 g, kèm cảnh báo. Đổi đơn vị thì luôn ghi lại
  cả giá (không bao giờ để giá/kg cũ dưới đơn vị 100 g — tem sẽ sai gấp 10). Quay lại Theo kg: lần gửi giá sau ghi lại về
  đơn vị 1, giá/kg.
- Kho, FABi, trang web vẫn giữ giá/kg; mã vạch trên tem mang khối lượng nên máy quầy, FABi tính tiền như cũ. Xem trước, Tất
  cả hàng vẫn hiện giá/kg (dòng đơn vị 8 đọc ra × 10).
- **Mẫu tem Beeftown** theo cân: giá theo 100 g thì nhãn đơn giá là **"Giá (đ/100g)"** (`NHAN_DON_GIA_100G` — "Đơn giá
  (đ/100g)" dài quá ô). Tem đã xếp theo mẫu mà đổi 211 thì nút Xếp tem theo mẫu Beeftown hiện lại.
- Nhật ký bán (`bao-cao-can.ts`): đơn giá hàng cân ký quy về đồng / kg (`donGiaKg`); dòng bán ghi đơn vị 8 hay kg kèm giá
  100 g đều gắn đúng mã cân.
- Trang bán lẻ (/noi-bo): câu "cân chỉ nhận tối đa 999.999 đ/kg" chỉ thêm cách đặt giá theo 100 g.

**Thử ở quán (2.17)** — chưa thử trên cân thật; thử lúc vắng khách. Sau khi bấm **Cập nhật**, đăng nhập quản lý hoặc chủ:
1. Thẻ **Thiết lập cân** → **Cân & thông số** → nhóm **Giá và số lẻ** → **Đơn vị của đơn giá** chọn **Theo 100 g** → gửi.
2. Thẻ **Cân** → **Gửi giá xuống cân** (mọi hàng cân ký đổi sang giá 100 g).
3. **Mẫu tem** → **Xếp tem theo mẫu Beeftown** → **Gửi tem xuống cân** (nhãn "Giá (đ/100g)").
4. Cân thử một món (ví dụ 845.000 đ/kg, 0,55 kg): màn hình cân và tem hiện đơn giá **84.500**, thành tiền **464.750** —
   như trước khi đổi. Quét mã vạch ở quầy: FABi tính đúng tiền.
5. Sai (màn hình hiện 845.000, hay thành tiền gấp / chia 10): làm lại bước 1 với **Theo kg**, bước 2, bước 3 — chụp màn hình
   cân và tem gửi Claude.

## Bản 2.16 — gửi tem theo mẫu Beeftown thì tự tắt đơn vị sau số

Khánh in thử 02/11/2026 sau bản 2.15: bố cục bản 3 đã lên cân (nạp file mẫu bản 3), nhưng số vẫn in "0.55kg", "600.000VND/kg",
"330.000VND" — chưa đổi ba thông số 185 / 186 / 187 ở mục Cân & thông số (bước riêng, dễ quên). Bấm "Xếp tem theo mẫu Beeftown" thì
không có gì đổi (tem đã đúng mẫu) nên nút **Gửi tem xuống cân** tắt — trông như "gửi không được".

- **Gửi tem theo mẫu Beeftown tự tắt đơn vị:** sơ đồ xếp bằng nút "Xếp tem theo mẫu Beeftown" mà cân còn in đơn vị (`donViDangIn`,
  `thong-so.ts`) → gửi tem xong, trang gửi luôn các thông số đang bật = 0 qua đường gửi thông số có sẵn (đọc lại để kiểm). Câu báo nói
  riêng từng phần: tem đã nhận; "Cân đã thôi in "kg", "VND/kg", "VND" sau số" hay "Chưa tắt được …" (khung đỏ, kèm lỗi, chỉ nút thử lại).
- **Tem đã đúng mẫu mà cân còn in đơn vị:** khung mẫu Beeftown nói không cần gửi lại tem (nút Gửi chỉ sáng khi sơ đồ có thay đổi) và có
  nút **Tắt đơn vị in sau số** — gửi ngay, đọc lại để kiểm.
- Nạp file mẫu không tự tắt đơn vị (mẫu khác có thể muốn in đơn vị); nạp file mẫu Beeftown xong thì khung trên hiện nút tắt.

**Thử ở quán (2.16)** — sau khi bấm **Cập nhật**, đăng nhập quản lý hoặc chủ:
1. Thẻ **Thiết lập cân** → **Mẫu tem**: khung mẫu Beeftown nói "Tem trên cân đã đúng mẫu tem Beeftown — không cần gửi lại tem" và cân
   còn in "kg", "VND/kg", "VND" → bấm **Tắt đơn vị in sau số**.
2. Chờ câu "Cân đã nhận lệnh thôi in …" (khung vàng "chưa kiểm được" thì vẫn in thử ở bước 3).
3. Cân thử một món, in một tem: "0.55", "600.000", "330.000" — không còn "kg", "VND". Còn đơn vị: tắt bật lại cân rồi in lại; vẫn còn
   thì chụp khung báo ở bước 2 gửi Claude.

## Bản 2.15 — tem không lặp đơn vị, số to hơn (mẫu tem Beeftown bản 3)

Khánh in thử tem bản 2 ở quán (02/11/2026): logo in rõ, nhưng số in kèm đơn vị trùng với nhãn — "0.14kg" dưới "Khối lượng (kg)",
"600.000VND/kg" dưới "Đơn giá (đ/kg)", "84.000VND" dưới "Thành tiền (đ)". Đơn vị đó do cân tự in (thông số 185 / 186 / 187 = 1,
trình cài đặt của hãng bật sẵn cho Việt Nam).

- **Cân & thông số → In tem** có thêm ba mục sửa được: **In "kg" sau khối lượng** (185), **In đơn vị sau đơn giá** (186), **In đơn
  vị sau thành tiền** (187) — chọn **Không in** cho mẫu tem Beeftown. Gửi như mọi thông số (đọc lại để kiểm).
- **Mẫu tem Beeftown bản 3** (nút "Xếp tem theo mẫu Beeftown", `MAU_BEEFTOWN`): theo tem Khánh in thử — Khối lượng · Đơn giá ·
  Thành tiền một hàng, Ngày đóng gói · Hạn sử dụng hàng dưới, **năm số đều cỡ 4** (cao gấp đôi); bỏ đường kẻ (cần chỗ cho số to).
  Tem xếp theo bản 2 bấm lại thì đổi theo; ô đường kẻ bị tắt (bật lại được). Cùng mẫu này cũng có dạng file
  (`mau-tem-beeftown-ban-3.json`, gửi Khánh 02/11/2026) để nạp bằng nút Nạp mẫu tem từ file của 2.14.

**Thử ở quán (2.15)** — sau khi bấm **Cập nhật**, đăng nhập quản lý hoặc chủ:
1. Thẻ **Thiết lập cân** → **Cân & thông số** → nhóm **In tem**: ba mục "In … sau …" chọn **Không in** → gửi.
2. **Mẫu tem** → **Xếp tem theo mẫu Beeftown** (hoặc Nạp mẫu tem từ file bản 3) → **Gửi tem xuống cân**.
3. Cân thử một món, in một tem: khối lượng "0.14", đơn giá "600.000", thành tiền "84.000" — không còn "kg", "VND"; năm số cùng cỡ.
4. Hàng theo gói (nếu có): nhãn "Số lượng", "Đơn giá" đúng; số không lặp đơn vị.

## Bản 2.14 — nạp mẫu tem từ file, tải mẫu tem đang dùng ra file

Khánh muốn 02/11/2026: thiết kế tem ở ngoài (trò chuyện với Claude) rồi đưa thẳng vào cân, không phải chờ bản mới. Thẻ
**Thiết lập cân → Mẫu tem** có thêm hai nút:

- **Nạp mẫu tem từ file…** — chọn file mẫu tem (`.json`). Chương trình kiểm file (sai thì nói đúng ô nào, sai gì), rồi đổ vào
  sơ đồ như nút mẫu Beeftown: ô đã có cùng loại (ô chữ: cùng chữ) được dời / đổi cỡ, chưa có thì thêm, ô khác bị tắt (bật lại
  được). **Chưa gửi** — xem sơ đồ rồi bấm Gửi tem xuống cân, hoặc Bỏ thay đổi. Chữ dài hơn ô, ô ra ngoài mép: cảnh báo, không
  chặn. File làm cho cỡ tem khác (ví dụ 60 × 40 mm) thì không nạp.
- **Tải mẫu tem đang dùng (.json)** — tem đang có trên cân (chưa tính thay đổi chưa gửi trên sơ đồ) thành file mẫu, kèm phần
  `ghiChu` giải thích đơn vị và các mã — đưa file này cho Claude là đủ để thiết kế lại. Ô không viết được bằng file mẫu (Phân vùng,
  khung viền, hình khác logo…) liệt kê ở `khongXuatDuoc`.

Định dạng file: `CAN-TMA.md` §5.13. Nút "Xếp tem theo mẫu Beeftown" chính là một file mẫu viết sẵn trong mã (`MAU_BEEFTOWN`,
`src/tem.ts`) — cùng một cách áp (`apMauTem`). Nạp file không ghi gì xuống cân, không đổi file gốc. Logo: file chỉ đặt **chỗ** ô
`logo`; hình logo là logo Beeftown có sẵn (đổi hình logo vẫn cần bản mới). Không thêm migration.

**Nhờ Claude thiết kế tem** (không cần mở repo): bấm Tải mẫu tem đang dùng → gửi file `mau-tem-so-28.json` cho Claude kèm ảnh mẫu
hay lời tả → Claude trả file `.json` mới và ảnh xem trước → ở máy quầy bấm Nạp mẫu tem từ file → xem sơ đồ → Gửi tem xuống cân → in thử.

**Thử ở quán (2.14)** — sau khi bấm **Cập nhật**, đăng nhập quản lý hoặc chủ, thẻ **Thiết lập cân** → mở **Mẫu tem**:
1. Bấm **Tải mẫu tem đang dùng (.json)**: máy tải về `mau-tem-so-28.json`. Mở bằng Notepad: thấy các ô và phần `ghiChu`.
2. Bấm **Nạp mẫu tem từ file…**, chọn đúng file vừa tải: báo "Tem đang đúng như mẫu … — không có gì đổi".
3. Mở file bằng Notepad, sửa chữ của một ô `"chu"` (ví dụ tên công ty), lưu, nạp lại: sơ đồ đổi đúng chữ đó, "chưa gửi". Bấm
   **Bỏ thay đổi** (hoặc Gửi rồi in thử một tem nếu muốn giữ).
4. Nạp một file không phải mẫu tem (ảnh, file trống): báo lỗi rõ, sơ đồ không đổi.

## Bản 2.13 — logo trên tem; mẫu tem Beeftown bản 2

Khánh chọn 02/11/2026 (bộ 2 trong các ảnh mẫu): nút **Xếp tem theo mẫu Beeftown** (thẻ Thiết lập cân → Mẫu tem) nay xếp theo
bản 2:

| Đổi | Bản 2.12 | Bản 2.13 |
|---|---|---|
| Góc trên phải | chữ BEEFTOWN cỡ 5 | **logo phụ** của bộ nhận diện (chữ BEEFTOWN có đầu bò), 23 × 3,25 mm, đen trắng |
| Ngày đóng gói, hạn sử dụng | cỡ 1 | cỡ 4 (cao gấp đôi) — cao bằng thành tiền, ba số to thẳng một hàng |
| Cuối tem | tên công ty + "Tầng 3, 63 Hồ Tùng Mậu" | chỉ tên công ty (bỏ địa chỉ) |

- Tem đã xếp theo 2.12: bấm lại nút là chuyển sang bản 2. Chữ BEEFTOWN và dòng địa chỉ được **tắt** (nhớ trong `tem-da-tat.json`,
  bật lại được ở danh sách ô).
- **Logo** (ô Hình, loại 6, hình số 1): mỗi lần gửi tem có ô này, chương trình gửi kèm hình logo — khối `DWL BMP` đi trước khối
  mẫu tem qua cổng hai chiều; file nạp USB và đường lui 33571 có phần BMP trước phần LAB. Logo cũng thêm được bằng tay: danh
  sách ô → Thêm → **Logo Beeftown**.
- Cân **không cho đọc lại hình**: gửi xong chương trình chỉ kiểm được mẫu tem, câu báo nói rõ "không kiểm được logo — in thử".
- Hình số 1 cũng là logo mà các mẫu phiếu gốc của cân (PF-7, 8, 9 — giấy thường) trỏ tới: nếu quán in phiếu, phiếu cũng có logo.
- Logo đen trắng là `src/logo-tem.ts`, do `scripts/tao-logo-tem.ts` tạo từ `web/public/thuong-hieu/chu-beeftown-den.svg` (Chromium
  vẽ đúng 184 × 26 chấm) — không vẽ lại. SVG đổi thì chạy lại công cụ; `test/thu-tem.ts` so sha256 của SVG.
- Trước 2.13, `CAN-TMA.md` §3.9 ghi BMP là phần không bao giờ gửi ("không cần"). Nay gửi — chỉ dòng hình đúng dạng
  (`giao-thuc.ts` `kiemDongBmp`), chỉ hình số 1, không bao giờ xoá cả phần (`CLR BMP`). **Chưa thử trên cân thật.**

**Thử ở quán (2.13)** — sau khi bấm **Cập nhật**, đăng nhập quản lý hoặc chủ:
1. Thẻ **Thiết lập cân** → mở **Mẫu tem**. Chưa sửa gì, bấm **Lưu file nạp USB** — giữ file đó (tem đang in).
2. Bấm **Xếp tem theo mẫu Beeftown**: sơ đồ có logo ở góc trên phải, hai ô ngày to, không còn dòng địa chỉ.
3. Bấm **Gửi tem xuống cân** → khung xanh "Cân đã nhận mẫu tem", kèm câu "không kiểm được logo — in thử".
4. Cân thử một món, in một tem: **có logo không, có rõ không** (nhất là đầu bò trong chữ O).
5. Có logo: in thêm hàng có / không hạn dùng, hàng theo gói; quét mã vạch bằng máy quét của quầy (FABi ra đúng món, đúng số ký).
6. **Không có logo** (góc trên phải trống): danh sách ô → bỏ chọn **Logo Beeftown**, chọn lại **Chữ "BEEFTOWN"** → Gửi tem
   xuống cân. Báo lại để tìm cách khác (nạp USB file ở bước "Lưu file nạp USB" sau khi xếp mẫu — file có phần BMP).
7. Tem hỏng hẳn: nạp lại file USB ở bước 1.

## Bản 2.12 — mẫu tem Beeftown

Khánh duyệt 02/11/2026, theo mẫu tem thịt siêu thị Khánh gửi: thẻ **Thiết lập cân → Mẫu tem** có khung **Mẫu tem Beeftown**
với nút **Xếp tem theo mẫu Beeftown**. Bấm nút thì sơ đồ đổi theo mẫu nhưng **chưa gửi** — xem lại rồi bấm **Gửi tem xuống cân**
như mọi lần sửa tem (gửi, đọc lại, USB như 2.7). Không có migration; chỉ đổi Beeftown Cân.

Mẫu (tem 58 × 40 mm, 464 × 320 chấm; số đo từng ô ở `O_DU_LIEU_BEEFTOWN` / `O_CHU_BEEFTOWN` của `src/tem.ts`):

| Tầng | Trái → phải |
|---|---|
| Trên cùng | mã vạch · chữ **BEEFTOWN** cỡ 5 (lớn, cao gấp đôi), canh phải, cách mép phải 1,5 mm |
| Tên hàng | cỡ 2, rộng hết tem (25 ký tự — đủ tên có số tảng) |
| Bảng, hàng 1 | **Ngày đóng gói** · **Hạn sử dụng** (chỉ khi hàng có hạn dùng) · **Thành tiền (đ)** — nhãn cỡ 0, ngày cỡ 1, thành tiền cỡ 4 (cao gấp đôi) |
| Bảng, hàng 2 | **Khối lượng (kg)** / **Số lượng** · **Đơn giá (đ/kg)** / **Đơn giá** — nhãn thứ nhất in với hàng cân ký, nhãn thứ hai với hàng đếm cái, cùng một chỗ |
| Dưới cùng | đường kẻ (40 dấu gạch ngang) · **CÔNG TY TNHH SLK GROUP** · **Tầng 3, 63 Hồ Tùng Mậu** (chép từ `PHAP_NHAN.ten`, `DIA_CHI_PHAN.duong` của `web/src/lib/chu.ts`) |

Bốn mép cột: chấm 4 (mã vạch, tên hàng, cột 1), 162, 320 (thành tiền), mép phải 460. Cao mỗi ô bằng đúng dòng chữ của cỡ chữ.

- Ô dữ liệu đã có (tên hàng, trọng lượng, đơn giá, thành tiền, mã vạch, ngày in, hạn dùng) được **dời** — giữ số thứ tự ô; chưa có
  thì thêm. Ô chữ đã có đúng chữ đó ("Ngày đóng gói", "Đơn giá", "BEEFTOWN") cũng dời; ô khác (số PLU, chữ cũ "Trọng Lượng",
  "Thành Tiền", "HSD", ô lạ) được **tắt** và nhớ trong `tem-da-tat.json` như mọi lần tắt ô — bật lại được ở danh sách ô.
- Bấm nút thay mọi thay đổi chưa gửi. Tem đã đúng mẫu thì khung chỉ còn dòng "Tem đang dùng đúng mẫu tem Beeftown." (áp lần hai
  không đổi gì). Tem khác cỡ 58 × 40 mm, mẫu có ô Phân vùng, hết số thứ tự ô / ô chữ: không có nút, dòng nói lý do.
- Ngày in kiểu 02/11/26 không nằm trong mẫu tem: mục **Cân & thông số → Kiểu ngày in**. Để nguyên thì cân in 2026.11.02, vẫn vừa ô.
- Chữ BEEFTOWN là chữ thường cao gấp đôi — cân không có chữ đậm, và Beeftown Cân chưa gửi được ảnh logo xuống cân.
- Cỡ chữ theo bảng của phần mềm hãng (`CO_CHU`); cân in bằng phông của nó nên tem thật có thể khác sơ đồ một chút. Dời ô, đổi
  cỡ chữ, thêm ô, "chỉ in khi hàng có hạn dùng": **chưa thử trên cân thật**.

**Thử ở quán (2.12)** — sau khi bấm **Cập nhật**, đăng nhập quản lý hoặc chủ:
1. Thẻ **Thiết lập cân** → mở **Mẫu tem**. Chưa sửa gì, bấm **Lưu file nạp USB** — giữ file đó (tem cũ), cần thì nạp lại.
2. Bấm **Xếp tem theo mẫu Beeftown**. Đổi "Xem tem với" qua bốn kiểu hàng: sơ đồ giống mẫu Khánh duyệt; dòng dưới nút "… thay đổi
   chưa gửi".
3. Bấm **Gửi tem xuống cân** → khung xanh "Cân đã nhận mẫu tem". Không xanh: làm theo câu trên khung (nạp USB).
4. Cân thử rồi in bốn tem: hàng cân ký có hạn dùng, cân ký không hạn dùng, hàng theo gói (nếu quầy có), một ô mã có số tảng (tên
   dài). So với sơ đồ: chữ không bị cắt, không chồng nhau, thành tiền to nhất.
5. **Quét mã vạch** trên tem mới bằng máy quét của quầy: FABi ra đúng món, đúng số ký. Vạch không sát mép trái như các cột chữ
   thì thu hẹp khung mã vạch vài mm, gửi lại, in và quét lại.
6. Chữ nào to hay nhỏ quá: bấm ô đó, đổi cỡ chữ một bậc, gửi lại. Tem hỏng thì nạp lại file USB ở bước 1.
7. (Tuỳ chọn) **Cân & thông số → Kiểu ngày in** → kiểu ngày / tháng / năm, gửi, in một tem: ngày in 02/11/26.

## Bản 2.11 — gọn còn 5 thẻ

Khánh duyệt 25/10/2026 ("Có thể tinh giản"): mười thẻ của 2.10 gom còn năm — **Quầy · Cân · Giảm giá · Báo cáo · Thiết lập
cân**. Chỉ đổi giao diện: quyền ở máy chủ (gửi tay, xem trước, USB, tem, thông số, báo cáo) không đổi, không có migration,
cách nói với cân (WiFi / dây, tự gửi) không đổi.

| Vai | Thẻ thấy |
|---|---|
| NV quầy, thủ kho | Quầy (cả Tảng & ô mã ở cuối thẻ) |
| Kế toán | Quầy, Báo cáo |
| Quản lý, chủ | Quầy, Cân, Giảm giá, Báo cáo, Thiết lập cân |
| Chưa đăng nhập kho | Cân (khung đăng nhập, Tất cả hàng), Thiết lập cân — như các thẻ 2.10 hiện khi chưa đăng nhập |

Thẻ cũ → chỗ mới. "Dùng", "Thử bản 2.2 ở quán" (ở trên) và mục 2.4 (cuối các mục phiên bản, sau 2.5; còn đang thử) đã nói
theo chỗ mới; các mục "Thử ở quán" của 2.10 trở về 2.5 (ngay dưới mục này) vẫn dùng tên thẻ cũ — tra bảng này:

| Thẻ cũ (tới 2.10) | Từ 2.11 |
|---|---|
| Quầy | thẻ Quầy |
| Tảng & ô mã | thẻ Quầy → mục gập Tảng & ô mã ở cuối thẻ |
| Giảm giá cận date | thẻ Giảm giá (quản lý, chủ; NV quầy thấy mã giảm của lô cận date ngay ở thẻ Quầy) |
| Báo cáo | thẻ Báo cáo |
| Gửi giá từ kho | thẻ Cân, phần trên |
| Tất cả hàng (SKU) | thẻ Cân → mục gập Tất cả hàng |
| Mẫu tem | thẻ Thiết lập cân → mục gập Mẫu tem |
| Cân & thông số | thẻ Thiết lập cân → mục gập Cân & thông số |
| Phím tắt | thẻ Thiết lập cân → mục gập Phím tắt |
| Nhật ký cân | thẻ Thiết lập cân → mục gập Nhật ký cân |

- NV quầy, thủ kho không còn thấy Giảm giá (2.10: chỉ xem) và Tất cả hàng. Máy chủ vẫn trả hai thứ đó cho họ như cũ (quyền không
  đổi) — chỉ trang không hiện.
- Mục gập (`<details>`) chỉ đọc dữ liệu khi mở. Gửi giá (xem trước) và Quầy đọc lại mỗi lần mở thẻ như 2.10. Tảng & ô đọc ngay
  khi mở thẻ Quầy: dòng gập nêu số ô đang dùng và ô có vấn đề (ô cân chưa đổi tên kèm tên món và số ô, ô bán hết chờ trả ô, lệch
  ô); có ô cân chưa đổi tên thì mục tự mở (một lần — gập lại thì dòng gập vẫn nêu); đọc lại mỗi phút cùng thẻ Quầy. Lượt đọc
  lại hỏng (mất mạng, kho không trả lời) thì giữ bảng, dòng gập nói **chưa đọc lại được** kèm giờ của lần đọc cuối.
- Chưa đăng nhập kho: thẻ Cân mở sẵn mục Tất cả hàng (phần Gửi giá chỉ có khung đăng nhập). Phím mũi tên dời ô tem chỉ khi mục
  Mẫu tem đang mở.
- Luật thẻ theo vai nằm một chỗ: `mucDuocThay` trong khối "THẺ THEO VAI" của `src/giao-dien.html` — `test/thu-giao-dien-gon.ts`
  chạy khối đó cho mọi vai × có / chưa có file gốc.
- Kiểm thử trong trình duyệt thật: `test/thu-trinh-duyet.ts` mở trang (dữ liệu giả của `test/xem-giao-dien.ts`) trong Chromium
  cho chưa đăng nhập, NV quầy, thủ kho, kế toán, quản lý, chủ: đúng thẻ, bấm từng thẻ, mở từng mục gập, không lỗi JavaScript;
  thêm lượt đọc lại mỗi phút (đồng hồ giả: gập rồi không tự mở lại, đọc lại hỏng thì báo) và đăng xuất / đăng nhập trên cùng trang.
  CI chạy file này sau `test/thu.ts` ở `kiem-thu.yml` và `dong-goi-can.yml` (cài Chromium như job web).
- Câu báo chỉ tới thẻ cũ đã đổi theo chỗ mới. Riêng câu lỗi "Mở lại thẻ Tem rồi sửa lại." (`src/tem.ts`) giữ nguyên chữ — kiểm
  thử khoá chữ của lỗi cũ. Trang pha lóc: "chưa gán phím tắt (gán ở mục Phím tắt của Beeftown Cân)" — đúng cả máy còn chạy 2.10.
  Câu web của kho cũng theo chỗ mới: cách sửa "Lệch ô" ở Bán hàng iPOS chỉ tới thẻ Quầy → mục Tảng & ô mã; mẹo đổi giá ở
  hướng dẫn kho chỉ tới thẻ Cân → **Gửi xuống cân** (hoặc Tự gửi). `test/thu-giao-dien-gon.ts` quét cả `web/src/lib` và
  `web/src/pages/noi-bo` (vi và en) để câu web mới không chỉ tới thẻ đã bỏ.

**Thử ở quán (2.11)** — sau khi bấm **Cập nhật**; không ghi gì xuống cân ngoài bước 4:
1. Đăng nhập tài khoản NV quầy: chỉ thấy thẻ **Quầy**; cuối thẻ có dòng **Tảng & ô mã — …** (số ô đang dùng, ô có vấn đề). Có ô
   "cân chưa đổi tên" thì mục tự mở.
2. Đăng nhập kế toán: thấy **Quầy**, **Báo cáo**.
3. Đăng nhập quản lý: đủ năm thẻ. Thẻ **Cân** → bảng thay đổi từ kho như "Gửi giá từ kho" cũ; mở **Tất cả hàng** ở dưới. Thẻ
   **Thiết lập cân** → mở lần lượt Mẫu tem, Cân & thông số, Phím tắt, Nhật ký cân: mỗi mục ra dữ liệu như 2.10.
4. Sửa giá một món ít bán trong kho → thẻ Cân → **Gửi xuống cân** như 2.10 (đang dùng dây: trên cân bấm Prog → 4 → 3
   trước, xong bấm Sale): khung xanh "Cân đã nhận". Sửa giá lại như cũ, gửi lần nữa.
5. Chỗ nào khó tìm, chữ nào dễ lẫn (thẻ "Cân" với ô "Cân" ở hàng trên cùng): ghi lại để sửa.

## Bản 2.10 — dây RS232 làm đường chính

WiFi ở quán không ổn (cân bỏ qua cổng 33571 từ 02/10/2026), còn **Kiểm tra dây** chạy được trên cân thật (Khánh thử 19/10/2026:
cân trả lời giờ qua dây). Từ 2.10 chọn được dây làm đường chính: **Cài đặt → Dây RS232 → Dùng dây làm đường chính**.

- Mọi việc đọc / ghi / xoá với cân đi qua dây, cùng giao thức như cổng hai chiều: gửi giá (`DWL PLU`, đọc lại để kiểm), gỡ hàng,
  xoá cả danh sách rồi nạp lại (`CLR PLU`), thông số, chữ cài đặt, phím, mẫu tem, đọc dữ liệu từ cân, nhật ký bán, đọc / chỉnh giờ.
  Không qua WiFi, không lui về cổng 33571, không dò WiFi tìm cân.
- **Cầu nối** (`src/day-rs232.ts` `LENH_CAU_NOI`, `moKetNoiDay`): một PowerShell giữ cổng COM mở suốt một việc (cài như hãng:
  8N1, XOn/XOff, không DTR / RTS) và chuyển byte hai chiều; `giao-thuc.ts` `moKetNoiQuaLuong` nói chuyện trên luồng đó y như
  trên kết nối TCP. Khác đường mạng: không BOM, có `UPL END` sau `MAC` (như hãng trên dây), lần hỏi đầu chỉ chờ 5 giây, chờ gửi
  và chờ hàng rào cộng thời gian đẩy byte qua dây (9600 bit/giây ≈ 1 KB/giây).
- **Cân chỉ nghe dây ở màn hình `Prog → 4 → 3`** (sách V3.04A mục 5.6.3). Mỗi lần gửi / đọc: trên cân vào P43, làm việc trên
  chương trình, xong bấm **Sale** để bán tiếp. Cân không ở P43 → "Cân không trả lời qua dây … chưa gửi gì xuống cân", không ghi
  nhận gì. Lúc mở chương trình không tự hỏi cân qua dây (cân thường đang bán hàng); nút **Kiểm tra kết nối** thì hỏi.
- Đường dây không giữ kết nối, nên không có: nhịp 30 giây, tự chỉnh giờ mỗi ngày, tự đọc nhật ký khi cân báo in tem. Tự gửi (nếu bật)
  vẫn chạy; cân không ở P43 thì ô Cân báo hỏng kèm cách làm và 2 phút sau mới thử lại (`TU_GUI_DAY_LUI_MS` — mỗi lần thử mở
  PowerShell, chờ cân vài giây); bấm Gửi xuống cân thì không phải chờ. Chẩn đoán WiFi không chạy khi dùng dây.
- Kiểm tra dây / Gửi thử qua dây ở cổng hay tốc độ khác lúc đang dùng dây: không dời đường chính sang đó (chỉ nút chọn dây đổi được).
- Chọn dây: chương trình bắt tay đầy đủ qua cầu nối (mã máy, thông tin, giờ — chỉ đọc). Được mới đổi; cân ở đầu dây khác mã máy
  cân đã nối qua WiFi thì không đổi. Cổng COM, tốc độ lấy theo ô đang chọn ở phần Dây RS232. **Về lại WiFi**: như trước.
- Quyền: chỉ quản lý, chủ đổi được đường nối. Cài đặt: `cau-hinh.json` `duongCan: "day"` (cùng `com`, `baud`).

**Chưa thử trên cân thật:** đọc / ghi qua cầu nối (chỉ mới thử bắt tay bằng kịch bản Kiểm tra dây). Nhật ký bán qua dây gửi
`UPL REP -N` như đường mạng; phần mềm hãng gửi `UPL REP N` (không dấu trừ) trên dây — đọc nhật ký qua dây hỏng thì báo lại.

**Thử ở quán (2.10)** — ngoài giờ bán, đã đóng TM-xA:
1. Cài đặt → Dây RS232 → **Tìm cổng COM** → chọn cổng, tốc độ 9600. Trên cân bấm **Prog → 4 → 3**.
2. Bấm **Dùng dây làm đường chính** → OK. Khung xanh "Đã chuyển sang dây COMx … mã máy …"; ô Cân ghi "Dây COMx · 9600 bit/giây".
3. Sửa giá một món ít bán trong kho → thẻ Gửi giá từ kho → **Gửi xuống cân** (cân vẫn ở P43). Khung xanh "Cân đã nhận. Vừa gửi 1
   hàng qua dây RS232 …". Bấm **Sale** trên cân, gọi PLU món đó: giá mới.
4. Để cân ở màn hình bán hàng, sửa giá lần nữa, bấm Gửi: phải báo "Cân không trả lời qua dây … Prog → 4 → 3 … chưa gửi gì". Vào P43
   rồi gửi lại: được.
5. Thẻ Cân & thông số → **Đọc dữ liệu từ cân qua dây** (cân ở P43): ra đúng số hàng như trên cân.
6. Ghi lại bước nào được / không được (kèm câu báo nguyên văn) để sửa `CAN-TMA.md` §12. Hỏng hẳn: **Về lại WiFi**, hoặc USB.

## Bản 2.9.3 — chỉ ghi nhận khi đọc lại cân khớp; không đọc lại được thì tự thử lại

**Lỗi (rà soát nợ kỹ thuật 11/10/2026, tái hiện trên cân giả — `test/thu.ts` 6g6–6g8):** cổng hai chiều 33581 bận chốc lát
(phần mềm của hãng TM-xA đang mở, cân đang lưu) → lần gửi rơi về cổng 33571 (cân của quán bỏ qua cổng này từ 02/10/2026) →
đọc lại cân không được (`khong-doc`). Bản 2.6–2.9.2 vẫn ghi `tren-can.tsv`, `A_000.TMS`, `hsd-tinh-ngay.txt` như cân đã nhận:
phút sau kế hoạch thấy "không có thay đổi", tự gửi không thử lại, báo kho `lech_so = 0` và tên ô MỚI → trang pha lóc hiện
**"Cân sẵn sàng"** xanh trong khi cân vẫn tên cũ (tem in sai số tảng); khung đỏ HSD cũ cũng bị giấu. Gốc: `tren-can.tsv` thiết kế
là "có thể đã trên cân" (2.6 / 2.7), từ 2.9 lại được báo kho như "chắc chắn trên cân".

Từ 2.9.3 (`nghiep-vu.ts` `guiKeHoach`, `tuGuiMotLan`, `baoKhoMotLan`):
- **Trạng thái "trên cân" chỉ đổi khi đọc lại khớp**: `tren-can.tsv`, file gốc `A_000.TMS`, `hsd-tinh-ngay.txt` là thứ cân ĐÃ XÁC
  NHẬN (đọc lại khớp, file từ cân / nạp USB, xoá qua WiFi đọc lại khớp). Không đọc lại được → không ghi nhận gì: bảng vẫn "Thêm" /
  "Sửa", khung đỏ HSD cũ vẫn hiện, thẻ Tảng & ô vẫn "cân chưa đổi tên".
- **Kế hoạch đang chờ tách riêng**: hàng vừa gửi mà cân chưa xác nhận nằm ở `Tài liệu\Beeftown Can\cho-xac-nhan.tsv` ("có thể đã
  trên cân" — chỉ để tính hàng còn nằm lại). Kho bỏ món trước khi cân được kiểm thì món đó vẫn báo "có thể còn nằm lại", gỡ / xoá
  qua WiFi nhận ra nó; lần đọc lại khớp sau đưa dòng nào cân thật sự có vào `tren-can.tsv`, dòng cân không có thì bỏ.
- **Tự thử lại có lùi giờ** (`THU_LAI_KHONG_DOC_MS`): lần gửi không đọc lại được thứ 1, 2, 3, 4+ liên tiếp → tự gửi thử lại cả
  danh sách sau 1, 2, 5, 10 phút (`chua-xac-nhan.json` ghi `soLanThu`, `thuLaiLuc`) — kể cả khi kế hoạch thấy kho không đổi (cân
  có thể đang giữ bản chưa xác nhận). Chưa tới giờ: ô Cân "… chưa ghi nhận; tự gửi thử lại lúc 10:03". Bấm Gửi xuống cân không
  phải chờ. Dấu kiểu 2.9.2 (chưa có giờ) → thử lại ngay lượt đầu sau khi cập nhật.
- **Báo kho cờ chưa xác nhận** (migration `0090_kho_can_chua_xac_nhan.sql`): `kho_may_can_bao` nhận `chua_xac_nhan` của máy (lần
  gửi gần nhất chưa đọc lại được / đọc lại lệch, hay xoá qua WiFi hỏng) và của từng dòng `tren_can` (cân có thể đang khác dòng đó:
  dòng chờ xác nhận khác dòng đã xác nhận; đọc lại lệch / xoá hỏng thì mọi dòng — gửi lại cả danh sách y hệt không đánh dấu dòng
  nào); `tren_can` chỉ còn dòng đã xác nhận. Trang pha lóc (`web/src/lib/kho/danh-muc-can.ts`) không nói "Cân sẵn sàng" theo dòng
  mang cờ — vàng "Chưa chắc cân đã có … — chưa in tem". Đèn "Beeftown Cân" vàng khi máy chưa xác nhận quá 15 phút trong giờ mở cửa.
  Kho chưa chạy 0090 thì cờ bị bỏ qua, phần còn lại vẫn đúng (tren_can đã là thứ cân xác nhận).
- Lùi giờ chỉ tính các lần TỰ gửi liên tiếp; bấm Gửi xuống cân mà không đọc lại được là lần thử mới (tự gửi thử lại sau 1 phút).
  Chưa tới giờ thử lại thì tự gửi không đọc kho. Lần gửi chưa đọc lại được không phải "gửi được" (`gui_giay` báo kho).
- Kiểm thử: các cân giả kiểu 2.1 (chỉ cổng 33571) đọc lại thẳng dữ liệu của chúng (`phu.docLaiPlu`) — từ bản này không đọc lại
  được là không ghi nhận. Gửi thông số / chữ chung / phím / tem không đọc lại được vẫn ghi nhận như 2.7 (khung vàng) — chưa đổi.

**Thử ở quán (2.9.3)** — ngoài giờ bán, đã đóng TM-xA, Tự gửi bật:
1. Sửa giá một món ít bán trong kho → trong 1 phút ô Cân "Đã tự gửi … cân đã nhận (đọc lại khớp)" như trước.
2. Cài đặt → **Cổng hai chiều** gõ `33599` (sai cố ý — giả cổng hai chiều bận) → Lưu. Sửa giá món đó lần nữa → trong 1 phút ô
   Cân: "… chưa đọc lại được cân để kiểm, chương trình chưa ghi nhận; tự gửi thử lại lúc …". Thẻ Gửi giá từ kho: món đó vẫn
   **"Sửa"**, khung vàng "Lần gửi lúc … chưa được cân xác nhận … Tự gửi thử lại lúc …". `/noi-bo` → đèn "Beeftown Cân" không xanh
   sau ~15 phút (kho đổi mà cân chưa nhận). Gọi PLU món đó trên cân: giá cũ (cân bỏ qua cổng 33571).
3. Xoá ô **Cổng hai chiều** (về 33581) → Lưu. Tới giờ thử lại (1–2 phút) ô Cân "Thử lại lần 2: đã gửi lại cả danh sách … cân đã
   nhận (đọc lại khớp)"; bảng "Giữ nguyên"; gọi PLU trên cân: giá mới.
4. (Khi có phiên lóc thật, kho đã chạy 0090) Lặp bước 2 ngay sau khi bấm "Giao ô mã": trang pha lóc → Xem lại cân → **không**
   có dòng xanh "Cân sẵn sàng" (vàng "Cân còn tên cũ" hay "Chưa chắc cân đã có …"); làm bước 3 → Xem lại cân → xanh.
5. (Tuỳ chọn) Mở TM-xA, cho nó nối cân, rồi sửa giá: ra khung vàng như bước 2 là đúng kịch bản rà soát; ra khung xanh thì cân
   nhận hai kết nối cùng lúc — ghi lại để sửa `CAN-TMA.md` §10.2.9.

## Bản 2.9.2 — nợ kỹ thuật rà soát 11/10/2026: phiếu huỷ gửi lại, giờ Việt Nam, kho đổi khoá, da-gui, kiểm kiểu

Năm chỗ hỏng thấy khi rà soát (`test/thu-no-ky-thuat.ts` — kiểm thử tái hiện viết trước, chạy thấy đỏ rồi mới sửa):

- **Phiếu huỷ gửi lại kẹt ở bước ảnh, mở lại form có thể tạo phiếu trùng.** Ảnh tải lên `<chi nhánh>/huy/<ma_gui>/1.jpg`,
  kho file không cho ghi đè: lần đầu kho chưa trả lời (mất mạng, kho ghi rồi mà câu trả lời mất) → bấm Gửi lại cùng form là
  "already exists" ở bước ảnh mãi, `kho_tao_phieu_xuat` (một ma_gui một phiếu) không bao giờ được gọi; người dùng bấm Thôi rồi
  mở form mới (ma_gui mới) → phiếu thứ hai. Từ 2.9.2 (`taoPhieuHuy`, `taiAnhHuyGiuSo`): chương trình nhớ ảnh đã tải theo lần
  gửi form (dấu sha256 của ảnh) — gửi lại thì dùng lại đường dẫn cũ, ảnh mới đánh số sau số lớn nhất đã thử (ảnh hết giờ chờ có
  thể đã nằm trong kho; số đã có trong kho thì thử số sau); hai yêu cầu cùng ma_gui chạy lần lượt (bấm đúp: một phiếu). Lần gửi
  hỏng mà chưa biết kho đã ghi chưa được nhớ theo các lô trong `%APPDATA%\BeeftownCan\phieu-huy-chua-chac.json` (24 giờ): mở lại
  form cùng các lô — kể cả sau khi chương trình khởi động lại — thì gửi bằng ma_gui của lần đó, kho trả "Phiếu này đã gửi trước
  đó" (trang nói rõ phiếu giữ nội dung lần gửi trước); kho trả lời được thì quên.
- **Hai gốc giờ cho cân.** Nhịp 30 giây và tự chỉnh giờ (2.8) theo giờ Việt Nam (`gio-vn.ts`), còn nút "Chỉnh giờ cân" (không
  chọn giờ), "Đọc giờ cân", "Đọc thông tin cân", Chẩn đoán WiFi, tên file `da-gui` / `chan-doan` theo **múi giờ của Windows**:
  máy để UTC thì 23:26 giờ VN nút đặt cân về 16:26, tự chỉnh giờ kéo lại — tem in sai ngày đóng gói / HSD giữa hai lần. Từ
  2.9.2 mọi chỗ dùng giờ VN (`gioVnLuc`, `lechGiayVn`, `tenTheoGioVn`); API trả `gioVn` thay `gioMay`. Trang: ô ngày của Báo
  cáo / Nhật ký cân, ngày in thử trên Mẫu tem, giờ "Cập nhật", tên file Excel theo giờ VN (khối "GIỜ VIỆT NAM" của
  `giao-dien.html`, mọi `toLocale…` có `timeZone`). Kiểm thử chạy với TZ=UTC, mốc 23:26 và 00:10 giờ VN, 31/02.
- **Nhớ địa chỉ / khoá Supabase mãi.** `kho-can.json` đọc một lần rồi lưu trong `cau-hinh.json`, chỉ đọc lại khi đổi ô Địa
  chỉ kho: kho đổi khoá anon → mọi máy quầy "Sai email hoặc mật khẩu" (kho trả 401 "Invalid API key"); khôi phục sang project
  mới mà project cũ còn chạy → máy quầy âm thầm đọc / ghi project cũ. Từ 2.9.2 (`kiemLaiKhoCan`) đọc lại khi: **mở chương
  trình** (ngầm, không chờ — đăng nhập trong lúc đó thì chờ nó), **đăng nhập hỏng** vì khoá / project (không đọc khi sai mật
  khẩu hay mạng treo hết giờ; khác thì đăng nhập lại một lần bằng cái mới), **kho trả 401 "Invalid API key"** (tối đa một lần
  mỗi phút; 401 "JWT expired" — phiên hết hạn — không tính). Đổi → lưu, bỏ client cũ, quên người đăng nhập (project mới: đăng nhập lại). Không đọc được → giữ bản đang lưu. Câu
  báo nói đúng "kho không nhận khoá truy cập", không còn "Sai email hoặc mật khẩu" / "Có lỗi: Invalid API key".
- **`da-gui` giữ bản sao mật khẩu WiFi mỗi lần gửi, không bao giờ dọn; `loi.txt` ghi thêm mãi.** Từ 2.9.2 (`luuGoc`,
  `donDaGui`): bản lưu bỏ dòng cài đặt mạng (`boDongMang`: TMT 15, 16, 19 và thông số mạng — file gốc `A_000.TMS` vẫn đủ); giữ
  100 bản mới nhất, bỏ bản cũ hơn 30 ngày (mỗi lần gửi, và 10 giây sau khi mở chương trình); lúc mở còn bỏ dòng mạng khỏi các
  bản cũ còn giữ (giữ ngày sửa; đọc / ghi bất đồng bộ, không chặn việc với cân — `lamSachDaGuiLucMo`). `loi.txt` tối đa 1 MB rồi thành `loi-cu.txt` (`ghiLoiTxt`), mỗi lần ghi tối đa 8.000 ký tự.
- **Chưa kiểm kiểu.** `tsconfig.json` strict + `@types/bun`, `npm run kiem-kieu` (`tsc --noEmit`) chạy trong CI sau kiểm
  thử (cả khi kiểm thử hỏng). Sửa các chỗ tsc báo (không đổi cách chạy; bản đóng gói `bun build` giống hệt từng byte): kiểu nhập file `.html`, `ok` trùng ở
  `/api/tem/gui`, kiểu kho giả, hẹp kiểu trong kiểm thử. Client Supabase của web và của can-app là hai bản cài — `paths` trỏ về
  bản của can-app; kiểu Astro của web lấy từ `web/src/env.d.ts` (cài `web/` trước như CI).

**Thử ở quán (2.9.2)** — sau khi cài (bấm Cập nhật):
1. **Giờ:** thẻ Cân & thông số → **Đọc giờ cân**: dòng "giờ Việt Nam …" đúng giờ đồng hồ treo tường. Muốn thử chắc: Windows →
   Cài đặt → Thời gian → tắt "Đặt múi giờ tự động", chọn múi **(UTC) Coordinated Universal Time** → mở lại Beeftown Cân → **Đọc
   giờ cân** vẫn so với giờ VN (không lệch 7 tiếng) → **Chỉnh giờ cân theo giờ Việt Nam** → bấm `Time` trên cân: đúng giờ VN.
   Thẻ Báo cáo: "Hôm nay" là hôm nay. Trả lại múi **(UTC+07:00) Bangkok, Hanoi, Jakarta**.
2. **Phiếu huỷ:** thẻ Quầy → chọn một lô hết hạn → Tạo phiếu huỷ, chọn ảnh → **rút dây mạng / tắt WiFi máy tính** → Gửi → báo
   lỗi mạng. Cắm lại → bấm **Gửi phiếu huỷ** lần nữa (cùng form): ra "Đã gửi phiếu huỷ PX-…" (hay "Phiếu này đã gửi trước đó"),
   không còn "already exists". `/noi-bo` → Kho → phiếu chờ duyệt: đúng **một** phiếu, có ảnh.
3. **Kho đổi khoá:** chỉ khi đổi khoá anon / khôi phục project (README gốc, "Khôi phục khi cần" bước 4): tắt rồi mở lại Beeftown
   Cân → trong vài giây ô Kho "Chưa đăng nhập" (project mới) → đăng nhập được, không "Sai email hoặc mật khẩu".
4. **da-gui:** gửi xuống cân vài lần → `Tài liệu\Beeftown Can\da-gui`: bản mới nhất mở bằng Notepad không có tên / mật khẩu
   WiFi; bản cũ hơn 30 ngày đã mất; tối đa 100 file .TMS.

## Bản 2.9.1 — internet treo không làm đứng việc với cân; ghi file an toàn khi mất điện

Rà lại cả đường đọc / ghi / xoá / ghi đè với cân (05/10/2026, trên cân giả): cổng hai chiều 33581, đường lui 33571, giữ kết
nối, đọc lại sau khi gửi, gỡ bằng ghi đè, xoá hẳn và tự phục hồi. Cách nói chuyện với cân không đổi. Hai chỗ hỏng thật,
đều nằm NGOÀI đường WiFi tới cân (`test/thu-ben-vung.ts`):

- **Internet treo làm đứng mọi việc với cân.** Tự gửi (mỗi phút), bấm Gửi, gỡ / xoá hàng đọc kho bên trong hàng đợi việc với
  cân (`motLuc`), không hạn. Mạng nhà mạng treo (WiFi trong quán vẫn tốt, ra internet thì không trả lời): `fetch` của Bun chờ
  khoảng 6 phút mới bỏ (đo 05/10/2026: 360 giây), thư viện kho còn tự thử lại lần đọc 3 lần — nhịp 30 giây, tự đọc nhật ký khi
  in tem, Đọc giờ cân, Gửi xuống cân… đứng chờ cả chục phút. Từ 2.9.1:
  - **tự gửi và báo kho đọc kho NGOÀI hàng đợi** (`docKhoChoCan`) — việc với cân không chờ kho. Trong hàng đợi chỉ dùng lần đọc
    đó khi chưa có lần gửi nào xen giữa (`soLanApKho`): người bấm Gửi giá mới trong lúc tự gửi đang đọc kho thì tự gửi không
    đem lần đọc cũ đè giá cũ lên cân — lượt sau đọc lại;
  - đọc danh mục kho tối đa 30 giây (`HAN_DOC_KHO_MS`) — quá hạn: "Kho không trả lời sau 30 giây … chưa gửi gì xuống cân";
    bấm Gửi, gỡ / xoá vẫn đọc trong hàng đợi (người bấm chờ kết quả) nhưng không quá hạn này; kho trả lời muộn thì bỏ;
  - mỗi yêu cầu tới kho có hạn (`fetchCoHan`): đọc và đăng nhập 20 giây; gọi hàm kho (báo cáo cả tháng, ghi), tải ảnh phiếu huỷ
    120 giây (ghi xong mà báo quá hạn thì người dùng bấm lại oan). Quá hạn là huỷ hẳn; thư viện kho không tự thử lại nữa
    (`db.retry: false` — mất mạng thì mỗi lần đọc đỡ chờ 7 giây; tự gửi, báo kho tự thử lại mỗi phút);
  - nút việc với cân hỏi kho "ai đang đăng nhập" tối đa 8 giây (`HAN_HOI_QUYEN_MS`); không đọc được kịp (mất mạng, kho chậm) thì
    theo người đọc được lần gần nhất — NV quầy vẫn bị từ chối việc của quản lý; chưa đọc được lần nào (vừa mở máy lúc mất mạng)
    thì như chưa đăng nhập, đúng quy tắc sẵn có của `kiemQuyenCan`;
  - mất mạng nói đúng là mất mạng: đăng nhập không báo "Sai email hoặc mật khẩu"; đọc nhân sự hỏng mạng ngay sau khi đăng nhập
    không còn đăng xuất người dùng với câu "không phải nhân viên kho"; tự gửi không bảo "Đăng nhập lại" (`nguoiDung` ném lỗi mạng,
    không trả "chưa đăng nhập"); lỗi kho dạng đối tượng (PostgREST) không còn ra "Có lỗi: [object Object]".
- **Ghi đè giữa chừng để lại file dở.** File gốc `A_000.TMS`, `tren-can.tsv`, `cau-hinh.json`, `phien.json`, file nạp USB ghi
  đè thẳng: mất điện / đầy ổ đúng lúc ghi → file gốc đọc không được (làm lại "Bắt đầu"); `cau-hinh.json` hỏng thì chương trình
  âm thầm về cài đặt mặc định (địa chỉ cân 192.168.1.22, tắt tự gửi, quên mã máy cân); file nạp USB dở thì cân nạp thiếu hàng.
  Từ 2.9.1 mọi file đó ghi qua `ghiFileAnToan`: file tạm `.tam` → đẩy xuống đĩa (fsync) → đổi tên đè; hỏng giữa chừng thì file
  cũ còn nguyên. File dấu, `hsd-tinh-ngay.txt`, nhật ký cân vốn đã ghi kiểu này, nay thêm fsync. Đổi cả hai file thì
  `tren-can.tsv` ghi TRƯỚC file gốc: hỏng giữa hai lần ghi thì danh sách "có thể đang trên cân" thừa (chỉ thêm cảnh báo còn nằm
  lại), không bao giờ thiếu (hàng nằm lại mà không ai biết).

Đã xem, không phải sửa: Bun mở kết nối TCP sẵn `TCP_NODELAY` — đọc nhiều phần liền (Đọc dữ liệu từ cân) không bị trễ kiểu
Nagle (đo trên cân giả); mọi việc qua cổng hai chiều đều đi qua hàng đợi `motLuc` trên một kết nối, không chồng lệnh.

**Thử ở quán (2.9.1)** — sau khi cài:
1. Mở chương trình: địa chỉ cân, tự gửi, đăng nhập, ô Cân như trước. Gửi vài lần: trong `Tài liệu\Beeftown Can` và
   `%APPDATA%\BeeftownCan` không còn file `.tam` nào.
2. Rút dây internet của modem (WiFi trong quán vẫn bật): bấm **Đọc giờ cân** (thẻ Cân & thông số) → có giờ trong vài giây; ô
   Cân vẫn xanh; tự gửi báo mất mạng / kho không trả lời, không gửi gì. Cắm lại → trong 1–2 phút tự gửi chạy lại.
3. (Tuỳ chọn) Lúc rút dây: đăng xuất rồi đăng nhập → "Mất kết nối mạng: không nối được kho…", không phải "Sai email hoặc mật
   khẩu".

## Bản 2.9 — báo về kho; NV quầy tự gửi; vừa "Giao ô mã" là cân đổi tên trong 15 giây

Giai đoạn 3 của kế hoạch 03/10/2026 (web + database: migration `0061_kho_can_quay.sql`). Cần kho đã chạy 0061; kho chưa có
0061 thì 2.9 vẫn chạy như 2.8 (báo kho hỏng, tự thử lại mỗi phút — ô Cân nói rõ).

- **NV quầy tự gửi được** (`layDanhMuc(tuDong)`): danh mục cân đọc ô đang giao bằng `kho_can_giao_o_ma` (mọi vai xem — NV
  quầy đọc view `kho_v_o_ma_giao` thì rỗng, tên ô mất số tảng). Chỉ TỰ GỬI (`tuGuiMotLan`) mở cho mọi vai xem; bấm Gửi xuống
  cân, xem trước, file USB, gỡ / xoá hàng vẫn chỉ quản lý / chủ.
- **Hỏi kho 15 giây** (`khoDoiO`, `HOI_KHO_MS`, khi bật Tự gửi): dấu vân tay các ô đang giao đổi (vừa "Giao ô mã", chốt
  phiên, tảng bán hết) → tự gửi ngay, không đợi lượt mỗi phút. Mất mạng → thôi, lần sau hỏi lại.
- **Báo về kho mỗi phút** (`baoKhoMotLan`, `BAO_KHO_MS`, `src/bao-kho.ts`): `kho_may_can_bao` — mã máy quầy
  (`%APPDATA%\BeeftownCan\ma-may.txt`, sinh một lần), phiên bản, MAC cân, giữ kết nối, cân trả lời lần cuối, tự gửi, số hàng
  lệch kho, tự gửi hỏng, lần gửi được, và các dòng đang trên cân kèm phím tắt (chỉ gửi khi đổi, hay 10 phút một lần; kho
  chỉ giữ dòng mã ô). Rồi nhật ký tem (`kho_may_can_nhat_ky`): dòng bán có mã, theo ký, từ mốc của chi nhánh
  (`nhat-ky-da-gui.json`; lần đầu: 3 ngày) — mốc chỉ tiến SAU khi kho trả lời, gửi lại an toàn (kho bỏ dòng trùng). "Đã báo"
  chỉ khi kho đã trả lời; ô Cân hiện lần báo gần nhất.
- Kho dùng các báo đó cho: dòng **"Cân sẵn sàng: Ribeye #0142 = PLU 23 · phím E"** trên trang pha lóc (chỉ khi cân có đúng
  TÊN MỚI), đối chiếu "cân in 12 tem ô 10011, phiên quét 11", và đèn **"Beeftown Cân"** của chi nhánh ở `/noi-bo` (đỏ khi
  máy quầy không báo quá 30 phút trong giờ mở cửa).

**Thử ở quán (2.9)** — sau khi 2.8 đạt, kho đã chạy 0061:
1. Đăng nhập bằng tài khoản NV quầy, bật "Tự gửi" ở Cài đặt → trong 1 phút ô Cân "Báo về kho · … — Đã báo trạng thái cân về
   kho"; `/noi-bo` (chủ) đèn "Beeftown Cân" của chi nhánh xanh.
2. Lóc một tảng theo dõi theo tảng: bấm "Giao ô mã cho phần cắt" → trong khoảng 15–30 giây cân đổi tên phím (bấm phím trên
   cân thấy tên kèm số tảng); tải lại trang pha lóc → dòng "Cân sẵn sàng" xanh, đúng số PLU và phím.
3. In vài tem bằng phím ô, quét vào phiên → bước Kết quả: "Cân in N tem mã …, phiên quét N — khớp" (nhật ký cân gửi lên mỗi
   phút; ô Cân nói số dòng đã gửi).
4. Tắt Beeftown Cân trong giờ mở cửa → sau 30 phút đèn "Beeftown Cân" đỏ (và báo động nếu đã có kênh).

## Bản 2.8 — giữ kết nối với cân; tự đọc nhật ký khi cân báo in tem; tự chỉnh giờ cân; nghe cân phát UDP

Giai đoạn 2 của kế hoạch 03/10/2026: làm như phần mềm của hãng khi nối cân (`CAN-TMA.md` §10.2.7, §10.3, §10.4). **Chưa thử
trên cân thật** — làm theo "Thử ở quán (2.8)" bên dưới, sau khi bản 2.7 đã thử đạt.

- **Giữ một kết nối hai chiều mở** (`src/giu-ket-noi.ts`, cài đặt `giuKetNoi`, mặc định bật): mọi việc qua cổng 33581 đi trên
  MỘT kết nối, không mở-làm-đóng mỗi việc như 2.7 (cân có nhận hai kết nối cùng lúc không: chưa biết — §10.2.9 — nên không
  bao giờ mở kết nối thứ hai khi kết nối đang giữ còn dùng được). Trước mỗi lần dùng lại: hỏi giờ với hạn ngắn (`docGio(4000)`,
  như hàng rào `UPL TIM`) — biết kết nối còn sống (không bao giờ ghi vào kết nối chết rồi chờ hết hạn hàng rào) và bỏ dòng thừa
  của việc trước. Việc nào hỏng thì bỏ kết nối, lần sau bắt tay lại. "Đọc thông tin cân" và bước bắt tay của Chẩn đoán WiFi
  luôn bắt tay lại trên kết nối mới. Kiểm mã máy (`kiemMayHaiChieu`) mỗi lần lấy kết nối; cân khác mã → bỏ kết nối. Tắt ở Cài
  đặt → như 2.7.
- **Nhịp 30 giây** (`nhipCan`, `main.ts`): hỏi giờ cân như hãng → đèn ô Cân tự xanh / đỏ, dòng "cân trả lời lúc …, giờ cân
  đúng / nhanh / chậm" (`trangThaiNen`, `/api/can`; trang làm mới mỗi 15 giây). Nhịp không bao giờ dò WiFi.
- **Nghe cân tự báo in tem** (`ASK REP`, thông số 58 = 1 — phần mềm hãng bật sẵn trên cân của quán): `giao-thuc.ts` đưa dòng
  `ASK…` cho người nghe (`khiCanBao`) thay vì chỉ bỏ. Cân báo → chờ 5 giây (in liền nhiều tem thì đọc một lần) → đọc nhật ký
  từ giao dịch cuối đã lưu (`docNhatKyNen` → `docNhatKyWifi`, cùng cách với nút "Đọc qua WiFi") → gộp vào `nhat-ky-can.tsv`.
  Vừa nối (lại) được cân → đọc bù. Không kiểm vai (chỉ đọc cân, lưu trên máy này — xem vẫn chỉ quản lý / chủ), không dò WiFi.
  Ô Cân báo khi file gốc có thông số 58 chưa bật tự báo.
- **Tự chỉnh giờ cân** (`tuDatGioNeuCan`, cài đặt `tuDatGio`, mặc định bật): giờ cân lệch giờ **Việt Nam** (`gio-vn.ts`, không
  theo múi giờ của máy) quá 30 giây → `DWL TIM` theo giờ VN, cân đọc lại trong hàng rào (`datGio`). Mỗi ngày (giờ VN) tối đa 3
  lần, cách nhau ít nhất 10 phút. Trước khi gửi: giờ máy tính phải khớp giờ mạng (trường `Date` của máy chủ kho) trong 2 phút —
  không khớp / mất mạng thì không chỉnh, ghi lý do. Các lần trong ngày: `%APPDATA%\BeeftownCan\tu-dat-gio.json`.
- **Nghe cân phát UDP** (`src/udp-can.ts`, cài đặt `ngheUdp`, mặc định **tắt** — lần đầu Windows hỏi tường lửa): nghe cổng
  33584 (`reuseAddr`: TM-xA cùng máy vẫn nghe được). Nhịp không nối được địa chỉ cũ mà nghe thấy ĐÚNG MỘT cân phát ở địa chỉ
  khác → nối cổng hai chiều ở đó, mã máy phải đúng `macHaiChieu` → dùng địa chỉ mới (`theoUdp`). "Tìm cân" hỏi như hãng (5 gói
  `UDP⇥␍␊` tới cổng 33583) rồi dùng các máy trả lời lần hỏi này, không dò cả WiFi bằng TCP; không ra cân dùng được thì dò như
  trước. Gói UDP không mang mã máy, ai trong WiFi cũng phát được: mỗi máy trả lời phải qua `xacMinhMayUdp` — đã nhớ mã máy cổng
  hai chiều thì bắt tay ở đó, mã phải đúng; chỉ nhớ mã ARP thì nối thử rồi đọc bảng ARP, không đọc được thì không tin.
- Cập nhật: đổi file xong thì đóng kết nối đang giữ (`dongNen`) trước khi bản mới mở.

**Thử ở quán (2.8)** — sau khi 2.7 đạt; ngoài giờ bán, đã đóng TM-xA:
1. Mở chương trình → trong 30 giây ô Cân xanh, "Đang nối cân (cổng hai chiều) · cân trả lời lúc …"; tắt cân → trong chừng 1
   phút ô Cân đỏ; bật lại → xanh lại.
2. Gửi giá một món (thẻ Gửi giá từ kho) → vẫn khung xanh "cân đã nhận". Nếu gửi hỏng mà 2.7 thì được: bỏ "Giữ kết nối với cân"
   ở Cài đặt, báo lại.
3. In một tem → trong chừng 10 giây ô Cân: "Nhật ký cân: tự đọc lúc … (cân báo vừa in tem), 1 dòng mới"; thẻ Nhật ký cân có dòng.
4. Giờ cân: chỉnh tay giờ cân lệch vài phút (Prog, mục 6 của Hướng dẫn) → trong 30 giây ô Cân: "Đã tự chỉnh giờ cân theo giờ
   Việt Nam …"; bấm `Time` trên cân thấy đúng.
5. (Tuỳ chọn) Bật "Nghe tín hiệu cân phát" → Windows hỏi tường lửa → Cho phép → ô Cân "Nghe tín hiệu cân: 192.168.1.… lúc …".

## Bản 2.7 — mọi việc ghi qua cổng hai chiều rồi đọc lại; gỡ hàng bằng ghi đè; tự phục hồi; Chẩn đoán WiFi

Ở quán từ 02/10/2026 cân bỏ qua mọi lần gửi qua cổng 33571, còn đọc qua cổng hai chiều 33581 thì được (mục "Bản 2.6.1").
2.6.1 mới chuyển phần **gửi giá**; 2.7 chuyển nốt mọi việc ghi và thêm cách xoá an toàn. **Chưa thử trên cân thật** — làm
theo "Thử ở quán (2.7)" bên dưới.

- **Thông số, chữ cài đặt chung, phím tắt, mẫu tem** đi như gửi giá (`ghiHoacLui`, rút từ `guiPlu`): khối đổi (`DWL TMS` /
  `TMT` / `SCP`, hay `DWL LAB` chỉ mẫu tem đang dùng — `dongMauTemDangDung`) qua cổng hai chiều + hàng rào; không nối được thì
  lui về 33571 (file nhỏ như trước; tem: cả file). Xong **đọc lại đúng phần đó** (`docLaiCaiDat`, so bằng `lechCaiDat`):
  - khớp → ghi nhận, khung xanh "Cân đã nhận …";
  - lệch → **không ghi nhận gì**, khung đỏ nêu đúng thông số / chữ / phím / ô tem chưa đổi. Trước 2.7 gửi qua 33571 là ghi
    nhận luôn: cân bỏ qua thì file gốc lệch cân, lần sửa sau báo "chưa có gì thay đổi";
  - không đọc lại được → ghi nhận như trước, khung vàng "chưa kiểm được" (`xacNhan: false`, `cauXacNhan`).
- **Gửi qua 33571 không bao giờ mang cài đặt mạng** (`boDongMang`, ở `guiDenCan`): bỏ TMS 43–53, 150–173, 430–441 và
  TMT 15, 16, 19. Giá trị y như cân đang có cũng có thể làm mạng cân khởi động lại giữa lúc nhận (thông số 45 = 1). File gốc và
  file USB vẫn giữ các dòng đó.
- **Gỡ hàng còn nằm lại bằng ghi đè** (`goHangConLai`, nút "Gỡ khỏi cân qua WiFi (ghi đè)"): cân không có lệnh xoá một hàng,
  nhưng ghi theo số PLU — mỗi số còn nằm lại nhận một **dòng trống** mã `99999`, giá 0, "KHÔNG DÙNG (PLU trống)", không in
  HSD (`dongPluRieng`, `MA_CAN_TRONG` trong `web/src/lib/kho/can-tma.ts`); phím tắt gọi số đó được bỏ (`SCP … 0`). Chạy đúng
  kế hoạch đã xem (`dauVan`), chỉ với cân đã biết mã máy (như xoá hẳn), chỉ qua cổng hai chiều. **Đọc PLU trên cân trước**:
  số nào giờ là hàng khác (thêm trên bàn phím, phần mềm hãng) → không gửi gì; số đã là dòng trống / cân không còn → không
  ghi số đó. Gửi xong đọc lại PLU (và SCP) để kiểm. Không lúc nào cân thiếu hàng. Dòng trống
  không phải hàng: không "còn nằm lại", thẻ Tất cả hàng ghi "PLU trống", hàng mới dùng lại số đó (bộ lập danh sách cấp số
  trống nhỏ nhất). Kho không được dùng mã `99999` / `99998` (`MA_CAN_DANH_RIENG` — món mang mã đó "không đưa lên cân").
- **Xoá hẳn hỏng giữa chừng thì tự phục hồi** (`phucHoiSauXoa`): sau `CLR PLU`, đọc lại lệch / đứt / hết giờ → gửi lại ngay cả
  danh sách của kế hoạch (`DWL PLU`, không `CLR`), đọc lại; chưa đủ thì chờ 3 rồi 8 giây làm lại. Đủ → ghi nhận đúng thứ cân
  đang có (đọc lại), không dấu "chưa rõ". Chỉ khi hết lượt mới ghi dấu và báo "nạp USB ngay".
- **Chẩn đoán WiFi** (`chanDoanWifi`, đầu thẻ Cân & thông số): các phép thử an toàn của `CAN-TMA.md` §13, mỗi bước Đạt / Hỏng /
  Bỏ qua + kết luận, lưu `Tài liệu\Beeftown Can\chan-doan\chan-doan-<ngày giờ>.txt` (không có tên / mật khẩu WiFi — không đọc
  TMT). Mặc định **chỉ đọc**: bắt tay, giờ cân, danh sách hàng so với chương trình. **"Thử cả ghi"** (ngoài giờ bán): ghi lại y
  hệt một hàng; thêm / sửa hàng thử PLU 9999 (mã `99998`); gửi file nhỏ chỉ có hàng thử qua 33571 rồi đọc lại qua cổng hai
  chiều (cổng 33571 còn nhận không); gỡ hàng thử (PLU 9999 thành dòng trống). PLU 9999 có hàng thật thì bỏ qua các bước ghi thử.

**Thử ở quán (2.7)** — ngoài giờ bán, có người ở cân, đã đóng TM-xA, có USB lưu sẵn dữ liệu cân:
1. Cân & thông số → **Chẩn đoán WiFi** (chỉ đọc) → 3 bước Đạt.
2. Tích **Thử cả ghi** → Chẩn đoán lại. Gửi file `chan-doan-….txt` cho người sửa chương trình, dù kết quả thế nào.
3. Kết luận "Cân NHẬN ghi": sửa giá một món ít bán trong kho → Gửi xuống cân → khung xanh; gọi PLU trên cân thấy giá mới. Đổi
   **Ghi chú cân 1** → khung xanh; in thử một tem có ô đó. Gán một phím tắt → khung xanh; bấm thử phím.
4. Có hàng còn nằm lại: **Gỡ khỏi cân qua WiFi (ghi đè)** → khung xanh; gọi số PLU đó ra "KHÔNG DÙNG (PLU trống)", giá 0.
5. Kết luận "Cân CHƯA nhận ghi" / "cổng hai chiều không trả lời": dùng USB như trước, gửi file kết quả.

## Bản 2.6.1 — gửi qua cổng hai chiều; nút Cập nhật chạy thử trước

**Thấy ở quán chiều 03/10/2026, với bản 2.6.0:**
- Đọc cân qua cổng hai chiều 33581 chạy được trên cân thật.
- Cân **bỏ qua mọi lần gửi qua cổng 33571**: lần đầu cả 69 hàng mới, lần sau chỉ sửa giá 4 dòng (Brisket 580.000 → 590.000
  đ). Bản 2.6.0 đọc lại thấy lệch nên báo đỏ đúng 4 dòng đó.
- Nạp USB thì cân nhận đủ.

Vì sao cân bỏ qua 33571 (ngày 26/09 cổng này còn nhận hàng thử "THU WIFI") thì chưa biết.

Từ 2.6.1, `guiPlu` (nút **Gửi xuống cân** và tự gửi) ghi khối `DWL PLU` qua cổng hai chiều, như phần mềm của hãng:
- Chờ hàng rào `UPL TIM` (`giao-thuc.ts` `ghi`) rồi đọc lại để kiểm như 2.6.
- Chỉ gửi các dòng **thêm / sửa**. Gửi **cả danh sách** khi còn dấu "chưa rõ" / "chưa xác nhận", hay khi không có gì đổi
  (người bấm Gửi để gửi lại và kiểm).
- Không có lệnh xoá (`CLR`): cân chỉ thêm / sửa theo số PLU.
- Cổng hai chiều hỏng (không nối, hết giờ, bảng mã khác…) → gửi cả file qua 33571 như trước. Câu báo lệch nói rõ đã
  phải đi đường này.
- Cân ở địa chỉ đó **khác mã máy** chương trình nhớ → không gửi gì (`LoiKhacMay`), vì có thể là cân thứ hai.
- Ghi qua cổng hai chiều **chưa thử trên cân thật**: lần gửi đầu ở quán là lần thử.

**Nút Cập nhật** (2.5 → 2.6 ở quán: bản mới không trả lời trong 90 giây nên tự quay về; mở tay thì được):
- Tải và kiểm xong thì **chạy thử** bản mới một lần, lúc bản cũ còn chạy (`chayThuBanMoi`):
  - Bản mới (từ 2.6.1) thấy biến `BEEFTOWN_CAN_THU_CHAY` thì chỉ ghi phiên bản vào `BeeftownCan.chay-thu.json` rồi thoát.
  - Chạy thử bị chặn hay quá 3 phút → báo ngay, **chưa đổi gì**, file mới để ở `.loi.exe`.
  - Chạy thử được thì phần mềm diệt virus đã quét xong file, nên lần mở thật sau đó nhanh.
- Chờ bản mới trả lời **3 phút** (trước: 90 giây).
- Lý do không mở được ghi vào `%APPDATA%\BeeftownCan\loi.txt`: tiến trình còn chạy hay đã tắt, chạy thử mất bao lâu.

Chạy thử chỉ có từ lần cập nhật **sau** 2.6.1. Lần cập nhật 2.6.0 → 2.6.1 vẫn do bản 2.6.0 làm theo cách cũ (90 giây): không
được thì cài tay.

**Thử ở quán (2.6.1):**
1. Đọc dữ liệu từ cân qua WiFi → đúng số hàng.
2. Sửa giá một món trong kho → Gửi xuống cân → khung xanh "Cân đã nhận. Vừa gửi 1 hàng qua cổng hai chiều…". Gọi PLU trên
   cân: đúng giá mới.
3. Khung đỏ "cân CHƯA nhận … (cổng hai chiều)": cân cũng bỏ qua ghi qua cổng hai chiều. Chụp câu báo, nạp USB.

## Bản 2.6 — gửi xong đọc lại cân để kiểm

**Lỗi thấy ở quán (02–03/10/2026):** chương trình ghi "Giữ nguyên" / "Khớp kho 69" cho 69 hàng kho, nhưng cân thật (lưu ra
USB) chỉ có 7 hàng cũ. Gọi PLU 12 trên cân thì cân kêu tít tít rồi về 0, vì cân không có hàng đó. Nguyên nhân: gửi qua cổng
33571 thì cân không trả lời gì. Bản cũ (`guiTcp`) gửi hết byte là coi như xong, rồi ghi luôn file gốc và `tren-can.tsv`.
Vì sao lần gửi trước cân không nhận thì chưa biết (cân ở menu, gửi nhầm địa chỉ…).

Từ 2.6, mỗi lần gửi danh sách hàng (nút **Gửi xuống cân** và tự gửi), `guiKeHoach` gọi `xacNhanSauGui`. Hàm này đọc danh
sách PLU qua cổng hai chiều ở đúng địa chỉ vừa gửi (không dò WiFi), rồi so số PLU, mã cân, giá, HSD và tên
(`soPluVuaGui`). HSD phải so vì tự gửi mỗi đêm có khi chỉ đổi số ngày HSD. Lần đầu chưa khớp, hay chưa đọc được, thì chờ
3 giây rồi 5 giây và đọc lại, vì cân có thể còn đang lưu.

| Đọc lại | Chương trình làm gì | Trang báo |
|---|---|---|
| Khớp | Ghi nhận như cũ, xoá dấu | Khung xanh "Cân đã nhận." |
| Lệch: cân thiếu, hay khác mã / giá | **Không ghi nhận gì.** Ghi dấu `lech` vào `chua-xac-nhan.json`, tự gửi tạm dừng | Khung đỏ nêu tối đa 5 PLU ("PLU 1 trên cân vẫn là … 845.000 đ (gửi … 780.000 đ)") |
| Không đọc được: cổng đóng, đứt giữa chừng, trả rỗng, cân khác mã máy (2.6.1: khác mã máy thì không gửi gì cả) | Ghi nhận như trước 2.6, kèm dấu `khong-doc` — **từ 2.9.3 không ghi nhận gì**, tự gửi thử lại có lùi giờ (mục "Bản 2.9.3") | Khung vàng "chưa kiểm được cân đã nhận chưa"; nhãn "Giữ nguyên (chưa xác nhận)", "Khớp kho, chưa xác nhận" |

Dấu hết khi một lần gửi đọc lại khớp, khi ghi nhận file từ cân (USB hay đọc qua WiFi), hoặc khi xoá qua WiFi đọc lại khớp.
Chữ có dấu qua cổng hai chiều chưa thử trên cân thật. Nếu lần thử đầu báo lệch chỉ vì tên (khung đỏ cho thấy tên đọc
về bị vỡ chữ), thì phải xem lại bảng mã.

Gửi tem, thông số, chữ chung, phím qua 33571 chưa đọc lại. Trang vẫn nói "đã gửi — chưa thử trên cân thật".

**Thử ở quán:**
1. Cân ở màn hình bán hàng → Gửi xuống cân → phải ra khung xanh "Cân đã nhận".
2. Gọi thử 2–3 PLU vừa gửi: đúng giá.
3. Để cân trong menu `Prog` rồi gửi: xem cân có bỏ qua không. Nếu bỏ qua thì phải ra khung đỏ, và bảng vẫn "Thêm" / "Sửa".
4. Tắt cân rồi gửi: lỗi nối cân, không ghi nhận gì.

## Bản 2.5 — tự cập nhật

Mỗi lần mở, chương trình hỏi kho **công khai** `volekhanh123/beeftown-can-ban-cai` (chỉ chứa file cài — mã nguồn vẫn ở
repo riêng này) có bản mới hơn không; có thì đầu trang hiện nút vàng **"Có bản mới x.y.z — Cập nhật"** (cũng ở Cài đặt →
Phiên bản). Bấm → tải `BeeftownCan.exe` về cạnh file đang chạy → kiểm → đổi file → tự mở lại. Mã: `src/cap-nhat.ts`.

- **Kiểm gì trước khi thay:** phiếu `phien-ban.json` (`dang: 1`, phiên bản, SHA-256, cỡ) do CI tạo từ đúng file đã phát
  hành; chỉ nhận phiên bản MỚI HƠN (không bao giờ hạ); đường tải dựng từ khuôn cố định (không dùng đường nào ghi trong
  phiếu); file tải về phải đúng cỡ, đúng SHA-256, là file chạy Windows 64-bit giao diện (như CI kiểm). Sai một điều → xoá
  file tải, "Chưa đổi gì".
- **Đổi file:** Windows cho đổi tên file đang chạy (không cho ghi đè): `BeeftownCan.exe` → `BeeftownCan.cu.exe`, file mới
  vào chỗ. Việc đang ghi xuống cân (hàng đợi) chạy xong trước. Thư mục không ghi được (Program Files, USB chỉ đọc) → báo
  trước khi tải.
- **Khởi động lại:** dừng máy chủ, xoá `dang-chay.json` (còn trỏ tới máy chủ cũ thì bản mới tưởng "đang có bản chạy" rồi
  thoát), mở bản mới qua PowerShell bằng `[Diagnostics.Process]::Start` (tách khỏi chương trình cũ; không dùng `Start-Process`
  vì nó hỏng với thư mục tên có `[ ]`; đường dẫn chỉ đi qua biến môi trường), **chờ bản mới trả lời** (ghi
  `dang-chay.json` với phiên bản mới). 90 giây không trả lời → tắt nó, bản mới thành `BeeftownCan.loi.exe`, bản cũ về chỗ,
  mở lại bản cũ với dòng đỏ. Trang mới báo "Đã cập nhật lên x (trước là y)".
- **Quay về bằng tay:** đóng chương trình → đổi `BeeftownCan.exe` thành `BeeftownCan.moi.exe` → đổi `BeeftownCan.cu.exe`
  thành `BeeftownCan.exe` → mở. Chỉ giữ một bản cũ (lần cập nhật sau thay nó).
- **Ai bấm được:** mọi vai (máy quầy thường chỉ NV quầy đăng nhập) — chỉ cài bản chính thức, không đụng dữ liệu.
- **Không ký số:** token đưa file lên kho công khai và khoá ký (nếu có) đều nằm trong Secrets của GitHub — lộ một là lộ cả
  hai, chữ ký không thêm được gì. Giữ an toàn bằng: token fine-grained chỉ ghi được kho công khai, chỉ ở một bước của job
  `phat-hanh` (không ở job chạy mã PR), hạn 1 năm; bật email báo mỗi Release của kho công khai (Watch → Releases). Bản lỗi
  đã phát hành: xoá Release đó (hoặc đánh dấu pre-release) ở kho công khai — "mới nhất" lùi về bản trước.
- **Đường đi của bản cài:** `dong-goi-can.yml` job `phat-hanh`, bước "Bản cài công khai…": lấy `.exe` từ Release riêng,
  kiểm PE, tạo `phien-ban.json`, tạo Release nháp ở kho công khai rồi công bố (`--latest`, trừ khi đang chạy bù bản cũ).
  Chưa có secret → cảnh báo ở Summary, Release riêng vẫn đủ. Thêm secret muộn: Actions → Đóng gói Beeftown Cân → Run
  workflow trên main để đưa bù phiên bản hiện tại.

**Việc làm một lần (chủ repo):**
1. Tạo kho công khai `volekhanh123/beeftown-can-ban-cai` (có README, không mã nguồn).
2. GitHub → Settings → Developer settings → Fine-grained tokens → token mới: chỉ kho `beeftown-can-ban-cai`, quyền
   **Contents: Read and write**, hạn 1 năm (đặt lịch gia hạn).
3. Repo `beeftown-stock` → Settings → Secrets and variables → Actions → New repository secret `TOKEN_BAN_CAI_CAN` = token.
4. Gộp PR có `PHIEN_BAN` mới → Summary của lượt "Đóng gói Beeftown Cân" có dòng "Đã đưa bản cài … lên …".
5. Cài 2.5.0 bằng tay một lần ở mỗi máy quầy, để ở Desktop (không Program Files).

**Thử trên Windows thật** (CI không thử được: đổi tên file đang chạy, tiến trình mới sống sót, Defender): trước khi gộp
dùng kho giả `test/may-cap-nhat-gia.ts` (xem đầu file) + biến `BEEFTOWN_CAN_NGUON_CAP_NHAT` (chỉ nhận 127.0.0.1) để thử
tải, kiểm, đổi file và tự quay về; sau khi gộp thử trọn vòng 2.5.0 → 2.5.1 trên máy của chủ trước khi báo quầy. Kiểm:
bản mới còn sống sau 2 phút, chỉ một tiến trình BeeftownCan; cửa sổ cũ tự đóng; đường dẫn có dấu, dấu cách; rút mạng giữa
chừng → "Chưa đổi gì"; đang gửi xuống cân thì cập nhật chờ.

## Bản 2.4 — chữ cài đặt chung (TMT)

Thẻ Thiết lập cân → mục Cân & thông số, **phần 6**: sửa các dòng chữ lưu trong cân (phần `TMT` của file .TMS, "Global Text" / `Prog → 1 → 3`
trên cân) — tên quán, tên cân, chữ trước / sau số tiền, Ghi chú cân 1–8 (in trên tem khi mẫu tem có ô đó; mục Mẫu tem
thêm được ô "Ghi chú cân 1–8"), chữ tuỳ ý 1–8 (màn hình lúc chờ). Chữ dự phòng 12, 13, 17, 18 và dấu ngành hàng 14 chỉ xem.

- **Tên WiFi, mật khẩu WiFi, tên miền (TMT 15, 16, 19) không bao giờ đọc ra trang, không bao giờ ghi**: `docChuChung` bỏ
  qua, `kiemChuChung` từ chối (kể cả viết "016"), `fileNho` từ chối dòng đó. Dòng của chúng trong file gốc giữ y nguyên byte.
- Chữ ghi dạng UTF-8 như tên hàng; tab / xuống dòng thành dấu cách, bỏ ký tự điều khiển, NFC; tối đa 40 ký tự (chữ trước /
  sau số tiền, dấu ngành hàng: 8); biểu tượng cảm xúc bị từ chối. Tên quán, tên cân không để trống.
- Gửi như thông số: sửa đúng dòng trong file gốc, file nhỏ chỉ có khối `TMT` đổi qua 33571, gửi xong mới thay file gốc;
  cân không trả lời → trang nói "đã gửi", chỉ cách kiểm (in thử một tem có ô chữ đó) và nút **Lưu file nạp USB** (file mang
  cả chữ và thông số đang sửa). **Chưa thử trên cân thật**: cân có nhận khối `TMT` gửi riêng qua 33571, cân chứa được bao
  nhiêu ký tự, phông của cân in được chữ có dấu ở các ô này.
- Quyền như thông số (`kiemQuyenCan`). Đường API: `/api/chu-chung`, `/api/chu-chung/gui`, `/api/tao-usb-goc` (`chuChung`).

Thử ở quán (sau bước 6 ở trên): đổi **Ghi chú cân 1** thành số điện thoại của quán, gửi; mục Mẫu tem (thẻ Thiết lập cân) → thêm ô
"Ghi chú cân 1" vào một mẫu tem thử (không phải mẫu 28 đang bán), in thử — dòng chữ đúng, có dấu. Tên quán: gửi rồi bấm
**Đọc thông tin cân** (phần 1 của Cân & thông số) — "Tên quán trên cân" đổi theo.

## Cân đổi địa chỉ — chương trình tự tìm cân (từ 2.1.0)

Router tự phát địa chỉ cho cân, nên sau khi cân hay router khởi động lại cân có thể mang địa chỉ khác
(192.168.1.22 → 192.168.1.37…). Chương trình tự xử lý (`src/tim-can.ts`):

- Nối cân không được (lúc mở chương trình, bấm **Kiểm tra kết nối**, **Gửi xuống cân**, **Gửi tem**, tự gửi) →
  **dò WiFi tìm cân**: thử nối cổng 33571 ở mọi địa chỉ trong mạng của máy tính — trong WiFi của quán chỉ cân mở
  cổng này. Mỗi địa chỉ chỉ mở rồi đóng kết nối, không gửi gì. Dải /24 (254 địa chỉ) mất chừng 4 giây.
- Thấy **đúng một cân** → dùng địa chỉ mới, lưu vào Cài đặt, gửi lại; trang báo "Cân đã đổi địa chỉ (cũ → mới)".
- **Chắc là đúng cân**: chương trình nhớ mã máy (MAC) của cân lần đầu nối được (bảng ARP của Windows,
  `arp -a`). Máy vừa thấy khác mã máy (quán có cân thứ hai, vừa thay cân) → không tự chuyển, không gửi danh mục
  sang; trang hiện nút "Dùng cân …". Chọn cân khác bằng tay thì chương trình quên mã cũ, nhớ mã cân mới.
  Không đọc được mã máy thì vẫn tự theo (không biết thì không chặn).
- Thấy **nhiều cân** → không tự chọn: trang hiện nút "Dùng cân …" từng địa chỉ (xem trên cân: `Prog → 4 → 2`).
- Không thấy cân → báo đã dò bao nhiêu địa chỉ, và các việc cần xem (cân bật chưa, cùng WiFi không…).
- Gửi hỏng giữa chừng (đã nối được) thì không tự gửi lại — người bấm quyết.
- Tự gửi mỗi phút: vừa dò mà không thấy cân (tối, cân tắt) thì 5 phút sau mới dò lại; lần dò trước thấy cân
  mà cân lại đổi địa chỉ thì dò ngay.
- Việc ghi xuống cân (tự gửi, bấm Gửi, gửi tem, gửi thử qua dây) chạy **lần lượt**, không chồng nhau; việc sau
  lập kế hoạch từ file gốc việc trước vừa ghi.
- Đang dò mà người gõ địa chỉ khác ở Cài đặt → kiểm lại theo địa chỉ mới, không tự đổi đè lên. Ô địa chỉ ở
  Cài đặt chỉ gửi khi người gõ vào đó, nên lưu cài đặt khác không đè địa chỉ chương trình vừa tự tìm ra; ô Cân
  tự làm mới mỗi phút.
- Nút **Tìm cân trong WiFi** (Cài đặt) dò bất cứ lúc nào. Mạng lớn hơn /22 chỉ dò dải /24 quanh máy tính và quanh
  địa chỉ cũ của cân.

Chương trình nhớ 10 lần đổi gần nhất (`cau-hinh.json`, `doiDiaChi`); cân đổi từ 2 lần trong 30 ngày thì ô Cân
nhắc **giữ cố định địa chỉ cho cân trong router** (DHCP Reservation / Static Lease / Address Binding) — cách chắc
nhất, làm một lần là xong.

Không nghe tiếng cân tự phát mỗi ~15 giây (UDP 33584): mở cổng nghe thì Windows hiện hộp hỏi tường lửa với nhân
viên quầy. Dò bằng kết nối ra ngoài thì không.

## Dây RS232 (thử, từ 2.1.0; làm như phần mềm hãng từ 2.3.0; đường chính từ 2.10)

Từ 2.10 dây làm được đường chính — mục "Bản 2.10". **Kiểm tra dây** đã chạy trên cân thật (19/10/2026); gửi / đọc qua dây thì
**chưa thử trên cân thật**. Cân của quán có menu
`Prog → 4 → 3` (P43 RS-232), tức có cổng RS232. Thẻ Cài đặt có phần thử (`src/day-rs232.ts`): mở cổng COM bằng
PowerShell có sẵn trong Windows, cài **đúng như phần mềm TM-xA của hãng**: 8 bit, không chẵn lẻ, 1 bit dừng, điều
khiển luồng **XOn/XOff**, không bật DTR / RTS. Chi tiết: `CAN-TMA.md` mục 10.6.

1. Cắm dây từ máy tính vào cổng RS232 của cân (dây USB–RS232 hiện thành COM3, COM4…; cần driver CH340 / PL2303 /
   FTDI — Windows thường tự cài). **Cài đặt → Tìm cổng COM** → chọn cổng. Tốc độ phải khớp **thông số 41** của cân
   (mặc định 9600); file gốc có thông số 41 thì trang ghi "Cân đang để …" và chọn sẵn tốc độ đó.
2. **Trên cân bấm `Prog → 4 → 3`** và để cân ở màn hình đó — cân chỉ nghe dây khi đang ở đây (sách hướng dẫn V3.04A,
   mục 5.6.3). Mỗi lần dùng dây đều phải vào lại.
3. **Kiểm tra dây**: hỏi giờ cân qua dây (`UPL TIM`, như hãng bắt tay). Cân trả lời giờ = dây, cổng, tốc độ, màn hình
   P43 đều đúng. Không trả lời trong 5 giây: trang chỉ lần lượt P43, thông số 41 (`Prog → 1 → 2`, SP.041: 5 = 9600),
   rồi đầu chuyển null-modem (sách của hãng không ghi dây thẳng hay dây chéo). Nghe thấy chữ lộn xộn: có lẽ sai tốc độ.
4. **Gửi thử qua dây** (quản lý, chủ; lúc kho có thay đổi chưa lên cân): bắt tay như trên (cân không trả lời thì
   **không gửi gì**), một dòng trống, rồi đúng nội dung như gửi WiFi (giữ cả hàng ngoài kho). Gửi xong hỏi giờ thêm một
   lần: cân trả lời = cân đã đọc hết (hãng không làm bước này; chương trình làm như hàng rào của đường mạng). Rồi trang
   chỉ một hàng để gọi thử trên cân — ưu tiên hàng đổi giá; chỉ có hàng đổi tên (tảng) thì in thử một tem xem tên.
   Chương trình **không ghi nhận** lần gửi thử — lần gửi WiFi sau vẫn gửi lại.

9600 bit/giây là khoảng 1 KB mỗi giây: file cân 100 KB mất gần 2 phút. Dây chỉ nên là **đường dự phòng** khi WiFi
hỏng. Cân nhận qua dây thì làm tiếp: chọn dây hay WiFi ở Cài đặt; qua dây đọc lại dữ liệu và nhật ký bán (hãng có
`UPL` qua dây như qua mạng).

- PowerShell chỉ làm đường ống theo kịch bản (ghi byte, ghi file, đọc dòng tới `END` sau dòng `TIM`); trình tự và cách
  đọc kết quả nằm trong TypeScript, kiểm thử bằng PowerShell giả đóng vai cân (`test/thu.ts` mục 6c). Đoạn lệnh
  PowerShell mới **chưa chạy** trên Windows PowerShell 5.1 và dây thật.

## Điều đã thử trên cân thật (26/09/2026, TM-xA V3.14E8)

- Cân nhận ở **cổng TCP 33571**, nội dung y như file USB `A_000.TMS`; gửi xong đóng chiều gửi, cân không trả lời.
- **Qua WiFi cân chỉ thêm và sửa hàng, không xoá.** Nạp USB thì cân thay cả danh sách.
  → Chương trình nhớ các hàng đang nằm trên cân (`Tài liệu\Beeftown Can\tren-can.tsv`). Hàng đã bỏ khỏi kho mà còn trên cân được báo đỏ, kèm nút **Lưu file để nạp USB** và **Tôi đã nạp USB xong**.

- **Chưa thử trên cân thật:** đổi mẫu tem qua WiFi. Cân nhận chắc chắn khi nạp USB (thay cả file); qua WiFi cân có nhận phần LAB hay không thì phải in thử một tem để biết.
- **Chưa thử trên cân thật:** mọi việc của bản 2.2 (bảng ở mục "Bản 2.2").
- **Thấy 02–03/10/2026:** chương trình ghi nhận đã gửi 69 hàng kho, cân thật chỉ có 7 hàng cũ. "Gửi hết byte qua 33571"
  không có nghĩa là cân đã lưu. Từ 2.6 chương trình đọc lại cân để kiểm (mục "Bản 2.6").

## Menu `Prog` trên cân (chép từ cân thật 29/09/2026, TM-xA V3.14E8)

Bấm `Prog`, đi bằng `↓ V3` / `↑ V1` hoặc bấm thẳng số mục (`Prog → 4 → 2`), `Accu/Confirm` để vào, `Sale` để về màn bán hàng.

| Mục | Mục con |
|---|---|
| P1 Parameter | 1 Time · 2 Spec · 3 String · 4 Shortcut of PLU · 5 Shortcut of Func |
| P2 Database | 1 Dept · 2 Class · 3 PLU · 5 Barcode · 6 Print Format · 7 Salesman |
| P3 Data Asst | có Delete — **không vào**; cân hỏi mã 9958 là sắp xoá dữ liệu: bấm `Cancel` |
| P4 Communication | USB: `Accu/Confirm` hai lần là nạp file, thêm `Amend` là lưu ra USB · mục 2: địa chỉ cân trong mạng |
| P5 Hardware Asst | **không vào** |

- Sửa một hàng ngay trên cân: `Prog → 2 → 3` (P2 Database › PLU).
- P2 **không có mục 4**. Thứ tự P2 trùng thứ tự các phần trong file .TMS (DPT, CLS, PLU, **UNT**, BAR, LAB, SAL),
  nên mục 4 nhiều khả năng là **Unit** (đơn vị tính) mà cân ẩn đi — sổ tay TM-xA ghi cân ẩn bớt phần sửa đơn vị.
  Chưa kiểm trên cân.

## Mẫu tem trong file .TMS (`src/tem.ts`)

- Phần `LAB`: mỗi mẫu tem là một dòng `LAB`, các dòng `LAS` (mỗi dòng một ô in), rồi `LAE`. Phần `TMS` dòng số 0 cho biết cân đang dùng mẫu số mấy.
- Dòng `LAB`: cột 1 số mẫu · 2 tên · 4–5 rộng × cao (mm) · từ cột 6 là chữ cố định (cột 22 là cờ).
- Dòng `LAS`: cột 1 số thứ tự ô (0–99) · 2 loại ô (0 mã vạch · 1 dữ liệu hàng · 2 thông tin lúc in · 3 chữ cố định · 5 phân vùng…) · 3–4 ô nào · 5 điều kiện in · 6 xoay · 7 canh chữ (4 bit thấp; bit cao giữ nguyên) · 8 cỡ chữ (0–9) · 9–12 vị trí và khung (chấm, 8 chấm/mm). Bản 2.1 đọc nhầm cột 7 là cỡ chữ.
- **Tắt ô** = bỏ dòng `LAS`; dòng bỏ được nhớ trong `Tài liệu\Beeftown Can\tem-da-tat.json` để **bật lại** đúng chỗ. Dòng không sửa giữ y nguyên từng byte.
- **Sửa ô** (2.2) chỉ đổi đúng cột có giá trị mới; **thêm ô** lấy số thứ tự lớn nhất + 1 (tối đa 99, tối đa 100 ô), ô chữ mới
  lấy ô chữ trống đầu tiên của dòng `LAB`. Ô ra ngoài mép tem chỉ cảnh báo. Mẫu tem có ô Phân vùng thì chỉ sửa chữ và tắt / bật.
- **Logo** (2.13): ô Hình (loại 6) số 1 = logo Beeftown; tem có ô đó thì file mang phần `BMP` (`kemLogo`) và mỗi lần gửi tem
  có khối `DWL BMP` đi trước (`khoiLogo`). Hình không đọc lại được từ cân.
- **Mẫu tem Beeftown** (2.12, `mauBeeftown`): tính một lần sửa / tắt / thêm bình thường như trên (không ghi gì riêng), chạy thử
  `suaTem` trước khi đưa ra nút — lỗi thành câu lý do, không bao giờ có nút mà bấm gửi mới hỏng.

## Cách chạy bên trong

```
BeeftownCan.exe ── máy chủ nhỏ 127.0.0.1:<cổng ngẫu nhiên>/?t=<mã bí mật>
      │                (src/main.ts, src/may-chu.ts; giao diện src/giao-dien.html)
      ├─ mở cửa sổ Edge dạng ứng dụng trỏ vào đó; đóng cửa sổ → chương trình tắt
      ├─ kho: https://beeftown.vn/kho-can.json → địa chỉ Supabase + khóa anon (công khai theo thiết kế); 2.9.2: đọc lại
      │        khi mở chương trình (ngầm), khi đăng nhập hỏng, khi kho trả 401 (kiemLaiKhoCan)
      │        đăng nhập Supabase Auth; phiên lưu ở %APPDATA%\BeeftownCan\phien.json
      │        mọi vai kho (xem); gửi cân / tem / mã giảm cần danh_muc, báo cáo cần xem_gia
      │        máy quầy: kho_bang_quay, kho_can_o_ma, kho_bao_cao_ban_gio, kho_luu_ma_giam… (src/quay.ts)
      ├─ cân, đường chính (2.6.1 giá; 2.7 thông số, chữ, phím, tem, gỡ hàng): TCP <IP cân>:33581 hai chiều
      │        (src/giao-thuc.ts) — ghi khối DWL + hàng rào, rồi đọc lại phần đó để kiểm (nghiep-vu.ts ghiHoacLui,
      │        docLaiCaiDat / xacNhanSauGui); cũng: thông tin, giờ, đọc dữ liệu, nhật ký, xoá / gỡ PLU, chẩn đoán WiFi.
      │        Mỗi việc một kết nối. Đọc đã chạy trên cân thật (03/10/2026); ghi chưa thử
      ├─ cân, đường lui: TCP <IP cân>:33571 một chiều (guiDenCan → guiTcp) khi cổng hai chiều không nối được —
      │        cả file (giá, tem) hay file nhỏ (thông số, chữ, phím, giờ — thong-so.ts fileNho); 2.7: bỏ dòng mạng
      │        (boDongMang). Nối không được → dò WiFi tìm cân (src/tim-can.ts), thấy một cân thì gửi lại ở đó
      ├─ nhật ký bán: src/bao-cao-can.ts → Tài liệu\Beeftown Can\nhat-ky-can.tsv
      ├─ GET /huong-dan: src/huong-dan.html (cũng cần mã bí mật ?t=)
      └─ dây RS232 (thử): PowerShell System.IO.Ports.SerialPort (src/day-rs232.ts)
```

Bun tự cắt yêu cầu tới máy chủ nhỏ sau 10 giây; `may-chu.ts` tắt giới hạn đó (`timeout(req, 0)`) vì gửi qua dây,
dò WiFi hay kho chậm có thể lâu hơn.

| Nơi | Có gì |
|---|---|
| `%APPDATA%\BeeftownCan\` | `cau-hinh.json` (IP cân, cổng, cổng hai chiều `congHaiChieu`, địa chỉ kho, các lần cân đổi địa chỉ, cổng COM lần thử trước; 2.8: `giuKetNoi`, `tuDatGio`, `ngheUdp`), `phien.json` (đăng nhập), `loi.txt` (lỗi; 2.9.2: tối đa 1 MB rồi thành `loi-cu.txt`), `phieu-huy-chua-chac.json` (2.9.2: lần gửi phiếu huỷ chưa chắc kho đã ghi, theo các lô — 24 giờ), `tu-dat-gio.json` (2.8: các lần tự chỉnh giờ cân trong ngày), `ma-may.txt` (2.9: mã máy quầy báo kho), `nhat-ky-da-gui.json` (2.9: mốc nhật ký tem đã gửi kho, theo chi nhánh) |
| `Tài liệu\Beeftown Can\` | `A_000.TMS` (file gốc = bản gần nhất cân đã xác nhận), `tren-can.tsv` (2.7: dòng mã `99999` là PLU trống — đã gỡ bằng ghi đè; 2.9.3: chỉ hàng cân đã xác nhận), `cho-xac-nhan.tsv` + `chua-xac-nhan.json` (2.9.3: lần gửi cân chưa xác nhận, giờ tự thử lại), `tem-da-tat.json`, `nhat-ky-can.tsv` (nhật ký bán của cân, TSV UTF-8 có tiêu đề; có dòng không đọc được thì giữ bản sao `nhat-ky-can-ban-sao-….tsv` trước khi ghi đè), `da-gui\` (mỗi lần gửi một bản; thông số / phím / giờ: đúng file nhỏ đã gửi; 2.9.2: không có dòng cài đặt mạng — tên / mật khẩu WiFi — giữ 100 bản, 30 ngày; tên file theo giờ VN), `cho-usb\`, `chan-doan\` (2.7: kết quả Chẩn đoán WiFi) |

Thư mục `Tài liệu\Beeftown Can` dùng chung với `web/public/kho/can-wifi/Nap-Can-WiFi.ps1`.
**File .TMS có tên và mật khẩu WiFi của quán** — chỉ nằm trên máy này và gửi tới cân, không lên kho, không commit.

Máy chủ chỉ nghe `127.0.0.1` và mọi yêu cầu phải mang đúng mã bí mật (`?t=`), nên trang web lạ mở trên cùng máy không gọi được.

## Phát triển

```bash
cd can-app && npm ci             # cài web/ trước (npm ci ở web/): mã dùng chung và kiểu Astro ở đó
npm run kiem-kieu                # 2.9.2: tsc --noEmit theo tsconfig.json (strict) — CI chạy sau kiểm thử, cả khi kiểm thử hỏng
npx bun test/thu.ts              # cân giả, kho giả (test/kho-gia.ts), tem, danh sách hàng, tự gửi, máy quầy,
                                 # cân đổi địa chỉ (cân giả ở 127.0.0.37, .38…), dây RS232 (PowerShell giả),
                                 # 2.2: cân giả hai chiều (test/can-gia-hai-chieu.ts) + cân giả 33571 — nhật ký, xoá qua WiFi,
                                 # thông số, giờ, phím, sửa tem, quyền, /huong-dan; rồi kiểm thử từng module
                                 # (thu-giao-thuc, thu-tem, thu-bao-cao-can, thu-thong-so — mỗi file cũng chạy riêng được);
                                 # cuối cùng chạy src/main.ts thật với BEEFTOWN_CAN_DU_LIEU trỏ vào thư mục tạm
npx bun test/thu-trinh-duyet.ts  # 2.11: mở giao diện trong Chromium cho từng vai, bấm từng thẻ, mở từng mục gập (cần web/
                                 # đã npm ci và Chromium: cd web && npx playwright install chromium)
npx bun test/xem-giao-dien.ts    # mở giao diện với dữ liệu giả để xem / chụp màn hình (--vai nhan_vien_quay để xem như NV quầy;
                                 # --chua-dang-nhap: chưa đăng nhập kho;
                                 # --can-doi-dia-chi: lúc mở tự dò ra cân; --hai-can: WiFi có hai cân, hiện nút chọn;
                                 # --chua-co-goc: chưa có file gốc). Có cân giả hai chiều, nhật ký 7 ngày, thông số, phím, HSD.
npx bun scripts/dong-goi.ts      # ra dist/BeeftownCan.exe (~87 MB), đóng gói được từ Linux
```

- Cần bản web có `/kho-can.json` (`web/src/pages/kho-can.json.ts`) đã triển khai.
- Đóng gói trên Linux thì file .exe chưa có biểu tượng riêng (Bun chỉ gắn biểu tượng khi đóng gói trên Windows).
- `dist/` và `node_modules/` không vào repo. File .exe quá lớn để để trong repo hoặc trên web (Cloudflare giới hạn 25 MB một file) — GitHub đóng gói và giữ nó (mục **Tải BeeftownCan.exe về** ở trên).
- `.github/workflows/dong-goi-can.yml`: main đổi `can-app/` hoặc `web/src/lib/` (.exe gói cả mã dùng chung ở đó) →
  `npx bun test/thu.ts` → cài Playwright, Chromium (từ `web/`) → `npx bun test/thu-trinh-duyet.ts` (hỏng thì không đóng
  gói, không Release) → đóng gói → artifact `BeeftownCan-<PHIEN_BAN>`, xoá artifact chính thức cũ; phiên bản chưa có
  Release thì tạo Release, tag `can-v<PHIEN_BAN>`. PR đụng cùng những chỗ đó chỉ đóng gói thử, không tải lên. Chạy tay: gõ số
  PR, hoặc để trống và chọn nhánh ở *Use workflow from* (nhánh đó phải có file workflow này). Muốn Release mới thì tăng
  `PHIEN_BAN` trong `src/main.ts`, giữ đúng dạng `const PHIEN_BAN = '2.1.0';` — workflow đọc dòng này (`test-quy-trinh.mjs` kiểm).

## Chưa làm

- Thử bản 2.20 trên cân thật (mục "Thử ở quán (2.20)" — khối lượng theo gam: mã vạch, bì cột 7, nhật ký bán) và sửa
  `CAN-TMA.md` theo kết quả.
- Hoá đơn FABi in gam: cần món FABi bán theo gam và kho đọc số lượng FABi theo gam (migration 0104 coi là kg) — chưa làm.
- Thử bản 2.7 trên cân thật (mục "Thử ở quán (2.7)") và sửa `CAN-TMA.md` theo file kết quả Chẩn đoán WiFi.
- Thử bản 2.8 trên cân thật (mục "Thử ở quán (2.8)").
- Thử bản 2.9 trên cân thật (mục "Thử ở quán (2.9)"), rồi 2.9.1 (mục "Thử ở quán (2.9.1)"), rồi 2.9.2 (mục "Thử ở quán (2.9.2)"), rồi 2.9.3 (mục "Thử ở quán (2.9.3)").
- Gửi thông số / chữ chung / phím / mẫu tem mà không đọc lại được vẫn ghi nhận vào file gốc (2.7, khung vàng) — chưa tách "đang chờ"
  như gửi giá (2.9.3).
- Tự gửi dừng hẳn sau một lần đọc lại thấy cân CHƯA nhận (cân đang ở menu Prog lúc gửi…) tới khi người bấm Gửi — tên ô mã theo
  tảng không lên cân trong lúc đó. Có thể tự gửi lại cả danh sách sau 10 phút (bấm Gửi cũng chỉ làm vậy): chủ quyết.
- Thử bản 2.11 trên cân thật (mục "Thử ở quán (2.11)").
- Phím tắt cố định cho từng ô: trang pha lóc mới HIỆN phím; gán phím vẫn bằng tay ở mục Phím tắt (thẻ Thiết lập cân).
- Tự gửi chưa tự gỡ hàng còn nằm lại (cần người xem trước rồi bấm).
- Mã `99999` / `99998` mới chỉ được chặn ở bộ lập danh sách (món mang mã đó không lên cân); database chưa chặn.
- Thử bản 2.2 trên cân thật (mục "Thử bản 2.2 ở quán") và sửa `CAN-TMA.md` theo kết quả.
- Nhật ký cân: ghi lịch sử bảng PLU (lúc nào số PLU nào mang mã nào) để gắn mã cân cho dòng cũ chắc hơn. (2.9 đưa dòng bán
  mã ô lên kho để đối chiếu phiên lóc; trừ kho vẫn theo iPOS.)
- HSD đếm ngược: tự gửi đang dừng cả loạt khi có một hàng bật / tắt in HSD — có thể gửi phần đếm ngược và giữ riêng hàng
  bật / tắt. Hàng kho không lên được / ngoài kho mà cân đang in HSD: chưa báo riêng.
- Chữ ngoài bảng chữ của cân (ký hiệu đặc biệt) trên tem: chưa biết cân in ra sao.
- Giá từ 1.000.000 đ/kg: đã làm ở 2.17 (giá trên cân theo 100 g, mục "Bản 2.17") — chưa thử trên cân thật. Còn phải
  thử: cân có hiện / in giá 100 g khi 211 = 8 không (hay vẫn tự đổi về giá/kg), dòng bán của nhật ký ghi đơn vị và đơn
  giá kiểu nào (`bao-cao-can.ts` đọc được cả ba kiểu), dòng bán đơn vị 8 ghi khối lượng theo 100 g hay kg (đang coi là 100 g —
  `KG_MOT_DON_VI`; sai thì số kg của nhật ký lệch 10 lần, tiền vẫn đúng), ô thành tiền gói trên 999.999 đ (thông số 189 = 7 chữ số).
