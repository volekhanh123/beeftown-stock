# Beeftown — Website

Trang công khai của Beeftown. Astro 7 chạy trên Cloudflare Workers, đọc dữ liệu từ Supabase.

> **Khác với phần còn lại của repo, thư mục này CÓ bước build.** Bản nháp website cũ (`Beeftown_Website/`, đã lưu trữ 12/10/2026) mở thẳng bằng trình duyệt là chạy; thư mục này thì không. Đổi lại, trang biết đọc database nên nội dung đổi được mà không cần deploy lại.

---

## Ý tưởng duy nhất cần hiểu

**Trang này phải đúng và đủ ngay cả khi chưa có database nào.**

Chạy thử mà không cấu hình gì cả: trang chủ vẫn có logo, khẩu hiệu, descriptor, câu chính, cả bữa (không có thực đơn thì không có ô món, chỉ câu dẫn và nút Xem thực đơn), ba bước, khối tầng 3 với địa chỉ cố định và câu chỉ đường (lối vào riêng cạnh GS25, thang máy), cách đọc nhãn khay, câu hỏi thường gặp, dòng trạng thái; trang Thực đơn có phần Bò tại quầy và lời giới thiệu theo nhóm món; trang Đến Beeftown, Đặt bàn, Tuyển dụng đều đủ. Không số điện thoại giả, không ảnh kho, không nút dẫn đi đâu cả. Giao diện và lý do của nó: [`THIET-KE.md`](THIET-KE.md).

Đó **không phải** cách xử lý lỗi. Đó là trạng thái mặc định của thiết kế, và là phép thử của cả hệ thống.

Mỗi dữ kiện Khánh công bố trong giao diện nội bộ sẽ **thêm** vào trang. Không công tắc nào trừ đi được phần nền.

Hệ quả cụ thể:

| Khi chưa công bố | Trang làm gì |
|---|---|
| Facebook | Không hiện nút "Theo dõi Beeftown". Nút dẫn tới hư không tệ hơn không có nút. Trang Đặt bàn khi form đóng vẫn nói khách nhắn qua Facebook, nhưng không có link đoán. |
| Địa chỉ (`dia_chi_hien_thi`) | Hiện địa chỉ cố định **Tầng 3, 63 Hồ Tùng Mậu, phường Sài Gòn, TP.HCM** (`DIA_CHI_NHA_HANG` trong `lib/chu.ts`, Khánh quyết 07/10 và 09/10/2026, chốt lại 18/12/2026; màn đầu trang chủ in riêng "63 Hồ Tùng Mậu, Quận 1 cũ, TP.HCM"), luôn kèm câu chỉ đường "Lối vào riêng ngay cạnh GS25, đi thang máy lên tầng 3." (`loiLen`; chữ của câu là Claude đề xuất, chờ Khánh duyệt). Phường Sài Gòn: Khánh xác nhận 12/12/2026. JSON-LD luôn khai địa chỉ này. **Bản công bố trong `/noi-bo` thay vào khi có** — ở mọi chỗ in địa chỉ nhà hàng, kể cả JSON-LD; bản công bố còn ghi địa chỉ khác thì trang hiện địa chỉ khác đó, nên đổi địa điểm là phải xem lại ô này (màn Nội dung, nhóm Liên hệ). Dòng địa chỉ pháp nhân ở chân trang là chữ trên giấy đăng ký (`PHAP_NHAN`), không đi theo ô này. |
| Google Maps | Không nút "Chỉ đường" (cả ở chân trang), JSON-LD không khai `hasMap`. Không nhúng bản đồ, không tự dựng link Maps từ địa chỉ. |
| Hotline | Không hiện nút gọi (cả nút "Gọi" của đầu trang điện thoại và chân trang), và JSON-LD không khai `telephone`. |
| Giờ phục vụ | Không hiện giờ, và không khai `openingHoursSpecification` — Google đưa giờ này lên kết quả tìm kiếm, khai sai là dẫn khách tới cửa đóng. |
| Thực đơn (`hien_thuc_don`, `hien_do_uong_co_con`, món đã công bố) | Trang Thực đơn vẫn có phần Bò tại quầy đầy đủ (khay skin-pack, cách đọc nhãn, trọng lượng và giá xem tại quầy) và lời giới thiệu theo nhóm món — không danh sách món, không giá, không khối JSON-LD `Menu` (`Restaurant.hasMenu` vẫn trỏ về trang Thực đơn). Bật lên (sau migration 0129): 33 món của thực đơn chốt 01/12/2026 với giá đã duyệt và khối JSON-LD `Menu`; thiếu `hien_do_uong_co_con` thì 29 món (không ba ly signature, không bia). Thứ tự việc: [`THUC-DON.md`](THUC-DON.md). |
| Gu của phần thịt (`ban_le_san_pham.gu`, 0116 — gắn ở /noi-bo/ban-le/<id>) | Khối Bò tại quầy của trang Thực đơn không có khối "Chọn theo gu". Gắn gu cho một phần thịt là đưa nó lên khối (tên, gu, mô tả; không giá); gỡ hết gu là gỡ khỏi khối. |
| Đồ uống có cồn (`hien_do_uong_co_con`) | Không nhắc highball, soju, makgeolli, bia ở đâu cả; không món có cồn (ba ly signature), không dòng luật rượu. |
| Form đặt bàn (`form_dat_ban_dang_mo`) | Nút chính màn đầu là "Khám phá thực đơn" (`nutMoDau()` trong `lib/trang-cong-khai.ts`); trang Đặt bàn nói chưa mở đặt bàn trực tuyến. Bật lên thì màn đầu có **đặt bàn nhanh** — ô ngày, ô số người, nút "Đặt bàn" mở trang Đặt bàn đúng ngày, chọn sẵn số người (12/11/2026). Ô "Đặt bàn" của thanh điều hướng đáy (07/12/2026) luôn dẫn tới trang Đặt bàn, mở hay chưa. |
| Ngày khai trương | Không ngày, không đếm ngược, không ưu đãi. |
| Ảnh chia sẻ (`anh_chia_se`) | Dùng ảnh dự phòng `/thuong-hieu/chia-se-1200x630.png` — nền đỏ phẳng, logo chính trắng của bộ 21/10/2026, không ảnh chụp, không ngày, không giá (dựng lại ở PR "Đổi nhận diện website"; Khánh xem lại — `../THUONG-HIEU.md` mục 0, điểm B). Ảnh đó đi cùng bản build nên thẻ `og:image` không bao giờ trỏ tới ảnh hỏng — điều mà quy tắc cũ "chưa có ảnh thật thì không đặt thẻ" phòng, vì Facebook nhớ kết quả hỏng trong bộ nhớ đệm. Ảnh chụp thật công bố ở `anh_chia_se` được ưu tiên. Thẻ chỉ đặt khi có `SITE_URL`. |
| Ảnh | Ảnh chụp thật mặt tiền 63 Hồ Tùng Mậu (01/12/2026, không nhãn) ở khối "Địa chỉ và lối lên" của trang Đến Beeftown, và hai ảnh chụp thật (số 63 nhìn từ bên kia đường, biển hiệu) ở bước 1 và 2 của ba bước tới bàn trên trang đó — luôn có, không cần database. Ảnh bếp thật ở màn đầu trang chủ đi cùng bản build, nên trang chủ có ảnh cả khi chưa có database. Ảnh món (24 ảnh của menu quán) cũng đi cùng bản build nhưng chỉ hiện khi món được công bố; chưa có database thì trang Thực đơn không có ảnh. Ảnh nào chưa dựng cỡ thì component `<Anh>` hiện khung đồ họa (`KhungAnh`) đúng tỷ lệ — không thẻ `<img>` nào trỏ tới file không có. Xem mục "Trang công khai: giao diện, ảnh, thực đơn" bên dưới. |

---

## Chạy trên máy

```bash
cd web && npm install && npm run dev
```

Mở http://localhost:4321. Không cần Supabase.

| Lệnh | Làm gì |
|---|---|
| `npm run dev` | Chạy thử trên máy |
| `npm run build` | Dựng bản deploy vào `dist/` |
| `npm run kiem-tra` | Kiểm tra kiểu dữ liệu (`astro check`) |
| `npm run deploy` | **Cổng kiểm thử** (`kiem-tra/truoc-deploy.mjs`: chỉ commit đã có CI xanh — hoặc commit gộp PR có mã giống từng byte với đầu nhánh PR đã xanh) → quét chữ cấm → build → đẩy lên Cloudflare. Thiếu địa chỉ hay khóa Supabase thì dừng, xét hai lần: trước build và trong bản build (`kiem-tra/cau-hinh-database.mjs`) |
| `npm run deploy:khan-cap` | Như trên nhưng bỏ qua cổng kiểm thử — chỉ khi khẩn cấp. Thiếu cấu hình database vẫn dừng |
| `npm run thu-trinh-duyet` | Kiểm thử bằng trình duyệt thật (Chromium): 24 trang công khai ở 320 / 360 / 390 / 430 / 768 / 800 / 1024 / 1366 / 1440px — một `h1`, ảnh đủ kích thước và alt, tương phản, thành phần và khung trang (`kiem-tra/do-giao-dien.mjs`: vùng chạm ≥ 48px, đầu trang 64 / 80px, bộ chọn ngôn ngữ, nền chỉ màu của bảng, logo đúng bản cho nền, nút, thẻ, hàng câu hỏi ≥ 56px, biểu tượng 24px, chữ 16/24px và h1 32 → 48px, chân trang chữ ≥ 14px; ảnh AI có nhãn "Ảnh minh họa" và không bị gì đè lên, thẻ đọc nhãn khay thẳng và đủ 5 trường, màn đầu và các khối của trang chủ, trang Thực đơn), ảnh về chậm thì khung vẫn giữ chỗ và trang không xô lệch, trang Thực đơn bấm từng tab rồi đo lại ảnh và thành phần của phần vừa mở (ảnh `sot-cham` ở tab "Món ăn", `uong-khong-con-ba-ly` ở tab "Đồ uống" ẩn lúc tải trang), địa điểm (câu chỉ đường đúng từng chữ, JSON-LD, không còn địa chỉ nào khác ngoài dòng pháp nhân, không ghi phường hay quận nào ngoài "phường Sài Gòn" và "Quận 1 cũ", không chữ về cầu thang bộ — mẫu tìm chữ sai ở `kiem-tra/mau-dia-diem.mjs`), thanh điều hướng đáy (năm ô, đúng một ô đang xem ở sáu trang chính × ba thứ tiếng, không che thứ đang nhận tiêu điểm, chạy khi tắt JavaScript, ẩn từ 1080px, ở màn thấp và khi in); nút ngôn ngữ trên thanh (quả địa cầu + VI / EN / KO) thả xuống ba thứ tiếng, chạy cả khi tắt JavaScript; ô và nhãn trong form không đè lên nhau; câu hỏi thường gặp mở / đóng bằng bàn phím; màn cảm ứng không giữ màu di chuột sau khi chạm; máy có thanh cuộn kiểu cổ điển mở danh sách ngôn ngữ không xô lệch trang; form không bao giờ báo thành công khi chưa ghi được; trang đặt bàn không hứa "nhà hàng gọi lại" khi form đóng; trang 404 (mã 404, đúng thứ tiếng, link về `/`, `/en`, `/ko` — nhóm này chạy cả với `-- --url`); Meta Pixel (mã gốc đúng từng chữ trên mọi trang, sự kiện chỉ kèm tên trang và thứ tiếng, không ở trang 404 — Meta bị chặn ở mọi nhóm, `kiem-tra/chan-meta.mjs`); đường dẫn lạ dưới `/noi-bo` khi chưa đăng nhập về trang đăng nhập (đã đăng nhập thì hiện trang 404 nội bộ — kiểm ở `crm/test/test-noi-bo-khong-co.mjs`). Luôn build **không database** (đặt rỗng `PUBLIC_SUPABASE_*`, kể cả khi máy có sẵn hai biến này) — `npm run quet` cũng vậy. `-- --chi 5,7` chỉ chạy vài nhóm (`kiem-tra/chon-nhom.mjs`, dùng chung với `thu-day-du`; gõ sai số nhóm thì đỏ, dòng tổng ghi rõ chỉ chạy một phần; CI chạy hết) |
| `npm run thu-day-du` | Kiểm thử trang công khai ở trạng thái **đã nối database** (`kiem-tra/thu-day-du.mjs`): bật Supabase giả `kiem-tra/gia-supabase.mjs` cùng `astro dev`, rồi thử trạng thái đầy đủ (Facebook, Maps, thực đơn đã công bố, form mở), mô tả và đoạn mở đầu trang đặt bàn khi form mở / đóng, bấm gửi hai lần (chỉ một yêu cầu), database báo lỗi 500, mạng đứt giữa chừng (không bao giờ "đã nhận", dữ liệu đã gõ còn nguyên), địa chỉ đã công bố trong `/noi-bo` (bản công bố tới được mọi chỗ in địa chỉ, màn đầu bỏ vế phường), thành phần của form đặt bàn và form nộp hồ sơ (ô một dòng, kể cả ô ngày, cao đúng 48px nền trắng; ô giờ đang chọn; câu lỗi màu `#8F0000`), màn đầu trang chủ ở ba trạng thái của ngày khai trương — chưa có ngày, sắp mở (kịch bản `sap-mo`), đã mở (`da-mo`), kèm dòng trạng thái dài hai câu — ở 390 / 900 / 1024 / 1440px (câu chỉ đường dính dưới dòng địa chỉ, ngày trên một dòng, không tràn khung), trang Thực đơn chốt 01/12/2026 (kịch bản `day-du` trả đúng 33 món của migration 0129; bấm từng tab ở 320 → 1440px: mọi món hiện đúng tên và đúng giá trong `[data-tien]`, ảnh món có alt và nhãn, món sống có cảnh báo, bò tại quầy không giá, không số tiền nào khác; `khong-con-tat`: ba ly signature và bia không hiện; `thuc-don-thu-suc`: món không ảnh, tên và mô tả rất dài, giá bảy chữ số, nhóm lạ), Meta Pixel (`Lead` chỉ sau khi database trả mã, kể cả bấm đúp; không `Lead` khi lỗi; `Contact`, `InitiateCheckout`; địa chỉ trang sau khi gửi không mang số điện thoại), khu nội bộ với đăng nhập thật qua Supabase Auth giả (bấm nút Đăng xuất rồi Quay lại: trang cũ không hiện, được xin lại; phiên bị thu hồi rồi Quay lại về trang kết quả của form: không lượt POST nào ra mạng). Thêm `-- --chup` để chụp mọi trang ở 360 / 390 / 768 / 1024 / 1440px vào `kiem-tra/anh-chup/` (không commit); `-- --chi 3,6` chỉ chạy vài nhóm (nhóm 0 luôn chạy) |

**Cổng deploy.** `npm run deploy` chỉ đưa lên commit mà GitHub Actions đã chạy xanh: nó hỏi kết quả
workflow "Kiểm thử" của commit đang deploy bằng lệnh `gh`. Cài một lần trên máy deploy:
`winget install GitHub.cli`, rồi `gh auth login`. Chưa cài `gh` (hoặc mất mạng) thì cổng tự chạy
`astro check` và toàn bộ kiểm thử database ngay trên máy — cần `npm ci` trong `crm/` — mất vài phút.
Thư mục `web/` có thay đổi chưa commit thì cổng từ chối: bản deploy phải đúng là bản CI đã kiểm.
Lượt CI mới nhất của commit quyết định — lượt đêm đỏ thì chặn, dù lượt push trước đó xanh. Trừ một
trường hợp: lượt đỏ **chỉ** vì job "Quét chữ cấm trên trang đang chạy thật" (job này quét beeftown.vn
đang chạy, tức bản cũ, nên trang mới của commit còn 404 cho tới khi deploy) mà mọi job kiểm mã xanh,
thì cổng cho qua kèm cảnh báo. Deploy xong chạy ngay `npm run quet -- --url https://beeftown.vn`.

---

## Cấu trúc

```
web/
├─ THIET-KE.md         ← hệ giao diện trang công khai, manifest tài sản, brief chụp ảnh
├─ THUC-DON.md         ← công bố món lên trang Thực đơn (SQL từng bước, có SQL thu hồi)
├─ kiem-tra/
│  ├─ quet-chuoi-cam.mjs  ← quét chuỗi cấm trên trang ĐÃ RENDER (bản build, không database)
│  ├─ may-chu-ban-build.mjs ← build không database rồi chạy dist/ trong wrangler dev — quet và trinh-duyet dùng chung
│  ├─ trinh-duyet.mjs     ← trình duyệt thật, trạng thái KHÔNG có database (như CI)
│  ├─ thu-day-du.mjs      ← trình duyệt thật, trạng thái ĐÃ nối database (Supabase giả)
│  ├─ chan-meta.mjs       ← hai file trên mở Chromium chặn Meta (CI không gửi lượt đo lên Pixel thật); fbevents.js giả
│  └─ gia-supabase.mjs    ← Supabase giả: trả lời đúng các hàm trang công khai gọi, theo kịch bản; Supabase Auth giả và một nhân viên cho /noi-bo
├─ cong-cu/            ← script dựng tài sản, chạy bằng python3 -I (xem THIET-KE.md, mục 7)
│  ├─ thuong-hieu/     ← tach-logo.mjs: tách logo chính, logo phụ, brandmark từ PDF guideline 21/10/2026; tao-bieu-tuong.py: favicon, biểu tượng, ảnh chia sẻ
│  └─ anh/             ← tao-co-anh.py + danh-sach.json: cắt và xuất cỡ ảnh minh họa
├─ public/
│  ├─ bieu-tuong.svg · favicon.ico   ← biểu tượng trình duyệt (kho và nội bộ dùng chung)
│  ├─ thuong-hieu/     ← logo chính, logo phụ, brandmark (đỏ, đen, trắng), net-dau-bo (SVG tách từ PDF guideline); ảnh chia sẻ dự phòng, biểu tượng 180
│  └─ anh/             ← ảnh minh họa đã dựng cỡ (avif + webp) — SINH bởi cong-cu/anh/tao-co-anh.py
├─ src/
│  ├─ middleware.ts    ← chặn cửa /noi-bo. Một chỗ duy nhất.
│  ├─ lib/
│  │  ├─ noi-dung.ts   ← ĐỌC CỔNG NỘI DUNG. Đọc file này trước.
│  │  ├─ chu.ts        ← câu chữ cố định + bảng đường dẫn Việt–Anh–Hàn + địa chỉ cố định
│  │  ├─ trang-cong-khai.ts ← liên hệ đã công bố (chỉ link http/https), địa chỉ, thứ bậc nút màn đầu, điều hướng
│  │  ├─ thuc-don.ts   ← đọc thực đơn công khai — không bao giờ ném lỗi, không bao giờ hiện giá chưa duyệt
│  │  ├─ thuc-don-noi-bo.ts ← màn /noi-bo/thuc-don: sửa tên, mô tả, bản dịch, công bố, gỡ món — không đụng giá
│  │  ├─ ban-le-noi-bo.ts ← màn /noi-bo/ban-le: menu bán lẻ (thịt mang về, kim chi), giá cân, gói online, cỡ gói (Cài đặt bán lẻ), đối chiếu FABi
│  │  ├─ anh.ts        ← danh mục ảnh: minh họa hay thật, alt ba thứ tiếng
│  │  ├─ anh-tao-san.ts ← SINH TỰ ĐỘNG: cỡ ảnh đã dựng — đừng sửa tay
│  │  ├─ chuoi-cam.js  ← danh sách chữ cấm, dùng chung cho máy quét và máy dịch
│  │  ├─ may-dich.ts   ← gọi Gemini, quy tắc dịch — không biết gì về database
│  │  ├─ ban-dich.ts   ← nối máy dịch với database: đọc việc, dịch, ghi
│  │  ├─ phien.ts      ← phiên đăng nhập nội bộ, cookie, IP, kết quả form
│  │  ├─ cong-tac.ts   ← đọc/ghi bảng công tắc nội dung
│  │  ├─ nop-ho-so.ts  ← nhận hồ sơ ứng tuyển + tải CV
│  │  ├─ dat-ban.ts    ← lịch trống và gửi yêu cầu đặt bàn
│  │  ├─ mua-thit-ve.ts · don-mua-thit.ts ← trang Mua thịt về: đọc menu gói đã chốt giá; giỏ và tạm tính (chạy cả trong trình duyệt)
│  │  ├─ anh-goi.ts · the-goi.ts · gio-giao.ts ← thẻ gói của trang Mua thịt về: bảng ảnh; dòng ngắn, giá mỗi 100 g, tách tên; khung giờ giao kế tiếp
│  │  ├─ dat-hang-mua-thit.ts ← gửi đơn mua thịt lên database (tao_don_mua_thit, 0113): đã nhận / chưa ghi / không chắc
│  │  ├─ dich-dat-hang.ts ← trang Mua thịt về mở hay chưa (muaThitVeMo) và mẫu link Zalo OA (tên file giữ từ PR 2)
│  │  ├─ xu-ly-form.ts ← POST → chuyển hướng → GET, dùng chung hai ngôn ngữ
│  │  ├─ meta-pixel.ts ← Meta Pixel: ID, mã gốc của Meta, sự kiện — chỉ tên trang và thứ tiếng tới Meta
│  │  ├─ than-gioi-han.ts ← đọc thân POST có giới hạn: form công khai, webhook iPOS, Messenger
│  │  ├─ gui-noi-bo.ts ← form ở /noi-bo (CRM): đọc thân, chuyển hướng 303, câu báo qua cookie
│  │  ├─ tuyen-dung.ts
│  │  └─ kho/          ← PHẦN MỀM KHO — xem mục "Kho" bên dưới
│  ├─ layouts/
│  │  ├─ Trang.astro   ← thẻ mô tả, JSON-LD, ảnh chia sẻ, đầu và chân trang (chỉ file này nạp cong-khai.css)
│  │  └─ NoiBo.astro   ← khung giao diện nội bộ
│  ├─ components/
│  │  ├─ DauTrang.astro · ChanTrang.astro       ← đầu trang trắng, logo phụ đỏ, nút ngôn ngữ, nút Gọi (dưới 1080px) / điều hướng + Đặt bàn (từ 1080px); chân trang đen (logo chính trắng, khối Đến Beeftown) + pháp nhân
│  │  ├─ DieuHuongDay.astro                      ← thanh điều hướng đáy điện thoại (07/12/2026): Trang chủ · Thực đơn · Mua về · Đặt bàn · Đến quán
│  │  ├─ TrangRaMat.astro  ← trang chủ, chỉ ghép các khối:
│  │  │    KhoiMoDau · BuaAnCungNhau (sáu ô món từ thực đơn, lib/mon-trang-chu.ts) · BaBuoc · LenTang3 · NhanKhay · CauHoi
│  │  ├─ TrangThucDon.astro · TrangDenBeeftown.astro
│  │  │    ThucDonChip (hàng nút nhóm) · ThucDonO (ô món) · ThucDonChiTiet (tấm chi tiết món) · ThucDonNhom (nhóm dạng danh sách)
│  │  ├─ TrangDatBan.astro · TrangTuyenDung.astro · FormUngTuyen.astro · TrangVanBan.astro
│  │  ├─ TrangMuaThitVe.astro · MuaThitThe.astro ← trang Mua thịt về và thẻ một sản phẩm
│  │  └─ Anh · KhungAnh · NhanKhay · LenTang3 · BieuTuong   ← thành phần dùng chung (THIET-KE.md, mục 5)
│  ├─ pages/
│  │  ├─ (tiếng Việt ở gốc, tiếng Anh dưới /en, tiếng Hàn dưới /ko)
│  │  └─ noi-bo/       ← giao diện nội bộ, có middleware canh cửa
│  │     └─ kho/       ← các màn kho
│  └─ styles/
│     ├─ chung.css     ← token màu (:root — /noi-bo và kho đọc; cùng giá trị với khối .ck của cong-khai.css), phông, nền chung
│     ├─ cong-khai.css ← hệ giao diện trang công khai ("Quầy thịt ấm"), mọi quy tắc nằm dưới body.ck
│     └─ noi-bo.css · kho.css · kho-khung.css   ← nội bộ và kho; trạng thái vẽ bằng chữ, dấu, nét (noi-bo.css, K1–K7)
```

Tên file và biến đặt bằng tiếng Việt, khớp với tên cột trong database. Người đọc `dat_ban.trang_thai` rồi đọc tiếp mã nguồn không phải dịch qua lại.

---

## Trang công khai: giao diện, ảnh, thực đơn

**Giao diện** — hướng "Quầy thịt ấm": nền trắng, đỏ Beeftown cho nút, nhãn, giá; đầu trang, vài dải, chân trang đen; logo bộ 21/10/2026, không hình trang trí. Màu theo vai kèm tỷ lệ tương phản, chữ, khoảng cách, thành phần, manifest từng tài sản, brief chụp ảnh và phần bàn giao: [`THIET-KE.md`](THIET-KE.md). `src/styles/cong-khai.css` chỉ `layouts/Trang.astro` nạp và mọi quy tắc nằm dưới `body.ck`, nên `/noi-bo` và kho không bị ảnh hưởng.

**Thực đơn** — trang `/thuc-don` (`/en/menu`, `/ko/menu`) đọc món qua `thuc_don_cong_khai()`. Món chỉ hiện khi đã công bố. Sửa tên, mô tả, bản tiếng Anh và tiếng Hàn, công bố và gỡ từng món: màn `/noi-bo/thuc-don` (chủ nhà hàng, quản lý, marketing; thu ngân chỉ xem). Giá, mức cay, cờ món sống / có cồn và việc bật hai công tắc vẫn làm theo [`THUC-DON.md`](THUC-DON.md). Từ 07/12/2026 (bản mẫu A) trang là một trang dài: hàng nút nhóm dính dưới đầu trang (`ThucDonChip.astro`), sáu nhóm món ăn thành lưới ô vuông có ảnh 2 / 3 / 4 cột (`ThucDonO.astro`, ảnh theo mã món `ANH_CUA_MON` trong `src/lib/anh.ts`; câu dưới tên nhóm `CAU_NHOM` trong `src/lib/thuc-don.ts`), chạm một ô mở tấm chi tiết món (`ThucDonChiTiet.astro`; tấm không chạy được, như không JavaScript hay trình duyệt không có `showModal`, thì ô in sẵn mô tả), Bộ sốt thành hàng gọn có ảnh nhỏ, một dòng «Ảnh món là ảnh minh họa.» sau nhóm cuối có ảnh khi có ảnh minh họa, Đồ uống bằng chữ, Bò tại quầy là thẻ trắng cuối trang — có giá đã duyệt của từng món (từ migration 0129: "239.000 đ" qua `dinhDangGia`, chỉ trong `<span data-tien>` — bộ quét chữ cấm miễn đúng chỗ đó trên ba đường dẫn Thực đơn, `kiem-tra/chu-hien-ra.mjs`), không độ cay; bò tại quầy không bao giờ có giá. Có món thì trang in thêm khối JSON-LD schema.org `Menu` (`thucDonJsonLd` trong `src/lib/thuc-don.ts`: MenuSection → MenuItem → Offer, giá VND; câu bò "giá theo khay, xem trên nhãn tại quầy"). Chưa công bố món nào thì trang giới thiệu theo nhóm của thực đơn. Bố cục và lý do: `THIET-KE.md`, mục 1, "Trang Thực đơn".

**Menu bán lẻ** — màn `/noi-bo/ban-le` (database `crm/supabase/migrations/0099_ban_le_menu.sql`): thịt bò mang về và kim chi. Quầy cân thịt theo gram ở giá mỗi kg của Kho → Mặt hàng (sửa ở đây là sửa đúng ô đó; Beeftown Cân gửi xuống cân, cân chỉ nhận tối đa 999.999 đ/kg); online bán theo gói — cỡ gói của thịt mới ở Cài đặt bán lẻ `/noi-bo/ban-le/cai-dat` (`0102_ban_le_co_goi.sql`: danh sách cỡ dùng chung, thêm / tạm tắt / bỏ từng cỡ; form Thêm sản phẩm hiện các cỡ Đang dùng, chọn Bán / Không bán cho từng cỡ, và ba ô "Cỡ khác (gam)" gõ thẳng số gam 50–5000 cho riêng sản phẩm đó; đổi cài đặt không đụng gói của sản phẩm đã có — sửa gói ở trang từng sản phẩm); kim chi theo hộp, giá cố định. Chủ và quản lý sửa, thu ngân và marketing chỉ xem; chỉ chủ bỏ chữ "Giá thử". FABi sửa tay theo `/noi-bo/ban-le/doi-chieu` (API iPOS chỉ đọc thực đơn). Website đọc menu này ở trang Mua thịt về (0101, giá đã chốt — mục "Mua thịt về" bên dưới); Mini App Zalo chưa — nối ở bước sau.

**Ảnh** — hai loại, hai luật (`src/lib/anh.ts`):

- **Ảnh minh họa** (tạo bằng AI, chỉ cho ảnh không khí món và bữa ăn): trang luôn ghi "Ảnh minh họa" ngay trên ảnh — component `<Anh>` tự gắn. Tám ảnh do ChatGPT tạo ngày 11/10/2026; Khánh cho đưa lên trang cùng ngày: **bàn tay người thì được, mặt người thì không**. 24 ảnh món của trang Thực đơn (07/12/2026) là ảnh của menu quán: 21 ảnh cắt từ menu in, 1 ảnh menu QR (minh họa), 2 ảnh quán chụp (F04, F09; ảnh thật). **Ngoại lệ duy nhất của nhãn trên ảnh:** trang Thực đơn không gắn nhãn lên từng ảnh món mà in một dòng chung «Ảnh món là ảnh minh họa.» (Khánh 07/12/2026: "đừng note hình minh họa hay gì"; `THIET-KE.md` mục 7) — mọi trang khác giữ nhãn trên ảnh. Hai ảnh bữa ăn (`mon-an-chia-se`, `bua-an-cung-ban`) có kim chi và mấy chén món phụ — đó là hình minh họa Khánh cho dùng; câu chữ và alt của trang vẫn không kể tên, không hứa món phụ nào. **Ảnh tạm 10/11/2026** (Khánh quyết, ba ngày trước khai trương): bốn ảnh ChatGPT tạo qua cầu nối Codex — quầy (`quay-chon-bo`) và ảnh sản phẩm trang Mua thịt về theo loại (`mua-thit-mat`, `mua-thit-dong-lanh`, `mua-kim-chi`); từ 07/12/2026 cả bốn là ảnh dự phòng, không trang nào dùng (`THIET-KE.md` mục 7, "Ảnh tạm").
- **Ảnh thật**: chụp tại Beeftown. Không gian quán, lối vào, thang máy và mặt người **chỉ** được dùng ảnh thật; cho tới khi có, chỗ đó là khung đồ họa `KhungAnh` đúng tỷ lệ, không chữ bên trong. Quầy và khay cũng chờ ảnh thật — không đặt ảnh AI vào đó.

Cỡ ảnh dựng sẵn bằng `python3 -I cong-cu/anh/tao-co-anh.py <thư-mục-ảnh-gốc> [<thư-mục-khác> …]` (cấu hình `cong-cu/anh/danh-sach.json`): sRGB, bỏ siêu dữ liệu, cắt theo tỷ lệ quanh điểm lấy nét — ảnh tách nền thì giữ kênh trong suốt, cắt sát phần có hình và đặt vào khung, chừa dải trống ở đáy cho nhãn —, AVIF + WebP nhiều bề rộng vào `public/anh/`, mỗi file ≤ 300 KB, tổng ≤ 8 MB, rồi ghi `src/lib/anh-tao-san.ts`. Ảnh nào chưa có trong file đó thì trang hiện `KhungAnh` thay vào. Ảnh gốc ở ngoài repo — `.gitignore` chặn `*.png`, `*.jpg` và chỉ mở `public/anh/*.avif`, `*.webp`. **Đã dựng 38 ảnh** (234 file, khoảng 5,8 MB — chừa khoảng 2,2 MB dưới trần 8 MB cho ảnh chụp thật; ngân sách và cách giữ: `THIET-KE.md` mục 7): ảnh bếp ở màn đầu trang chủ, một ảnh ChatGPT của trang chủ, 24 ảnh món của trang Thực đơn, ba ảnh tạm của thẻ Mua thịt về, sáu ảnh phần thịt bò, ba ảnh chụp thật tại quán; sáu ảnh dự phòng (mục `du_phong`) chưa đặt ở trang nào nên không dựng — không để file ảnh chết trong repo. Bảng từng ảnh, chỗ dùng, khung và cách dựng: `THIET-KE.md`, mục 7. Kiểm thử gác: `crm/test/test-cong-khai-anh.mjs` (danh mục, alt, nguồn, ảnh đã dựng khớp chỗ dùng, nhãn) và các phép đo `anh`, `nhanKhay`, `trangChu`, `thucDon` của `kiem-tra/do-giao-dien.mjs`.

**Tài sản thương hiệu** — logo chính, logo phụ, brandmark (mỗi thứ ba bản đỏ / đen / trắng) tách nguyên path từ PDF Brand Guidelines 21/10/2026 bằng `cong-cu/thuong-hieu/tach-logo.mjs` (PDF không vào repo; script dừng khi số path lệch); favicon, biểu tượng 180 / 192 / 512 và ảnh chia sẻ dự phòng dựng từ chính các SVG đó bằng `cong-cu/thuong-hieu/tao-bieu-tuong.py`.

**Ảnh chia sẻ link** — `og:image` là ảnh thật đã công bố ở khóa `anh_chia_se` nếu có, không thì ảnh dự phòng `public/thuong-hieu/chia-se-1200x630.png` (logo chính trắng trên nền đỏ, không ảnh chụp, không ngày, không giá).

---

## Mua thịt về (`/mua-thit-ve`)

Trang công khai `/mua-thit-ve` (`/en/buy-meat`, `/ko/buy-meat`): khách chọn gói thịt bò và hộp kim chi, điền họ tên, số điện thoại, địa chỉ giao rồi bấm **Đặt hàng** — đơn ghi thẳng vào database, **chỉ giao tận nơi**; đã cài VNPay thì khách **trả trước qua VNPay** (giá gói đã gồm phí giao — mục "VNPay cho Mua thịt về" bên dưới), chưa cài thì website **không thu tiền**. Khánh 03/11/2026: "Menu này phức tạp quá" — "đã lên website rồi thì cần gì Zalo OA" — "chỉ giao tận nơi". Trước đó (PR 2, 26/10/2026) khách chép tin đơn rồi tự gửi qua Zalo OA; luồng đó đã bỏ.

Database: `crm/supabase/migrations/0101_mua_thit_ve.sql` (menu công khai `mua_thit_ve_cong_khai`, công tắc hiệu lực trong `noi_dung_cong_khai`) và `0113_mua_thit_dat_hang_web.sql` (bảng khóa kín `don_mua_thit`, hàm anon `tao_don_mua_thit`, hộp thư `don_mua_thit_danh_sach` / `don_mua_thit_chuyen`). Web: `src/components/TrangMuaThitVe.astro` (trang), `MuaThitThe.astro` (thẻ sản phẩm), `src/lib/mua-thit-ve.ts` (đọc menu), `src/lib/anh-goi.ts` (bảng ảnh của gói: ba ảnh chụp thật, gói khác là khung trống), `src/lib/don-mua-thit.ts` (giỏ, tạm tính — chạy cả trong trình duyệt), `src/lib/dat-hang-mua-thit.ts` (gửi đơn), `luotDatHang` trong `src/lib/xu-ly-form.ts` (POST → chuyển hướng 303 → GET), `src/pages/noi-bo/don-mua-thit.astro` (hộp thư). Kiểm thử: `crm/test/test-mua-thit-dat-hang.mjs` (database đơn), `test-mua-thit-ve.mjs` (database menu), `test-mua-thit-dat-hang-web.mjs` (gửi đơn, mất mạng), `test-mua-thit-ve-web.mjs` (giỏ, menu), `test-cong-khai-mua-thit-ve.mjs` (component), `test-cong-khai-mua-thit-dieu-huong.mjs` (điều hướng, vỏ trang, quyền riêng tư), `test-noi-bo-don-mua-thit.mjs` (hộp thư), `test-mua-thit-hoa-don.mjs` (hóa đơn đỏ, 0125: database, lib của trang, hộp thư — luật mã số thuế và email chạy cả hai bên trên cùng một bảng chữ), `test-mua-thit-khong-giao-dong-lanh.mjs` (không liệt kê, không nhận đơn hàng đông lạnh, 07/12/2026), `kiem-tra/thu-day-du.mjs` nhóm 12 (trình duyệt thật trên Supabase giả).

**Hóa đơn đỏ (0125, Khánh 18/11/2026: quán có xuất hóa đơn đỏ, cần mẫu cho khách nhập).** Cuối khối Giao hàng có ô **Cần xuất hóa đơn đỏ** (không chọn sẵn). Chọn thì hiện bốn ô: **tên đơn vị**, **mã số thuế** (10 số, hoặc 10 số - 3 số của chi nhánh; dấu cách, dấu chấm bỏ, 13 số liền nhau tự thành `0123456789-001`), **email nhận hóa đơn** — ba ô bắt buộc — và **địa chỉ đơn vị** (không bắt buộc: để trống thì quán tra theo mã số thuế). Bốn ô hiện bằng CSS nên tắt JavaScript vẫn điền được; có JavaScript thì lỗi hiện sát ô trước khi gửi, chữ đã gõ được giữ như ô liên hệ, và không chọn thì bốn ô không rời trình duyệt. Máy chủ (`kiemDonGui`) và database (`tao_don_mua_thit`, ràng buộc `don_mua_thit_hoa_don`) kiểm lại cùng luật (`loiOHoaDon`, `chuanHoaMaSoThue` trong `src/lib/don-mua-thit.ts`). Web chỉ gửi `p_hoa_don` khi khách chọn ô: database chưa chạy 0125 vẫn nhận đơn không cần hóa đơn. **Khánh chốt danh sách trường 18/11/2026:** địa chỉ đơn vị không bắt buộc; chưa nhận mã số thuế 12 số (số định danh cá nhân — hộ kinh doanh, cá nhân dùng từ 01/7/2025). Muốn nhận thì đổi `MAU_MA_SO_THUE` của web cùng một migration mới cho `tao_don_mua_thit` và ràng buộc `don_mua_thit_hoa_don` — đừng tự mở rộng khi Khánh chưa quyết.

**Luồng.** Thẻ sản phẩm kiểu El Gaucho (ảnh, tên, giá mỗi 100 g, nút cỡ, nút **Thêm {giá}**) → một chạm đặt 1 gói của cỡ đang chọn, rồi nút −/+ trên thẻ (0–10 mỗi gói); bấm tên hay ảnh mở hộp chi tiết của sản phẩm (popover, chạy cả khi tắt JavaScript — lúc đó chọn số gói bằng ô chọn trong hộp, **Xong**) → "Đơn của bạn" và thanh giỏ dính đáy màn hình cập nhật ngay → điền họ tên, số điện thoại, địa chỉ giao, ghi chú → **Đặt hàng**. Form là POST thật nên tắt JavaScript vẫn đặt được. Database tự tính đơn từ giá chủ đã chốt; mỗi gói có ô ẩn `gia_<khoa>` mang giá khách đã thấy — chủ chốt giá mới giữa lúc khách mở trang và lúc bấm thì database không ghi, khách được mời tải lại trang. Ba kết quả, như form Đặt bàn:

| Kết quả | Trang làm gì |
|---|---|
| Đã nhận (database trả mã đơn) | Thẻ "Beeftown đã nhận đơn của bạn", mã đơn 6 ký tự, câu "quán sẽ gọi xác nhận tổng tiền, phí giao, giờ giao; đơn chỉ được giao sau cuộc gọi đó". Không dựng lại form; tải lại trang không tạo đơn thứ hai |
| Chưa ghi (thiếu ô, giỏ rỗng, database từ chối) | Câu lỗi đầu khối Giao hàng; giỏ chọn sẵn từ địa chỉ trang (chỉ khóa gói và số gói); họ tên, số điện thoại, địa chỉ do script điền lại từ sessionStorage (15 phút) — không bao giờ đi qua địa chỉ trang |
| Không chắc (mất mạng, hết giờ, cổng 502 sau khi đã gửi) | "KHÔNG CHẮC đơn đã được ghi nhận — gọi Beeftown, đừng đặt lại"; không dựng lại form |

Chống gửi hai lần: form mang mã `ma_gui` (một mã mỗi lần dựng trang); bấm đúp, F5, mạng chập rồi trình duyệt gửi lại → database trả lại đơn cũ. Giới hạn cho khách (không đăng nhập): tối đa 3 đơn chờ gọi mỗi số điện thoại, 5 đơn mỗi giờ mỗi IP, 30 đơn mỗi giờ mỗi chi nhánh.

**Giá (quyết định 1, 2, 3 của Khánh, 26/10/2026).** Trang hiện giá gói trong ảnh chụp giá **chủ đã chốt** ở `/noi-bo/ban-le`, không đọc giá mỗi kg của Kho. Sản phẩm chưa chốt giá lần nào: không hiện. Gói thêm sau lần chốt: không hiện gói đó. Kim chi: giá chốt của hộp. Gói thịt ghi "Gói 200 g" (Khánh 16/11/2026 bỏ chữ "khoảng": khách trả đúng giá ghi trên web, mỗi gói cân đủ số gam ghi trên nhãn — trang Chính sách giá); không ghi giá theo kg; thẻ ghi giá mỗi 100 g chia từ chính giá gói, chỉ khi mọi cỡ cùng một giá mỗi 100 g (30/12/2026). Tạm tính chưa gồm phí giao. Số tiền chỉ in qua `dinhDangTien` trong phần tử `data-tien` — bộ quét chữ cấm miễn đúng chỗ đó, trên đúng ba đường dẫn này. Đơn chụp lại tên, cỡ gói và giá lúc đặt: chủ đổi tên hay chốt giá sau đó thì đơn cũ vẫn đúng như khách đã thấy.

**Khi nào trang mở.** `noi_dung_cong_khai()` trả `hien_mua_thit_ve = true` khi công tắc `hien_mua_thit_ve` bật ở `/noi-bo/noi-dung` **và** có ít nhất một sản phẩm Đang bán, kênh website, đã chốt giá. Từ 0113 link Zalo OA không còn là điều kiện (khóa `zalo_oa_url` vẫn chỉ chủ, vẫn là nút liên hệ). Web đọc giá trị đó qua `muaThitVeMo(nd)` (`src/lib/dich-dat-hang.ts`):

| Tình trạng | Điều hướng | Trang |
|---|---|---|
| Chưa nối database (CI), công tắc tắt, chưa có gói nào | bốn mục | "chưa mở": một câu và link Xem thực đơn — không form, không giá |
| Mở, đọc menu lỗi hay hết giờ (4 giây) | năm mục | "chưa tải được danh sách gói", mời tải lại, nút gọi quán khi có hotline |
| Mở, mọi gói "Tạm hết ở quầy" (chỉ khi bật `mua_thit_hien_tam_het`) | năm mục | gói kèm giá, không form |
| Mở, có gói đặt được | năm mục — "Mua thịt về" ngay sau "Thực đơn" | lưới gói, khối Giao hàng, Đặt hàng |

Khóa chữ chủ công bố thêm vào trang (chưa công bố thì dùng câu mặc định hoặc ẩn): `mua_thit_giao_hang` (khu vực giao, cách tính phí — mặc định "quán báo khi gọi xác nhận"), `mua_thit_gio_nhan` (giờ giao), `mua_thit_thue`, và bốn câu hỏi đáp chỉ hiện khi đã công bố: bảo quản thịt mát, cân lệch, hàng lỗi, đổi / hủy (khóa bảo quản thịt đông lạnh còn trong database nhưng trang không đọc: quán không giao thịt đông lạnh, 07/12/2026 — sản phẩm đông lạnh không lên trang và đơn có gói đông lạnh bị từ chối, luật `giaoDuoc` của `src/lib/mua-thit-ve.ts`). Chỉ bật công tắc khi có người xem hộp thư và gọi khách trong giờ mở cửa, đã chốt ai giao hàng, và đã có ý kiến luật sư về cách ghi định lượng gói giá cố định.

**Hướng dẫn nhân viên xử lý đơn** (`/noi-bo/don-mua-thit` — chủ, quản lý, thu ngân; trang Tổng quan có ô đếm đơn chờ gọi):

1. Đơn mới ở mục "Chờ gọi". Gọi số điện thoại trong đơn (bấm số là gọi trên điện thoại).
2. **Tạm tính trên đơn là giá web lúc khách đặt, chưa gồm phí giao.** Tính lại trên FABi, báo khách tổng tiền, phí giao, hẹn giờ giao; trả tiền khi nhận hoặc chuyển khoản theo mã QR quán gửi.
3. Khách đồng ý → bấm **"Đã gọi xác nhận"**. Khách không lấy nữa → **"Khách hủy"**.
4. Giao xong → mục "Chờ giao" → **"Đã giao"**.
5. Khách đọc trang tiếng Anh / tiếng Hàn: dòng "Khách đọc trang" của đơn ghi thứ tiếng — trả lời bằng thứ tiếng đó nếu được.
6. Khách ghi "cần hơn 10 gói một loại" trong ghi chú → kiểm quầy trước khi xác nhận.
7. Đơn có nhãn **"Xuất hóa đơn đỏ"** (0125): dòng "Hóa đơn đỏ" của đơn ghi tên đơn vị, mã số thuế, địa chỉ đơn vị, email nhận hóa đơn — xuất hóa đơn giá trị gia tăng theo đúng các thông tin đó và gửi tới email đó. Khách để trống địa chỉ đơn vị thì tra địa chỉ theo mã số thuế.

**Việc Khánh thử trên máy thật** (trước khi bật công tắc cho khách): đặt một đơn trên iPhone và Android (trình duyệt thường và trình duyệt trong Zalo, Facebook) — thấy trang "đã nhận" và mã đơn; đơn hiện ở `/noi-bo/don-mua-thit` và ô đếm ở Tổng quan; bấm đúp nút Đặt hàng — chỉ một đơn; tắt mạng đúng lúc bấm — trang nói "không chắc"; đổi giá ở Bán lẻ rồi chốt lại trong lúc trang đang mở — trang báo giá vừa đổi; tắt JavaScript rồi đặt thử. Hóa đơn đỏ (sau khi chạy 0125 và deploy): đặt một đơn có chọn "Cần xuất hóa đơn đỏ" với mã số thuế của quán — hộp thư có nhãn "Xuất hóa đơn đỏ" và đủ bốn thông tin; gõ mã số thuế 9 số hay email thiếu tên miền — trang báo lỗi sát ô, không gửi; bỏ chọn ô rồi đặt — đơn không có dòng hóa đơn.

### VNPay cho Mua thịt về — khách trả trước (0115)

Khánh 12/11/2026: "Đặt hàng đơn của bạn xác nhận là sai rồi, chưa link với VNPay để mở ra cổng thanh toán" — chọn **khách trả VNPay ở Mua thịt về** và **giá gói đã gồm phí giao**. Website nối thẳng cổng VNPay bằng **Terminal riêng của website** (`SLKGTE11` ở cổng thử, đăng ký cho https://beeftown.vn; `BEEFTOW2` ở cổng thật, VNPay cấp 01/12/2026). Terminal của Mini App (`SLKGTE22`) không dùng được: IPN của nó trỏ về Zalo (Checkout SDK).

**Luồng.** Bấm Đặt hàng → database ghi đơn (`tao_don_mua_thit`, như trên) → mở một lần trả (`mua_thit_mo_vnpay`, anon, theo `ma_gui` — số tiền là tạm tính của đơn, database chốt) → trình duyệt chuyển thẳng sang trang VNPay (đường dẫn ký HMAC-SHA512, hết hạn 15 phút) → khách trả → VNPay gọi **IPN** `https://beeftown.vn/hook/vnpay-ipn` (máy chủ với máy chủ — chỉ IPN ghi "đã trả") và đưa khách về **trang kết quả** `/mua-thit-ve/ket-qua` (`/en/buy-meat/result`, `/ko/buy-meat/result`). Hộp thư `/noi-bo/don-mua-thit` có dòng **Trả tiền**: "✓ Đã trả qua VNPay …, mã giao dịch VNPay …", "Chưa trả — khách đã mở trang VNPay n lần", hay "! Khách về trang kết quả với VNPay báo đã trả, nhưng VNPay chưa báo về website" (xem trang quản lý của VNPay trước khi giao). Khách trả hai lần → hộp thư ghi số phải hoàn. Còn cổng thử thì dòng "Đã trả" ghi thêm **"CỔNG THỬ của VNPay — không phải tiền thật, đừng giao như đơn đã trả"**: thẻ thử của VNPay là công khai, ai cũng "trả" được.

| Trang kết quả nói | Khi nào |
|---|---|
| "Beeftown đã nhận tiền cho đơn của bạn" | IPN đã ghi đơn đã trả |
| "VNPay báo bạn đã trả xong" — "bạn không cần trả lại" | chữ ký đúng, mã 00, IPN chưa tới (hoặc không hỏi được database) |
| "Đơn của bạn chưa được trả tiền" + lý do theo mã VNPay + nút **Trả tiền qua VNPay** | mã khác 00 (hủy, sai OTP, không đủ tiền…). Nút chỉ hiện trên trình duyệt đã đặt đơn đó (cookie `bt_tra_vnpay`, 2 giờ); mỗi lần bấm là một mã giao dịch mới, tối đa 10 lần mỗi đơn |
| "Không xác nhận được kết quả trả tiền" | chữ ký sai — không tin số nào trên đường dẫn |

Không mở được trang trả tiền (mất mạng, database từ chối) → thẻ "Beeftown đã nhận đơn của bạn" kèm câu đơn **CHƯA được trả tiền** và nút trả lại. Gửi lại form của đơn đã trả → thẻ "Đơn này đã được trả tiền", không mở lần mới.

**Chưa cài đủ bốn bí mật thì trang chạy như trên** (quán gọi xác nhận, website không thu tiền) — không bao giờ thu tiền khi không ghi được kết quả về database.

**Hai cổng, chọn bằng `VNPAY_MOI_TRUONG`** (Khánh 01/12/2026 "lên live"; VNPay cấp Terminal thật `BEEFTOW2` cùng ngày):

| `VNPAY_MOI_TRUONG` | Cổng | Terminal | Trang khách, hộp thư |
|---|---|---|---|
| vắng hoặc `thu` | cổng thử `sandbox.vnpayment.vn` | `SLKGTE11` | "Đang thử cổng VNPay: chỉ thẻ thử trả được, không trừ tiền thật"; dòng "Đã trả" ghi **CỔNG THỬ** |
| `that` | cổng thật `pay.vnpay.vn` — **tiền thật** | `BEEFTOW2` | không còn hai dòng đó |
| giá trị khác | — | — | cấu hình sai: trang chạy như chưa có VNPay, log một dòng nêu tên biến |

Terminal và Secret Key phải cùng môi trường với biến này (Terminal thử trên cổng thật thì VNPay báo lỗi ngay trên trang của VNPay, không trừ tiền ai). Nhãn CỔNG THỬ của hộp thư theo môi trường **đang chạy**, không theo từng giao dịch: sang cổng thật thì đơn thử đã "trả" bằng thẻ thử cũng hiện "Đã trả" như tiền thật — hủy chúng trước (bước 1 bên dưới).

**Bốn bí mật Worker** (đặt như các bí mật khác — dashboard Cloudflare → Workers & Pages → `beeftown` → Settings → Variables and Secrets → **Secret**, hoặc `npx wrangler secret put <TÊN>` trong `web/`; không ghi vào repo, chat hay `wrangler.toml`):

| Bí mật | Là gì |
|---|---|
| `VNPAY_MA_TMN` | Mã Terminal của website: `BEEFTOW2` (cổng thật) hoặc `SLKGTE11` (cổng thử) |
| `VNPAY_KHOA_BI_MAT` | Secret Key (vnp_HashSecret) của đúng Terminal đó. `BEEFTOW2`: trong tệp `VNPAY-QR_PGW_BEEFTOW2_LIVE_Key.zip` của email VNPay 01/12/2026 (mật khẩu mở tệp VNPay gửi riêng cho đầu mối kỹ thuật). `SLKGTE11`: email VNPay gửi admin@beeftown.vn |
| `VNPAY_MAY_EMAIL`, `VNPAY_MAY_MAT_KHAU` | Tài khoản máy vai `may_vnpay` (bên dưới) |

Thêm hai biến không bắt buộc — cũng đặt kiểu **Secret**: `wrangler.toml` không có `[vars]` hay `keep_vars`, nên biến kiểu Text đặt ở dashboard bị xóa ở lần deploy sau, còn Secret thì giữ.
- `VNPAY_MOI_TRUONG` — `that` hoặc `thu` (bảng trên). Vắng là `thu`.
- `VNPAY_IP_IPN` — dải IP được gọi IPN (CIDR IPv4, cách nhau dấu phẩy). Vắng thì dùng dải mặc định của môi trường: cổng thử `113.20.124.24/29, 58.187.148.88/29` (VNPay báo 12/11/2026); cổng thật `113.52.45.78, 116.97.245.130, 42.118.107.252, 113.20.97.250, 203.171.19.146, 103.220.87.4, 103.220.86.4` (`IP_IPN_THAT` — lấy từ tài liệu tích hợp VNPay của EzyPlatform, **VNPay chưa xác nhận với quán**: hỏi kythuatctt@vnpay.vn; VNPay gửi danh sách khác thì đặt biến này, không cần deploy). IPN từ IP khác → `RspCode 03` và một dòng log có IP đó.

**Tạo tài khoản máy `may_vnpay` — một lần** (sau khi đã chạy 0114 rồi 0115):

1. Supabase Studio → **Authentication → Users → Add user**: email riêng (vd. `may-vnpay@<tên miền của quán>`), mật khẩu dài ngẫu nhiên, tích **Auto confirm**. Chép `User UID`.
2. SQL Editor:
   ```sql
   insert into nhan_su (auth_uid, chi_nhanh_id, ho_ten, vai_tro)
   values ('<User UID>', (select id from chi_nhanh order by ma limit 1), 'Máy VNPay website', 'may_vnpay');
   ```
3. Đặt `VNPAY_MAY_EMAIL`, `VNPAY_MAY_MAT_KHAU` bằng đúng email / mật khẩu đó.

Vai `may_vnpay` không đọc / ghi được bảng CRM, kho hay đơn nào; nó chỉ gọi `vnpay_ghi_ipn`, `vnpay_ghi_ve`.

**Khai IPN ở VNPay.** Cả hai Terminal cùng một địa chỉ IPN: `https://beeftown.vn/hook/vnpay-ipn` (GET). Môi trường thử: trang quản lý Terminal (tài khoản SIT VNPay cấp) → `SLKGTE11` → IPN URL. Môi trường thật: VNPay tự khai — gửi địa chỉ cho kythuatctt@vnpay.vn, nhắc mã `BEEFTOW2`. Return URL không cần khai — mỗi lần trả web gửi kèm đường về đúng thứ tiếng.

**IPN trả lời** (luôn HTTP 200 + JSON, đúng bảng của VNPay; VNPay gọi lại khi không nhận được 00 / 02): `00` đã ghi · `01` không thấy giao dịch (hoặc Terminal khác) · `02` đã có kết quả (VNPay gửi lại) · `03` IP ngoài dải · `04` sai số tiền · `97` sai chữ ký · `99` chưa cài / lỗi database / mất mạng — **không bao giờ 00 khi database chưa xác nhận**. Log Workers ghi mã giao dịch và kết quả, không ghi chữ ký, khóa hay mật khẩu.

**Đèn "Thanh toán VNPay"** (bảng sức khỏe, khối Toàn thương hiệu): **đỏ** khi khách về trang kết quả với mã 00 quá 10 phút (trong 24 giờ) mà VNPay chưa báo về — IPN hỏng (sai địa chỉ IPN, dải IP, tài khoản máy), đơn đã trả mà hộp thư chưa ghi; báo động gửi ngay như đèn hệ thống. "Chưa dùng" khi 30 ngày không ai mở trang trả tiền.

**Việc Khánh thử thật trên cổng thử** (sau khi gộp, chạy migration, deploy, đặt bốn bí mật, khai IPN): đặt một đơn → sang trang VNPay → trả bằng thẻ thử NCB trong email VNPay → về trang "Beeftown đã nhận tiền" (hoặc "VNPay báo bạn đã trả xong", tải lại sau vài giây) → hộp thư ghi "Đã trả qua VNPay"; đặt đơn khác → bấm Hủy trên trang VNPay → trang "chưa được trả tiền" → bấm **Trả tiền qua VNPay** → trả xong; xem log Workers có dòng `[VNPay IPN] … da_ghi`. Hai giao dịch này cũng là ảnh Return URL / IPN cho phiếu kiểm thử (SIT) của Terminal `SLKGTE11`.

**Sang cổng thật (tiền thật) — Khánh làm, theo đúng thứ tự:**

1. **Dọn đơn thử.** `/noi-bo/don-mua-thit` → mục "Chờ gọi": bấm **"Khách hủy"** cho mọi đơn thử, nhất là đơn có dòng "Đã trả qua VNPay … CỔNG THỬ" (ngày 01/12/2026 có 4 đơn như vậy, đặt ngày 13/11). Sang cổng thật thì nhãn CỔNG THỬ biến mất và các đơn đó trông như khách đã trả tiền thật.
2. **Gửi VNPay** (kythuatctt@vnpay.vn, nhắc Terminal `BEEFTOW2`): địa chỉ IPN `https://beeftown.vn/hook/vnpay-ipn`; xin danh sách IP máy chủ IPN của môi trường thật để đối chiếu `IP_IPN_THAT`.
3. **Gộp PR, deploy** web như mọi lần. Chưa đặt `VNPAY_MOI_TRUONG` thì website vẫn ở cổng thử y như trước — deploy lúc nào cũng được.
4. **Đặt ba bí mật cùng một lần** (dashboard Cloudflare → `beeftown` → Settings → Variables and Secrets — thêm / sửa cả ba rồi bấm **Deploy** một lần): `VNPAY_MA_TMN` = `BEEFTOW2`, `VNPAY_KHOA_BI_MAT` = Secret Key trong tệp `VNPAY-QR_PGW_BEEFTOW2_LIVE_Key.zip` (chép nguyên, không dấu cách, không qua chat), `VNPAY_MOI_TRUONG` = `that`. Hai bí mật tài khoản máy giữ nguyên.
5. **Thử một đơn thật số nhỏ** bằng thẻ / ví của mình: trang VNPay là `pay.vnpay.vn` và không còn dòng "Đang thử cổng VNPay" → trả xong về "Beeftown đã nhận tiền" → hộp thư ghi "Đã trả qua VNPay" **không** có CỔNG THỬ → log Workers có `[VNPay IPN] … da_ghi`. Log ghi `từ chối IPN từ IP …` thay vào đó là danh sách IP chưa đủ: thêm IP đó vào `VNPAY_IP_IPN` (giữ cả 7 IP mặc định). Rồi hoàn tiền đơn thử ở trang quản lý của VNPay và bấm "Khách hủy".
6. **Quay về cổng thử** (khi cần): đặt lại `VNPAY_MA_TMN` = `SLKGTE11`, Secret Key của `SLKGTE11`, `VNPAY_MOI_TRUONG` = `thu`.

Mã: `src/lib/vnpay.ts` (cấu hình, ký, kiểm chữ ký, dải IP, câu mã phản hồi), `src/lib/vnpay-hook.ts` (IPN, trang kết quả — tài khoản máy), `luotDatHang` / `luotTraLai` / `xuLyKetQuaVnpay` trong `src/lib/xu-ly-form.ts`, `src/components/TrangKetQuaVnpay.astro`, `src/pages/hook/vnpay-ipn.ts` (và `src/worker.ts` chặn đường đó trước Astro). Kiểm thử: `crm/test/test-mua-thit-vnpay.mjs` (database), `test-mua-thit-vnpay-web.mjs` (web).

### Trợ lý Trang — khung nhắn tin tư vấn chọn bò (0126)

Khánh 17/11/2026: "để khách tự chọn bò thì khó bán lẻ" — khách nhắn tự do như với nhân viên quầy, không bấm nút. 18/11/2026:
trợ lý tên **Trang**, xưng "em" ("Dạ em là Trang bên Beeftown ạ"), nói giọng người, **không chữ AI, bot, tự động trong
lời chào hay tin nào** (máy lọc `CAM_TRANG` chặn). Bản thử (artifact riêng tư 17–18/11) chuyển sang đây: lời dặn, kiến
thức năm phần thịt, bảng từ, máy giữ tiếng Việt, nhịp trả lời, sổ học.

**Đúng một chỗ khách biết đây là AI** (Khánh 18/11/2026 13:45: "dòng gạch dưới thôi, ai click vào mới thể hiện rõ"): dòng
gạch dưới nhỏ, màu xám, cố định ngay dưới tên Trang, hiện từ lúc mở khung, chữ hiện sẵn luôn có **"trợ lý ảo"** — ba cách
ghi ở `CACH_DONG_AO` của `src/lib/tro-ly-trang.ts` (1 "Trang là trợ lý ảo của Beeftown" · 2 "Trợ lý ảo · Chính sách tư
vấn" · 3 "Tư vấn bằng trợ lý ảo, có nhân viên theo dõi" — cách 3 chỉ hiện khi thật sự có nhân viên mở màn theo dõi).
**Khánh chọn cách 3** ngày 18/11/2026 (`CACH_DONG_AO_CHON` = 3; ảnh `kiem-tra/anh-chup/tro-ly-trang/9-dong-cach-*`,
`12-co-nhan-vien-truc`): chưa nhân viên nào mở màn theo dõi — kể cả từ giờ tới khi màn đó làm xong — thì khách thấy cách
1 "Trang là trợ lý ảo của Beeftown", không bao giờ thấy "có nhân viên theo dõi" khi không có ai. Bấm dòng đó mở
khung giải thích: Trang là trợ lý ảo (AI) trả lời theo thông tin quán đã duyệt; cách gặp nhân viên (có người trực thì
"nhân viên đang theo dõi"); giá do bảng giá; tin được lưu, số điện thoại và địa chỉ được che; link mục chat ở trang Quyền
riêng tư (`#tro-ly-trang`, vi / en / ko — nói Anthropic, 180 ngày). Chỉ "Chính sách tư vấn" thì không đạt: khách không
biết đang chat với AI. Khách hỏi người hay máy thì Trang nói thật "Dạ em là trợ lý ảo của Beeftown ạ" rồi mời liên hệ
quán; Trang không bịa đời tư hay việc chưa làm, không hứa nhân viên vào khung. Ảnh đại diện là chữ "T". Lý do (đã báo
Khánh): chính sách dùng của Anthropic, Luật Trí tuệ nhân tạo 134/2025/QH15, Điều 11 (hiệu lực 01/03/2026).

**Khi nào hiện** (`troLyTrangMo`): công tắc `hien_tro_ly_trang` (nhóm Mua thịt về ở `/noi-bo/noi-dung`, chỉ chủ; chưa
công bố = tắt) bật **và** trang Mua thịt về đang mở có gói đặt được **và** trang tiếng Việt hay tiếng Hàn
(`/ko/buy-meat` từ 23/11/2026; `/en/buy-meat` vẫn chờ Khánh chọn) **và** web đã nối database. Tắt JavaScript thì không
có gì của Trang (khung chỉ chạy nhờ script). Dưới dải ba điều có thẻ mời "Chưa biết chọn phần nào?" và nút viền
**Nhắn Trang** (nút chính của trang vẫn là Đặt hàng); bấm thì mở khung toàn màn hình điện thoại, khung 440px bên phải
từ 600px.

**Tiếng Hàn** (Khánh 23/11/2026: "Làm tiếng Hàn"): khách gõ chữ Hàn thì Trang trả lời tiếng Hàn — ở cả trang tiếng Việt;
tin không rõ tiếng ("ok", "4") thì theo câu Trang vừa nói, chưa nói gì thì theo trang đang mở (`ngonNguTraLoi` của
`src/lib/tieng-viet-trang.ts`; mỗi tin gửi kèm `nn` của trang). Trang tiếng Hàn chào bằng `LOI_CHAO_HAN`. Lời dặn có
phần TIẾNG HÀN (tên phần thịt đúng như trang tiếng Hàn ghi — 립아이 캡, 안창살, 부채살, 갈비살 —, độ chín 미디엄
레어…, 해요체, mẫu chat); khối cuối của lời dặn (không lưu đệm) ghi ngôn ngữ của lượt. Máy kiểm tiếng Hàn
(`chuNgoaiHan`, `chuCamHan`): mỗi tin phải có chữ Hàn, chữ La-tinh chỉ tên riêng và địa chỉ quán, không số tiền (원, 동),
không 저렴, 챗봇, 자동, không nhận là người — sai thì viết lại một lần, vẫn sai thì `thayBangTuHan` / bỏ tin / câu an
toàn tiếng Hàn. Thẻ phần thịt tiếng Hàn lấy từ `PHAN_THIT[...].han`; sản phẩm không có tên tiếng Hàn (sản phẩm thử,
phần thịt mới) thì Trang không nhắc khi nói tiếng Hàn. `cau_chua_biet` vẫn ghi tiếng Việt cho sổ học. Chữ tiếng Hàn do
Claude soạn — người Hàn của quán nên đọc lại (bảng chấm câu 46, 51–60, ngưỡng 9/10) trước khi quảng bá trang tiếng Hàn.
Đưa lên: deploy lại hàm `tro-ly-trang` (năm file, như bước 3 dưới) **và** web — chỉ một trong hai thì trang tiếng Hàn
chào tiếng Hàn mà hàm cũ trả tiếng Việt, hoặc ngược lại khung tiếng Hàn chưa hiện.

**Một lượt**: trình duyệt gửi `{cuoc, ma_tin, tin, tra_truoc, chi_nhanh}` (text/plain, không cookie) tới Edge Function
`tro-ly-trang` của Supabase (`crm/supabase/functions/tro-ly-trang`). Hàm che số điện thoại, email, địa chỉ, tên trong tin
khách → `tro_ly_mo_luot` (công tắc, giới hạn, lịch sử của cuộc, menu công khai, sổ học đã duyệt) → Claude Haiku 5.5 (không
suy nghĩ thêm, lời dặn lưu đệm, khuôn JSON bắt buộc) → máy kiểm tiếng Việt và chữ cấm (`src/lib/tieng-viet-trang.ts`,
cùng danh sách chữ cấm của web) — sai thì bắt viết lại **một** lần, vẫn sai thì thay bảng từ hoặc bỏ tin → `tro_ly_ghi_luot`.
Trang **không bao giờ ghi số tiền** trong tin: thẻ phần thịt và thẻ đơn do trang tự tính từ menu của chính nó
(`tinhDon`). **Cho vào đơn** đặt số gói vào các ô chọn có sẵn của form — đặt hàng vẫn đúng luồng cũ (form, VNPay).
Cần người thật: thẻ "Liên hệ nhân viên của quán" với đúng các kênh đã công bố (hotline, Zalo OA, Facebook); không kênh
nào thì câu ghi vào ô Ghi chú.

**Không hàng đông lạnh** (Khánh 07/12/2026: quán không giao thịt đông lạnh): `docMenu` của hàm bỏ mọi sản phẩm
`bao_quan = 'dong_lanh'` qua `giaoDuoc` của `trang.ts` (cùng luật với `giaoDuoc` của `src/lib/mua-thit-ve.ts` — PR #243 —,
hai lớp một luật), nên thực đơn của lượt, thẻ, dòng đơn và **Cho vào đơn** không bao giờ có gói đông lạnh — mã hay khóa
gói lạ Claude trả về bị `docKetQua` bỏ, kể cả câu cũ trả lại khi bấm đúp. **LA Galbi không bán** (Khánh 21/12/2026: "La GalBi không bán";
trước đó 07/12/2026 là thịt mát): Trang không có kiến thức LA Galbi, mẫu chat không gợi ý nó; gói còn trong database thì
Trang chỉ biết tên như mọi sản phẩm thử. Lời dặn và mẫu chat không có chữ cấp đông, rã đông, ngăn đá; một dòng dặn quán không giao thịt đông lạnh. Sản phẩm phải
ghi Bảo quản "Mát" ở `/noi-bo/ban-le` — còn ghi đông lạnh thì cả trang lẫn Trang đều không có nó. Kiểm thử:
`crm/test/test-tro-ly-trang-khong-dong-lanh.mjs`.

**Nhịp như người** (`NHIP`, bản thử 18/11 — Khánh: "phải chục giây, rồi có bong bóng"): 1–2 giây hiện "Đã xem" và bong
bóng đang soạn; tin đầu sau lời chào 9–11 giây, các lần sau 5–7 giây (máy chậm hơn thì không chờ thêm); tin thứ 2, 3 "gõ"
2–4 giây; thẻ sau tin cuối 0,8 giây. Mất mạng, Claude lỗi: câu hệ thống "Tin của anh/chị chưa được trả lời" và nút
**Gửi lại** (cùng mã tin — database không trả lời hai lần, không gọi Claude hai lần).

**Giới hạn và chi phí**: 30 lượt mỗi cuộc, 40 lượt mỗi giờ mỗi IP, 2.000 lượt mỗi ngày cả quán (`tro_ly_mo_luot`). Đo
ngày 18/11: lời dặn khoảng 7.200 token, mỗi tin trả lời khoảng 210 token — khoảng 87.000 đ một tháng ở mức 50 cuộc chat
mỗi ngày (có lưu đệm; không lưu đệm khoảng 221.000 đ). Nhật ký `tro_ly_luot` lưu chữ đã che, không IP, tự dọn sau 180 ngày
(cuộc chat và tin nhắn cũng vậy; tin nhân viên che số sau một ngày). Việc dọn chạy theo lượt chat — tắt công tắc lâu thì
dòng cũ chờ tới lượt chat kế tiếp.
Đèn **Trợ lý Trang** (bảng sức khỏe, khối Toàn thương hiệu): đỏ khi phần lớn tin khách trong 24 giờ không được trả lời.

**Nhân viên nhận chat** (Khánh 18/11/2026 13:35 — cổng theo dõi để nhân viên nhận tư vấn; **màn ở `/noi-bo` làm ở PR
sau**, dữ liệu và luồng có từ 0126): mỗi cuộc chat (`tro_ly_cuoc`) và từng tin (`tro_ly_tin` — khách đã che, Trang,
nhân viên, câu hệ thống) nằm ở database. Cuộc có trạng thái Trang / nhân viên nào đang trả lời và lý do cần người (khách
đòi gặp người > Trang mời liên hệ quán > khách vừa chốt đơn). Nhân viên nhận (`tro_ly_nhan_cuoc`) thì Edge Function
**không gọi Claude** cho cuộc đó: tin khách chỉ ghi cho nhân viên. Khung của khách hỏi lại hàm (`{hanh_dong: 'xem'}`)
mỗi 8 giây khi Trang trả lời, 2,5 giây khi nhân viên đang nhận — chỉ khi khung đang mở và thẻ trình duyệt đang hiện (repo
không dùng Supabase Realtime; khách không đăng nhập nên kênh realtime riêng tư không cấp được) — để nhận tin nhân viên,
"đang soạn tin…" của nhân viên, câu "Minh, nhân viên Beeftown, đã vào chat." và "Trang tiếp tục hỗ trợ anh/chị.". Tin
nhân viên có nhãn "Tên · Nhân viên Beeftown", đầu khung đổi sang nhân viên — không bao giờ dưới tên Trang. Nhân viên rời
màn theo dõi hơn 2 phút mà chưa trả thì cuộc tự về Trang (`tro_ly_tu_tra_lai`). Trả lại xong, lượt Trang kế tiếp có ghi
chú các tin nhân viên đã nhắn (`ghiChuNhanVien`). Quyền như hộp thư đơn mua thịt: chủ, quản lý, thu ngân đang làm, cuộc
của chi nhánh mình; bảy hàm `tro_ly_ds_cuoc`, `tro_ly_xem_cuoc`, `tro_ly_nhan_cuoc`, `tro_ly_tra_cuoc`,
`tro_ly_nv_gui`, `tro_ly_nv_dang_go`, `tro_ly_dang_truc` (màn theo dõi gọi 20–30 giây một lần). Chưa có: màn theo dõi,
tin Zalo báo nhân viên khi có cuộc cần người.

**Sổ học** (`/noi-bo/tro-ly` — chủ, quản lý viết và duyệt; marketing xem): câu Trang chưa biết tự vào "Chờ trả lời";
viết câu trả lời rồi **Lưu và duyệt** — Trang dùng từ tin nhắn kế tiếp. Câu trả lời phải qua máy kiểm của Trang (không
chữ nước ngoài, không chữ cấm, không số tiền). Ghi sẵn năm câu Khánh đã duyệt ở bản thử và câu "giờ mở cửa" (chờ trả lời).

**Đưa lên chạy thật — việc của Khánh, theo thứ tự** (sau khi PR được gộp):
1. Chạy `crm/supabase/migrations/0126_tro_ly_trang.sql` ở SQL Editor (cả file một lần), rồi `npm run doi-chieu` báo KHỚP.
2. Supabase → Edge Functions → Secrets: thêm `ANTHROPIC_API_KEY` (khóa API Anthropic — không ghi vào repo, chat hay log).
3. Deploy hàm `tro-ly-trang` với **verify_jwt = false** (như `zalo-translate`): Supabase MCP `deploy_edge_function`
   (project `bzfzutyuqwxjarlsmgjt`, entrypoint `index.ts`, năm file `index.ts`, `xu-ly.ts`, `trang.ts`,
   `tieng-viet-trang.ts`, `chuoi-cam.js` của `crm/supabase/functions/tro-ly-trang/`). Hàm đọc database bằng khóa
   service_role Supabase tự cấp — không bí mật nào khác.
4. Deploy web như mọi lần (`npm run deploy` trên máy có `web/.env`).
5. Thử thật trước khi bật cho khách: bật công tắc lúc vắng khách, nhắn trên iPhone và Android (trình duyệt thường, trong
   Zalo, Facebook): thấy "Đã xem", bong bóng, tin đầu khoảng 10 giây; hỏi "nhà 4 người nên lấy gì" → thẻ đơn, bấm Cho vào
   đơn → đơn của bạn đúng; hỏi "em là người hay máy" → nói là trợ lý ảo; bấm dòng gạch dưới → khung giải thích; tắt
   mạng rồi gửi → "chưa được trả lời"; xem
   `/noi-bo/tro-ly` có câu chưa biết; đèn Trợ lý Trang xanh.

Chấm trước khi bật: `crm/test/cham-trang/` — 50 câu khách hay hỏi, chạy đúng mã của hàm với Claude thật (README đầu
`cham-trang.mjs`); bật cho khách khi từ 45/50 câu Đạt. Mã: `src/lib/tro-ly-trang.ts`, `src/components/TroLyTrang.astro`,
`src/lib/tieng-viet-trang.ts`, `src/lib/tro-ly-noi-bo.ts`, `src/pages/noi-bo/tro-ly.astro`,
`crm/supabase/functions/tro-ly-trang/` (`trang.ts` lời dặn và kiến thức, `xu-ly.ts` một lượt, `index.ts` nối Deno; hai bản
chép `tieng-viet-trang.ts`, `chuoi-cam.js` phải đúng từng byte bản của web). Kiểm thử: `crm/test/test-tro-ly-trang.mjs`
(database), `test-tro-ly-trang-ham.mjs` (Edge Function, Claude giả), `test-cong-khai-tro-ly-trang.mjs` (khung),
`test-noi-bo-tro-ly.mjs` (sổ học), `kiem-tra/thu-day-du.mjs` nhóm 17 (trình duyệt thật).

---

## Meta Pixel (đo quảng cáo Facebook, Instagram)

Khánh giao 27/10/2026. Beeftown Pixel, ID `1486681409963017`, thuộc Business Beeftown (2104301050185040). ID là số
công khai nên để thẳng trong mã (`src/lib/meta-pixel.ts`), không cần biến môi trường. Mã gốc của Meta nằm ở cuối
`<head>` của `layouts/Trang.astro` — mọi trang công khai vi / en / ko, **trừ trang 404**. Không có ở `/noi-bo`, kho,
`/hook`, `/mini-app`, Beeftown Cân, Mini App Zalo. Máy chủ không gọi Meta: pixel chạy trong trình duyệt khách.

**Bật cho mọi người, không hỏi đồng ý** (Khánh chốt 27/10/2026). Bù lại: **không gửi thông tin cá nhân nào cho Meta**.
Mỗi sự kiện chỉ kèm `{ content_name: <tên trang>, language: 'vi' | 'en' | 'ko' }` — `guiSuKien()` tự dựng hai trường đó,
không nhận gì khác; `fbq('init')` chỉ có ID; So khớp nâng cao và Sự kiện tự động **giữ Tắt** trong Trình quản lý sự kiện (bật Sự kiện tự
động thì Meta tự gửi thêm chữ của mọi nút bấm và thông tin trang — trang Quyền riêng tư không còn đúng); form có ô họ tên,
số điện thoại là POST nên địa chỉ trang không bao giờ mang chúng. Trang Quyền riêng tư (ba thứ tiếng) ghi đúng Meta nhận
gì — đổi sự kiện thì sửa cả ba trang đó.

**Tải sau trang** (rà soát SEO 23/11/2026: `fbevents.js` là thứ nặng nhất trang — khoảng 105 KB truyền tải, 875 KB sau giải nén). Mã gốc vẫn
chạy ngay ở `<head>` và `fbq` có ngay, nên `init`, `PageView` và mọi sự kiện sau đó xếp hàng như cũ; chỉ việc chèn thẻ
`<script>` của `fbevents.js` bị hoãn tới sau sự kiện `load` của cửa sổ, rồi `requestIdleCallback` (hạn 2,5 giây; trình duyệt không có
thì chờ 200 ms). Tải xong, thư viện tự chạy lại cả hàng đợi theo đúng thứ tự — không sự kiện nào mất. Khác bản Meta đưa đúng một
dòng (`khoiMaPixel()` trong `meta-pixel.ts`; kiểm thử so từng ký tự). Đổi lại, khách rời trang **trước** sự kiện `load` thì lượt đó không
có `PageView`. Thẻ `<noscript><img>` giữ nguyên.

| Sự kiện | Khi nào | Ở đâu trong mã |
|---|---|---|
| `PageView` | mở trang | mã gốc |
| `ViewContent` | mở trang Thực đơn (`/thuc-don`, `/en/menu`, `/ko/menu`) | script của `Trang.astro` |
| `Contact` | bấm link `tel:`, Zalo (`zalo.me`), Messenger (`m.me`, `messenger.com`) ở mọi trang, cả bấm chuột giữa | script của `Trang.astro` |
| `InitiateCheckout` | bấm "Đặt hàng" ở Mua thịt về (có giỏ, đã qua chặn giỏ rỗng và bấm đúp); một lần cho mỗi giỏ; không kèm họ tên, số điện thoại, mã đơn | script của `TrangMuaThitVe.astro` |
| `Lead` | thẻ "đã nhận yêu cầu" của trang đặt bàn hiện ra — chỉ dựng khi database đã trả mã; một lần cho mỗi mã, kể cả bấm Back về trang lấy từ bộ nhớ đệm | script của `TrangDatBan.astro` |

Form ứng tuyển chỉ có `PageView`. Giới hạn đã biết: `InitiateCheckout` và `Contact` của link mở trong cùng thẻ gửi
ngay trước khi trang chuyển — fbevents.js chưa tải xong (mạng chậm) thì lời gọi còn trong hàng đợi và mất theo trang cũ,
nên hai số này có thể thấp hơn thật một chút. Không giữ khách lại để chờ gửi. Script của Meta bị chặn (trình chặn quảng cáo, mất mạng): trang, form đặt bàn, Mua
thịt về chạy như không có pixel — mọi lời gọi ngoài mã gốc qua `guiSuKien()` (kiểm `typeof fbq === 'function'`, không
bao giờ ném lỗi). Kiểm thử: `crm/test/test-cong-khai-meta-pixel.mjs` (mã gốc đúng từng chữ, gắn ở đâu, sự kiện, quyền
riêng tư), `kiem-tra/trinh-duyet.mjs` nhóm 12, `kiem-tra/thu-day-du.mjs` nhóm 13. Hai file trình duyệt chặn Meta ở mọi
context (`kiem-tra/chan-meta.mjs`) — CI không gửi lượt đo nào lên Pixel thật.

**Kiểm sau khi deploy:** Trình quản lý sự kiện → Beeftown Pixel → **Thử nghiệm sự kiện** → nhập `https://beeftown.vn` →
mở trang, mở Thực đơn, bấm số điện thoại → thấy `PageView`, `ViewContent`, `Contact` trong vài giây; tab Tổng quan có
lượt `PageView` trong khoảng 20 phút. Nên bật **Quyền truy cập lưu lượng** (Cài đặt của tập dữ liệu → danh sách cho
phép `beeftown.vn`): lượt từ máy chạy thử, `localhost` hay trang chép mã không vào số đo. API Chuyển đổi (Conversions
API) chưa làm. Tắt pixel: chưa có công tắc trong `/noi-bo` — gỡ khối mã gốc trong `Trang.astro` rồi deploy.

---

## Thẻ Google (đo quảng cáo Google Ads, Google Analytics 4)

Khánh giao 01/12/2026, sau email "Thiết lập thẻ Google trên trang web của bạn" của Google Ads (tài khoản 249-464-6711
chưa thấy thẻ nào trên beeftown.vn). Mã thẻ `AW-18599576014`, công khai nên để thẳng trong mã (`src/lib/google-tag.ts`).
Gắn y như Meta Pixel: mã gốc của Google trong `<head>` của `layouts/Trang.astro`, **ngay trước** khối Meta Pixel — mọi
trang công khai vi / en / ko, **trừ trang 404**; không có ở `/noi-bo`, kho, `/hook`, `/mini-app`, Beeftown Cân, Mini App
Zalo. Máy chủ không gọi Google: thẻ chạy trong trình duyệt khách.

**Đợt này chỉ có thẻ gốc.** Nó tự gửi một lượt xem trang (`page_view`) mỗi lần mở trang — Google Ads đếm được người tới
từ quảng cáo và gom danh sách người đã ghé trang để quảng cáo lại. **Chưa có sự kiện chuyển đổi nào** (đặt bàn, bấm gọi /
Zalo, đặt mua thịt): mỗi sự kiện cần một hành động chuyển đổi tạo trong Google Ads (Mục tiêu → Chuyển đổi), có nhãn dạng
`AW-18599576014/<nhãn>`. Có nhãn rồi thì đợt sau gửi `gtag('event', 'conversion', { send_to })` ở đúng những chỗ Meta
Pixel đang gửi `Contact`, `InitiateCheckout`, `Lead`, và kể thêm nút trên ba trang Quyền riêng tư.

**Bật cho mọi người, không hỏi đồng ý** — cùng quyết định với Meta Pixel (27/10/2026), cùng cái bù: **không gửi thông tin
cá nhân nào cho Google**. `gtag('config')` chỉ có mã thẻ. Trong Google Ads, **Chuyển đổi nâng cao** (Enhanced
conversions) và **dữ liệu do người dùng cung cấp** của thẻ Google phải **giữ Tắt**: bật thì thẻ tự đọc email, số điện
thoại trong form gửi cho Google — trang Quyền riêng tư không còn đúng. Form có ô họ tên, số điện thoại là POST nên địa
chỉ trang không mang chúng; địa chỉ trang kết quả VNPay mang mã đơn, số tiền, mã ngân hàng do VNPay gắn (Meta Pixel cũng
nhận y như vậy), không có họ tên hay số điện thoại. Trang Quyền riêng tư (ba thứ tiếng, cùng mục với Meta Pixel) ghi
đúng Google nhận gì.

**Tải sau trang**, như `fbevents.js`: khối nội tuyến của Google (dựng `dataLayer`, `gtag('js')`, `gtag('config')`) chạy
ngay ở `<head>` và giữ đúng từng chữ; thẻ `<script async src=gtag.js>` của bản Google bỏ đi, thay bằng đoạn chèn
`gtag.js` sau sự kiện `load` rồi `requestIdleCallback` (hạn 2,5 giây; không có thì 200 ms). `gtag.js` tải xong tự đọc lại
`dataLayer` — không lệnh nào mất. Khách rời trang trước sự kiện `load` thì lượt đó không có `page_view`. `gtag.js` bị
chặn (trình chặn quảng cáo, mất mạng): `gtag()` chỉ đẩy lệnh vào mảng, trang chạy như không có thẻ.

Kiểm thử: `crm/test/test-cong-khai-google-tag.mjs` (mã gốc đúng từng chữ trừ chỗ hoãn, tải sau trang, gắn ở đâu, quyền
riêng tư), `kiem-tra/trinh-duyet.mjs` nhóm 12b. Hai file trình duyệt chặn Google ở mọi context (`MAU_GOOGLE` trong
`kiem-tra/chan-meta.mjs`) — CI không gửi lượt nào lên tài khoản Google Ads thật.

### Google Analytics 4 (GA4)

Khánh giao 12/12/2026 (rà soát SEO beeftown.vn, việc số 2). Tài khoản GA "Beeftown", tài sản "beeftown.vn", luồng web
`https://beeftown.vn`, mã đo lường `G-3RMB7GNTKV`, tạo bằng admin@beeftown.vn. **Đi chung thẻ Google trên:** khối mã gốc
có thêm đúng một dòng `gtag('config', 'G-3RMB7GNTKV')` ngay sau dòng của Google Ads; một `gtag.js` chở cả hai đích.
Không thêm script nào, không đổi cách tải sau trang.

- **Đo lường nâng cao** của luồng để mặc định (Bật): GA4 tự đếm lượt xem trang, cuộn trang, bấm link ra trang khác (Zalo,
  Messenger…), bắt đầu điền và gửi form (chỉ tên form, không chữ trong ô), tìm kiếm trên trang, xem video, tải file. Tắt
  bớt mục nào trong GA4 (Quản trị → Luồng dữ liệu → beeftown.vn → Đo lường nâng cao) thì sửa đoạn Google Analytics trên
  ba trang Quyền riêng tư cùng lúc.
- **Sáu sự kiện của Beeftown**, chỉ tới GA4 (`send_to: 'G-3RMB7GNTKV'`), không tham số nào khác — Google Ads không nhận:
  - `generate_lead` khi thẻ "đã nhận" của form đặt bàn hiện (`components/TrangDatBan.astro`, cùng chỗ Meta Pixel gửi
    `Lead`, một lần cho mỗi mã đặt bàn — mã không tới Google);
  - `bam_goi` khi bấm link gọi điện `tel:`;
  - `bam_zalo` khi bấm link `zalo.me` (chân trang, "Nhắn Zalo" của trợ lý Trang, đặt thịt qua Zalo);
  - `bam_messenger` khi bấm link `m.me`, `messenger.com`, hoặc nút nhắn tin trỏ tới Trang Facebook: nút "Nhắn Beeftown"
    và "Nhắn qua Facebook" mang thuộc tính `data-nhan-tin` (`THUOC_TINH_NHAN_TIN`). Link Facebook ở chân trang và
    "Theo dõi Beeftown" không mang thuộc tính đó nên không tính (Khánh 17/12/2026: "Gắn sự kiện bấm Zalo, Messenger vào
    GA4"). Thêm nút nhắn tin mới trỏ tới Facebook thì gắn `data-nhan-tin`.
  - `bam_chi_duong` khi bấm link Google Maps (nút "Chỉ đường": `google_maps_url` của /noi-bo, hôm nay
    `maps.app.goo.gl`; cả `goo.gl/maps`, `maps.google.com`, `google.com/maps`). Khánh 18/12/2026. **Chỉ một nguồn:**
    trong GA4 không tạo quy tắc "Tạo sự kiện" `bam_chi_duong` từ `click` (link_domain maps.app.goo.gl); có quy tắc đó
    thì mỗi lần bấm thành hai. Sự kiện `click` của đo lường nâng cao vẫn có, tên khác, không trùng.
  - `bam_dat_ban` khi bấm link tới trang Đặt bàn (`/dat-ban`, `/en/book`, `/ko/book` — `DUONG_DAT_BAN`) hay gửi
    thanh hỏi bàn nhanh ở màn đầu trang chủ (form GET tới trang đó, `suKienGa4CuaForm`). Đang ở chính trang Đặt bàn thì
    không tính. Tách khỏi `page_view` của trang Đặt bàn (Khánh 18/12/2026: "Tách rõ page_view trang đặt bàn và click nút
    đặt bàn").

  Năm sự kiện bấm link bắt ở `layouts/Trang.astro`, cùng chỗ Meta Pixel gửi `Contact`, theo `suKienGa4CuaLink`. Hàm gửi:
  `guiSuKienGa4`, `guiSuKienGa4MotLan` trong `src/lib/google-tag.ts`.
- **Sự kiện chính:** trong GA4, Quản trị → Sự kiện → tab Sự kiện chính, `generate_lead` và `bam_goi` (từ 17/12) được
  đánh dấu. Một tên chưa có lượt nào thì không hiện trong danh sách để gắn sao: dùng "Tạo sự kiện" → nhập đúng tên, bật
  "Đánh dấu là sự kiện chính", "Tạo bằng mã", không đặt giá trị.
- **Giữ Tắt** "Thu thập dữ liệu do người dùng cung cấp" và Google Signals của tài sản, cùng lý do với Chuyển đổi nâng
  cao của Google Ads.

### Máy nội bộ không gửi lượt nào (16/12/2026)

Khánh: "Lọc lượt truy cập nội bộ trong GA4 đi". Mọi trang nội bộ (khung `NoiBo` và `Kho`, kể cả `/noi-bo/dang-nhap`) ghi
khóa `bt-luot-noi-bo` vào localStorage của beeftown.vn (`components/DanhDauLuotNoiBo.astro`, `src/lib/luot-noi-bo.ts`).
Trang công khai ở trình duyệt có khóa đó, hay ở máy thử (`localhost`, `*.workers.dev`), **không chèn
`gtag.js`**: đoạn chèn đứng sau `if(!LA_MAY_NOI_BO)` trong `khoiMaTheGoogle()`. Không lượt nào tới GA4 lẫn Google Ads —
nhân viên đặt bàn thử cũng không thành chuyển đổi. `dataLayer` và `gtag()` vẫn dựng, sự kiện cuối trang không ném lỗi.
Meta Pixel không đổi.

- **Không lọc theo IP:** WiFi khách (VLAN 50) đi chung đường FPT với mạng nội bộ, và IP PPPoE đổi theo nhà mạng.
- **Không dùng `traffic_type` + bộ lọc "Internal Traffic" của GA4:** thử trên trình duyệt thật 16/12, thẻ
  `G-3RMB7GNTKV` gửi `page_view` theo cài đặt của chính nó, bỏ qua tham số trên dòng `config` và cả `gtag('set')` có
  trước — `page_view` không mang `tt=internal`, bộ lọc không bỏ được phiên.
- **Máy mới cần tính là nội bộ** (máy nhân viên, trình duyệt dùng để kiểm tra trang): mở `beeftown.vn/noi-bo` một lần, không
  cần đăng nhập. Xóa dữ liệu trình duyệt thì máy đó lại tính như khách cho tới lần mở `/noi-bo` kế tiếp.
- Khách dùng Google Dịch (`*.translate.goog`) vẫn được đếm; localStorage bị chặn (duyệt riêng tư) thì tính như khách.

**Kiểm sau khi deploy:** dùng trình duyệt **chưa từng mở `/noi-bo`** (cửa sổ ẩn danh mới) — trình duyệt nội bộ không tải
thẻ nên Tag Assistant sẽ không thấy gì. Mở [Tag Assistant](https://tagassistant.google.com) → Thêm miền `https://beeftown.vn` → trang
mở ra, đợi vài giây → thấy thẻ `AW-18599576014`, `G-3RMB7GNTKV` và lượt `page_view`; bấm một link gọi điện, Zalo hay nút "Nhắn Beeftown" thì thấy `bam_goi`, `bam_zalo`, `bam_messenger`; bấm "Chỉ đường" thấy `bam_chi_duong`, bấm "Đặt bàn" thấy `bam_dat_ban`. Trong GA4,
Báo cáo → Thời gian thực có lượt xem trong vài phút. Trong Google Ads, trạng thái thẻ (Mục tiêu → Tóm
tắt, hoặc Công cụ → Nguồn dữ liệu → Thẻ Google) chuyển sang đang hoạt động trong khoảng 24 giờ. Tắt thẻ: gỡ dòng
`khoiMaTheGoogle()` trong `Trang.astro` rồi deploy.

---

## Giao diện nội bộ

`/noi-bo` cần một project Supabase đã chạy migration. Chưa nối thì trang đăng nhập nói thẳng là chưa nối và **không hiện ô đăng nhập** — một ô không đăng nhập được là lời nói dối có thêm bước.

**Không có khóa `service_role` ở đâu trong thư mục này, và sẽ không bao giờ có.** Cách hiển nhiên cho một trang quản trị là dùng khóa đó vì nó đi xuyên qua mọi RLS — và đó chính là lý do không dùng: một lỗi lập trình trong `/noi-bo` sẽ đi xuyên qua toàn bộ hệ thống phân quyền, trên cùng một Worker đang phục vụ trang công khai.

Thay vào đó nhân viên đăng nhập bằng Supabase Auth, access token của **họ** nằm trong cookie HttpOnly, và mọi truy vấn chạy dưới vai `authenticated` với đúng `auth.uid()` của người đó. RLS ở `0007`/`0010`/`0012` là luật duy nhất.

Hệ quả cụ thể: một người vai `marketing` đăng nhập sẽ soạn được bản nháp nhưng **không** công bố được, và giao diện không cần biết luật đó — chính trigger trong database từ chối, y như khi họ gõ SQL bằng tay.

**Tài khoản do chủ nhà hàng tạo trong Supabase Studio**, rồi nối `auth_uid` vào một dòng trong bảng `nhan_su`. Đăng nhập Supabase thành công mà không có dòng `nhan_su` thì vẫn bị từ chối — Supabase Auth trả lời "ai", bảng `nhan_su` trả lời "có phải nhân viên không".

**Lượt gửi form đăng nhập luôn kết thúc bằng 303 sang GET** (`guiFormDangNhap` trong `src/lib/phien.ts`): đăng nhập được thì vào `/noi-bo/kho`, không được thì về `/noi-bo/dang-nhap`. Trang dựng ngay trong trả lời của lượt POST là một mục lịch sử giữ nguyên thân form — cả mật khẩu — trong trình duyệt. Câu lỗi đi qua cookie `bt_loi_dang_nhap`: `HttpOnly`, `Path=/noi-bo/dang-nhap`, sống 60 giây, đọc một lần là xóa. Cookie chỉ mang **mã** của câu (`LOI_DANG_NHAP` — mã lạ thì bỏ) và email đã gõ để điền lại; không bao giờ mang mật khẩu, và địa chỉ chuyển tới không mang gì của form. Trang mang câu lỗi là `no-store`: Quay lại / Tiến về đó là form trống. Câu lỗi giữ nguyên chữ cũ ở cả hai thứ tiếng, kể cả câu "không phải do sai mật khẩu" khi Supabase bận. Rời trang nội bộ nào cũng xóa mọi ô mật khẩu / PIN (`src/lib/sau-dang-xuat.js`, đoạn mã dùng chung của hai khung NoiBo và Kho): trình duyệt giữ trang vừa rời trong bộ nhớ quay lại cùng chữ đã gõ — thử trên Chromium 156, gõ mật khẩu rồi bấm một link, Quay lại là thấy nguyên ô đó. Ba trang của máy tính bảng dùng chung (mở máy bằng PIN, gắn người / đổi PIN, đăng ký máy) cũng chỉ trả 303 cho lượt gửi form — `guiRoiChuyen`, `web/KHO.md` mục 3f. Trang "hệ thống đang bận" của một lượt POST tự thay mục lịch sử của nó bằng trang báo GET (mục "Supabase bận không phải là hết phiên" ngay dưới). Các form nội bộ khác còn báo lỗi ngay trong trả lời của POST: issue #194 — ở kho, trả lời đó tự thay mục lịch sử của nó bằng một mục không có thân form, để F5 không gửi lại (`src/components/kho/XoaThanPost.astro`, `web/KHO.md` mục 5); khung CRM thì chưa. Kiểm thử: `crm/test/test-noi-bo-dang-nhap.mjs`, `kiem-tra/trinh-duyet.mjs` nhóm 4 (bản build: lịch sử không còn mục POST nào), `kiem-tra/thu-day-du.mjs` nhóm 14 (đăng nhập sai thật qua Supabase Auth giả).

**Đăng xuất thu hồi phiên ở Supabase** (`dangXuat` trong `src/lib/phien.ts`), rồi mới xóa cookie: chỉ xóa cookie thì bản cookie ai đó đã chép từ trước vẫn vào được `/noi-bo` — theo mặc định của Supabase một phiên không có hạn nào (7 ngày chỉ là tuổi của cookie trên trình duyệt đã đăng nhập; muốn phiên tự hết hạn thì đặt Time-box hoặc Inactivity timeout ở mục Sessions của Supabase Authentication, cần gói Pro). Access token còn hạn thì tốn một lượt `/logout` (phạm vi `local` — máy khác của cùng người không bị đá ra, không đụng hạn mức đăng nhập chung); hết hạn thì đổi refresh token rồi thu hồi; Supabase bận hay mất mạng thì cookie vẫn bị xóa, phiên ở Supabase còn sống, và nhật ký Worker có một dòng `[qua-tai] đăng xuất · thu hồi phiên`. Trang chỉ đợi lượt thu hồi tối đa 4 giây: Supabase không trả lời thì trang Đăng xuất vẫn trả lời và cookie vẫn bị xóa. Lượt thu hồi còn dở lúc đó được giao cho `waitUntil` của Worker nên chạy tiếp tới khoảng 30 giây sau khi trang trả lời — không giao thì Worker cắt nó ngay (đã thử trên workerd) — và nhật ký có dòng `[qua-tai] đăng xuất · thu hồi phiên chưa xong trong hạn đợi`. Kiểm thử: `crm/test/test-noi-bo-dang-xuat.mjs`.

**Mọi trả lời của `/noi-bo` mang header bảo vệ** (`src/lib/header-noi-bo.ts`, gắn ở `src/middleware.ts` — chỗ duy nhất canh `/noi-bo`, nên trang mới tự có): `Content-Security-Policy: frame-ancestors 'none'` (thêm thành một chính sách riêng nên luôn thắng, kể cả khi trang tự đặt CSP) và `X-Frame-Options: DENY` — trang lạ không nhúng được `/noi-bo` vào khung ẩn để lừa bấm; `Cache-Control: private` khi trang chưa tự đặt (không bao giờ để `public`) — không proxy hay CDN nào giữ trang của một người đăng nhập. **Không ép `no-store` cho cả khu, cố ý**: trang "hệ thống đang bận" bảo người vừa gửi form hỏng bấm Quay lại rồi gửi lại, và với `no-store` thì bấm Quay lại là xin lại trang từ máy chủ đang bận — form đang gõ biến mất (đã thử trong Chromium 14/11/2026). Việc "người đến sau không thấy trang của người trước" làm đúng lúc cần — lúc một phiên kết thúc, bằng hai lớp. **Mọi trả lời kết thúc một phiên mang `Clear-Site-Data: "cache"`** — nút Đăng xuất, và cả lượt xin trang mà máy chủ thấy phiên đã bị Supabase từ chối hay tài khoản đã bị khóa (`xoaToken` của `src/lib/phien.ts` ghi nhớ "lượt này vừa kết thúc một phiên", `src/middleware.ts` gắn header): trình duyệt bỏ bản lưu đệm HTTP và các trang đã nằm trong bộ nhớ quay lại (bfcache) của nó. **Dấu phiên**: mỗi lần cookie phiên bị xóa (đăng xuất, phiên bị Supabase từ chối, tài khoản bị khóa — mọi đường đều qua `xoaToken`), máy chủ đổi cookie `bt_dau_phien` — một chuỗi ngẫu nhiên, không `HttpOnly`, `Path=/` (trang nội bộ còn mở được qua địa chỉ viết khác như `//noi-bo/…`, nên dấu phải thấy được ở mọi đường dẫn), không mang gì của phiên. Hai khung giao diện nội bộ in vào đầu mọi trang một đoạn mã nhỏ (`src/components/SauDangXuat.astro`, mã ở `src/lib/sau-dang-xuat.js`) kèm dấu máy chủ thấy lúc dựng trang. Đoạn mã giấu trang ngay lúc bấm Đăng xuất (Chromium đưa một trang ra từ bộ nhớ quay lại bằng khung hình CUỐI nó đã vẽ — giấu muộn hơn thì vẫn lóe một khung hình của trang cũ; bấm Dừng giữa chừng thì 10 giây sau trang hiện lại) và ở mọi lần rời trang; lúc trang hiện lại thì so dấu — không đổi thì cho hiện ngay, đã đổi thì giữ giấu và xin lại trang từ máy chủ (máy chủ đưa về trang đăng nhập). Bấm Quay lại mà trình duyệt dựng lại trang từ bản lưu đệm cũ (không hỏi máy chủ) và dấu đã đổi thì bản đó bị giấu ngay lúc tải rồi được xin lại — lớp này để không phải trông vào việc trình duyệt có nghe `Clear-Site-Data` hay không (trang vừa xin lại là một lượt mở thường, không vào nhánh này nữa, nên không lặp). **Xin lại là một lượt GET về địa chỉ đầy đủ của trang (bỏ phần sau `#`), không bao giờ `location.reload()`**: trang nội bộ báo lỗi của một lần gửi form ngay tại chỗ, trong trả lời của POST (trừ form đăng nhập — đoạn trên), và reload() do mã gọi trên trang đó làm trình duyệt gửi lại form mà không hỏi — vòng rà soát bốn (14/11/2026) đo được một lần ghi dưới quyền người đăng nhập sau và một lần đăng nhập lại dưới tên người trước, chỉ bằng nút Quay lại. Thấy hai cookie dấu cùng tên thì coi như dấu đã đổi. Dấu không đổi thì trang hiện lại y như lúc rời: bấm nhầm link rồi Quay lại, chữ đang gõ dở vẫn còn; làm mới token không đổi dấu. Lớp thứ hai là bắt buộc: thử bằng Chromium 156 và Chrome 153 bản đầy đủ (14/11/2026), header kia không gỡ được chính trang vừa bấm Đăng xuất khỏi bộ nhớ quay lại — thiếu lớp này thì trong khoảng 10 phút, bấm Quay lại vẫn thấy trang cũ (lớp dấu phiên thử trên Chromium 156). Đoạn mã in thẳng vào trang chứ không tải thành file riêng (lượt tải riêng hỏng là mất lớp này), không dựa vào đồng hồ của máy hay `localStorage`; giấu là đặt `visibility` của `<html>`, nên không CSS nào được tự đặt `visibility: visible` (kiểm thử đỏ). **Giới hạn đã biết**: trình duyệt nào KHÔNG nghe `Clear-Site-Data` mà vẫn hiện khung hình cuối đã vẽ của một trang rời đi TRƯỚC lúc phiên kết thúc thì có thể lóe một khung hình của trang đó khi bấm Quay lại, trước khi trang bị thay — trang rời đi không còn lượt vẽ nào để vẽ lại ở dạng đã giấu. Chromium nghe lệnh nên không gặp (mô phỏng bằng cách gỡ lệnh: 4/8 lần thấy một khung hình); chưa thử Safari, Firefox. (Bản Chromium rút gọn mà Playwright dùng mặc định không có bfcache; phép thử trong `kiem-tra/trinh-duyet.mjs` mở bản đầy đủ và có một phép đối chứng cho chuyện đó.) Trình duyệt tắt JavaScript và không hiểu header thì như trước đợt vá. Chế độ máy dùng chung tự đặt `no-store` cho từng trang. Trang công khai không bị đụng. Kiểm thử: `crm/test/test-noi-bo-header-bao-ve.mjs`, `crm/test/test-noi-bo-dang-xuat.mjs` (nhóm 8b: dấu phiên; nhóm 9 chạy chính đoạn mã đó với cửa sổ giả), trên bản build thật `kiem-tra/trinh-duyet.mjs` nhóm 4 (có phép đo khung hình bằng quay màn hình), và với đăng nhập thật qua Supabase Auth giả `kiem-tra/thu-day-du.mjs` nhóm 16 (bấm nút Đăng xuất thật rồi Quay lại ở một trang NoiBo và một trang Kho; phiên bị thu hồi ở Supabase rồi Quay lại về trang kết quả của một form: không lượt POST nào ra mạng, kể cả khi đã đăng nhập lại).

**Supabase bận không phải là hết phiên** (`src/lib/qua-tai.ts`). Đăng nhập, gia hạn phiên và mở máy tính bảng bằng PIN đi qua một cửa của Supabase Auth có hạn mức chung cho cả quán (Worker gọi từ Cloudflare nên cả quán là một IP). Bị từ chối vì bận (429), vì Supabase trục trặc (5xx) hay mất mạng thì token vẫn còn nguyên: `layPhien` trả `QUA_TAI` thay vì `null`, middleware trả trang 503 "hệ thống đang bận" (GET tự tải lại sau 5–10 giây, ngẫu nhiên để các máy không thử lại cùng lúc; POST nói rõ thao tác CHƯA được ghi), cookie giữ nguyên. Trang của lượt POST có đúng một dòng mã: `location.replace` sang trang báo GET `/noi-bo/chua-ghi` (`trangChuaGhi`, cùng từng chữ; middleware trả nó trước khi hỏi Supabase) — mục lịch sử của lượt POST giữ nguyên thân form (mật khẩu, PIN, refresh token Zalo), và F5 trên nó là gửi lại (issue #194). Vẫn là 503, không đổi sang 303: lượt POST nhận trả lời không phải lỗi thì trình duyệt bỏ bản lưu đệm của trang form, và lời dặn "bấm Quay lại rồi gửi lại" thành sai — đo trên Chromium 156 (16/11/2026): 303 thì không có bfcache là Quay lại phải hỏi máy chủ đang bận, form mất; 503 + `location.replace` thì có hay không có bfcache, Quay lại vẫn hiện đúng form, còn chữ đã gõ, không hỏi máy chủ. Đường dẫn trang vừa gửi đi theo cookie `bt_chua_ghi` (`HttpOnly`, `Path=/noi-bo/chua-ghi`, 5 phút; chỉ trang nội bộ — `duongNoiBoAnToan`) cho nút "Tải lại trang", không theo địa chỉ. JavaScript tắt thì như trước. Kiểm thử: `crm/test/test-noi-bo-qua-tai-post.mjs`, `kiem-tra/trinh-duyet.mjs` nhóm 4, `kiem-tra/thu-day-du.mjs` nhóm 15. Chỉ khi Supabase TỪ CHỐI token (hết hạn, bị thu hồi) mới đăng xuất. Đăng nhập bị 429 báo "nhiều người đăng nhập cùng lúc — không phải do sai mật khẩu". Mỗi lần gặp lỗi tạm thời ghi một dòng `[qua-tai]` vào nhật ký Worker (không token, không email). Nâng hạn mức và các việc hạ tầng khác: README gốc, mục "Hạ tầng cho 100 người dùng cùng lúc".

### Hiệu suất quảng cáo

`/noi-bo/quang-cao` (Khánh 23/12/2026), **chỉ chủ** vì có tiền chi. Một ngày: tổng chi, lượt bấm, lượt chỉ đường, so với
hôm trước, từng kênh, khách tự đặt bàn theo nguồn; dưới cùng là bảng 7 ngày. Chỉ xem, không đổi được quảng cáo.

- **Không có khóa quảng cáo nào ở web này.** Worker riêng `beeftown-google-ads` (mã ở kho riêng, cùng tài khoản Cloudflare)
  giữ quyền đọc Google Ads và token Facebook. Web gọi nó qua service binding `SO_QUANG_CAO` trong `wrangler.toml`, entrypoint
  `SoQuangCao`: đường nội bộ của Cloudflare, không có địa chỉ công khai. Worker kia giữ số 5 phút.
- **Thứ tự đưa lên:** Worker `beeftown-google-ads` có entrypoint `SoQuangCao` phải lên TRƯỚC. Thiếu nó thì `wrangler deploy`
  của web dừng, bản web đang chạy giữ nguyên.
- **Facebook** cần chủ tạo token chỉ có quyền `ads_read` rồi tự dán trên Cloudflare (`META_ADS_TOKEN`). Chưa có token thì trang
  ghi "Chưa nối số Facebook", số Google vẫn hiện.
- **Không đọc được khác với số 0:** từng kênh nói riêng, khối tổng ghi đang thiếu kênh nào.

### Menu và trang Tất cả chức năng

Mọi màn của phần nhà hàng nằm trong **một** danh sách: `src/lib/dieu-huong-noi-bo.ts` (tên, tên ngắn,
vai được thấy, biểu tượng, nhóm). Thanh menu của `NoiBo.astro` và menu người dùng bên kho đều đọc từ đó —
thêm một màn mới là thêm một dòng ở đây, vai khớp với RLS / dòng chặn đầu trang.

- **Máy tính / tablet**: thanh trên có mọi mục, xuống dòng khi hẹp (không cuộn ngang).
- **Điện thoại (≤ 640px)**: thanh đáy tối đa 5 nút có biểu tượng. Vai có quá 5 mục, hoặc vào được kho,
  thấy 4 mục hay dùng + **Thêm** → `/noi-bo/chuc-nang`: mọi màn nhà hàng và từng màn kho theo nhóm, có ô
  tìm (`src/lib/ban-do-chuc-nang.ts`, `src/components/BanDoChucNang.astro`). Vai chỉ-kho mở trang đó thì
  chuyển sang trang Khác của kho.

`crm/test/test-noi-bo-dieu-huong.mjs` giữ: thanh đáy ≤ 5 nút, không mục nào nằm ngoài cả thanh đáy lẫn
trang Tất cả chức năng, vai của từng mục đúng như trang đó cho vào, ô tìm đúng dấu tiếng Việt.

### Video đào tạo (`/noi-bo/dao-tao`, migration 0117, học viên 0119)

Video training để trên YouTube ở chế độ **Không công khai**, nhúng vào trang này cho mọi nhân viên đang đăng nhập —
bảy vai người, kể cả vai kho (mục "Đào tạo" đứng sau "Kho" trên thanh của họ, và trong "Phần khác của nhà hàng" ở menu
kho) — và cho tài khoản học viên của buổi đào tạo. Chủ và quản lý sửa tên / mô tả, xóa ngay trên trang
(`src/lib/video-dao-tao.ts`). Trang không có mục thêm video (Khánh 14/11/2026: "Không cần mục này").

- **Mã video nằm trong database** (bảng `video_dao_tao`), không trong mã nguồn: repo công khai. RLS chỉ cho người đang
  đăng nhập đọc; `crm/test/test-noi-bo-video-dao-tao.mjs` quét `web/src` để không file nào chứa mã video.
- **Giới hạn đã chốt (Khánh, 14/11/2026):** cổng đăng nhập giấu link, không khóa video — người đang xem vẫn chép được
  link YouTube, người đã nghỉ còn giữ link vẫn mở được. Chấp nhận vì nội dung không nhạy cảm. Cần khóa thật: Cloudflare
  Stream (link ký, tự hết hạn) — thay cột `youtube_id`, không thay trang.
- Khung nhúng là `<iframe loading="lazy">` của `youtube-nocookie.com`, không JavaScript.
- Xóa ở đây chỉ gỡ khỏi trang; video vẫn còn trên YouTube.

**Thêm video: thẳng vào database** — chủ, hoặc phiên Claude của chủ qua Supabase, chạy một câu `insert` trên project
production (SQL Editor, hoặc công cụ chạy SQL của Supabase khi chủ bấm xác nhận):

```sql
insert into video_dao_tao (youtube_id, tieu_de, mo_ta)
values ('AbCdEfGhIjK', 'Bài 1 — Đón khách và xếp bàn', null);
```

- `youtube_id`: 11 ký tự sau `youtu.be/` hoặc `watch?v=` của link (`AbCdEfGhIjK` ở trên là mã giả). `layMaYoutube` trong
  `src/lib/video-dao-tao.ts` tách đúng mọi kiểu link YouTube hay gặp. Trùng mã thì database từ chối — mỗi video một dòng.
- `tieu_de`: 1–150 ký tự, không khoảng trắng đầu / cuối — nhân viên thấy đúng tên này. `mo_ta`: `null` hoặc 1–1.000 ký tự.
- Thứ tự trên trang là thứ tự thêm (`created_at`): thêm bài 1 trước. Trên YouTube: Chế độ hiển thị **Không công khai**,
  để bật **Cho phép nhúng** (mặc định bật) — tắt thì khung báo video không phát được ở trang khác.

**Tài khoản học viên** (vai `hoc_vien`, migration 0118 chạy riêng rồi 0119) — một tài khoản demo cả lớp dùng chung:

- Chủ tạo ở **Kho › Cài đặt › Nhân viên**, vai "Học viên — chỉ xem video đào tạo"; mật khẩu tạm hiện một lần. Hết buổi
  bấm **Khóa tài khoản** ở cùng màn. **Buổi sau tạo tài khoản mới** với email khác (ví dụ `daotao+1611@beeftown.vn`)
  thay vì **Mở lại**: web không đổi được mật khẩu, nên mở lại là mở cho cả lớp trước.
- Mật khẩu chung là giới hạn đã biết: ai đăng nhập được cũng tự đổi được mật khẩu (hay email) của tài khoản đó thẳng qua
  Supabase Auth bằng khóa anon công khai — RLS không chặn được việc này. Bị đổi thì cả lớp không đăng nhập lại được
  bằng mật khẩu cũ: khóa tài khoản đó, tạo tài khoản học viên mới (một phút ở màn Nhân viên).
- Database: vai này chỉ đọc `video_dao_tao` và dòng `nhan_su` của chính nó — không bảng CRM, bảng kho, không ghi được
  gì; khóa tài khoản là đọc 0 dòng ngay. `crm/test/test-noi-bo-hoc-vien.mjs` quét mọi bảng, mọi hàm.
- Web: `src/middleware.ts` đưa mọi trang `/noi-bo` khác — kể cả kho và trang chưa có — về `/noi-bo/dao-tao`; đăng nhập
  xong cũng vào thẳng đó (`chuyenHuongHocVien`, `src/lib/dieu-huong-noi-bo.ts`). Không thanh menu (chỉ một mục), không
  nút sửa / xóa; còn nút English / Tiếng Việt và Đăng xuất.
- Cả lớp đăng nhập cùng lúc dễ chạm hạn mức đăng nhập của Supabase (README gốc, "Hạ tầng cho 100 người dùng cùng
  lúc"): mỗi máy đăng nhập một lần rồi giữ nguyên phiên.

### Tiếng Anh ở giao diện nội bộ

Mọi trang nội bộ có nút **English / Tiếng Việt** ở đầu trang. Lựa chọn là của **trình duyệt** (cookie `nb_ngon_ngu`, sống dưới `/noi-bo`), không nằm trong đường dẫn như trang công khai: một link `/noi-bo/tin-tuyen-dung/<id>` phải mở đúng tin đó dù người mở đọc tiếng gì. Chưa chọn thì là tiếng Việt.

Viết thêm chữ cho giao diện nội bộ theo hai đường:

- **Chữ của trang** (tiêu đề, nhãn, nút, câu dẫn) nằm ngay trong trang, dạng `{ vi, en }`, đọc qua `dichNB(nn, …)` — `nn` lấy bằng `nnCua(Astro)`. Thư viện trả câu cho người đọc (`lib/cong-tac.ts`, `lib/tin-tuyen-dung.ts`, `lib/cai-dat.ts`…) nhận thêm tham số `nn`, mặc định `'vi'`.
- **Câu thông báo trang không tự viết** — lỗi `raise exception` của database, lý do máy dịch hỏng lưu trong sổ bản dịch — đi qua `dichCau(nn, câu)` ở `lib/cau-noi-bo.ts`: tra đúng câu tiếng Việt, rồi tới mẫu có `%`. Thêm một `raise exception` mới ở migration phần CRM thì thêm bản tiếng Anh vào đó.

`crm/test/test-noi-bo-tieng-anh.mjs` giữ hai điều này: câu lỗi database mới chưa có bản tiếng Anh, hoặc chữ Việt mới nằm ngoài cặp `{ vi, en }` ở màn CRM, là test đỏ.

**Bẫy khi tách câu:** Astro 7 (`compressHTML: 'jsx'`) bỏ hẳn khoảng trắng có xuống dòng giữa hai nút. Câu cũ viết liền trong một đoạn chữ thì xuống dòng thành dấu cách, nhưng tách thành `{t.cau1}` ⏎ `{t.cau2}` thì hiện "Câu một.Câu hai.". Viết hai mẩu trên cùng dòng cách một dấu cách, hoặc thêm `{' '}`. Chữ viết thẳng rồi xuống dòng trước một thẻ cũng dính: chân trang `© … Beeftown ·` ⏎ `<span lang="en">…</span>` từng ra trang thành "·Beef". `crm/test/dinh-chu.mjs` đọc template bằng bộ đọc của Astro và báo những chỗ này cho từng thứ tiếng — đọc cả từ điển `{ vi, en }` / `{ vi, en, ko }` trong file lẫn câu của `lib/chu.ts` (`chu(ngonNgu)`, `THUONG_HIEU`). Ba test chạy nó: hai test tiếng Anh (kho, nội bộ) và `crm/test/test-cong-khai-dinh-chu.mjs` cho mọi file `.astro` ngoài khu nội bộ (`pages/noi-bo/`, `components/kho/`, layout `Kho` / `NoiBo`) — tự tìm cả thư mục con, trang công khai mới tự được quét. `<span>` chỉ được coi là chữ khi trơn (chỉ `lang`, hoặc lớp `.lien`) và đứng cạnh chữ; `<span class>` khác là nhãn / huy hiệu, CSS lo khoảng cách.

**Phần kho** dùng cùng nút, cùng cookie, cùng hai đường trên, thêm ba chỗ riêng:

- **Câu báo sau khi ghi** (`KetQua` trong `lib/kho/chung.ts`, đi qua cookie `bt_kho_bao` sang trang sau) mang cả bản tiếng Anh: thư viện trả `kqHai(ok, { vi, en })` hoặc `{ ok, cau, cauEn }`; lỗi thì `kqLoi(error, { vi, en })`. `BaoKho` hiện `cauEn` ở màn tiếng Anh, không có thì tra `dichCau`. Hàm kiểm dữ liệu trả `loi` kèm `loiEn` cùng thứ tự.
- **Bảng nhãn** có bản hai thứ tiếng tên `…_NB` (`TRANG_THAI_CHUNG_TU_NB`, `TEN_LOAI_SO_CAI_NB`…); bảng tên cũ chỉ tiếng Việt dựng lại từ đó cho code và test cũ. Trang đọc bằng `nhanKho(BANG_NB, ma, nn)` hoặc `trangThaiKho(ma, nn)`. Số: `dinhDangKg/Tien/PhanTram(x, …, nn)` — tiếng Anh viết `1.25`, `450,000 ₫`.
- **Câu lỗi database của kho** nằm ở `lib/kho/cau-kho-en.ts`: câu cố định đúng từng chữ, câu có `%` viết nguyên câu `raise` và bản tiếng Anh đặt `{1}`, `{2}`… vào chỗ từng giá trị.

Mỗi trang kho lấy ngôn ngữ từ `k.nn` (`moTrangKho`). `crm/test/test-kho-tieng-anh.mjs` giữ các luật này cho kho: chữ Việt ngoài `{ vi, en }` (bộ quét `crm/test/quet-chu-viet.mjs`), trang gọi hàm có tham số `nn` mà không truyền (`crm/test/kiem-nn.mjs`), câu `raise exception` của migration kho chưa có bản tiếng Anh, và chữ dính nhau vì xuống dòng (`crm/test/dinh-chu.mjs`) — đều là test đỏ. Chỗ cố ý giữ tiếng Việt (file MISA, đơn vị lưu trong database như "gói", "khay") ghi ở `CO_Y` / `KHONG_QUET` trong test đó, kèm lý do.

---

## Sức khỏe hệ thống (đầu trang Tổng quan)

Chủ và quản lý mở `/noi-bo` là thấy ngay phần nào đang hỏng, thay vì đợi khách báo. Trước đây việc chạy nền 5 phút dừng (ví dụ mất bí mật Worker sau một lần deploy) thì chỉ có log của Worker biết.

- **Database** (`suc_khoe_he_thong()`, migration `0055`) chỉ trả số đếm và mốc giờ, không bảng mới, không dữ liệu cá nhân, không câu lỗi thô. Chủ thấy mọi chi nhánh đang hoạt động, quản lý thấy chi nhánh của mình.
- **Mức và câu vi/en** do `src/lib/suc-khoe.ts` quyết định; `src/components/SucKhoeHeThong.astro` chỉ vẽ — mức bằng hình (tam giác đỏ, hình thoi xám, chấm đen, vòng rỗng) và nhãn chữ (**Xử lý ngay**, **Xem hôm nay**, **Ổn**, **Chưa bật**). Tên mức trong mã (`do`, `vang`, `xanh`, `tat`) giữ; bảng dưới gọi theo nhãn. Ngưỡng so với mốc giờ (nhịp tim, lỗi mới, im lặng) nằm ở đầu file đó; ngưỡng đếm (2 / 24 giờ, 2 / 7 ngày, 30 phút tin kẹt) nằm trong SQL của `0055`.

| Đèn | Xử lý ngay (mức `do`) | Xem hôm nay (mức `vang`) |
|---|---|---|
| Bộ gửi tin Zalo | quá 30 phút không có lượt gửi nào CHẠY XONG (tính từ lúc bật — `bat_luc`, không phải `updated_at`, vì lượt nào bắt đầu cũng làm mới nó); lượt gần nhất lỗi | chế độ thử — khách thật chưa nhận gì |
| Bot Messenger | tin gần nhất của khách bị lỗi, trong 60 phút qua | có lỗi trong 7 ngày; bật mà 72 giờ không nhận được tin nào (tính từ tin gần nhất hoặc lúc bật — sửa lời chào không xóa cảnh báo) |
| Máy dịch | — | ô máy tự dịch bị lỗi quá 15 phút (không tính dữ kiện công bố — nó có dòng việc riêng trên trang) |
| Đặt bàn (từng chi nhánh) | yêu cầu đã qua giờ hẹn / chưa tới hẹn mà chờ quá 24 giờ; form mở mà chi nhánh chưa có bàn | chờ 2–24 giờ (ba nhóm không chồng nhau) |
| iPOS | quá 30 phút không có lượt cron TỰ CHẠY XONG; khung **Mất kết nối** của màn Kết nối iPOS | chưa cấu hình đủ; khung **Cần xem** của màn Kết nối iPOS |
| Sổ kho | lô có tồn lệch sổ kho (dữ liệu đã sai — báo người quản trị kỹ thuật) | — |
| Tin Zalo | tin giao dịch đến hạn quá 30 phút mà chưa gửi | tin đến hạn trong 24 giờ qua mà hỏng / bị từ chối |
| Hồ sơ ứng tuyển | chưa ai mở quá 7 ngày | chưa ai mở 2–7 ngày |
| Sao lưu dữ liệu (`0058`) | chưa có bản sao lưu nào; bản dùng được (khôi phục thử đạt) gần nhất quá 36 giờ | lượt gần nhất hỏng hoặc khôi phục thử không đạt (vẫn còn bản dùng được trong 36 giờ); không đọc được số liệu |
| Báo động (`0060`) | quá 30 phút không có lượt báo động nào chạy xong; lượt gần nhất lỗi (gửi hỏng, không đọc được số liệu) | có kênh mà 26 giờ không gửi được tin nào (tóm tắt 8 giờ sáng phải tới mỗi ngày) |
| Dọn dữ liệu cá nhân (`0074`) | hồ sơ ứng tuyển quá hạn lưu 6 tháng **hơn 7 ngày** mà chưa ẩn danh (lời hứa trên trang quyền riêng tư) | hồ sơ vừa quá hạn (1–7 ngày); vé tải CV chưa dùng hết hạn quá 7 ngày (có thể còn CV mồ côi); dữ liệu đo lường quá 90 ngày + 7; database chưa chạy `0074` |

**Chưa bật** (vòng rỗng xám) = chưa bật / chưa dùng. **Không đọc được số liệu thì bảng nói thẳng là không đọc được** — không bao giờ hiện "mọi thứ đang chạy tốt" khi không biết. Database chưa chạy `0055` thì bảng báo cần migration đó.

Bảng chỉ hiện khi có người mở trang; việc tự báo khi đèn chuyển đỏ ở mục **Báo động** ngay dưới — nó đánh giá bằng chính `danhGiaSucKhoe()` nên cùng ngưỡng, cùng câu với bảng.

Thêm việc chạy nền hay dịch vụ ngoài mới: xem mục 9 của `CLAUDE.md`.

## Báo động (tự báo khi đèn chuyển đỏ)

Việc chạy nền đọc đúng số liệu của bảng sức khỏe 5 phút một lần và báo cho chủ nhà hàng khi một đèn **mới chuyển đỏ**, gửi tóm tắt 8 giờ sáng, và báo khi hết đỏ.

**Trạng thái: phần lõi xong, CHƯA chọn kênh.** Việc báo động chạy, giữ sổ sự cố, có đèn "Báo động" trên bảng — nhưng chưa gửi tin đi đâu (đèn xám "chưa chọn kênh"). Chọn kênh: cuối mục này.

- **Database** — `0059` (vai máy `may_bao_dong`, **chạy riêng**) và `0060`: sổ sự cố (mỗi đèn đỏ một sự cố đang mở, không lưu câu chữ), khóa lượt, bốn RPC chỉ máy gọi được. Máy đọc số liệu qua `suc_khoe_so_lieu` và `suc_khoe_sao_luu_so_lieu` — đúng số liệu bảng thấy (kể cả đèn Sao lưu của `0058`), không mở quyền kho / CRM nào. Riêng đối soát sổ kho (quét cả sổ) máy dùng lại kết quả dưới 30 phút, như `0055` đã dặn cho sổ lớn — nên đèn Sổ kho trong tin báo có thể chậm tới 30 phút so với bảng (bảng vẫn quét mỗi lần mở).
- **Web** — luật `src/lib/bao-dong-chinh-sach.ts` (thuần, theo giờ của database), câu chữ `src/lib/bao-dong-tin.ts`, hợp đồng kênh `src/lib/bao-dong-kenh.ts`, việc chạy nền `src/lib/bao-dong.ts`.
- **Cron riêng** `2-59/5 * * * *` (phút 2, 7, 12…) — lệch cron iPOS / Zalo, để hai việc đó quá tải hay treo không kéo việc báo động chết theo.

| Tình huống | Làm gì |
|---|---|
| Đèn đỏ hai lượt liền (≥ 4 phút) | Báo. Đỏ một lượt rồi tự hết → không báo |
| Ban đêm 22:00–07:00 | Chỉ đèn **hệ thống** (Bộ gửi Zalo, Bot Messenger, iPOS, Sổ kho, Máy dịch, Sao lưu dữ liệu, Báo đặt bàn cho nhân viên, không đọc được số liệu) báo ngay. Đèn **khách** (Đặt bàn, Hồ sơ, Tin Zalo, Dọn dữ liệu cá nhân) giữ lại; lượt đầu sau 07:00 gửi gộp nếu vẫn đỏ |
| Hết đỏ | Chờ 15 phút liền mới đóng sự cố; đỏ lại trong 15 phút vẫn là sự cố cũ, không báo lại; đỏ lại sau khi đã hết đỏ đủ 15 phút là lần hỏng mới, được báo như thường (kể cả khi tin hết đỏ của lần trước đang giữ tới 07:00). Sự cố đã báo → "đã ổn lại" / "hết đỏ, còn cần xem hôm nay" / "đã tắt"; chi nhánh ngừng hoạt động → đóng im lặng. Ban đêm, đèn hệ thống chỉ báo hết đỏ ngay khi tin báo đỏ của nó cũng đến trong đêm đó (người nhận đã biết); còn lại — đèn khách, đèn đã báo đỏ từ trước 22:00 như Sao lưu ổn lại lúc 3 giờ sáng — đợi 07:00 |
| Một đèn đỏ đi đỏ lại | Tối đa 5 tin "mới đỏ" mỗi đèn từ 8 giờ sáng tới 8 giờ sáng hôm sau; tin thứ 5 nói rõ sẽ không nhắn riêng nữa tới bản tóm tắt |
| 8 giờ sáng mỗi ngày | Tóm tắt, **kể cả khi mọi đèn Ổn** — không thấy tin sáng nghĩa là chính việc báo động đang hỏng. Lỡ 8 giờ thì gửi bù tới 22:00 |
| Không đọc được số liệu | Không đóng sự cố nào (không có "đã ổn lại" giả); hai lượt liền → một tin "báo động đang mù" |
| Gửi hỏng (mạng, 5xx, quá 10 giây) | Không đánh dấu "đã báo", đèn "Báo động" đỏ, lượt sau gửi lại. Gửi được mà ghi database hỏng → có thể lặp đúng một tin (thà lặp còn hơn mất) |
| Chưa chọn kênh | Vẫn theo dõi, không gửi, không đánh dấu. Ngày có kênh: gửi ngay tin "đã nối kênh" liệt kê những gì đang đỏ — không dồn tin cũ |

Mỗi lượt gộp thành **một** tin; câu của từng đèn lấy nguyên từ bảng (chỉ số đếm và mốc giờ — không tên khách, SĐT, câu lỗi thô). Thêm đèn mới vào `suc-khoe.ts` thì xếp nó vào `NHOM` của `bao-dong-chinh-sach.ts` (hệ thống hay khách) — quên thì `astro check` báo lỗi.

### Cài một lần

1. Chạy `0059` **một mình**, rồi `0060` — trên Beeftown-thu trước; production chỉ sau khi PR được gộp.
2. Tạo tài khoản máy: Supabase → **Authentication → Users → Add user** (`may-bao-dong@<tên miền của quán>`, mật khẩu dài ngẫu nhiên, **Auto confirm**), chép `User UID`, rồi SQL Editor (chi nhánh nào cũng được — bảng `nhan_su` bắt vai khác chủ phải có chi nhánh; máy đọc mọi chi nhánh đang hoạt động):
   ```sql
   insert into nhan_su (auth_uid, chi_nhanh_id, ho_ten, vai_tro)
   values ('<User UID>', (select id from chi_nhanh order by ma limit 1), 'Máy báo động', 'may_bao_dong');
   ```
3. Hai bí mật Worker (cách đặt như mục Zalo): `BAO_DONG_MAY_EMAIL`, `BAO_DONG_MAY_MAT_KHAU` — đúng email / mật khẩu trên.
4. `npm run deploy` khi CI xanh.
5. Kiểm trong 15 phút: Cloudflare → Workers & Pages → `beeftown` → Settings → **Triggers** có **2 cron**; **Logs** có dòng `[bao-dong] lượt xong — …` ở phút :02, :07, …; đèn "Báo động" trên bảng xám "chưa chọn kênh … (lượt gần nhất X phút trước)" — không phải "chưa chạy lần nào".

Vai `may_bao_dong` không đọc được bảng nào; nó chỉ gọi được bốn RPC `bao_dong_*`. Chạy thử trên máy: `npx wrangler dev --config dist/server/wrangler.json` rồi `curl "http://localhost:8787/cdn-cgi/handler/scheduled?cron=2-59%2F5+*+*+*+*"`. **Tạm dừng báo**: xóa bí mật `BAO_DONG_MAY_MAT_KHAU` (đèn Báo động đỏ sau 30 phút — cố ý, để không ai quên bật lại). **Thay mật khẩu máy**: đổi ở Supabase rồi đặt lại bí mật. Nếu Cloudflare không nhận `2-59/5 * * * *`: dùng `2,7,12,17,22,27,32,37,42,47,52,57 * * * *` ở `wrangler.toml` và đổi `CRON_BAO_DONG` trong `src/lib/bao-dong.ts` cho trùng (`test-bao-dong-web.mjs` kiểm hai chỗ khớp nhau).

### Chọn kênh sau

Mỗi kênh là một file `src/lib/bao-dong-kenh-<ten>.ts` cài `KenhBaoDong` (chỉ trả `ok` khi dịch vụ xác nhận đã nhận tin; hết giờ / 5xx / 429 → tạm thời), một dòng trong `chonKenhBaoDong`, bí mật Worker của kênh, một file test với fetch giả, một dòng ở đây. **Không cần migration.**

- **Telegram (khuyên dùng)** — miễn phí, báo đẩy trên điện thoại, không phụ thuộc thứ nó theo dõi. Cần: tạo bot với @BotFather, bấm Start, gửi một tin để lấy mã chat.
- **Email qua Cloudflare** — cần bật Email Routing cho beeftown.vn (đổi bản ghi MX), xác minh địa chỉ nhận, thêm `send_email` vào `wrangler.toml`. Chậm được để ý; hợp làm kênh phụ.
- **Zalo ZBS** — cần mẫu tin được duyệt, tốn phí mỗi tin. Không nên làm kênh chính: tin "bộ gửi Zalo đã dừng" lại phải đi qua chính bộ gửi đó.

Kiểm thử: `node crm/test/test-bao-dong.mjs` (database) và `node crm/test/test-bao-dong-web.mjs` (luật từng mốc giờ, câu chữ, việc chạy nền đầu–cuối với kênh giả).

## Bản dịch tự động (tiếng Anh và tiếng Hàn)

Tiếng Việt là bản gốc duy nhất người ta soạn. Bản tiếng Anh và tiếng Hàn do **Gemini** dịch mỗi khi câu tiếng Việt đổi, rồi lên trang ngay — sau khi qua **đúng bộ lọc chữ cấm** mà `npm run quet` dùng (`src/lib/chuoi-cam.js`). Bộ lọc có cả mẫu tiếng Anh và tiếng Hàn: máy dịch rất hay biến "nướng tại bàn" thành 숯불구이 (nướng than), trong khi nhà hàng nướng vỉ gas.

| Sửa ở đâu | Khi nào dịch |
|---|---|
| Màn soạn tin tuyển dụng | Ngay sau khi bấm Lưu, chạy nền — tải lại trang sau vài giây là thấy. Nút **Dịch ngay** để chờ và xem kết quả tại chỗ. |
| Màn công tắc nội dung | Trước khi lưu, trong cùng lần bấm (chờ vài giây). Dòng đã công bố là bất biến (`0010`), nên bản dịch phải đi cùng phiên bản. |
| Supabase Studio (thực đơn, chú thích ảnh…) | Lần kế tiếp chủ nhà hàng, quản lý hoặc marketing mở một trang `/noi-bo` — tối đa một lượt mỗi phút. |

**Ba luật**, nằm ở database (`0036`) nên đúng bất kể sửa bằng đường nào:

- Bản dịch là bản dịch của **một** câu tiếng Việt cụ thể. Câu gốc đổi là bản dịch hết hiệu lực — kể cả bản sửa tay.
- **Sửa tay thắng máy**, cho tới khi câu gốc đổi. Xóa trắng một ô dịch là nhờ máy dịch lại ô đó.
- Bản dịch dính chữ cấm **không lên trang**: ô để trống, trang lùi về thứ tiếng kế tiếp (Hàn → Anh → Việt), màn nội bộ hiện lý do.

### Cài khóa Gemini — làm một lần

1. Vào [Google AI Studio](https://aistudio.google.com/apikey), đăng nhập bằng tài khoản Google của nhà hàng, bấm **Create API key**. Gói Gemini dùng trong app **không** thay được khóa này.
2. Dashboard Cloudflare → **Workers & Pages** → `beeftown` → **Settings** → **Variables and Secrets** → **Add** → kiểu **Secret**, tên `GEMINI_API_KEY`, dán khóa, rồi bấm **Deploy**. Hoặc từ máy, trong thư mục `web/`: `npx wrangler secret put GEMINI_API_KEY`.
3. Không dán khóa vào `.env`, vào chat hay vào repo. Secret của Worker không đi vào bản build, và `wrangler deploy` không xóa nó.

**Phải chọn kiểu Secret, không phải Text.** Biến kiểu Text hiện nguyên giá trị trên dashboard và trong API. Tệ hơn, `wrangler deploy` **xóa** nó ở lần deploy kế tiếp: wrangler xóa mọi biến không khai trong `wrangler.toml` rồi mới đặt biến theo file. Lỡ thêm dạng Text thì xóa biến đó rồi thêm lại dạng Secret. Trong lúc chưa đổi, deploy bằng `npx wrangler deploy --keep-vars` — và lưu ý bảng so sánh cấu hình wrangler in ra trước khi tải lên sẽ in cả giá trị của biến Text.

Chưa có khóa thì web vẫn chạy: ô dịch để trống, trang lùi về thứ tiếng kế tiếp, màn soạn tin báo "Chưa có khóa GEMINI_API_KEY". Chạy thử trên máy thì đặt khóa trong `web/.dev.vars` (`GEMINI_API_KEY=...`) — file này bị `.gitignore` chặn.

**Đừng gỡ `[placement]` trong `wrangler.toml`.** Mục này ghim Worker vào trạm Cloudflare gần AWS Singapore (`region = "aws:ap-southeast-1"`, cùng vùng với Supabase). Không ghim thì người dùng ở Việt Nam hay được đưa vào trạm Hồng Kông, mà Google từ chối mọi lời gọi Gemini đi từ Hồng Kông: sổ bản dịch ghi lỗi "User location is not supported for the API use" cho mọi ô. Ảnh và file tĩnh vẫn phát từ trạm gần người xem. Muốn biết một trang chạy ở đâu thì xem header `cf-placement` của phản hồi.

**Mẫu máy:** mặc định `gemini-flash-latest`, bí danh Google tự trỏ tới bản Flash mới nhất — để không phải sửa code mỗi lần Google khai tử một phiên bản. Muốn chọn khác thì thêm vào `wrangler.toml`:

```toml
[vars]
GEMINI_MODEL = "gemini-flash-lite-latest"   # hoặc tên một phiên bản cụ thể
```

**Mỗi lời gọi phải xong dưới 25 giây** vì việc chạy nền của Worker bị cắt ở khoảng 30 giây. Vì thế máy dịch làm hai việc:
- Gửi kèm mức suy nghĩ `LOW`. Gemini 3.x mặc định nghĩ ở mức vừa trước khi viết, và dịch theo quy tắc sẵn thì không cần thế.
- Chia mỗi lượt thành các lời gọi tối đa 2000 chữ, chạy song song. Máy viết cả bản Anh lẫn bản Hàn, nên chữ ra gấp đôi chữ vào.

Thiếu hai việc này, lời gọi 6000 chữ đầu tiên (26/09/2026) đã hết giờ, và sổ bản dịch ghi "Gemini trả lời quá lâu". Nếu đổi `GEMINI_MODEL` sang một mẫu không nhận mức suy nghĩ, máy tự gọi lại không kèm tham số đó.

**Gửi đi những gì:** chỉ chữ sắp lên trang công khai — tin tuyển dụng, thực đơn, chú thích ảnh, dữ kiện công bố. Không bao giờ có tên, số điện thoại hay hồ sơ của khách và ứng viên. Điều này quan trọng vì ở gói miễn phí, Google được dùng dữ liệu gửi lên để cải thiện sản phẩm.

**Thứ tự triển khai:** chạy migration `0036` **trước**, rồi mới deploy web. Làm ngược thì màn soạn tin lỗi vì thiếu cột, và trang `/ko` hiện tiếng Việt.

Đổi sang dịch vụ dịch khác: chỉ viết lại `src/lib/may-dich.ts`.

---

## Kho (`/noi-bo/kho`)

Phần mềm quản lý kho thịt: nhập tảng, pha lóc, quầy thịt, hạn dùng, kiểm kê, công nợ nhà cung cấp. Nằm **trong** giao diện nội bộ, dùng chung đăng nhập — không phải một ứng dụng riêng. Database ở `crm/supabase/migrations/0017_*` trở đi.

| Màn | Việc |
|---|---|
| `/noi-bo/kho` | Tổng quan: lô hết hạn / sắp hết hạn (bán trước — FEFO), phiếu chờ duyệt, quầy dưới mức tối thiểu |
| `/noi-bo/kho/ton` | Tồn theo mặt hàng → từng lô, lọc theo vị trí, hạn, loại |
| `/noi-bo/kho/nhap` | Phiếu nhập và tồn đầu kỳ: thủ kho lập, quản lý duyệt. **Tồn chỉ cộng khi duyệt.** |
| `/noi-bo/kho/pha-loc` | Phiên pha lóc: tảng vào → phần cắt, phụ phẩm, phần bỏ. Xem thử **tỉ lệ thu hồi** và **giá vốn thật/kg** trước khi chốt; thu hồi bình quân 30 ngày theo loại tảng |
| `/noi-bo/kho/xuat` | Chuyển kho ⇄ quầy, xuất bếp, báo hủy (ảnh + quản lý duyệt). Lấy lô hết hạn sớm nhất trước; hàng hết hạn không lên quầy, không vào bếp |
| `/noi-bo/kho/kiem-ke` | Kiểm kê quầy (theo mặt hàng, quét nhãn được) và kho lạnh (từng lô). Đếm mù, gửi, quản lý duyệt. Chưa nối iPOS: thiếu ở quầy = đã bán |
| `/noi-bo/kho/cong-no` | Công nợ nhà cung cấp: đang nợ, quá hạn, đến hạn 7 ngày; đối chiếu hóa đơn, ghi thanh toán / giảm trừ (tự chia theo hạn), trả hàng NCC |
| `/noi-bo/kho/bao-cao` | Xuất – nhập – tồn, thu hồi theo tảng × NCC, hủy / xuất bếp / chênh lệch, bán ước tính. Tải CSV cho Excel (`/noi-bo/kho/bao-cao/<tên>.csv`) |
| `/noi-bo/kho/cai-dat` | Mặt hàng (dán từ Excel được), nhà cung cấp, vị trí, lý do, công thức pha lóc, **ô thông tin tự tạo**, mã vạch cân, **đồng bộ cân** |

**Vai trò.** Ba vai mới trong `nhan_su.vai_tro`: `thu_kho`, `nhan_vien_quay` (nhân viên quầy/bếp), `ke_toan`. Bảng tra "vai nào làm được gì" nằm ở hàm `kho_vai_duoc()` (migration `0018`); `lib/kho/chung.ts` giữ một bản soi gương chỉ để ẩn nút, và `crm/test/test-kho-quyen.mjs` so hai bản từng dòng. Nhân viên quầy/bếp **không thấy giá nhập, giá vốn** — không phải vì giao diện giấu, mà vì database không trả những cột đó cho họ.

Vai kho **không** thấy dữ liệu CRM (khách hàng, đặt bàn, điểm) — `0018` dựng tường ngăn. Đăng nhập bằng vai kho thì `/noi-bo` chuyển thẳng vào `/noi-bo/kho`.

**Tạo tài khoản vai kho** giống mọi tài khoản khác: tạo user trong Supabase Studio, rồi thêm một dòng `nhan_su` với `vai_tro` là `thu_kho`, `nhan_vien_quay` hoặc `ke_toan` và `chi_nhanh_id` của quán.

**Không JavaScript.** Mọi màn là form POST, lưu xong chuyển hướng 303 (F5 không gửi lại lệnh). Form dài như phiếu nhập được **lưu nháp phía máy chủ** ở mỗi lần bấm; mỗi form mang một `ma_gui` để bấm hai lần vẫn chỉ ra một phiếu, và `phien_ban` để hai máy không đè lên nhau.

**Nhãn cân.** Cân Dahua TM-A in mã EAN-13 kiểu 2+5+5+1 (hai số đầu, năm số mã hàng, năm số trọng lượng gram, một số kiểm tra). Mẫu đọc cài được ở Cài đặt → Mã vạch cân, có ô thử một nhãn thật. Mã hàng trên cân khớp cột "mã cân" của mặt hàng.

**Quét nhãn** (`components/kho/QuetMa.astro`): máy quét cầm tay USB/Bluetooth gõ mã như bàn phím — mỗi nhãn một dòng trong ô quét, rồi bấm "Đọc mã". Nút "Quét bằng camera" là phần thêm, chỉ hiện khi trình duyệt đọc được EAN-13 (Chrome Android); iPhone không thấy nút, vẫn dùng máy quét được. JavaScript của khu kho chỉ có ở vài chỗ tăng cường như chỗ này (danh sách đủ: `KHO.md` mục 5) — tắt đi trang vẫn chạy đủ.

**Đồng bộ cân** (`/noi-bo/kho/cai-dat/can`, quyền `danh_muc`). **Kho là gốc**: mã cân, tên, giá bán/kg chỉ sửa ở Mặt hàng, rồi đưa sang cân qua USB. Cân không nối mạng với kho, nên người dùng lưu dữ liệu từ cân ra USB (`JHSCALE/A_000.TMS`), tải file lên màn này, xem trước thêm/sửa/xoá, rồi tải file mới về nạp lại vào cân. Các bước bấm trên cân có ghi ngay trên màn.

- Khớp theo mã cân. Hàng đã có trên cân giữ nguyên số PLU (phím gọi hàng không đổi); hàng mới lấy số PLU trống nhỏ nhất. Hàng trên cân không có trong kho bị xoá, trừ khi tích "giữ lại".
- Hàng kho thiếu giá, giá quá 999.999 đ/kg (cân chỉ hiện 6 chữ số) hay mã dài hơn số chữ `C` trong mẫu mã vạch thì không đưa lên cân, và màn xem trước ghi rõ lý do.
- Mã cân `99999` và `99998` dành riêng cho Beeftown Cân 2.7 (`MA_CAN_DANH_RIENG`): dòng trống khi gỡ hàng bằng ghi đè và hàng thử của Chẩn đoán WiFi. Món kho mang mã đó không đưa lên cân (lý do ghi rõ). Dòng trống trên cân (mã `99999`) hiện là "Xoá khỏi cân" với lý do "PLU trống", và hàng mới dùng lại số PLU của nó.
- **Máy chủ không lưu file**: file có tên và mật khẩu WiFi của quán. Bước xem trước mang file theo form dưới dạng base64; bấm tải là dựng lại từ danh mục mới nhất. Không ghi gì vào database.
- Đọc/ghi file ở `lib/kho/can-tma.ts` (cách đọc file ghi ở đầu file đó), kiểm bằng `crm/test/test-kho-can.mjs`. Dòng PLU không đổi được ghi lại y nguyên từng byte; dòng khác cũng vậy, trừ các phần bỏ đi dưới đây.
- Hạn dùng (HSD): cân in HSD = ngày in tem + số ngày ở cột 32 của dòng PLU (cột 27 bật in) — chưa thử trên cân thật. Kho gửi **số ngày còn lại của lô** = hạn của lô − hôm nay giờ VN (`lib/kho/danh-muc-can.ts`, đọc `kho_v_ton` của chi nhánh qua `lib/kho/ton.ts` `docLoConTon`): ô mã đang giữ tảng → lô lóc ra; món và ô trống → lô sớm nhất còn tồn; chưa có lô → `kho_mat_hang.han_dung_ngay`; hạn đã qua → không in + cảnh báo; mã giảm giá (gói cận date) → không in. Số này chỉ đúng trong ngày tính, nên màn ghi **"HSD tính cho ngày xuất file — nạp vào cân trong ngày"**. Bảng xem trước có cột HSD (cũ → mới) kèm nguồn ("lô L0012 hết hạn 03/10"). Nạp xong in thử một tem, xem dòng HSD.
- File tải về luôn bỏ phần `REP` (nhật ký bán) và `INF` (thông tin máy) — `boPhanChiDoc`, như phần mềm TM-xA của hãng. Chưa thử trên cân thật.
- `docFileCan` đọc được cả file do phần mềm TM-xA của hãng tạo (BOM và dòng trống trước `ECS`). File TM-xA tích "Clear Data" có `CLR TMS` / `TMT`… thì bị từ chối (gửi lại là xoá thông số, chữ cài đặt, WiFi của cân); dòng `CLR PLU` thì `ghiFileCan` bỏ đi — không file nào tải về mang lệnh xoá bảng.
- **Nạp qua WiFi** (`public/kho/can-wifi/Nap-Can-WiFi.ps1`, tải ở màn Đồng bộ cân): chương trình PowerShell chạy trên máy tính Windows ở quán, gửi file vừa tải về thẳng xuống cân. Đã thử trên cân thật (26/09/2026, V3.14E8):
  - **Từ 02/10/2026 cân của quán bỏ qua mọi lần gửi qua cổng 33571** (chưa rõ vì sao) — chương trình này không còn chắc dùng được; dùng Beeftown Cân (gửi qua cổng hai chiều 33581, đọc lại để kiểm) hoặc USB.
  - Cân nhận ở **cổng TCP 33571**, nội dung **y như file USB**; gửi xong đóng chiều gửi (`Shutdown(Send)`), cân không trả lời gì. Cân tự phát `UDP<tab>33581<tab><tab>\r\n` mỗi ~15 giây từ cổng UDP 33583 tới 255.255.255.255:33584, nhưng gửi vào cổng 33581 thì cân không nạp.
  - **Qua WiFi cân chỉ thêm và sửa hàng, không xoá.** Nạp bằng USB thì cân thay cả danh sách. Chương trình nhớ hàng đang nằm trên cân (`Tài liệu › Beeftown Can › tren-can.tsv`) và báo khi có hàng cần xoá; màn Đồng bộ cân cũng báo khi kế hoạch có dòng "Xoá khỏi cân".
  - Bỏ phần `TIM` trước khi gửi, và giữ bản vừa gửi ở `Tài liệu › Beeftown Can › A_000.TMS` để lần sau tải lên màn Đồng bộ cân thay cho bước lưu ra USB.
  - Trang web không gửi thẳng được: cân nằm trong WiFi của quán, trình duyệt không mở được kết nối TCP. Muốn bấm một nút trên web là xong thì cần một chương trình chạy nền ở quán làm cầu nối — chưa làm.
  - Kiểm tra cú pháp và chạy thử với cân giả: `pwsh` dot-source file (`. ./Nap-Can-WiFi.ps1` chỉ nạp các hàm, không chạy).
- **Beeftown Cân** (`can-app/`, file .exe): như chương trình trên nhưng lấy danh mục thẳng từ kho (đăng nhập tài khoản quản lý), dùng đúng `lapKeHoach` / `ghiFileCan`. Nó lấy địa chỉ Supabase và khóa anon ở `/kho-can.json` (`src/pages/kho-can.json.ts` — hai giá trị công khai theo thiết kế, không trả gì khác).

**Ảnh chứng từ** (hóa đơn, hàng hỏng) lưu ở kho file riêng `kho-chung-tu` (`0021`) và đi qua Worker — ảnh điện thoại vài MB có thể vượt giới hạn CPU của gói Cloudflare Workers miễn phí. Nếu tải ảnh hay lỗi, chuyển sang gói trả phí.

---

## Zalo (`/noi-bo/zalo`)

Gửi tin Zalo ZBS cho khách: **ZBS-01** xác nhận đặt bàn (khi nhân viên bấm "Đã gọi xác nhận" ở `/noi-bo/dat-ban` — yêu cầu khách vừa gửi chưa nhận tin Zalo nào, `0063`), **ZBS-02** nhắc lịch (trước giờ hẹn 2 tiếng, chỉ đặt bàn đã xác nhận), và tin chăm sóc gửi theo **chiến dịch** bấm tay. Database ở `crm/supabase/migrations/0046_*`, `0047_*` (đầu file 0047 liệt kê mọi RPC).

| Màn | Ai | Việc |
|---|---|---|
| `/noi-bo/zalo` | chủ, quản lý, marketing | Đèn kết nối, lần chạy cuối, quota, số chờ / đã gửi / thất bại, hàng chờ + nhật ký (SĐT che giữa, nút **Thử lại**), danh sách chiến dịch (nút **Dừng**) |
| `/noi-bo/zalo/chien-dich/moi` | chủ, quản lý, marketing | Chọn mẫu chăm sóc → nhóm khách → xem trước số người nhận và lý do bị loại → gửi ngay / hẹn giờ |
| `/noi-bo/zalo/cai-dat` | chỉ chủ | App ID, OA ID, dán refresh token, chế độ thử / thật, bật gửi, khung giờ, trần tin/tháng, mã mẫu Zalo + đã duyệt + tự động; hộp "4 bước chuẩn bị với Zalo"; bí mật nào đã cài |

**Ai gửi:** Cron 5 phút (`src/worker.ts`, cùng cron với iPOS, chạy song song — việc này hỏng không chặn việc kia) gọi `guiZaloTatCa` trong `src/lib/zalo-gui.ts`: đăng nhập tài khoản máy `may_zalo` → `zalo_bat_dau_luot` (khóa lượt, lấy lô tin đến hạn — database đã kiểm lại đồng ý, trần tháng, khung giờ) → làm mới access token khi còn dưới 1 giờ → gửi → `zalo_ghi_ket_qua` → `zalo_ket_thuc_luot`. Tin đã tới Zalo mà database không ghi được (hai lần lúc gửi, hai lần thử lại cuối lượt) đi kèm chính lời `zalo_ket_thuc_luot` (`p_da_gui`, migration `0078`) — database ghi `da_gui` trước khi trả tin chưa báo về hàng chờ, nên lượt sau không gửi khách lần hai. Chi tiết API Zalo (địa chỉ, tên trường, mã lỗi) nằm trong **một** hằng `ZALO_API` đầu `src/lib/zalo.ts`.

> **Đã đối chiếu tài liệu Zalo ngày 23/10/2026** (đọc từ máy của Khánh; trang `developers.zalo.me/docs/…` tải nội dung từ `stc-developers.zdn.vn/docs/v2/…`). Từ 01/01/2026 ZNS gộp vào **ZBS Template Message**: cùng địa chỉ, cùng trường.
>
> | Phần | Trang tài liệu | Kết quả |
> |---|---|---|
> | Làm mới token | `official-account/bat-dau/xac-thuc-va-uy-quyen-cho-ung-dung-new` | Khớp: `POST oauth.zaloapp.com/v4/oa/access_token`, header `secret_key`, thân form `refresh_token`, `app_id`, `grant_type=refresh_token`. Access token 25 giờ, refresh token dùng một lần, sống 3 tháng. `expires_in` trả dạng chuỗi. Dạng lỗi của đường này tài liệu không ghi — còn là giả định |
> | Gửi tin | `zbs-template-message/gui-tin-template-qua-sdt/api-gui-tin-qua-sdt/api-gui-tin` | Khớp: `POST business.openapi.zalo.me/message/template`, header `access_token`, `phone` dạng `84…`, `template_id`, `template_data`, `tracking_id` (Zalo khuyên tối đa 48 ký tự; id nhật ký 36 ký tự). `quota` trả dạng chuỗi. Không gửi `sending_mode` (mặc định 1) |
> | Chế độ thử | `…/api-gui-tin-su-dung-development-mode` | Khớp: `mode: "development"`, chỉ gửi tới quản trị viên của App hoặc OA; trả lời không có `quota` |
> | Mã lỗi | `zbs-template-message/bang-ma-loi`, `official-account/phu-luc/ma-loi`, bảng ZNS cũ `zalo-notification-service/phu-luc/bang-ma-loi` | **Đã sửa** `ZALO_API.maLoi`: -126 (ví chế độ thử hết tiền) sang hết quota; -110 (máy người nhận dùng Zalo quá cũ) sang người nhận — trước đây dừng cả lượt 1 giờ; thêm 22 mã mới; -147, -1472 (giới hạn ngày của một mẫu / một người) hẹn lại 12 giờ, không dừng tin khác; -122 (thân yêu cầu sai dạng) dừng lượt. `crm/test/test-zalo-web.mjs` giữ bảng theo tài liệu |
>
> Zalo đổi API thì chỉ sửa hằng `ZALO_API` (và `XU_LY_LOI` ngay dưới nó), chạy `node crm/test/test-zalo-web.mjs`. Chưa thử thật: một tin chế độ thử tới số quản trị viên OA (mục "4 bước chuẩn bị với Zalo" ở `/noi-bo/zalo/cai-dat`).

### Bốn bí mật Worker

Đặt như `GEMINI_API_KEY` ở trên: dashboard Cloudflare → Workers & Pages → `beeftown` → Settings → Variables and Secrets → kiểu **Secret**; hoặc `npx wrangler secret put <TÊN>` trong `web/`. **Không** ghi vào `wrangler.toml`, `.env`, `.env.example`, chat hay repo.

| Bí mật | Là gì |
|---|---|
| `ZALO_SECRET_KEY` | Secret key của App Zalo (developers.zalo.me → App → Cài đặt). Chỉ dùng để làm mới token. App ID **không** bí mật — chủ nhập ở màn Cài đặt Zalo |
| `ZALO_KHOA` | Khóa mã hóa token trong database, ít nhất 32 ký tự: `openssl rand -base64 32`. Đổi khóa = token cũ hết dùng được, chủ phải dán lại refresh token (cũng là cách thu hồi khi nghi lộ) |
| `ZALO_MAY_EMAIL`, `ZALO_MAY_MAT_KHAU` | Tài khoản máy vai `may_zalo` (bên dưới) |

Thiếu bí mật nào thì cron chỉ ghi một dòng log "chưa cài …" và bỏ qua; web vẫn chạy. Màn Cài đặt Zalo hiện **đã cài / chưa cài** cho từng cái — không bao giờ hiện giá trị. Chạy thử trên máy: đặt trong `web/.dev.vars` (bị `.gitignore` chặn).

### Tạo tài khoản máy `may_zalo` — một lần

1. Supabase Studio → **Authentication → Users → Add user**: email riêng (vd. `may-zalo@<tên miền của quán>`), mật khẩu dài ngẫu nhiên, tích **Auto confirm**. Chép `User UID`.
2. SQL Editor (chi nhánh nào cũng được — máy gửi cho cả thương hiệu, nhưng bảng `nhan_su` bắt vai khác chủ phải có chi nhánh):
   ```sql
   insert into nhan_su (auth_uid, chi_nhanh_id, ho_ten, vai_tro)
   values ('<User UID>', (select id from chi_nhanh order by ma limit 1), 'Máy gửi Zalo', 'may_zalo');
   ```
3. Đặt `ZALO_MAY_EMAIL`, `ZALO_MAY_MAT_KHAU` bằng đúng email / mật khẩu đó.

Vai `may_zalo` **không** đọc được bảng khách nào; nó chỉ gọi được bốn RPC máy (`zalo_bat_dau_luot`, `zalo_ghi_ket_qua`, `zalo_luu_token`, `zalo_ket_thuc_luot`). Cả tên, SĐT khách đều không vào log.

### Lấy refresh token đầu tiên

Refresh token của Zalo **dùng một lần**: mỗi lần làm mới, Zalo trả một cái mới và cái cũ chết ngay. Máy lưu cái mới (mã hóa) vào database **trước** khi gửi tin, và làm mới ít nhất mỗi ngày (access token sống ~25 giờ) nên refresh token (~3 tháng) không bao giờ hết hạn khi cron còn chạy. Chỉ cần lấy tay **một lần** (hoặc khi màn Tin Zalo báo "Zalo từ chối refresh token"):

1. developers.zalo.me → App của quán → **Official Account** → mục cấp quyền: đặt *Callback URL* (vd. `https://beeftown.vn/`), bật các quyền gửi tin ZBS/ZNS.
2. Chủ OA (đang đăng nhập Zalo) mở `https://oauth.zaloapp.com/v4/oa/permission?app_id=<APP_ID>&redirect_uri=<Callback URL>` → **Cho phép**. Trình duyệt chuyển về Callback URL kèm `?code=…&oa_id=…` — chép `code` (sống vài phút) và `oa_id`.
3. Đổi `code` lấy token (trên máy của người kỹ thuật, không dán secret key vào đâu khác):
   ```bash
   curl -s -X POST https://oauth.zaloapp.com/v4/oa/access_token \
     -H "secret_key: <SECRET_KEY của App>" \
     -d app_id=<APP_ID> -d grant_type=authorization_code -d code=<code>
   ```
   Kết quả có `refresh_token`. (Công cụ *API Explorer* trên developers.zalo.me cũng cấp được cặp token cho OA — cách nào cũng được.)
4. Chủ vào **/noi-bo/zalo/cai-dat**, dán vào ô **Refresh token** → Lưu. Trang mã hóa bằng `ZALO_KHOA` rồi mới gửi database; database từ chối mọi chuỗi không phải bản mã `v1.…`. Không bao giờ hiện lại. Xóa token khỏi lịch sử terminal / ghi chú sau khi dán.

### Chế độ thử → thật

Mặc định `zalo_cau_hinh.che_do = 'thu'`: mọi tin gửi kèm `mode: "development"` — Zalo chỉ giao cho **tài khoản quản trị của OA / App**, khách thật không nhận gì và (theo chuẩn ZNS) không tính phí. Thử: bật gửi ở chế độ thử, duyệt + bật tự động ZBS-01, đặt một bàn trên web bằng SĐT của một quản trị viên OA, vào `/noi-bo/dat-ban` bấm "Đã gọi xác nhận" → trong 5 phút phải nhận tin (trước khi bấm thì không được nhận gì), và `/noi-bo/zalo` ghi "Đã gửi". Ổn rồi mới chuyển **Chế độ → Thật**. Tin lỗi mã `-126` ở chế độ thử thường nghĩa là số nhận không phải quản trị viên.

Kiểm thử: `node crm/test/test-zalo.mjs` (database) và `node crm/test/test-zalo-web.mjs` (phần web, fetch giả — không gọi Zalo thật).

---

## Messenger (`/noi-bo/messenger`)

> **Từ 0138 (26/12/2026) bot chạy trong Edge Function `messenger-gui-menu`** — mục "Bot trả lời khách trong Edge Function" bên
> dưới: dùng luôn App, Trang và bí mật đã nối cho việc gửi menu, chỉ một lần xin Meta duyệt. Đường cũ trên web
> (`/hook/messenger`, sáu bí mật Worker, tài khoản máy) giữ lại, chưa bật lần nào; **không nối cả hai cùng lúc** — khách sẽ
> nhận hai câu trả lời. Máy trạng thái và câu chữ (`src/lib/messenger.ts`) dùng chung.

Bot trả lời tin nhắn Trang Facebook: **đặt bàn** (ngày → giờ còn nhận → số khách 1–8 → tên → SĐT → xác nhận), **tra / hủy đặt bàn** (mã + SĐT), **giờ mở cửa & địa chỉ**, **thực đơn**, **gặp nhân viên** (bot im một lúc cho nhân viên trả lời). Lệnh `menu`, `bắt đầu lại`, `hủy` dùng được mọi lúc. Database ở `crm/supabase/migrations/0051_*`, `0052_*` (đầu file 0052 liệt kê mọi RPC).

| Màn | Ai | Việc |
|---|---|---|
| `/noi-bo/messenger` | chủ sửa, quản lý xem | Bật / tắt bot (mặc định **tắt**), lời chào, số phút bot im khi khách gặp nhân viên; số liệu 7 ngày (chỉ đếm); bí mật nào đã cài; địa chỉ webhook; nút **Cài nút Bắt đầu + menu Messenger**; hộp "Các bước với Meta" |

**Luồng:** Meta gọi `https://beeftown.vn/hook/messenger` (`src/worker.ts` chặn trước Astro như `/hook/ipos`; `src/pages/hook/messenger.ts` cho `astro dev`). `src/lib/messenger-hook.ts` kiểm chữ ký `X-Hub-Signature-256`, trả 200 ngay, rồi trong `ctx.waitUntil`: băm PSID (HMAC với `MESS_KHOA_BAM` — database không bao giờ thấy PSID thô, không lưu nội dung tin) → `mess_lay_phien` → máy trạng thái thuần `buocTiep` (`src/lib/messenger.ts`) → việc cần làm (đặt bàn, lịch trống, tra / hủy, nội dung công khai — `src/lib/messenger-anon.ts`, **client anon không phiên**, đúng các hàm website dùng; đặt bàn ghi `utm_source = messenger`, `utm_medium = chatbot`) → `mess_luu_phien` → Send API. Bot nói "Beeftown **đã nhận yêu cầu**", không bao giờ "đặt bàn thành công". Tin nhân viên gõ trên Trang (echo không mang `metadata: beeftown_bot`) làm bot im cho khách đó.

> **Chi tiết API của Meta.** Phiên bản Graph đọc lại tài liệu ngày 26/12/2026; phần còn lại viết 27/09/2026 theo chuẩn đã biết, chưa thử thật. Mọi chi tiết (Graph `v27.0`, `/me/messages`, `/me/messenger_profile`, quick reply `user_phone_number`, giới hạn 13 quick reply / 20 ký tự / 640 ký tự / 3 nút / lời chào 160 ký tự, `metadata` để nhận ra echo của bot) nằm trong **một** hằng `META_API` đầu `src/lib/messenger.ts`. Sửa ở đó rồi chạy `node crm/test/test-messenger-web.mjs`.

### Sáu bí mật Worker

Đặt như các bí mật khác (dashboard Cloudflare → Workers & Pages → `beeftown` → Settings → Variables and Secrets → **Secret**, hoặc `npx wrangler secret put <TÊN>` trong `web/`). **Không** ghi vào `wrangler.toml`, `.env`, `.env.example`, chat hay repo.

| Bí mật | Là gì |
|---|---|
| `META_APP_SECRET` | App Secret của App Meta (App → App settings → Basic). Dùng kiểm chữ ký webhook |
| `META_PAGE_TOKEN` | Page Access Token của Trang (App → Messenger → Messenger API settings → Generate token; nên dùng token **không hết hạn** của System User trong Business Portfolio, quyền `pages_messaging`) |
| `META_VERIFY_TOKEN` | Chuỗi ngẫu nhiên ≥ 32 ký tự bạn tự đặt (`openssl rand -hex 24`) — dán đúng chuỗi này vào ô *Verify token* khi khai webhook |
| `MESS_MAY_EMAIL`, `MESS_MAY_MAT_KHAU` | Tài khoản máy vai `may_messenger` (bên dưới) |
| `MESS_KHOA_BAM` | Khóa băm PSID ≥ 32 ký tự (`openssl rand -base64 32`). Đổi khóa = mọi hội thoại dở dang bắt đầu lại, không mất gì khác |

Tùy chọn, không bí mật: `META_APP_ID` (nhận ra echo của App mình — không đặt cũng được, bot đã gắn `metadata`). Thiếu bí mật nào thì `/hook/messenger` trả **503** và ghi **một** dòng log nêu tên bí mật thiếu; web khác vẫn chạy. Màn `/noi-bo/messenger` hiện **đã cài / chưa cài** — không bao giờ hiện giá trị. Chạy thử trên máy: đặt trong `web/.dev.vars` (bị `.gitignore` chặn).

### Tạo tài khoản máy `may_messenger` — một lần

1. Supabase Studio → **Authentication → Users → Add user**: email riêng (vd. `may-messenger@<tên miền của quán>`), mật khẩu dài ngẫu nhiên, tích **Auto confirm**. Chép `User UID`.
2. SQL Editor:
   ```sql
   insert into nhan_su (auth_uid, chi_nhanh_id, ho_ten, vai_tro)
   values ('<User UID>', (select id from chi_nhanh order by ma limit 1), 'Máy bot Messenger', 'may_messenger');
   ```
3. Đặt `MESS_MAY_EMAIL`, `MESS_MAY_MAT_KHAU` bằng đúng email / mật khẩu đó.

Vai `may_messenger` **không** đọc / ghi được bảng CRM hay kho nào; nó chỉ gọi năm RPC máy (`mess_lay_phien`, `mess_luu_phien`, `mess_ghi_tra_cuu`, `mess_xin_dat_ban`, `mess_ghi_su_kien`). Trước mỗi `tao_dat_ban` bot gọi `mess_xin_dat_ban`: chặn gửi trùng trong 5 giây (Meta giao lặp / bấm hai lần) và tối đa 5 lần gửi đặt bàn mỗi khách mỗi ngày. Đặt bàn, tra / hủy đi bằng client anon như website.

### Nối với Meta

1. Trang Facebook nằm trong Business Portfolio của chủ. **Tắt** "Trả lời tự động" / "Tin nhắn vắng mặt" / câu hỏi thường gặp tự động trong Meta Business Suite — tin tự động của Meta đến như tin nhân viên và làm bot im.
2. developers.facebook.com → tạo App loại **Business** → thêm sản phẩm **Messenger** → nối App với Trang, tạo Page Access Token → cài `META_APP_SECRET`, `META_PAGE_TOKEN`, `META_VERIFY_TOKEN` (và đủ các bí mật còn lại — thiếu cái nào thì bước xác minh nhận 503).
3. App → Messenger → **Webhooks**: *Callback URL* `https://beeftown.vn/hook/messenger` (màn `/noi-bo/messenger` in sẵn), *Verify token* = `META_VERIFY_TOKEN` → **Verify and save**. Đăng ký cho Trang ba trường: **`messages`**, **`messaging_postbacks`**, **`message_echoes`**.
4. Chủ vào `/noi-bo/messenger`: bật bot, sửa lời chào, bấm **Cài nút Bắt đầu + menu Messenger** (gọi Messenger Profile API: `get_started`, `greeting` ≤ 160 ký tự, `persistent_menu` = 5 mục của menu chính). Bấm lại mỗi lần đổi lời chào.
5. Nhắn thử Trang bằng tài khoản có vai trò trong App (trước khi được duyệt, chỉ những người này nhắn được với bot): đặt một bàn, tra rồi hủy nó, bấm Gặp nhân viên. Đặt bàn qua bot hiện ở `/noi-bo/dat-ban` như đặt trên web; tin Zalo ZBS-01 tự gửi khi nhân viên bấm "Đã gọi xác nhận", như đặt trên web.

### Xin quyền `pages_messaging` (App Review)

App → **App Review → Permissions and features** → `pages_messaging` → Request. Meta cần:

- **Video quay màn hình** (1–3 phút): mở Messenger, nhắn Trang → bấm Bắt đầu → Đặt bàn từng bước tới lúc bot báo "đã nhận yêu cầu" + mã → Tra/hủy đặt bàn → Gặp nhân viên. Quay cả màn `/noi-bo/dat-ban` hiện đặt bàn vừa tạo.
- Mô tả ngắn: bot giúp khách đặt bàn / tra / hủy và hỏi giờ mở cửa; chỉ trả lời khi khách nhắn trước, trong 24 giờ (`messaging_type: RESPONSE`), không gửi quảng cáo.
- **Privacy Policy URL**: `https://beeftown.vn/quyen-rieng-tu` (có bản `/en/privacy`).
- **Data Deletion Instructions URL**: `https://beeftown.vn/xoa-du-lieu` (có bản `/en/data-deletion`). Khách nhắn "xóa dữ liệu" thì bot xóa phần đang lưu dở và gọi nhân viên xử lý phần đặt bàn; phiên bot tự xóa sau 30 ngày.
- App ở chế độ **Live** sau khi được duyệt.

Kiểm thử: `node crm/test/test-messenger.mjs` (database) và `node crm/test/test-messenger-web.mjs` (phần web: chữ ký, hội thoại trọn vòng với client giả + một vòng thật trên PGlite; `IN_HOI_THOAI=1` in bản hội thoại mẫu). Không gọi Meta thật.

---

## Gửi đủ menu qua Messenger

Khánh 15/12/2026: nhân viên trả lời khách trong hộp thư Trang Facebook (Meta Business Suite, máy tính và điện thoại) bằng
câu trả lời mẫu **menu**: câu mở đầu "Em xin phép gửi Menu quán em ạ, riêng về phần bò thì mình sẽ chọn ở quầy…", dòng
`beeftown.vn/thuc-don` và **một** ảnh (trang thịt bò). Facebook chỉ cho một ảnh mỗi câu trả lời mẫu, và trên ứng dụng điện
thoại chạm vào câu mẫu là gửi ngay, nên nhân viên không gắn thêm được 8 trang menu còn lại. Edge Function
`messenger-gui-menu` (`crm/supabase/functions/messenger-gui-menu/`: `xu-ly.ts` phần xử lý, `index.ts` nối Deno) gửi nốt các
trang đó cho đúng khách, trong **một** tin, vài giây sau câu mẫu.

**Phần gửi menu không phải bot** (bot nằm ở mục kế tiếp, mặc định tắt). Phần này chỉ phản ứng với **tin của chính Trang** (sự kiện `message_echoes`) có chữ **bắt đầu** bằng
"Em xin phép gửi Menu quán em ạ" (không phân biệt chữ hoa thường, khoảng trắng thừa, xuống dòng; dấu tiếng Việt phải đủ).
Tin của khách (kể cả khách gõ đúng câu đó), ảnh, tin khác của nhân viên: bỏ qua. **Sửa câu trả lời mẫu thì giữ nguyên câu mở
đầu ở đầu tin** — đổi câu đó thì khách không nhận thêm menu nữa. Muốn đổi câu: sửa hằng `CAU_MO_DAU_MENU` đầu `xu-ly.ts`,
chạy kiểm thử, deploy lại hàm, cùng lúc với câu mẫu.

**Chạy thế nào.** Meta gọi hàm mỗi lần có tin trên Trang. Hàm kiểm chữ ký `X-Hub-Signature-256` bằng App Secret **trước**
khi đọc gì (sai hay thiếu → 403), trả 200 ngay rồi chạy nền (`EdgeRuntime.waitUntil`): giữ chỗ theo mã tin của nhân viên
(`messenger_menu_xin_gui`, 0134 — Meta giao lặp, hai lần giao song song: chỉ một lần gửi), liệt kê thư mục ảnh, gọi Send API
**một lần** với mọi ảnh (`messaging_type: RESPONSE`, tối đa 30 ảnh), ghi kết quả (`messenger_menu_ghi_ket_qua`): **đã gửi**
(Meta trả mã tin), **bị từ chối** (Meta hay kho ảnh — khách chưa nhận), **không chắc** (Meta không trả lời trong 30 giây, mất
kết nối — có thể khách đã nhận), **quá 24 giờ** (bên dưới). Hỏng là hỏng: **không bao giờ gửi lại** (gửi lại có thể thành
gửi hai lần). Database không trả lời thì hàm không gửi (không chặn được gửi trùng). Graph API `v27.0` nằm trong một hằng
`PHIEN_BAN_GRAPH`.

**Giới hạn 24 giờ của Meta:** App chỉ được trả lời trong 24 giờ kể từ tin gần nhất của khách. Hộp thư Trang cho nhân viên
trả lời tới 7 ngày, nhưng App thì không (cần nhãn "nhân viên trả lời" — quyền `human_agent` phải xin Meta duyệt riêng; hàm
này không dùng). Nhân viên gửi câu mẫu khi khách nhắn đã quá 24 giờ thì Meta từ chối các trang menu, hàm ghi "quá 24 giờ"
(không tính là hỏng) — **những lần đó nhân viên gửi tay các trang còn lại**.

**Dữ liệu:** bảng `messenger_menu_da_gui` giữ mã tin của nhân viên, PSID của khách **đã băm một chiều** (HMAC-SHA256 với App
Secret), trạng thái, số ảnh, câu lỗi của Meta (không token, không địa chỉ ảnh); không lưu chữ của tin. Như phiên bot
Messenger (0053), mỗi lần gửi menu xóa mọi dòng quá 30 ngày; ngưng dùng hẳn thì dòng cũ nằm lại tới lần gửi kế tiếp (muốn
xóa ngay: SQL Editor `delete from messenger_menu_da_gui;`). Không vai nào đọc thẳng bảng; hai hàm chỉ khóa service_role của
Edge Function gọi được.

**Đèn "Gửi menu qua Messenger"** (bảng sức khỏe, khối Toàn thương hiệu; báo động xếp nhóm hệ thống; chỉ đọc 30 ngày gần
nhất): đỏ khi lần gửi gần nhất **bị từ chối** trong 60 phút qua và chưa lần nào gửi được sau đó (khách chỉ nhận câu mẫu và
một ảnh, nhân viên gửi tay các trang còn lại); vàng khi có lần bị từ chối trong 7 ngày, hay lần **không chắc** (lượt "đang
gửi" kẹt quá 5 phút cũng tính — xem lại cuộc trò chuyện); lần **quá 24 giờ** chỉ được kể trong câu, không đổi màu; chưa
lượt nào trong 30 ngày thì "Chưa bật".

### Đưa lên chạy thật — việc của Khánh, theo thứ tự (sau khi PR được gộp)

1. Chạy `crm/supabase/migrations/0134_messenger_gui_menu.sql` ở SQL Editor (cả file một lần), rồi `npm run doi-chieu` báo KHỚP.
2. **Ảnh menu:** Supabase → Storage → bucket `beeftown-cong-khai` → tạo thư mục `menu-messenger` → tải lên 8 ảnh JPG (mỗi ảnh
   dưới 10 MB, giới hạn của bucket; nên dưới 1 MB cho khách tải nhanh), đặt tên đúng thứ tự trang: `02_sot-kimchi.jpg`,
   `03_tartare-salad.jpg`, `04_com.jpg`, `05_mi-y.jpg`, `06_mien-mi.jpg`, `07_canh-han-quoc.jpg`,
   `08_mon-kem-trang-mieng.jpg`, `09_do-uong.jpg`. Trang thịt bò không đưa lên (đã đi cùng câu mẫu). Hàm gửi mọi file
   `.jpg` / `.jpeg` / `.png` trong thư mục, xếp theo tên. Mở thử một ảnh:
   `https://bzfzutyuqwxjarlsmgjt.supabase.co/storage/v1/object/public/beeftown-cong-khai/menu-messenger/02_sot-kimchi.jpg`.
   **Đổi ảnh:** tải ảnh mới với **tên mới** (ví dụ `03_tartare-salad-v2.jpg`) rồi xóa file cũ — Supabase và Facebook có thể
   giữ bản cũ theo tên một lúc.
3. **Meta App:** một App Meta chỉ có **một** địa chỉ webhook. Bot đặt bàn của web (`/hook/messenger`, mục Messenger ở trên)
   cũng cần một địa chỉ — nên tạo App **riêng** cho hàm này: developers.facebook.com → tạo App loại **Business** (ví dụ "Beeftown
   Gửi menu") → thêm sản phẩm **Messenger** → nối với Trang Beeftown → tạo Page Access Token (quyền `pages_messaging`).
4. Supabase → Edge Functions → Secrets (không ghi vào repo, chat hay log):
   `MESSENGER_APP_SECRET` (App → App settings → Basic → App Secret), `MESSENGER_PAGE_TOKEN` (Page Access Token bước 3),
   `MESSENGER_VERIFY_TOKEN` (chuỗi ngẫu nhiên ≥ 32 ký tự tự đặt, `openssl rand -hex 24`). Thiếu cái nào hàm trả 503 `chua_cai`
   và không làm gì.
5. Deploy hàm `messenger-gui-menu` với **verify_jwt = false** (webhook của Meta không mang khóa Supabase; hàm tự kiểm chữ ký):
   mọi file `.ts` trong thư mục hàm (từ 0138 là bảy: `index.ts`, `xu-ly.ts`, `bot.ts` và bốn bản chép), entrypoint `index.ts`.
6. App → Messenger → **Webhooks**: *Callback URL*
   `https://bzfzutyuqwxjarlsmgjt.supabase.co/functions/v1/messenger-gui-menu`, *Verify token* = `MESSENGER_VERIFY_TOKEN` →
   **Verify and save**. Đăng ký cho Trang hai trường: **`messages`**, **`message_echoes`**.
7. **Thử** bằng tài khoản Facebook có vai trò trong App (quản trị, nhà phát triển, người thử — trước khi App được duyệt, Meta
   chỉ cho gửi tới những người này): nhắn Trang một câu, nhân viên trả lời bằng câu mẫu **menu** → vài giây sau tài khoản đó
   nhận 8 ảnh, đúng thứ tự. Xem kết quả: SQL Editor
   `select trang_thai, so_anh, loi, nhan_luc from messenger_menu_da_gui order by nhan_luc desc limit 5;` hay Edge Functions →
   `messenger-gui-menu` → Logs.
8. **App Review:** App → App Review → `pages_messaging` (như mục "Xin quyền `pages_messaging`" ở trên): video quay nhân viên
   gửi câu mẫu và khách nhận các trang menu; nói rõ hàm chỉ gửi ảnh menu khi nhân viên vừa trả lời, trong 24 giờ, không quảng
   cáo; Privacy Policy `https://beeftown.vn/quyen-rieng-tu`, Data Deletion `https://beeftown.vn/xoa-du-lieu`. Được duyệt thì
   chuyển App sang **Live**. Trước đó, khách thật chỉ nhận câu mẫu và một ảnh, và mỗi lần như vậy đèn đỏ (Meta từ chối) —
   đúng, vì khách chưa nhận đủ menu.

**Chưa thử với Meta thật:** (a) Trang bật định tuyến cuộc trò chuyện (Conversation Routing) và hộp thư Meta Business Suite
đang giữ cuộc trò chuyện thì tin echo có thể đến qua `standby` (hàm đọc cả hai) và Meta có thể từ chối App này trả lời (mã
lỗi 10) — khi đó cho App quyền trả lời trong phần định tuyến của Meta Business Suite; (b) Meta không ghi rõ echo của câu mẫu
có ảnh đến thành một tin (chữ + ảnh) hay hai tin — hàm chỉ xét chữ nên cả hai cách đều chạy. Cả hai chỉ thấy khi thử ở bước 7.

**Tạm dừng:** App → Messenger → Webhooks → bỏ đăng ký trường `message_echoes` của Trang. **Đừng** tạm dừng bằng cách xóa bí
mật: hàm trả 503 cho mọi tin trên Trang, Meta coi webhook là hỏng và có thể tự tắt nó. Nhân viên vẫn gửi câu mẫu như cũ.

Chi phí: mỗi tin trên Trang (của khách, của nhân viên) là một lượt gọi Edge Function (trong hạn mức gói Supabase); Send API
miễn phí.

Kiểm thử: `crm/test/test-messenger-gui-menu.mjs` (database, chữ ký, câu mở đầu, Meta và Storage giả, giao lặp, lỗi từng
kiểu), `test-suc-khoe-web.mjs` nhóm 21 (đèn). Không gọi Meta thật.

## Bot trả lời khách trong Edge Function (0138)

Cùng hàm `messenger-gui-menu`: tin của **khách** đi tới `bot.ts`. Hội thoại là máy trạng thái của `src/lib/messenger.ts` (xem
menu, đặt bàn, tra / hủy, giờ và địa chỉ, gửi xe, giá mỗi người, buffet, mang về, gặp nhân viên). `bot.ts` nhớ bước bằng các RPC
`mess_*` (0053, từ 0138 nhận thêm khóa service_role), đặt bàn / tra cứu bằng khóa anon như website, gửi trả lời bằng Send API;
khách xin menu thì gửi kèm mọi ảnh trong `menu-messenger/`. `messenger.ts`, `gio-vn.ts`, `messenger-anon.ts`,
`loi-database.ts` trong thư mục hàm là **bản chép đúng từng byte** của `src/lib` — sửa ở `src/lib` rồi chép lại
(`test-messenger-bot.mjs` nhóm 1 kiểm).

**Mặc định tắt.** `mess_cau_hinh.dang_bat = false` thì bot im với mọi người. Công tắc bật / tắt, lời chào, số phút im vẫn ở
`/noi-bo/messenger`.

**Chạy thử** (App chưa được duyệt thì Meta chỉ cho nhắn với người có vai trò trong App):

1. Mở khoảng thử — SQL Editor: `update mess_cau_hinh set thu_den = now() + interval '24 hours' where id = 1;`
2. Người thử nhắn Trang đúng câu **thử bot** → từ đó bot chỉ trả lời riêng người này. Đặt bàn, hủy bàn trong lượt thử **không** ghi
   vào hệ thống, bot nói rõ "CHẠY THỬ". Nhắn **thôi thử** để thôi; bot đang im vì "gặp nhân viên" thì nhắn **thử bot** lần nữa.
3. Đóng: `update mess_cau_hinh set thu_den = null where id = 1;` (hết hạn thì tự đóng). Người trực Trang vẫn thấy đoạn chat thử
   trong hộp thư.

**Nhân viên trả lời** từ hộp thư Trang → bot im với khách đó (`phut_tam_dung`, mặc định 60 phút). Tin tự động của Meta (lời chào, tin
vắng mặt, trả lời theo từ khóa) cũng tới như tin của Trang; tới trong 8 giây sau tin khách, hay trước tin đầu tiên của khách (lời
chào của quảng cáo), thì không tính là nhân viên. Câu trả lời mẫu "menu" luôn tính là nhân viên. Khi bật thật nên **tắt** các tin tự động đó để khách không nhận hai câu.

**Một khách một lượt.** `mess_nhan_luot` giữ lượt 45 giây và nhớ mã (đã băm) của 20 tin gần nhất: Meta giao lặp một tin thì bỏ,
hai tin nhắn liền nhau thì trả lời lần lượt. Lỗi khi trả lời (Meta từ chối, database hỏng) ghi câu lỗi vào
`mess_cau_hinh.loi_cuoi`, đèn "Bot Messenger" trên bảng sức khỏe đọc ở đó.

**Bật cho khách thật** — theo thứ tự: bản mới của trang Quyền riêng tư và Xóa dữ liệu đã lên web → Meta xác minh doanh nghiệp → App Review quyền `pages_messaging` (mục ở trên) → App chuyển
**Live** → tắt tin tự động của Meta → chủ bật ở `/noi-bo/messenger`. Webhook của App cần đủ ba trường `messages`, `message_echoes`, `messaging_postbacks`.
Nút "Cài nút Bắt đầu + menu Messenger" ở màn đó còn đi bằng bí mật Worker của đường cũ: chưa dùng được với đường này.

Kiểm thử: `node crm/test/test-messenger-bot.mjs` (`IN_HOI_THOAI=1` in các câu bot trả lời).

---

## Báo đặt bàn cho nhân viên

Hai đường, chạy cùng một Edge Function `dat-ban-zalo`, cùng luật gửi (tin mới, nhắc 15 phút, nhắc trước giờ hẹn), dùng một
hay cả hai: **nhóm Zalo nhân viên** (bot "Beeftown Đặt bàn", 0132 — mục ngay dưới) và **thông báo trên điện thoại**
(Web Push như Hộp lead của Green Speed, 0133 — mục "Thông báo đặt bàn trên điện thoại"). Đèn "Báo đặt bàn cho nhân viên"
trên bảng sức khỏe đếm chung cả hai.

### Báo đặt bàn vào nhóm Zalo nhân viên (bot "Beeftown Đặt bàn", 0132)

Khánh 11/12/2026: trước đó không đường nào báo cho nhân viên khi khách gửi yêu cầu đặt bàn — phải tự mở `/noi-bo/dat-ban`.
Nay một bot Zalo **riêng** (Zalo Bot Platform, không đụng bot dịch `zalo-translate`) báo vào nhóm Zalo nhân viên:

| Tin | Khi nào |
|---|---|
| 🔔 ĐẶT BÀN MỚI (web / Messenger) | Lượt kế tiếp sau khi khách gửi (chậm nhất khoảng 1 phút), mọi giờ |
| ⏰ CHƯA AI GỌI XÁC NHẬN | Còn "chờ xác nhận" 15 phút sau khi khách gửi — chỉ 08:00 đến 23:00 giờ VN (gửi lúc 23:30 thì 08:00 sáng mới nhắc) |
| ⏰ CÒN N PHÚT TỚI GIỜ HẸN | Còn "chờ xác nhận" trong 60 phút cuối trước giờ hẹn, cách tin trước ít nhất 30 phút |

Tin ghi ngày, giờ, số khách, **tên và số điện thoại đầy đủ** (Khánh chốt, để nhân viên bấm gọi ngay), dịp, ghi chú, mã, và
đường dẫn `/noi-bo/dat-ban`. Bấm "Đã gọi xác nhận" ở đó là bot thôi nhắc. Chỉ yêu cầu **khách tự gửi** (website,
Messenger); nhân viên ghi hộ thì không báo. Yêu cầu gửi trước lúc nhóm được bật thì không báo dồn.

**Chạy thế nào.** Edge Function `dat-ban-zalo` (`crm/supabase/functions/dat-ban-zalo/`: `xu-ly.ts` phần xử lý, `index.ts` nối
Deno) được pg_cron của Supabase gọi mỗi phút: lấy tin đến hạn (`dat_ban_zalo_lay_viec`), gửi từng tin (`sendMessage`), ghi
kết quả. Gửi hỏng vì lỗi tạm (mạng, Zalo bảo trì, hết hạn mức tin của tháng, token sai) thì thử lại sau 1, 2, 5 phút rồi
10 phút một lần, tới khi yêu cầu được xác nhận hay qua giờ hẹn. Zalo từ chối hẳn (bot bị mời ra khỏi nhóm) thì thôi, đèn
vàng. Cùng hàm nhận webhook của bot (kiểm header `X-Bot-Api-Secret-Token`, lấy từ token) để đọc lệnh trong nhóm. Hàm tự
đặt webhook ở lượt đầu và kiểm lại mỗi ngày. Bot chạy không cần deploy web; riêng đèn trên bảng sức khỏe hiện từ lần
deploy web kế tiếp.

**Lệnh trong nhóm** (tag bot rồi gõ): `bật` (thêm mã chi nhánh khi quán có nhiều chi nhánh, ví dụ `bật q1`), `tắt`,
`thử` (tin mẫu, không dữ liệu thật). Bot chỉ nghe mã Zalo có trong bí mật `DAT_BAN_ZALO_CHU` — người lạ thêm bot vào
nhóm của họ rồi gõ "bật" thì bot im lặng, không ai ngoài nhóm nhân viên đọc được tên, số của khách; người lạ nhắn liên tục
cũng không làm cạn hạn mức tin của tháng. Chưa cài `DAT_BAN_ZALO_CHU` thì bot trả lời mọi người kèm mã Zalo của họ (để
chủ quán lấy mã). Thêm người được bật / tắt sau này: người đó nhắn riêng cho bot, mã của họ hiện ở Edge Functions →
`dat-ban-zalo` → Logs (dòng "bỏ qua tin của mã Zalo …"), rồi thêm vào `DAT_BAN_ZALO_CHU`.

**Đèn "Báo đặt bàn cho nhân viên"** (bảng sức khỏe, khối Toàn thương hiệu; báo động xếp nhóm hệ thống): đỏ khi hàm quá
10 phút không chạy hay một yêu cầu quá 10 phút chưa tới nơi nhận nào (nhóm Zalo, điện thoại); vàng khi lượt gần nhất
lỗi, tin bị Zalo từ chối hẳn, hay hàm chạy mà chưa nơi nào nhận.

#### Đưa bot Zalo lên chạy thật — việc của Khánh, theo thứ tự (sau khi PR được gộp)

1. Chạy `crm/supabase/migrations/0132_dat_ban_bao_zalo.sql` ở SQL Editor (cả file một lần), rồi `npm run doi-chieu` báo KHỚP.
2. Tạo bot: trong Zalo mở mini app **Zalo Bot Creator** → Tạo bot → tên **Beeftown Đặt bàn** → chép token (chỉ dán vào bước 3,
   không gửi qua chat hay ghi vào repo).
3. Supabase → Edge Functions → Secrets: `DAT_BAN_ZALO_BOT_TOKEN` = token bước 2.
4. Deploy hàm `dat-ban-zalo` với **verify_jwt = false** (webhook của Zalo không mang khóa Supabase): ba file `index.ts`,
   `xu-ly.ts`, `day.ts` (từ 0133), entrypoint `index.ts`. Hàm đọc database bằng khóa service_role Supabase tự cấp.
5. Lịch chạy mỗi phút — SQL Editor (bật hai extension trước, hoặc Dashboard → Integrations → Cron):
   ```sql
   create extension if not exists pg_cron;
   create extension if not exists pg_net with schema extensions;
   select cron.schedule('dat-ban-zalo', '* * * * *', $$
     select net.http_post(
       url := 'https://bzfzutyuqwxjarlsmgjt.supabase.co/functions/v1/dat-ban-zalo',
       headers := '{"Content-Type": "application/json"}'::jsonb,
       body := '{"viec": "gui"}'::jsonb,
       timeout_milliseconds := 55000) $$);
   -- pg_cron ghi mỗi lượt một dòng (1.440 dòng mỗi ngày): dọn mỗi đêm, giữ 3 ngày.
   select cron.schedule('don-nhat-ky-cron', '17 3 * * *', $$
     delete from cron.job_run_details where end_time < now() - interval '3 days' $$);
   ```
   Một đến hai phút sau, SQL Editor: `select lan_chay_cuoi, loi_cuoi, bot_ten, webhook_url from dat_ban_zalo_cau_hinh;`
   phải có giờ chạy vừa xong, `loi_cuoi` trống, `bot_ten` = Beeftown Đặt bàn — hàm chạy, token đúng, webhook đã đặt (web
   bản mới thì đèn "Báo đặt bàn cho nhân viên" vàng "chưa nơi nào nhận tin"). Có lỗi: Edge Functions → `dat-ban-zalo` → Logs.
6. Nhắn riêng cho bot một câu bất kỳ từ Zalo của Khánh → bot trả "Mã Zalo của …: …". Đặt bí mật `DAT_BAN_ZALO_CHU` = mã đó
   (nhiều người: cách nhau dấu phẩy).
7. Thêm bot vào nhóm Zalo nhân viên: trong Zalo Bot Creator chọn bot → mời vào nhóm; **trưởng nhóm** bấm link mời (nhóm của
   bot Zalo còn đang thử nghiệm).
8. Trong nhóm: tag bot, gõ `bật` → bot trả "✅ Từ giờ nhóm này nhận tin đặt bàn mới…". Tag bot, gõ `thử` → xem tin mẫu.
9. Thử thật: gửi một yêu cầu đặt bàn trên beeftown.vn → trong khoảng 1 phút nhóm có tin 🔔; bấm "Đã gọi xác nhận" rồi hủy
   yêu cầu thử. Web bản mới: đèn xanh "1 nơi đang nhận tin".

**Nếu Zalo không cho bot tự gửi vào nhóm** (tài liệu Zalo không nói rõ bot có tự nhắn vào nhóm khi không ai tag hay không;
nhóm còn là tính năng thử nghiệm): tin hỏng với mã 422 hiện ở log và đèn vàng. Khi đó tag bot gõ `tắt` và dùng thông báo
trên điện thoại (mục dưới) — chạy được cả khi không có bot.

**Tạm dừng:** tag bot gõ `tắt` (một nhóm), hay `select cron.unschedule('dat-ban-zalo');` (cả hệ thống — đèn đỏ sau 10 phút
nếu còn nhóm đang nhận). **Đổi bot:** đổi `DAT_BAN_ZALO_BOT_TOKEN`; lượt kế tiếp tự kiểm bot và đặt webhook cho bot mới
(địa chỉ webhook mang dấu của token), rồi thêm bot mới vào nhóm và gõ `bật` lại.

**Ai gọi được hàm:** hàm deploy không kiểm khóa Supabase (webhook của Zalo không mang khóa đó). Webhook phải đúng bí mật;
lượt gửi (`{"viec":"gui"}`) thì ai gọi cũng được, nhưng chỉ gửi đúng những tin database đã xếp tới hạn, vào đúng nhóm đã
bật — gọi thêm chỉ làm lượt chạy sớm hơn, không gửi trùng (mỗi tin một dòng, lượt khóa dòng khi lấy). Mỗi lượt tối đa 10
tin và khoảng 20 giây; tin còn lại để lượt sau.

Chi phí: Edge Function khoảng 43.200 lượt gọi mỗi tháng (trong hạn mức gói Supabase); Zalo tính hạn mức tin mỗi tháng (số
cụ thể chưa công bố — hết hạn mức thì Zalo trả 429, tin thử lại tới khi gửi được hay qua giờ hẹn).

Kiểm thử: `crm/test/test-dat-ban-zalo.mjs` (database và Edge Function với Zalo giả), `test-suc-khoe-web.mjs` nhóm 20 (đèn).

### Thông báo đặt bàn trên điện thoại (Web Push, 0133)

Khánh 11/12/2026: "cần làm cả như cái hộp lead bên gsnoibo ấy… ở đây cũng có thể tạo shortcut điện thoại để làm vậy".
Nhân viên thêm `/noi-bo/dat-ban` ra màn hình chính, bấm **Bật thông báo**; khách gửi yêu cầu đặt bàn (website, Messenger) là
điện thoại báo như tin nhắn, kể cả lúc tắt màn hình. Bấm vào thông báo mở đúng yêu cầu ở màn Đặt bàn (dòng đó viền đỏ).
Cùng ba loại tin và cùng giờ với nhóm Zalo (tin mới; nhắc 15 phút 08:00–23:00; nhắc trước giờ hẹn). Không cần bot Zalo.

**Ai nhận:** người có vai đọc được đặt bàn — chủ (mọi chi nhánh), quản lý, thu ngân, marketing (chi nhánh của mình); kiểm lại
ở mỗi lần gửi (nghỉ việc, đổi vai, đổi chi nhánh là thôi nhận ngay). Mỗi người tối đa 5 máy. Thủ kho, nhân viên quầy, kế toán
không thấy ô này.

**Tin ghi tên khách, KHÔNG ghi số điện thoại, dịp, ghi chú** (Khánh 11/12/2026: "Thêm tên khách"; thông báo hiện trên màn
hình khóa, ai cầm máy cũng đọc được): "🔔 Đặt bàn mới · Nguyễn Văn A · 4 khách", ngày giờ hẹn; bấm vào (phải đăng nhập)
mới thấy số điện thoại để gọi. Nội dung mã hóa đầu-cuối (RFC 8291) — dịch vụ đẩy của Google, Apple không đọc được. Đổi chữ
của thông báo: `soanDay` trong `crm/supabase/functions/dat-ban-zalo/xu-ly.ts` (một chỗ).

**Chạy thế nào.** Mỗi chi nhánh có máy bật thông báo là một "nơi nhận" kênh push trong `dat_ban_zalo_nhom`
(`chat_id = 'web-push.<id chi nhánh>'`), nên hàng đợi, thử lại, nhắc của 0132 dùng nguyên. Lượt gửi mỗi phút thấy nơi nhận
đó thì mã hóa tin (RFC 8291) và ký (VAPID) gửi tới dịch vụ đẩy của từng máy (Google cho Android / Chrome, Apple cho
iPhone); một máy nhận là tin đã gửi. Máy đã gỡ app / tắt thông báo (dịch vụ trả 404 / 410) tự bị xóa; chi nhánh hết máy
thì nơi nhận tự tắt. Khóa VAPID do hàm tự tạo ở lượt đầu, cất trong database (bảng chỉ service_role đọc; bản sao lưu
hằng đêm đã mã hóa) — không có bí mật nào phải đặt. Xóa dòng `dat_ban_push_khoa` = đổi khóa: mọi máy phải bấm Bật lại.

**Trên điện thoại** (ô "Thông báo trên điện thoại" ở đầu màn Đặt bàn tự chỉ đúng bước cho từng máy):

| Máy | Làm một lần |
|---|---|
| iPhone (iOS 16.4 trở lên) | Mở `beeftown.vn/noi-bo/dat-ban` bằng **Safari** (không mở trong Zalo) → ⋯ → Chia sẻ → **Thêm vào MH chính** → mở biểu tượng **Đặt bàn** → **đăng nhập lại** (app có phiên riêng) → **Bật thông báo** → Cho phép |
| Android | Chrome → đăng nhập → **Bật thông báo** → Cho phép (nút **Cài app Đặt bàn** nếu muốn có biểu tượng). Xiaomi, Oppo, Vivo, Realme: cho Chrome hiện thông báo và tắt tiết kiệm pin cho Chrome |
| Máy tính ở quầy | Chrome / Edge → Bật thông báo (máy phải bật, trình duyệt mở) |

Bấm **Gửi thử 1 thông báo** để kiểm: tin thử tới trong vài giây (web nhắc hàm chạy ngay; chậm nhất lượt mỗi phút).
**Tắt trên máy này** để thôi nhận.

#### Đưa thông báo điện thoại lên chạy thật — việc của Khánh, theo thứ tự (sau khi PR được gộp)

1. Chạy `crm/supabase/migrations/0133_dat_ban_thong_bao_day.sql` ở SQL Editor (cả file một lần; 0132 phải chạy trước),
   rồi `npm run doi-chieu` báo KHỚP.
2. Deploy hàm `dat-ban-zalo` bản mới (ba file `index.ts`, `xu-ly.ts`, `day.ts`; verify_jwt = false) và tạo lịch chạy mỗi
   phút nếu chưa có (bước 4–5 của mục bot Zalo; không cần token: chưa có bot thì kênh Zalo không chạy, kênh điện thoại vẫn
   chạy). Lượt đầu tự tạo khóa: SQL Editor `select cong_khai is not null from dat_ban_push_khoa;` phải ra `true`.
3. Deploy web (`npm run deploy`).
4. Trên điện thoại của mình: làm theo bảng trên, bấm Gửi thử → máy báo "🔔 Thông báo thử". Gửi một yêu cầu đặt bàn thử
   trên beeftown.vn → trong khoảng 1 phút máy báo; bấm vào mở đúng yêu cầu; bấm "Đã gọi xác nhận" rồi hủy yêu cầu thử.
   Đèn "Báo đặt bàn cho nhân viên" xanh.

Chi phí: không thêm — dịch vụ đẩy của Google, Apple miễn phí; cùng lượt gọi hàm mỗi phút của bot Zalo.

Kiểm thử: `crm/test/test-dat-ban-thong-bao-day.mjs` (database, Edge Function với dịch vụ đẩy giả giải mã tin như điện
thoại thật, số mẫu RFC 8291), `crm/test/test-dat-ban-thong-bao-day-web.mjs` (ô Thông báo theo từng máy, service worker
chạy trong máy ảo, manifest).

## Cấu hình

Chép `.env.example` thành `.env`:

| Biến | Ý nghĩa |
|---|---|
| `PUBLIC_SUPABASE_URL` | Địa chỉ project Supabase |
| `PUBLIC_SUPABASE_ANON_KEY` | Khóa anon |
| `SITE_URL` | Tên miền thật |
| `PUBLIC_CHI_NHANH` | Mã chi nhánh, khớp `chi_nhanh.ma` |

**Khóa anon là khóa công khai theo thiết kế** — nó nằm sẵn trong mã trang web mà ai cũng xem được. An toàn nằm ở RLS và ở danh sách hàm mà `anon` được phép gọi (`DUOC_PHEP` trong `crm/test/test-an-toan.mjs` — kiểm thử đỏ khi database cho anon gọi hàm ngoài danh sách), **không** nằm ở việc giấu khóa này.

Khóa `service_role` thì ngược lại: **không bao giờ** đặt vào thư mục này.

**Build chạy trên MÁY CỦA BẠN, không phải trên Cloudflare.** `npm run deploy` chạy `astro build` ở đây rồi `wrangler deploy` chỉ đẩy bản đã build lên. Cloudflare không tham gia bước build, nên dashboard của nó **không có chỗ** đặt biến `PUBLIC_*` — biến phải nằm trong `web/.env` lúc bạn chạy build.

Làm sai chỗ này không gây lỗi: trang vẫn deploy, vẫn trả 200, chỉ là `taoClient()` trả `null` nên `/noi-bo` không hiện ô đăng nhập và hai form công khai biến mất. Một trang chết lâm sàng trông y hệt một trang đang chờ nội dung.

`web/.env` không nằm trong git: deploy từ một thư mục vừa lấy từ git thì phải chép nó từ thư mục đã deploy lần trước. Từ 02/01/2027 `npm run deploy` tự dừng khi thiếu (`kiem-tra/cau-hinh-database.mjs`), sau khi một bản thiếu file này lên beeftown.vn.

Phép thử một dòng sau khi build:

```bash
grep -rq "$(grep PUBLIC_SUPABASE_URL .env | cut -d= -f2 | sed 's|https://||;s|\..*||')" dist/ && echo "biến đã vào bản build" || echo "CHƯA VÀO"
```

`SITE_URL` được Astro **nướng vào bản build** — nó thành canonical, `og:url`, `url` trong JSON-LD và mọi `<loc>` trong sitemap. Sai thì Facebook không hiện ảnh khi chia sẻ link. Web chạy ở `https://beeftown.vn` (tên miền riêng gắn vào Worker trên dashboard Cloudflare), nên `SITE_URL=https://beeftown.vn`. Địa chỉ `workers.dev` và link xem trước cố ý tắt bằng `workers_dev = false` và `preview_urls = false` trong `wrangler.toml` — thiếu hai dòng đó, mỗi lần `wrangler deploy` Cloudflare tự bật lại cả hai.

---

## Ba quyết định kỹ thuật, và lý do

**Astro chứ không phải Next.js.** Cloudflare mua lại Astro tháng 1/2026, nên adapter Workers là deploy target hạng nhất — không có lớp phiên dịch. Next.js trên Cloudflare phải đi qua OpenNext, mà OpenNext không đảm bảo hỗ trợ đầy đủ Windows. Đổi lại: ít lập trình viên Việt biết Astro hơn. Bù lại, file `.astro` đọc gần như HTML thuần.

**Dựng ở phía máy chủ (`output: 'server'`).** Thẻ mô tả và JSON-LD là **hàm của trạng thái database**, mà trình quét link của Facebook và Zalo không chạy JavaScript. Trang tĩnh thì hoặc thẻ mô tả bị đóng cứng (và lạc hậu ngay khi Khánh bật một công tắc), hoặc do JS viết ra và trình quét không thấy. Không có đường thứ ba.

**Một phông: Montserrat** (giấy phép OFL). Brand Guidelines 21/10/2026 chỉ ghi phông **của logo** — Figtree ExtraBold / SemiBold — mà Figtree thiếu chữ có dấu tiếng Việt, nên Figtree chỉ nằm trong logo (path, không phải phông). Logo là SVG tách từ PDF guideline (`public/thuong-hieu/`), không gõ lại bằng phông nào; mọi chữ còn lại là Montserrat (Khánh quyết 26/10/2026). Chi tiết: `THIET-KE.md`, mục 3.

---

## Đã làm và chưa làm

**Trang công khai — 24 đường dẫn, ba thứ tiếng:**
trang chủ · **thực đơn** · mua thịt về · **đến Beeftown** · **đặt bàn** · tuyển dụng · quyền riêng tư · xóa dữ liệu, mỗi trang một bản Việt, một bản Anh (`/en`) và một bản Hàn (`/ko`), cộng `robots.txt` và `sitemap.xml`. Đường dẫn lạ trả trang 404 của Beeftown (`src/pages/404.astro`): mã 404, thứ tiếng theo tiền tố đường dẫn (`/en/…`, `/ko/…`, còn lại tiếng Việt), link về trang chủ ba thứ tiếng, noindex, không đọc database — không vào `CAP_DUONG_DAN` hay sitemap. Chữ lấy từ database được máy dịch — xem mục "Bản dịch tự động". Giao diện "Quầy thịt ấm" và logo bộ 21/10/2026: `THIET-KE.md`.

**Trang thực đơn công khai — đã có** (lưới món có ảnh từ 07/12/2026). Phần Bò tại quầy luôn hiện; món ăn và đồ uống hiện khi Khánh công bố món (`THUC-DON.md`), đồ uống có cồn sau công tắc riêng. Không giá nào hiện khi chưa duyệt.

**Giao diện nội bộ `/noi-bo`:**
đăng nhập · tổng quan (danh sách việc còn thiếu, đọc thẳng từ bốn view trong database) · **công tắc nội dung** · hộp thư đặt bàn · hộp thư hồ sơ ứng tuyển.

**Hai form công khai**, đều là form HTML thuần, gửi được khi không có JavaScript. Cả hai có thêm script bổ trợ: chặn bấm đúp ("Đang gửi…"), giữ dữ liệu đã gõ khi database báo lỗi; form đặt bàn báo lỗi sát ô, form nộp hồ sơ báo file CV quá 5MB sát ô trước khi gửi. Cùng một khuôn ở máy chủ (`lib/xu-ly-form.ts`):

- Thân POST đọc có giới hạn (`lib/than-gioi-han.ts`): đặt bàn 256 KB, nộp hồ sơ 6 MB (CV 5 MB cộng các ô chữ). Quá ngưỡng hay đứt giữa chừng thì database chưa được gọi — trang nói "CHƯA được ghi nhận", không phải trang 500.
- Database không trả lời thì trang nói "KHÔNG CHẮC đã ghi nhận — đừng gửi lại, nhắn Facebook để kiểm tra", và không mời gửi lại: không điền sẵn form; trang tuyển dụng không dựng form, chỉ còn khung lỗi và nút liên hệ.
- Gửi lại y hệt (bấm đúp khi tắt JavaScript, gửi lại sau câu "không chắc") nhận lại đúng mã cũ — đặt bàn trong 10 phút (`0062`), hồ sơ trong ngày nộp (`0081`).
- Database từ chối hồ sơ thì trang quay về đúng vị trí đã chọn (`?vi_tri=`).

| Form | Hiện khi nào |
|---|---|
| Ứng tuyển | Có ít nhất một `vi_tri_tuyen_dung` ở trạng thái `da_cong_bo`. Chưa có thì hiện khối "nhắn Facebook". |
| Đặt bàn (`/dat-ban`) | Công tắc `form_dat_ban_dang_mo` bật **và** database thật sự còn chỗ trong 14 ngày tới. Xem lý do ở đầu `lib/dat-ban.ts`. Gửi xong trang nói "đã nhận yêu cầu" — nhà hàng kiểm tra rồi liên hệ xác nhận — kèm nút nhắn tin (cùng link, cùng chữ với khung lỗi: Facebook, không có thì email đã công bố). Đổi ô ngày (07/12/2026): khung giờ của ngày đó hiện ngay, không tải lại trang, chữ đã điền đứng yên, giờ cũ bỏ; ô ngày lệch khung giờ thì không gửi được (ô ngày trống / ngoài khoảng: câu "chọn ngày" sẵn có hiện sát ô) — tắt JavaScript vẫn đổi ngày bằng nút "Xem ngày này". Bản nháp 15 phút chỉ đặt lại ngày của nó khi địa chỉ trang không có `?ngay=` (trang lỗi); có `?ngay=` thì ngày đó đứng yên. Nguồn khách: `utm_source`, `utm_medium`, `utm_campaign` của địa chỉ trang (link "Tìm bàn" của Google Business: `?utm_source=google&utm_medium=maps&utm_campaign=gbp`) đi vào ô ẩn của form, giữ qua lần đổi ngày và qua hỏi bàn nhanh của trang chủ, ghi vào `dat_ban.utm_*` — ba khóa đi thành một bộ (địa chỉ mang một khóa thì bản nháp không điền hai khóa kia), chữ trơn, tối đa 100 ký tự (`nguonTuDiaChi` trong `lib/dat-ban.ts`). Form không hiện thì mô tả trang (meta description, og:description — `moTaTrangHoiBan()` trong `lib/trang-cong-khai.ts`) và đoạn mở đầu nói "chưa mở đặt bàn trực tuyến", chỉ sang Facebook — không hứa gửi yêu cầu, gọi lại. |

**Chưa làm, theo đúng kế hoạch:**

| Phần | Vì sao chưa |
|---|---|
| Email báo về khi có hồ sơ mới | Yêu cầu đặt bàn đã báo vào nhóm Zalo nhân viên và điện thoại nhân viên (0132, 0133, mục "Báo đặt bàn cho nhân viên"). Hồ sơ ứng tuyển thì chưa: **việc quan trọng nhất còn lại.** Rủi ro lớn nhất không phải hệ thống hỏng mà là hồ sơ nằm im không ai mở. Cần một dịch vụ gửi mail và một hộp thư có người đọc. |
| Màn hình chọn ảnh | Ô ảnh trong `/noi-bo` đang nhận mã dòng `tep_anh` gõ tay. Tải ảnh làm trong Supabase Studio. |
| Duyệt giá thực đơn | **Xong ở migration `0129`** (thực đơn chốt 01/12/2026, bảng giá John 30/11): 33 món công khai đã công bố, giá đã duyệt = giá FABi; 25 món cũ thu hồi (lẩu, món tắt trên FABi, ba soju — soju không bao giờ lên web). Quy tắc số tiền: luật trong `src/lib/chuoi-cam.js` giữ nguyên, giá chỉ in trong `data-tien` và bộ quét miễn đúng chỗ đó trên ba đường dẫn Thực đơn (`kiem-tra/chu-hien-ra.mjs`), nên `npm run quet` vẫn xanh. Còn chờ Khánh: chạy 0129, deploy, bật `hien_thuc_don` và `hien_do_uong_co_con` ([`THUC-DON.md`](THUC-DON.md)); bếp chốt mô tả cho ba món đổi tên; người đọc tiếng Hàn xem tên máy dịch của món mới |
| Ảnh món, ảnh quầy, ảnh đường lên | Trang chủ: ảnh bếp thật ở màn đầu và ảnh món ở sáu ô món; trang Đến Beeftown có ba ảnh chụp thật; ảnh món của trang Thực đơn là 24 ảnh của menu quán (22 minh họa với một dòng chung, 2 ảnh quán chụp); quầy, khay, lối vào, thang máy vẫn là khung đồ họa. Ảnh thật cần chụp theo brief ở `THIET-KE.md`, mục 8 |
| Tra cứu / hủy đặt bàn cho khách | Database đã có `tra_cuu_dat_ban()` và `huy_dat_ban()` từ `0013` |
| Màn hình CRM: khách, phân nhóm, điểm | Cần có khách thật |

---

## Trước khi phát hành

```bash
npm run quet
```

Lệnh này tải từng trang qua HTTP và đọc **phần chữ khách nhìn thấy** — thân trang, tiêu đề, thẻ mô tả, JSON-LD — rồi đối chiếu với danh sách cấm. Mỗi lần đỏ nó in kèm **lý do** câu đó bị cấm, để không ai chỉ xóa từ rồi viết lại cùng ý bằng chữ khác.

Nó quét **bản build** (build không database, chạy `dist/` trong `wrangler dev` — cùng workerd với Cloudflare), không quét `astro dev`: HTML nén (`compressHTML`) và trang dựng sẵn chỉ có ở bản build. `-- --khong-build` dùng `dist/` có sẵn (CI: bước trước vừa build); quét `astro dev` đang bật thì gõ rõ `-- --url http://localhost:4321`. `npm run deploy` gọi nó trước khi build bản thật — nên không có đường deploy vòng qua nó.

**Vì sao không grep mã nguồn.** Bản đầu tiên của phép thử này là một lệnh `grep` vào `src/`. Nó sai theo hai hướng:

- **Báo nhầm** — nó tìm thấy chính những dòng chú thích ghi *"cấm dùng từ này"*. Một phép thử báo động về tài liệu của chính nó sẽ dạy người ta bỏ qua nó, mà một phép thử bị bỏ qua thì tệ hơn không có, vì nó vẫn tạo cảm giác đã kiểm rồi.
- **Bỏ sót**, nặng hơn nhiều — từ migration `0010`, nội dung trang đến **từ database**. Gõ *"rẻ hơn 30%"* vào ô dòng trạng thái trong `/noi-bo` rồi bấm công bố là câu đó lên trang chủ ngay, còn lệnh grep mã nguồn thì xanh mãi mãi. Nó đang canh một cánh cửa không còn ai đi qua.

**Chỗ lệnh này vẫn không với tới:** nó chỉ thấy nội dung **đang được công bố lúc chạy**. Vì vậy nó thuộc về hai thời điểm — trước khi deploy, và **sau mỗi lần bật công tắc nội dung**.

**Danh sách cấm nằm ở `src/lib/chuoi-cam.js`** và máy dịch dùng chung nó: bản dịch dính chữ cấm bị giữ lại, không lên trang. Nên phần lớn lỗi của bản dịch máy bị chặn ngay lúc lưu, trước khi lệnh này kịp thấy. Thêm một mẫu cấm là thêm cho cả hai, kèm bản tiếng Anh và tiếng Hàn nếu ý đó có cách nói riêng ở hai thứ tiếng kia.

Phần nghiệm thu bằng hai điện thoại thật và phép thử ảnh chia sẻ nằm ở `../README.md`.
