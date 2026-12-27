# web/ — website, /noi-bo, kho, webhook

Phiên Claude tự nạp file này khi đọc file trong `web/`. Quy trình chung ở `CLAUDE.md` gốc; file này là **bản đồ**:
việc gì thì đọc mục nào, sửa file nào. Đọc đúng mục, đừng đọc cả `README.md` (680 dòng) hay `KHO.md` (1.500 dòng).
Kiểm thử của web nằm ở `crm/test/` (`test-*-web.mjs`, `test-cong-khai-*.mjs`, `test-noi-bo-*.mjs`): chúng import
thẳng file `.ts` của `src/lib/`. Tìm test của một file: `cd crm && npm run tim -- <tên-file>.ts`.

## Việc gì đọc gì

| Việc | Đọc | Sửa chủ yếu |
|---|---|---|
| Giao diện, màu, chữ, ảnh trang công khai | skill `thiet-ke-beeftown` (tự nạp), `THIET-KE.md` | `src/components/`, `src/styles/cong-khai.css`, `src/lib/chu.ts` (câu cố định vi/en/ko, đường dẫn) |
| Nội dung chủ bật / tắt trên trang | `README.md`, "Ý tưởng duy nhất cần hiểu" | `src/lib/noi-dung.ts`, `src/lib/cong-tac.ts` |
| Thực đơn công khai | `THUC-DON.md` | `src/lib/thuc-don.ts`, `src/lib/thuc-don-noi-bo.ts` |
| Mua thịt về (khách đặt trên website, giao tận nơi; hộp thư `/noi-bo/don-mua-thit`) | `README.md`, "Mua thịt về" | `src/lib/mua-thit-ve.ts`, `src/lib/don-mua-thit.ts`, `src/lib/dat-hang-mua-thit.ts`, `src/lib/dich-dat-hang.ts`, `src/pages/noi-bo/don-mua-thit.astro` |
| Tám trang chính sách (Điều khoản, Giá, Thanh toán, Giao hàng, Đổi trả, Khiếu nại, Điều kiện bán, Hỗ trợ), nhóm Chính sách ở chân trang; điền thông tin còn chờ trả lời | đầu file `src/lib/cho-trong.ts` (cách điền), đầu file `src/lib/chinh-sach.ts` | `src/lib/cho-trong.ts`, `src/lib/chinh-sach.ts`, `src/components/TrangChinhSach.astro`; `kiem-tra/cho-con-trong.mjs` chặn deploy khi còn chỗ trống |
| Mua thịt về trả trước qua VNPay (IPN, trang kết quả, đèn Thanh toán VNPay) | `README.md`, "VNPay cho Mua thịt về" | `src/lib/vnpay.ts`, `src/lib/vnpay-hook.ts`, `src/lib/xu-ly-form.ts` (`luotDatHang`, `luotTraLai`, `xuLyKetQuaVnpay`), `src/components/TrangKetQuaVnpay.astro`, `src/pages/hook/vnpay-ipn.ts` |
| Trợ lý Trang — khung nhắn tin tư vấn chọn bò ở Mua thịt về (Claude trong Edge Function, sổ học `/noi-bo/tro-ly`, đèn Trợ lý Trang) | `README.md`, "Trợ lý Trang" | `src/lib/tro-ly-trang.ts`, `src/components/TroLyTrang.astro`, `src/lib/tieng-viet-trang.ts` (chép đúng từng byte sang thư mục hàm), `src/lib/tro-ly-noi-bo.ts`, `src/pages/noi-bo/tro-ly.astro`; lời dặn và một lượt: `crm/supabase/functions/tro-ly-trang/` |
| Đặt bàn, tuyển dụng | `README.md`, "Cấu trúc" | `src/lib/dat-ban.ts`, `src/lib/nop-ho-so.ts`, `src/lib/xu-ly-form.ts` |
| Link ngắn cho tiểu sử mạng xã hội (`beeftown.vn/tiktok`, `/fb`, `/ig`, `/zalo` → đặt bàn có utm) | đầu file `src/lib/link-ngan.ts` | `src/lib/link-ngan.ts`, `src/pages/tiktok.ts`, `fb.ts`, `ig.ts`, `zalo.ts` |
| Trang Các phần thịt bò (`/phan-thit-bo`: tên, vị trí, cách nướng sáu phần bò ở quầy (bảng giá 04/12/2026; mục LA Galbi bỏ 21/12/2026) — trang Mua thịt về trỏ tới `#pb-<id>` qua `src/lib/ten-phan-thit.ts`, gói Top Blade tới `#pb-loi-vai-nguyen-gan`; ảnh thật của người khác, nguồn và giấy phép) | đầu file `src/lib/phan-bo.ts` (nguồn sự thật và chữ không được viết), `cong-cu/anh/NGUON-ANH-PHAN-BO.md`, `THIET-KE.md` mục 7 "Ảnh các phần thịt" | `src/lib/phan-bo.ts` (chữ vi/en/ko), `src/components/TrangPhanBo.astro` (hàng chip, thẻ gập — `THIET-KE.md` mục 1, "Trang Các phần thịt bò"), `AnhPhanBo.astro`; kiểm thử `crm/test/test-cong-khai-phan-bo.mjs`, `kiem-tra/trinh-duyet.mjs` nhóm 14 với danh sách câu `kiem-tra/chu-phan-thit-bo.json` |
| Bài kiến thức (`/kien-thuc`, `/kien-thuc/<bài>`: chỉ tiếng Việt; chưa có bài đã tới ngày đăng thì 404 và không vào sitemap; chữ bài đi qua cầu nối GPT rồi Khánh duyệt, không viết tay) | đầu file `src/lib/kien-thuc.ts` (cách thêm một bài, luật kiemTraBai, ảnh dựng 720/800/1080 theo luật cỡ PageSpeed, ảnh chính tải ngay, số ngày ủ chỉ được khi cùng câu có mã nguồn: `timChuoiCamBai` của `src/lib/chuoi-cam.js`, bộ quét `kiem-tra/chu-hien-ra.mjs`) | file bài `src/lib/bai-kien-thuc/<bài>.ts` nạp vào `BAI_KIEN_THUC`; khung `src/components/TrangBaiKienThuc.astro`, `HinhKienThuc.astro` (hình và bảng số gập), `NguonKienThuc.astro`; link từ trang khác (chỉ trang tiếng Việt, chỉ khi có bài đã đăng): chân trang `ChanTrang.astro` cột Thông tin, mục "Kiến thức" trên hàng menu máy tính của `DauTrang.astro`, dòng "Đọc thêm" cuối hỏi đáp của `TrangPhanBo.astro` (`BAI_DOC_THEM_PHAN_BO`); kiểm thử `crm/test/test-cong-khai-kien-thuc.mjs` (bài mẫu `crm/test/bai-kien-thuc-mau.mjs`) |
| Màn `/noi-bo` (CRM) | `README.md`, "Giao diện nội bộ", "Tiếng Anh ở giao diện nội bộ" | `src/pages/noi-bo/`, `src/lib/gui-noi-bo.ts`, `src/lib/cau-noi-bo.ts` |
| Kho | bảng "Kho" bên dưới | `src/pages/noi-bo/kho/`, `src/lib/kho/` |
| Zalo OA | `README.md`, "Zalo" | `src/lib/zalo.ts`, `src/lib/zalo-gui.ts`, `src/pages/noi-bo/zalo/` |
| Messenger | `README.md`, "Messenger" | `src/pages/hook/messenger.ts`, `src/lib/messenger.ts` |
| Bot trả lời khách trên Messenger, chạy thử (0138) | `README.md`, "Bot trả lời khách trong Edge Function" | `crm/supabase/functions/messenger-gui-menu/bot.ts`, `src/lib/messenger.ts` (sửa xong chép lại vào thư mục hàm); test `test-messenger-bot.mjs`, `test-messenger-web.mjs` |
| Gửi đủ menu qua Messenger (nhân viên trả lời mẫu "menu" → Edge Function gửi nốt các trang menu; đèn Gửi menu qua Messenger) | `README.md`, "Gửi đủ menu qua Messenger" | `crm/supabase/functions/messenger-gui-menu/xu-ly.ts` (`CAU_MO_DAU_MENU`, `PHIEN_BAN_GRAPH`), migration `0134`; đèn: `src/lib/suc-khoe.ts` |
| iPOS / FABi | `KHO.md` mục 3j | `src/pages/hook/ipos/`, `src/lib/kho/ipos.ts`, `src/lib/kho/ipos-hook.ts`, `src/lib/kho/ipos-dong-bo.ts`; file nhập món `mon-fabi.xlsx.ts` (`?da_co=` của extension `mo-rong-fabi/README.md`) |
| Sức khỏe hệ thống, báo động | `README.md`, "Sức khỏe hệ thống", "Báo động" | `src/lib/suc-khoe.ts`, `src/lib/bao-dong-chinh-sach.ts`, `src/components/SucKhoeHeThong.astro` |
| Việc chạy theo giờ (cron) | `wrangler.toml` | `src/worker.ts` (hàm `scheduled`) |
| Bản dịch tự động Anh / Hàn | `README.md`, "Bản dịch tự động" | `src/lib/may-dich.ts`, `src/lib/ban-dich.ts` |
| Meta Pixel | `README.md`, "Meta Pixel" | `src/lib/meta-pixel.ts` |
| Thẻ Google của Google Ads (gtag.js) | `README.md`, "Thẻ Google" | `src/lib/google-tag.ts` |
| Máy nội bộ không tải thẻ Google (trình duyệt đã mở `/noi-bo`, máy thử: không lượt nào tới GA4, Google Ads) | `README.md`, "Máy nội bộ không gửi lượt nào"; đầu file `src/lib/luot-noi-bo.ts` | `src/lib/luot-noi-bo.ts`, `src/components/DanhDauLuotNoiBo.astro` (in ở `layouts/NoiBo.astro`, `layouts/Kho.astro`), `LA_MAY_NOI_BO` trong `src/lib/google-tag.ts`; kiểm thử `crm/test/test-cong-khai-google-tag.mjs` nhóm 1d |
| SEO trang công khai (tiêu đề, mô tả, JSON-LD giờ mở cửa và Product + Offer, HSTS, Cache-Control, phông tự phát) | đầu file từng file bên cạnh; `crm/test/test-cong-khai-seo.mjs` liệt kê điều đang được giữ | tiêu đề, mô tả: `src/pages/*.astro` và `src/lib/chu.ts` (`tieuDeTrangChu`, `moTaNgan`); `src/layouts/Trang.astro`; `src/lib/gio-mo-cua.ts`, `src/lib/mua-thit-ve.ts` (`sanPhamJsonLd`), `src/lib/trang-cong-khai.ts` (`dongTrangThai`, `tinhTrangKhaiTruong`); `src/lib/header-https.ts` + `src/worker.ts` (trả lời của Worker); `public/_headers` (file tĩnh); `public/phong/` + `src/styles/chung.css` (phông) |
| Thịt bán mỗi ngày (`/noi-bo/thit-ban`: team xem một ngày mỗi loại thịt bán bao nhiêu miếng, từng mức gram, tổng kg; không tiền, bảy vai người; số từ hóa đơn iPOS; một trong hai trang nội bộ có tiếng Hàn) | đầu file `crm/supabase/migrations/0140_kho_thit_ban_ngay.sql` (cách đếm), đầu file `src/lib/thit-ban.ts`; tiếng Hàn: `TRANG_BA_TIENG` trong `src/lib/ngon-ngu-noi-bo.ts` | `src/lib/thit-ban.ts`, `src/pages/noi-bo/thit-ban.astro`; kiểm thử `crm/test/test-kho-thit-ban-ngay.mjs` |
| Hiệu suất quảng cáo (`/noi-bo/quang-cao`: chỉ chủ; Google, Facebook, khách tự đặt bàn, 7 ngày; ba thứ tiếng) | đầu file `src/lib/quang-cao.ts` (số lấy từ đâu, "không đọc được" khác số 0), `README.md`, "Hiệu suất quảng cáo" | `src/lib/quang-cao.ts`, `src/pages/noi-bo/quang-cao.astro`, `[[services]]` trong `wrangler.toml`; kiểm thử `crm/test/test-noi-bo-quang-cao.mjs` |
| Video đào tạo (YouTube Không công khai, nhúng cho nhân viên; tài khoản học viên chỉ mở trang này) | `README.md`, "Video đào tạo" | `src/lib/video-dao-tao.ts`, `src/pages/noi-bo/dao-tao.astro`; học viên: `src/middleware.ts`, `src/lib/dieu-huong-noi-bo.ts` (`chuyenHuongHocVien`), `src/lib/kho/nhan-vien.ts` |

## Kho

Mỗi màn: thư mục trang dưới `src/pages/noi-bo/kho/`, file logic chính dưới `src/lib/kho/`, mục giải thích trong `KHO.md`.

| Màn | Trang | Logic | `KHO.md` |
|---|---|---|---|
| Trang chủ theo vai, việc cần làm, chuông | `index.astro`, `viec.astro`, `thong-bao.astro` | `trang-chu.ts`, `viec.ts`, `thong-bao.ts` | 2, 3 |
| Nhận hàng (thủ kho, chỉ kg) | `nhan-hang/` | `nhan-hang.ts` | 3, 3d "Gọn phần mua và nhận hàng" |
| Điền giá, duyệt phiếu nhập | `nhap/`, `duyet.astro` | `nhap.ts` | 3, 3b |
| Tồn kho, thẻ kho, quét nhãn | `ton.astro`, `the-kho/`, `quet.astro` | `ton.ts`, `the-kho.ts`, `quet-nhan.ts` | 3d |
| Quầy: yêu cầu, nhận, đếm | `quay/` | `quay.ts`, `dem-quay.ts` | 3c |
| Chuyển, xuất bếp, hủy | `xuat/` | `xuat.ts` | 3c, 3d "Gọn phần pha lóc, quầy, xuất" |
| Kiểm kê | `kiem-ke/` | `kiem-ke.ts` | 3c, 3d |
| Pha lóc | `pha-loc/` | `pha-loc.ts` | 3e |
| Theo tảng, ủ, repack, truy vết | `tang/` | `tang.ts` | 3o |
| Đặt hàng nhà cung cấp (theo NCC, hoặc theo món — `theo-mon.astro`) | `dat-hang/` | `dat-hang.ts`, `ncc-mat-hang.ts` | 3l, 3t |
| NCC nào bán món nào (tự học + sửa tay), nhận hàng chọn món trước | `nhan-hang/`, `cai-dat/nha-cung-cap.astro` | `ncc-mat-hang.ts` | 3t |
| Công nợ, trả hàng, MISA | `cong-no/` | `cong-no.ts`, `misa.ts` | 3h, 3m |
| Báo cáo | `bao-cao/` | `bao-cao.ts` | 3n |
| Bán qua iPOS, ghép món FABi | `ban-ipos/`, `cai-dat/ipos.astro` | `ban-ipos.ts`, `thu-ngan.ts` | 3j |
| Mặt hàng, công thức, NCC, tồn đầu, sửa hàng loạt | `cai-dat/` | `danh-muc.ts`, `cong-thuc.ts`, `thiet-lap.ts`, `sua-nhanh.ts`, `truong-them.ts` | 3g, 3n |
| Quét nhãn cân vào tồn (thịt đã có nhãn, không qua pha lóc — ghi như tồn đầu kỳ) | `cai-dat/quet-ton-dau.astro` | `quet-ton-dau.ts` (+ `thiet-lap.ts`) | 3g |
| Định lượng món, định mức bếp | `cai-dat/dinh-luong.astro`, `bao-cao/dinh-muc.astro` | `dinh-luong.ts` | 3k |
| Cân TMA, mã vạch, mã giảm giá | `cai-dat/can.astro`, `cai-dat/ma-vach.astro` | `can-tma.ts`, `danh-muc-can.ts`, `ma-vach.ts`, `ma-giam.ts` | 3p, 3q |
| Máy tính bảng dùng chung, tài khoản nhân viên | `may/`, `cai-dat/nhan-vien.astro` | `may-chung.ts`, `nhan-vien.ts` | 3f |
| Hướng dẫn trong app | `huong-dan.astro` | `huong-dan.ts` | 3i |
| Sốt, gia vị, đồ uống (đếm theo cái) | (nhiều màn) | (nhiều file) | 3s |
| Còn hàng cho Mini App Zalo | `src/pages/mini-app/con-hang.json.ts` | `src/lib/mini-app.ts` | 3r |

Thêm một trang kho: làm đủ 8 bước của `KHO.md` mục 7. Câu database hiện tiếng Anh qua `src/lib/kho/cau-kho-en.ts`.

## Quy tắc riêng của web — mỗi dòng là một lỗi đã xảy ra

- Trang công khai đúng và đủ **khi chưa có database** (CI build không có `.env`): đọc database thì không bao giờ ném
  lỗi ra trang công khai, thiếu dữ liệu thì ẩn khối (mẫu: `src/lib/thuc-don.ts`).
- Chữ cố định: trang công khai đủ vi / en / ko; `/noi-bo` và kho viết `{ vi, en }` qua `dichNB` (`KHO.md` mục 7, bước 8).
  Chữ cấm: `src/lib/chuoi-cam.js` (`npm run quet` quét bản build).
- `compressHTML`: hai mẩu chữ cách nhau bằng xuống dòng bị dính ("Câu một.Câu hai.") — viết cùng dòng hoặc thêm `{' '}`
  (`KHO.md` mục 7, bước 7). `{so && <x/>}` in ra số 0.
- Giờ Việt Nam: `src/lib/gio-vn.ts` (`homNayVn`, `namVn`, `congNgay`, `docGioVnDiaPhuong`). Không tự cộng 7 tiếng.
- Ghi dữ liệu và câu báo là **cùng một `await`**: mất mạng, hết giờ, lỗi 500 không bao giờ thành câu "đã lưu".
- File `src/lib` mới đọc bảng: xếp vào `CHAY_DA_DANG_NHAP` (`crm/test/test-hop-dong-web.mjs`).
- Tốc độ trang (PageSpeed 14/12/2026): ảnh có bản nhỏ cỡ ô nhỏ nhất — ảnh món 160 / 320 / 480 / 800, ảnh phần bò
  200 / 320 / 400 / 640; ảnh màn đầu trang chủ: bản trình duyệt chọn theo `sizes` (bản ĐẦU TIÊN đủ mật độ) không quá
  1,15 lần cỡ cần trên tám màn hình (nhóm 8, `crm/test/test-cong-khai-anh.mjs`; Chromium thật đo lại ở
  `kiem-tra/trinh-duyet.mjs` nhóm 10b), dựng bằng `cong-cu/anh/tao-co-anh.py`. CSS nhúng trong trang
  (`build.inlineStylesheets: 'always'`, `kiem-tra/trinh-duyet.mjs`): không thêm file CSS riêng hay stylesheet ngoài
  (ngoại lệ duy nhất đã có: phông Noto Sans KR của Google Fonts, chỉ ở trang tiếng Hàn, `layouts/Trang.astro`).
- Trang chủ lúc chưa cuộn: thanh điều hướng đáy không được đè lên link, nút hay ô chọn nào (PageSpeed 14/12/2026 trừ
  điểm trợ năng vì link «Theo dõi Beeftown» nằm dưới thanh). Màn đầu (`.kmd`) nằm trên thanh bằng z-index; thêm thứ
  bấm được vào màn đầu hay đổi z-index thì chạy `kiem-tra/trinh-duyet.mjs` nhóm 5e (`thu-day-du.mjs` nhóm 20 với dữ liệu).
- `/noi-bo` và kho: trạng thái phân biệt bằng chữ, dấu, nét — không màu xanh hay vàng (skill thiết kế).
- Beeftown Cân đóng gói cả `src/lib/gio-vn.ts` và một số file `src/lib/kho/` (`can-tma.ts`, `chung.ts`, `danh-muc.ts`,
  `danh-muc-can.ts`, `ma-giam.ts`, `tang.ts`, `anh.ts`): sửa chúng thì chạy cả kiểm thử của `can-app/` (`can-app/CLAUDE.md`).

## Lệnh

```bash
npx astro check                              # kiểu
npm run quet                                 # build KHÔNG database rồi quét chữ cấm
npm run thu-trinh-duyet -- --khong-build     # trình duyệt thật, không database (sau npm run quet)
npm run thu-day-du                           # trình duyệt thật, Supabase giả (đã nối database)
npm run thu-day-du -- --chi 12               # chỉ vài nhóm (cả thu-trinh-duyet) — sửa nhanh một chỗ; CI chạy hết
npm run thu-day-du -- --phan 2/3             # một phần trong ba (CI chạy ba phần trên ba máy; PHAN_CI trong file)
```

`--khong-build` chỉ dùng ngay sau `npm run quet`. `npm run quet` và `npm run thu-trinh-duyet` (không kèm
`--khong-build`) tự build với `PUBLIC_SUPABASE_*` để rỗng. Đừng `npx astro build` tay như CI rồi chạy `--khong-build`
— máy có sẵn hai biến đó (môi trường cloud của Beeftown có, `web/.env` cũng vậy) thì bản build tay là bản đã nối
database, và `thu-trinh-duyet` đỏ ở form đặt bàn, tuyển dụng, Mua thịt về dù mã không sai.

Báo `Executable doesn't exist at …/chromium_headless_shell-NNNN/…`: Playwright của `web/` mới hơn Chromium có trên máy
(Dependabot vừa nâng, hoặc máy chỉ có bản của Playwright cài chung). Tải đúng bản: `npx playwright install chromium`
trong `web/`.

Không chạy `npm run deploy` trong phiên làm việc: Khánh deploy sau khi PR gộp và CI của main xanh.
