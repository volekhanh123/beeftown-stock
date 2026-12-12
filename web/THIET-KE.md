# Beeftown — Thiết kế trang công khai

Tài liệu này giải thích **vì sao** trang công khai trông như hiện nay, hệ màu và chữ dùng theo luật nào, từng tài sản hình ảnh lấy từ đâu và thay bằng gì, và còn thiếu những ảnh nào phải đi chụp. Mã nguồn là `src/styles/cong-khai.css` (hệ giao diện) và các component trong `src/components/`; tài liệu này không lặp lại mã, chỉ ghi luật và lý do.

Đọc kèm: `README.md` (cách chạy, cổng nội dung), `THUC-DON.md` (công bố món lên trang Thực đơn), `../README.md` mục "Quy tắc thiết kế" (bảng màu tóm tắt).

Nguồn của mọi quyết định dưới đây: brief thiết kế Khánh gửi ngày 06/10/2026; Brand Guidelines 21/10/2026 (designer, 7 trang — logo, màu, phông của logo) cùng các quyết định của Khánh ngày 22, 25, 26/10/2026 (`../THUONG-HIEU.md` mục 0); bảng 31 tên món làm việc. PDF nhận diện cũ `BGBTFILE (2).pdf` (11 trang) không còn là nguồn hình: hình của nó đã bỏ hết (Khánh quyết 26/10/2026), mockup của nó chỉ còn là tham chiếu (cuối mục 1). **Sự thật kinh doanh trong brief đứng trên câu chữ, giá và hình mockup trong mọi PDF.**

---

## 1. Hướng thẩm mỹ: "Quầy thịt ấm"

Trang web như lúc bước tới quầy Beeftown:

- **Nền kem ấm `#FAF4EA`** — nền để đọc, chiếm phần lớn trang; khối phụ kem đậm `#EFE5D3`; thẻ trắng (Khánh quyết 07/12/2026, thay "nền trắng" của 25/10/2026).
- **Đỏ Beeftown** cho nút, nhãn, giá và vài dải — dẫn hành động.
- **Đen làm điểm nhấn** — chân trang và thẻ "Bò tại quầy" của trang Thực đơn (dải đen "Quầy chọn bò" rời trang chủ ngày 07/12/2026): thịt sáng lên trên nền đen. Đầu trang **trắng** từ 07/12/2026 (trước đó đen).
- **Không hình trang trí.** Khối màu phẳng và ảnh (kiểu El Gaucho); dấu thương hiệu duy nhất là logo bộ 21/10/2026. Hình của bộ cũ (vân mỡ, hương thảo, steak, tem tròn, chữ lặp) đã bỏ (Khánh quyết 26/10/2026).

**Quyết định 07/12/2026 — ấm hơn, khung trang theo bản mẫu A.** Khánh chọn "Giữ nhận diện, làm ấm hơn (Khuyến nghị)" và "Hướng A nhưng các nút hạn chế AI một xíu nhé, với đừng note hình minh họa hay gì". Nhận diện giữ nguyên (đỏ, đen, trắng, logo, Montserrat); chỉ thêm hai nền kem (mục 2). Khung trang đổi trước, ở PR "khung trang": đầu trang trắng, chân trang đen theo bản mẫu A, thanh điều hướng đáy trên điện thoại (mục 5). Bố cục bên trong từng trang đổi ở các PR sau; tới lúc đó khung mới bọc thân trang đang chạy. Nút giữ kiểu của trang (`.nut`, `.nut-chinh`, `.nut-vien`, `.nut-nho`, `.lien-ket`, `.chon-loc`): không nút viên thuốc, không bo góc từ 16px. Ghi chép đầy đủ: `../THUONG-HIEU.md` mục 0.

**Vì sao hợp Beeftown.** Điều khác biệt của Beeftown nằm ở quầy: bò được cắt và đóng sẵn trong khay skin-pack, khách nhìn tận mắt, đọc nhãn, nhờ nhân viên tư vấn, rồi cả bàn cùng nướng trên vỉ gas đặt tại bàn. Một trang web kiểu "nhà hàng sang trọng" (nền đen, chữ vàng, ảnh mờ) giấu đi đúng điều đó và đẩy khách ra xa; một trang kiểu quán bình dân thì sai định vị "cao cấp vừa tầm". Quầy thịt ấm nói thẳng trải nghiệm: chuyên nghiệp như một tiệm thịt tử tế, gần gũi như một bữa tối cả nhà.

**Thiết bị chữ ký: "Đọc nhãn khay"** (`components/NhanKhay.astro`). Năm trường của nhãn skin-pack — tên phần cắt, giá mỗi 100g, trọng lượng, thành tiền (chưa gồm VAT), ngày đóng gói — in trên một thẻ đặt thẳng, phẳng: đầu thẻ có logo và tiêu đề "Cách đọc nhãn khay", dưới là năm dòng theo đúng thứ tự trên nhãn, mỗi dòng gồm số thứ tự, tên trường và lời giải thích. Nó giải thích cách tính tiền một cách trung thực **mà không có con số nào** — không giá trị mẫu, không mã vạch giả: giá thật của từng khay chỉ có ở quầy. Từ 05/12/2026 (FABi "VAT xuôi") giá trên nhãn khay và thực đơn chưa gồm VAT, VAT cộng vào hóa đơn khi thanh toán; trước đó dòng này là "Giá cuối … đã gồm VAT". Không ghi mức thuế phần trăm.

**Nhịp trang.** Editorial thoáng: chữ lớn, khoảng trống rộng, nhịp thay đổi — ảnh lớn → chữ ngắn → cận cảnh → khối hướng dẫn gọn → một bữa ăn có người. Phần thực đơn và form phải **yên và rõ**: không trang trí chen vào chỗ khách đang đọc tên món hay gõ số điện thoại.

**Trang chủ hướng A** (Khánh chọn ngày 07/12/2026; phần 1 ngày 07/12, phần 2 — khối món sáu ô có ảnh và giá — ngày 08/12/2026). **Nhịp trang:** một ảnh bò thật → ba việc khách hay làm (xem món, mua thịt về, đặt bàn) ngay ở màn đầu → cả bữa (sáu món thật có ảnh và giá) → ba bước → mua thịt về (chỉ khi trang Mua thịt về nhận đơn: tối đa ba gói có ảnh thật; U6c, 08/12/2026) → đường lên tầng 3 → hai khối gấp (cách đọc nhãn khay, câu hỏi). Trang ngắn hơn khoảng 30 % (đo 390px tiếng Việt: 8.719px trước hướng A → 6.117px sau phần 1 → 6.155px sau phần 2 với sáu ô món, trong đó chân trang 1.481px; mục tiêu 5.500px chưa đạt). Khối Mua thịt về (U6c) thêm khi trang đó nhận đơn: đo 08/12/2026 ở 390 × 844, dữ liệu thử hai ô gói, chưa có VNPay: vi 6.224 → 6.807px (khối 583px, bắt đầu ở 3.213px), en 6.421 → 6.964px (543px, từ 3.360px), ko 6.029 → 6.577px (548px, từ 3.087px); trang Mua thịt về đóng thì không đổi. Mọi khối nền kem; không còn dải đen hay dải đỏ.

| # | Khối | Bề mặt | Hình | Bố cục |
|---|---|---|---|---|
| 1 | Màn đầu (`KhoiMoDau`) | kem ấm (`.be-kem`) | **Một** ảnh chụp thật của bếp `dau-trang-cat-bo` (ảnh T10: tay đeo găng cắt lát khối bò có vân mỡ trên thớt đỏ), ảnh tải ngay duy nhất của trang; không chữ, không nhãn trên ảnh | Dưới 900px: ảnh là **dải thấp 5:2** trên cùng (file 5:2 tới hết 899px — `mocNho={900}` của `Anh`), rồi địa chỉ ngắn (link sang Đến Beeftown) + câu chỉ đường → h1 như trước (dòng hiệu, dấu chấm ẩn, hai câu chính) → dòng dẫn «Chọn khay bò cắt sẵn ở quầy, xem giá trên nhãn, nhờ nhân viên gợi ý rồi cả bàn cùng nướng tại bàn.» → **hai ô lối tắt** cạnh nhau (cả ô là một link, cao ≥ 56px, viền đỏ mảnh, nền trắng): «Xem thực đơn» / «Bò, món ăn và đồ uống» luôn có; «Mua thịt về» chỉ khi trang Mua thịt về đang nhận đơn (`lib/trang-chu.ts`), dòng phụ «5 gói bò, mỗi gói 150 g» khi dữ liệu có đúng năm gói bò 150 g, không thì «Gói bò cho bữa ăn ở nhà»; không ô Mua thịt về thì ô Thực đơn chiếm cả hàng → **dải đặt bàn nhanh** (form mở): dòng «Gửi ngày, giờ, số người», ô ngày và ô số người cạnh nhau, nút «Đặt bàn» một hàng riêng trên điện thoại (một hàng từ 600px); cùng lượt GET như trước, **không nút thứ hai** (form đóng: hai nút của `nutMoDau()` như trước) → ngày mở, câu trạng thái, link theo dõi (cùng điều kiện như trước) → đoạn giới thiệu nhà hàng. Nhãn hai ô chọn chỉ ẩn bằng mắt trên điện thoại (`<label for>` vẫn có). Từ 900px: ảnh 4:5 cột trái (5 phần), mọi phần chữ cột phải (7 phần). Đo 390 × 844: hai ô lối tắt và nút gửi nằm trên thanh điều hướng đáy (đáy nút 772px, thanh 780px); bản en, ko chữ dài hơn — ô lối tắt vẫn trên thanh, nút gửi xuống dưới |
| 2 | Cả bữa, cho cả bàn (`BuaAnCungNhau`) | kem đậm (`.be-kem-dam`) | **Sáu ô món**: ảnh món của `ANH_CUA_MON` (cùng ảnh trang Thực đơn), không nhãn trên ảnh; dòng chung «Ảnh món là ảnh minh họa.» (`GHI_ANH_MON_MINH_HOA`, cùng hằng trang Thực đơn) dưới các ô chỉ khi một ô hiện ảnh minh họa (`coGhiAnhMinhHoaTrangChu`) | Nhãn «Thực đơn» → tiêu đề → câu dẫn g03 «Bên cạnh bò nướng, Beeftown có món ăn kiểu Hàn và kiểu Âu, có cả đồ uống để cả bàn cùng gọi, cùng chia.» → ô món → dòng ảnh minh họa → nút «Xem thực đơn». **Ô món** (`lib/mon-trang-chu.ts`, MỘT danh sách ứng viên có thứ tự: hai món F04, F09 đứng đầu, rồi các món khác; trang lấy sáu món đầu đủ điều kiện; từ 12/12/2026 mọi ứng viên trừ F26 có ảnh quán chụp, nên sáu ô là ảnh thật và không có dòng ảnh minh họa): có giá đã duyệt, có ảnh đã dựng, không có cồn, không món sống (ô nhỏ không chứa nổi câu cảnh báo), không ảnh lệch món (`ANH_KHONG_KHOP_MON`, trống từ 12/12/2026), tối đa hai món một nhóm; sáu ô, bốn ô khi chỉ bốn hay năm món đủ điều kiện, không ô nào khi dưới bốn hay thực đơn rỗng / đọc lỗi (khối vẫn đủ chữ và nút). Mỗi ô là **một link** tới nhóm của món ở trang Thực đơn (`idNhomThucDon`), thẻ `.the` không đệm, ảnh vuông sát mép, tên món đậm 700, giá đỏ trong `<span data-tien>` (bộ quét chữ cấm miễn giá ở `/`, `/en`, `/ko` từ 08/12/2026); ảnh alt rỗng (tên đọc một lần), lazy. Điện thoại 2 cột (khe 12px); từ 900px lời mở và nút cột trái (4 phần), ô món cột phải (7 phần) 3 cột, bốn ô thì 4 cột. Không danh sách nhóm món, không câu luật rượu bia (ở trang Thực đơn) |
| 3 | Ăn ở Beeftown thế nào? (`BaBuoc`) | kem ấm | 3 biểu tượng: khay, nhãn, vỉ gas | Như trước; **kết thúc bằng link «Xem các phần thịt bò»** (trước ở dải Quầy chọn bò). Dòng hiệu là tagline — chỗ duy nhất trên trang chủ đọc nó |
| 3b | Mua thịt về (`MuaThitTrangChu`, `.mtt`; U6c 08/12/2026, bản mẫu A1) | kem ấm | **Tối đa ba ô gói**, chỉ gói có ảnh chụp thật trong `ANH_GOI` (`lib/anh-goi.ts`; trang chủ không dùng khung brandmark), không chữ trên ảnh | **Chỉ khi trang Mua thịt về nhận đơn** (`khoiMuaThitTrangChu` của `lib/trang-chu.ts`: cùng trạng thái `'mo'` với ô Mua thịt về của màn đầu). Nhãn «Mua thịt về» → tiêu đề «Thịt bò Beeftown, giao tận nơi» (cùng chữ trang Mua thịt về ở ba thứ tiếng) → «Quán gọi hẹn giờ giao sau khi bạn trả tiền.» chỉ khi trang Mua thịt về in cùng điều đó (trả trước qua VNPay và chủ chưa công bố chữ giờ giao riêng) → dòng giá «Giá gói đã gồm phí giao, chưa gồm VAT.» chỉ khi trang đó in dòng giá (`coDongGia`) → ô gói → link chữ gạch chân «Xem các gói» (`.lien-ket`, không khung nút). Vế đầu dòng bản A (khu vực và giờ giao) **không in**: trang Mua thịt về không in điều đó. **Ô gói** (`chonGoiTrangChu`): gói có ảnh thật, còn một cỡ đặt được, theo thứ tự trang Mua thịt về, tối đa ba; dưới hai thì không ô (chữ và link vẫn còn). Mỗi ô **một link** tới thẻ gói `#goi-<mã>`; tên, cỡ gói («Gói 150 g» hay «N cỡ gói»), giá («Từ» khi nhiều cỡ) y như thẻ trang Mua thịt về, giá trong `<span data-tien>`; thẻ `.the` không đệm, ảnh 4:3 (104px, 128px từ 600px) đặt trong ô cách mép trái và mép trên 12px (16px từ 600px) như bản mẫu A1, phần chữ đệm 12 / 16px như ô món; ảnh alt rỗng, lazy. Điện thoại một cột (khe 12px, ô rộng tối đa 560px); từ 900px lời mở và link cột trái (4 phần), ô gói cột phải (7 phần) |
| 4 | Beeftown ở tầng 3 (`LenTang3`, `#tang-3`) | kem ấm | Số 3 và hình thang máy vẽ nét | Không đổi |
| 5 | Cách đọc nhãn khay (`NhanKhay gap`) | kem ấm | Logo trên thẻ | Mục không đệm trên, dưới (`.tc-nhan-khay { padding-block: 0 }`): cách khối tầng 3 đúng một khoảng đệm khối, sát khối câu hỏi. **Thẻ gấp** `<details>` đóng sẵn, tiêu đề là `<summary>` kiểu hàng câu hỏi (cao ≥ 56px, dấu cộng / trừ), mở bằng chuột, chạm, bàn phím; mở ra là thẻ năm trường như trang Thực đơn |
| 6 | Câu hỏi thường gặp (`CauHoi`) | kem ấm | — | Gấp như trước; ba câu trả lời mới (g05, g06, g07 của lời văn đã duyệt) |
| 7 | Chân trang (`ChanTrang`) | đen | Logo chính trắng | Của layout |

**Rời trang chủ ngày 08/12/2026 (phần 2)** (và chỗ còn đọc được trên site):

| Câu, khối (tiếng Việt) | Từ | Còn đọc ở |
|---|---|---|
| «Bên cạnh bò nướng, Beeftown có món ăn kiểu Hàn – Âu và đồ uống để cả bàn cùng gọi, cùng chia.» | `BuaAnCungNhau` | Thay bằng g03 «… món ăn kiểu Hàn và kiểu Âu, có cả đồ uống …» ngay tại chỗ |
| Ba danh sách nhóm món: «Món ăn» (Tartare & Salad, Cơm, Mì Ý, Miến & Mì, Canh Hàn Quốc, Món ăn kèm & Tráng miệng), «Đồ uống» (Ade, Nước ngọt, Nước suối; Signature, Bia khi công tắc đồ uống có cồn bật) | `BuaAnCungNhau` | Trang Thực đơn: tên nhóm của từng khối món và đồ uống, hàng chip «Các phần của thực đơn» |
| «Gọi thêm» — «Sốt và rau cuốn cho phần nướng (gọi riêng)» | `BuaAnCungNhau` (`setSot`) | Không còn nguyên câu; trang Thực đơn có nhóm Bộ sốt (sốt, rau cuốn, kim chi gọi riêng, có giá) |
| «Beeftown không phục vụ đồ uống có cồn cho người dưới 18 tuổi.» | `BuaAnCungNhau` (chỉ khi công tắc đồ uống có cồn bật) | Trang Thực đơn, cuối khối Đồ uống (cùng điều kiện) |
| Ảnh `mon-an-chia-se` và alt của nó | `BuaAnCungNhau` | Không còn trên site: ảnh dự phòng (`danh-sach.json` → `du_phong`, file đã dựng đã xóa, alt giữ trong `anh.ts`) |

**Câu rời trang chủ ngày 07/12/2026** (và chỗ còn đọc được trên site):

| Câu (tiếng Việt) | Từ | Còn đọc ở |
|---|---|---|
| «Quầy chọn bò» (dòng hiệu), «Nhìn tận mắt, chọn tận tay» (tiêu đề) | `QuayChonBo` | Không còn trên site. Ý "nhìn tận mắt" còn ở khối Bò tại quầy của trang Thực đơn |
| «Mỗi phần bò được cắt và đóng trong khay skin-pack: lớp màng ôm sát miếng thịt, nên bạn thấy rõ thớ và vân mỡ trước khi chọn.» | `QuayChonBo` | Không còn nguyên câu. Trang Thực đơn, khối Bò tại quầy: «Bò được cắt và đóng sẵn trong khay skin-pack, bày trên quầy để bạn nhìn tận mắt…»; trang chủ: câu trả lời «Ăn ở Beeftown thế nào?» |
| «Trọng lượng và giá của từng khay ghi ngay trên nhãn. Chưa biết chọn phần nào? Nhân viên quầy tư vấn theo khẩu vị và số người của bàn bạn.» | `QuayChonBo` | Không còn nguyên câu. Trang chủ: dòng dẫn, bước 2 «Xem nhãn, nhờ tư vấn», câu hỏi «Giá bò tính thế nào?», thẻ Cách đọc nhãn khay; trang Thực đơn: khối Bò tại quầy |
| «Xem các phần thịt bò» (link) | `QuayChonBo` | Trang chủ, cuối khối ba bước |
| «Beeftown có quy trình ủ bò của riêng mình.» | `QuayChonBo` | **Không còn trên site** |
| «Đi đông người» (dòng hiệu), «Rủ cả nhà, cả nhóm cùng đến» (tiêu đề) | `DiCungNhom` | Không còn trên site |
| «Cho Beeftown biết ngày, giờ và số người. Nhà hàng sẽ kiểm tra rồi liên hệ lại để xác nhận — gửi yêu cầu chưa phải là đã giữ bàn.» | `DiCungNhom` | Không còn nguyên câu. Trang Đặt bàn: «Cho Beeftown biết ngày, giờ và số người. Nhà hàng kiểm tra rồi gọi lại để xác nhận với bạn.» và «Gửi yêu cầu chưa phải là đã có bàn…»; trang chủ: câu trả lời «Đặt bàn thế nào?» |
| «Xem trước đường lên tầng 3 để cả nhóm tìm tới dễ dàng.» (khi chưa có kênh hỏi bàn) | `DiCungNhom` | Không còn trên site; khối «Beeftown ở tầng 3» ngay trên trang chủ |
| «Nhóm từ 9 người trở lên, bạn liên hệ thẳng với Beeftown để nhà hàng sắp xếp riêng.» | `DiCungNhom` | Trang chủ, câu hỏi «Đi nhóm đông thì sao?»; trang Đặt bàn |
| Nút của khối (Đặt bàn / Nhắn tin / Gọi / Gửi email / Xem đường lên tầng 3) | `DiCungNhom` | Màn đầu (dải đặt bàn nhanh, hay hai nút khi form đóng); trang Đặt bàn; trang Đến Beeftown |
| «Chọn khay tại quầy», «Nướng tại bàn» (chú thích hai ảnh có số) | `KhoiMoDau` | Không còn trên site; ba bước trên trang chủ nói cùng ý |
| Dải đỏ «Pick it, grill it, love it!» | `KhoiMoDau` | Dòng hiệu khối ba bước (trang chủ) |
| Dòng dẫn cũ «Bò được cắt và đóng khay sẵn tại quầy, giá ghi trên nhãn từng khay. Nhân viên quầy gợi ý phần hợp gu, rồi cả bàn cùng nướng trên vỉ gas đặt tại bàn.» | `chu.ts` `gioiThieu` | Thay bằng dòng dẫn mới; không còn trên site |
| Alt bốn ảnh minh họa (`hero-vi-gas`, `quay-chon-bo` ở màn đầu, `bo-van-mo-can`, `bua-an-cung-ban`) | ảnh | Cả bốn sang dự phòng (`quay-chon-bo` rời trang Đến Beeftown cùng ngày); alt giữ trong `anh.ts` |

**Tránh:** mọi khối đều là ba thẻ giống nhau; pill / card ở mọi nơi; gradient tím xanh; kính mờ; hiệu ứng cuộn; bộ đen – vàng thay nhận diện; giọng fine dining xa cách; giao diện thiên về trẻ em.

### Trang Thực đơn — lưới món có ảnh, chạm xem chi tiết (07/12/2026, bản mẫu A)

Khánh xem bản mẫu ngày 07/12/2026 và chọn hướng A: "Hướng A nhưng các nút hạn chế AI một xíu nhé, với đừng note hình minh họa hay gì"; "Rồi nguồn ảnh không cần note đâu". Trang bỏ ba tab và kiểu cuốn menu bản sáng (11/10/2026); món vẫn đọc từ `thuc_don_cong_khai()` và chỉ món **đã công bố** mới hiện (`THUC-DON.md`). Một trang dài, vi / en / ko như nhau, từ trên xuống (`TrangThucDon.astro`):

1. **Đầu trang** (`.mo-dau-trang`, nền kem): nhãn "Thực đơn", h1 (giữ nguyên), một câu dẫn.
2. **Hàng nút nhóm** (`ThucDonChip.astro`, `<nav class="td-chip" aria-label="Các phần của thực đơn">` / "Menu sections" / "메뉴 구성"): mỗi nhóm đang hiện một link neo, theo đúng thứ tự trên trang — sáu nhóm món ăn theo thứ tự database (Tartare & Salad · Cơm · Mì Ý · Miến & Mì · Canh Hàn Quốc · Món ăn kèm & Tráng miệng), Bộ sốt, Đồ uống, Bò tại quầy; nhóm không có món đã công bố thì không có khối, không có nút. Nút cao 48px, chữ 15px đậm, góc `--bo` (không pill); hàng **dính ngay dưới đầu trang** (`top: var(--cao-dau)`), màn thấp (cao ≤ 500px, đầu trang không dính) dính ở mép trên; hẹp thì cuộn ngang trong hàng, trang không cuộn ngang. Bấm một nút: tên nhóm hiện ngay dưới hàng nút (`scroll-padding-top` của trang theo đầu trang + hàng nút). Có JavaScript: nút của nhóm đang xem nền đen chữ trắng đậm 800 và `aria-current="true"` (chỉ là phần thêm — không JavaScript vẫn là link neo).
3. **Sáu nhóm món ăn** (`ThucDonO.astro`): tên nhóm (h2), câu của nhóm (`CAU_NHOM`, `src/lib/thuc-don.ts`) nếu có, rồi **lưới ô món**: 2 cột từ 320px, 3 cột từ 768px, 4 cột từ 1080px (`.td-luoi`, khoảng cách `--k-4`, dưới 360px `--k-3`). Mỗi ô là một thẻ `.the` không đệm: ảnh **vuông** (`aspect-ratio: 1 / 1`, `object-fit: cover`, giữa) sát mép thẻ, dưới là tên món (16px, từ 600px 18px, đậm 700), giá màu đỏ đậm 700 ("239.000 đ", chỉ trong `<span data-tien>`) và nhãn **Món sống** khi database đánh dấu; phần chữ đệm 12px (từ 600px 16px). Ô cùng hàng cao bằng nhau. Món không có ảnh trong `ANH_CUA_MON`: ô chỉ có chữ, không khung giả. Không độ cay, không sao "Nên thử".
4. **Tấm chi tiết món** (`ThucDonChiTiet.astro`): có JavaScript thì tên món trong ô thành một `<button>` phủ cả ô (vùng chạm là cả thẻ, vòng focus quanh thẻ); chạm hay Enter mở một `<dialog>` modal (`showModal()`, tên là tên món): ảnh trong khung 4:3, tên nhóm, tên món, giá, mô tả khi có, khẩu phần, câu cảnh báo món sống khi có, nút **"Đóng"** (`.nut .nut-vien`, cao 48px, rộng hết tấm). Điện thoại (dưới 600px): tấm trượt từ đáy, rộng hết màn; từ 600px: hộp giữa màn rộng tối đa 560px. Đóng bằng nút Đóng, Escape, chạm ra nền, hay nút lùi của trình duyệt (mở tấm thêm một mục lịch sử cùng địa chỉ; lùi là đóng tấm, không rời trang); đóng xong tiêu điểm về lại ô vừa mở. Trang phía sau không cuộn (`html:has(dialog[open])`) và trơ. **Ảnh của tấm chỉ tải khi tấm mở**, mỗi lần một ảnh (đóng tấm thì bỏ ảnh). **Ô quyết bằng lớp `td-co-tam` trên `<html>`, không bằng `@media (scripting: enabled)`:** một script nhỏ của trang, chạy trước các ô, đặt lớp đó khi trình duyệt mở được tấm (`typeof HTMLDialogElement === 'function'` và có `showModal`; script của tấm cũng chỉ chạy với đúng điều kiện đó); tới `DOMContentLoaded` mà script của tấm chưa tạo nút nào thì gỡ lớp. Có lớp: ô chỉ còn ảnh, tên, giá, nhãn. **Không lớp** (không JavaScript, trình duyệt không có `showModal`, script của tấm lỗi hay không tải được): không tấm, không nút (tấm nằm trong `<template>`); mỗi ô in sẵn mô tả, khẩu phần và câu cảnh báo ngay dưới giá — cùng thông tin, không nút chết. **Giảm chuyển động** (`prefers-reduced-motion: reduce`): tấm và nền mờ hiện ngay, không animation (luật chung của `chung.css` không với tới `::backdrop`, nên component tự tắt).
5. **Bộ sốt** (nhóm gọi thêm `goi_them`: sốt, rau cuốn, kim chi): hàng gọn, mỗi hàng một ảnh vuông nhỏ (≥ 56px), tên, mô tả khi có, giá bên phải. Câu của nhóm là `ghiGoiThem`.
6. **Dòng ảnh minh họa** — «Ảnh món là ảnh minh họa.» (en "Dish photos are for illustration.", ko "요리 사진은 연출 이미지예요."): đúng **một** dòng chữ nhỏ (`.nho .td-ghi-anh`, ≥ 13px) ngay sau nhóm cuối có ảnh (thường là Bộ sốt), **chỉ khi ít nhất một ảnh món đang hiện là ảnh minh họa** (`minhHoa: true`); chỉ có ảnh quán chụp (`minhHoa: false`; 13 món từ 12/12/2026, mục 7) hay không nhóm nào có ảnh thì không có dòng. Quy tắc nằm trong hàm thuần `nhomGhiAnhMinhHoa` (`src/lib/anh.ts`), trang chỉ gọi hàm đó. Ảnh món trên trang này **không** có nhãn trên ảnh (mục 7, "Ảnh món của trang Thực đơn").
7. **Đồ uống**: hàng chữ theo nhóm con như database trả, không ảnh; nhãn **Có cồn**; câu luật rượu "Beeftown không phục vụ đồ uống có cồn cho người dưới 18 tuổi." đúng như trước — chỉ khi công tắc `hien_do_uong_co_con` bật. Không dòng VAT chung cho món.
8. **Bò tại quầy** là khối cuối: một **thẻ trắng** (`.the .td-quay`) trên nền kem — nhãn, tiêu đề, các đoạn (giá xem trên nhãn khay, nướng tại bàn), link "Các phần thịt bò", khối **Chọn theo gu** (`ChonTheoGu.astro`, chỉ khi chủ đã gắn gu ở /noi-bo/ban-le), thẻ "Cách đọc nhãn khay" (`NhanKhay`), câu gọi thêm trong bữa, nhóm bò (`ThucDonNhom … khongGia`). Bò tại quầy **không bao giờ có giá**. Thẻ lồng bên trong (Chọn theo gu, nhãn khay) nền `--kem-sau` `#F4F4F4` để viền thẻ không chìm trên trắng; điện thoại: thẻ nhãn khay tràn ra sát mép thẻ ngoài (đủ ≥ 350px ở 390px).
9. Dòng ngày cập nhật thực đơn.

Dải đen "Bò tại quầy", ba tab và dải đỏ mời đặt bàn cuối trang đã bỏ (thứ tự trang theo brief 07/12/2026; thanh điều hướng đáy đã có ô Đặt bàn).

**Chưa công bố món nào** (công tắc thực đơn tắt hoặc không món nào công bố): đầu trang; khối "Món ăn" với lời dẫn và tên sáu nhóm bằng chữ (`.td-danh-muc`); Đồ uống bằng tên nhóm; Bò tại quầy như trên. Không tên món, không giá, không JSON-LD `Menu`, không ảnh món, không dòng ảnh minh họa; hàng nút là Món ăn · Đồ uống · Bò tại quầy.

**Ảnh ưu tiên:** ảnh của ô món đầu tiên có ảnh là ảnh duy nhất của trang tải ngay (`uuTien`); mọi ảnh khác lazy, ảnh của tấm chỉ khi mở.

Dữ liệu sau này: món không ảnh, mô tả bốn câu, tên rất dài, nhóm lạ chưa có câu — kịch bản `thuc-don-thu-suc` của `kiem-tra/gia-supabase.mjs`; `kiem-tra/thu-day-du.mjs` nhóm 11 đo ở 320 → 1440px (ô vuông, số cột, chữ không tràn, tấm chi tiết, không JavaScript, dòng ảnh minh họa), `trinh-duyet.mjs` nhóm 11 bấm từng nút nhóm ở 390 × 844, 844 × 390 và 1440 × 900.

### Trang Mua thịt về — chọn gói, đặt hàng trên website, giao tận nơi

Trang `/mua-thit-ve` (`TrangMuaThitVe.astro`, thẻ sản phẩm `MuaThitThe.astro`, tiền tố CSS `mtv-`). Khánh 03/11/2026: "Menu này phức tạp quá, làm như El Gaucho" — "đã lên website rồi thì cần gì Zalo OA" — "chỉ giao tận nơi". Trang thành một shop thịt gọn: lưới gói có giá → ô giao hàng → Đặt hàng. Đã bỏ: dải "Mua thế nào" ba bước, thẻ "Nhận hàng và trả tiền", lựa chọn nhận tại quầy, khối "Xem lại đơn" với tin đơn và nút chép / mở chat Zalo, mười ba câu hỏi đáp cố định. Luồng, luật giá, điều kiện mở: `README.md`, mục "Mua thịt về".

Bốn trạng thái, do file vỏ tính (`trangThaiMuaThit(muaThitVeMo(noiDung), menu)`), cộng ba kết quả của lượt đặt (cookie dùng một lần sau chuyển hướng) đè lên trạng thái:

| Trạng thái / kết quả | Trang dựng gì |
|---|---|
| `chua_mo` (chưa nối database, công tắc tắt, chưa có gói) | Chỉ khối mở đầu trắng: dòng hiệu, h1 "chưa mở", một câu, link "Xem thực đơn". Không form, không giá |
| `loi` (đọc menu lỗi hay hết giờ) | Khối mở đầu: h1 "chưa tải được danh sách gói", câu mời tải lại, nút chính gọi quán (khi có hotline), link Xem thực đơn |
| `mo` | Ba khối, thứ tự bên dưới |
| `het_quay` (mọi gói "Tạm hết ở quầy") | Khối mở đầu có câu tạm hết, lưới gói có giá nhưng không ô chọn; không đơn, không khối điền, không thanh "Xem đơn" |
| Đã nhận | Chỉ khối mở đầu: h1 "Beeftown đã nhận đơn của bạn.", mã đơn, câu "quán sẽ gọi xác nhận…; đơn chỉ được giao sau cuộc gọi đó", số gọi đổi đơn, link "Đặt thêm đơn khác" |
| Không chắc | Chỉ khối mở đầu: h1 "Chưa rõ đơn đã được ghi nhận", câu KHÔNG CHẮC, nút gọi quán — không dựng lại form |

Trạng thái `mo`, từ trên xuống — **hướng A** (07/12/2026, chủ quán duyệt; thay bố cục đợt 3 ngày 12/11/2026). Một thẻ `<form id="mtv-dat">` chỉ bọc phần đơn; lưới gói nằm ngoài form, ô chọn và ô giá ẩn của từng gói gắn vào form bằng thuộc tính `form="mtv-dat"` (thẻ mời của Trang có form nhắn tin riêng, form không lồng được). Form mang `display: contents` nên cột đơn và khối điền đứng thẳng trong lưới bố cục:

1. **Mở đầu** (`mo-dau-trang`, nền kem, gọn): h1 "Thịt bò Beeftown, giao tận nơi" (không dòng hiệu ở trạng thái này: hàng thẻ đầu phải nằm trọn màn đầu), đoạn dẫn "Chọn gói, điền địa chỉ giao rồi bấm Đặt hàng." — thêm «Bạn trả trước qua VNPay.» khi `traVnpay`, thêm câu kim chi khi có nhóm kim chi —, rồi dòng giá «Giá gói đã gồm phí giao, chưa gồm VAT.» chỉ khi dữ liệu của trang nói cả hai điều (có VNPay và dòng VAT công bố "chưa gồm VAT"). Không nút "Xem các gói", không câu giao hàng tóm tắt, không link.
2. **Lưới gói** (`#chon-goi`): nút lọc nhóm (khi có từ hai nhóm: Tất cả · Thịt mát · Kim chi — `.chon-loc`, `aria-pressed`, chạy nhờ script, ra trang với `hidden`; nhóm bị lọc chỉ ẩn, ô chọn vẫn gửi), rồi gói theo nhóm: **hai cột trên điện thoại** (cả màn 320px), ba cột từ 600px. Ở 390 × 844 hàng thẻ đầu, cả nút, nằm trọn trên thanh điều hướng đáy (`thu-day-du.mjs` đo).
3. **Trước khi đặt** (`.mtv-truoc-dat`): **dải ba điều** (`<ul>` có tên "Trước khi đặt"; biểu tượng 24px đỏ, một dòng đậm, một dòng phụ; một cột dưới 600px, ba cột từ 600px). Có VNPay: *Giá gói đã gồm phí giao* (phụ: khu vực giao đã công bố — `mua_thit_giao_hang`; thêm dòng VAT) · *Trả trước qua VNPay* · *Quán gọi hẹn giờ giao* (phụ: giờ giao đã công bố, không thì "Sau khi bạn trả tiền."). Chưa cài VNPay: *Giao tận nơi* · *Trả khi nhận hàng* · *Quán gọi xác nhận đơn*. Dưới dải: link "chi tiết giao hàng" đứng riêng một dòng (`.lien-ket`, mũi tên). Rồi thẻ mời của **Trợ lý Trang** (cùng chữ, cùng điều kiện; nền kem ấm của khung, không nền xám).
4. **Đơn** — trong dòng trang, **không phải tấm trượt** (bản mẫu vẽ tấm trượt; trang thật phải chạy không cần JavaScript, và form trong tấm cố định bị bàn phím điện thoại che): "Đơn của bạn" (`<aside>`, thẻ `.the`, h2 `tabindex="-1"`): dòng đơn — script thêm cụm −, số, + như trên thẻ —, đếm gói và hộp, tạm tính trong vùng `aria-live`. Rồi **khối điền** (`.mtv-dien`, rộng tối đa 40rem): "Giao hàng" (`#dat-hang`: câu lỗi của lượt đặt trước, khung viền đỏ đậm 2px, `role="alert"`; bốn ô `.o` — Họ tên, Số điện thoại, Địa chỉ giao, Ghi chú; hàng ô đánh dấu **Cần xuất hóa đơn đỏ** — 0125, `.mtv-hoa-don`, chọn thì CSS `input:checked ~` hiện bốn ô Tên đơn vị, Mã số thuế, Địa chỉ đơn vị, Email nhận hóa đơn, lỗi sát ô do script dựng), các dòng điều kiện (Phí giao · Giờ giao · Trả tiền; thêm Thuế khi đã công bố), câu giá đã công bố, câu cho biết họ tên / số điện thoại / địa chỉ dùng để làm gì kèm ba link Quyền riêng tư · Điều khoản · Đổi trả và hoàn tiền, và cuối cùng nút chính **Đặt hàng** (`.mtv-nut-dat`, con trực tiếp cuối của khối điền): **dính đáy** ngay trên thanh điều hướng đáy (`position: sticky; bottom: var(--cao-dhd)`), dải nền trang có vạch trên — nên từ ô giao hàng đầu tới câu đồng ý, nút gửi thật luôn trong tầm mắt. **Từ 1024px**: hai cột; lưới gói, ba điều và khối điền ở cột trái, cột "Đơn của bạn" bên phải (300–380px) trải cả ba hàng, dính dưới đầu trang, cao hơn màn hình thì cuộn bên trong.
5. **Hỏi đáp** (`khung-hep`) — chỉ khi chủ đã công bố ít nhất một câu trong bốn khóa (bảo quản thịt mát, cân lệch, hàng lỗi, đổi / hủy). Khóa `mua_thit_bao_quan_dong_lanh` vẫn còn trong database và màn nội bộ (gợi ý nội bộ ghi rõ trang không bao giờ hiện nó) nhưng trang không đọc (07/12/2026).

**Không giao thịt đông lạnh** (Khánh 07/12/2026: "Quên đấy chúng tôi không giao thịt đông lạnh nhé"): một luật ở một chỗ, `giaoDuoc` của `src/lib/mua-thit-ve.ts`. Sản phẩm `bao_quan = 'dong_lanh'` không lên trang vi / en / ko dù đang bán ở `/noi-bo/ban-le`: không thẻ, không nhóm hay nút lọc, không JSON-LD Product, không link từ trang Các phần thịt bò. Đơn POST có gói đông lạnh (trang cũ còn mở, gửi tay) bị `guiDonMuaThit` từ chối bằng đúng câu của gói không còn bán, không gọi `tao_don_mua_thit`, không mở VNPay; lúc đặt, trang đọc lại menu qua cùng lớp đọc, đọc hỏng thì báo "CHƯA được ghi nhận" (không ghi đơn). Database, kho, cân và màn nội bộ giữ nguyên loại bảo quản đông lạnh; `/noi-bo/ban-le` có một dòng ghi chú cho nhân viên (vi / en). Trợ lý Trang (Supabase function `tro-ly-trang`) đọc menu riêng, chưa lọc — việc tiếp theo, cần deploy function riêng. Kiểm thử: `crm/test/test-mua-thit-khong-giao-dong-lanh.mjs`, `kiem-tra/thu-day-du.mjs` nhóm 12.

**Thanh "Xem đơn"** (đen `be-toi`, dính ngay trên thanh điều hướng đáy, chỉ khi script chạy): số gói và tạm tính, **một** nút «Xem đơn» (link `#mtv-don-cua-ban`: tắt JavaScript vẫn nhảy tới đơn; script cuộn êm — giảm chuyển động thì nhảy thẳng — và đặt con trỏ ở tiêu đề "Đơn của bạn"). Chỉ nút gửi được nói «Đặt hàng». Ẩn khi giỏ rỗng và khi khối điền đang trên màn hình (`IntersectionObserver`): lúc đó nút Đặt hàng dính đáy đã thay chỗ nó. Ẩn từ 1024px (cột đơn luôn hiện). Màn thấp dưới 500px (điện thoại xoay ngang): thanh và nút Đặt hàng gọn một hàng, không bị giấu — giữa hai thanh vẫn thấy ≥ 200px trang. Không khối kêu gọi đỏ ở cuối (trang có một hành động chính).

**Thẻ sản phẩm** (`MuaThitThe.astro`, `.the`, cột flex; đệm của khung `--dem-the` như mọi thẻ) — từ trên xuống: **ảnh 4:3** theo một bảng duy nhất `src/lib/anh-goi.ts` (khớp trọn tên database): Ribeye with Cap → `phan-bo-dau-than-ngoai`, Outside Skirt → `phan-bo-diem-than`, Top Blade → `phan-bo-loi-vai-nguyen-gan`, Galbisal → `phan-bo-de-suon`, LA Galbi → `phan-bo-la-galbi` — ảnh chụp thật đang dùng ở trang Các phần thịt bò (bốn ảnh đầu là khay của quán từ 12/12/2026, số tiền trên tem đã làm mờ), không nhãn, không dòng nguồn; mọi gói khác (kim chi, gói mới) là **khung trống** cùng cỡ: nền kem đậm, brandmark đỏ 48px ở giữa (đặt bằng `<img>`, đúng màu, không làm mờ — logo không bao giờ là nền hay mặt nạ), `aria-hidden`, không chữ. Không bao giờ ở trang này: `phan-bo-loi-vai` (ảnh đã lóc gân, gói còn gân), ba ảnh minh họa `mua-…` (nay ở mục dự phòng). Đúng một ảnh tải ngay mỗi trang (ảnh của sản phẩm đầu tiên có ảnh, `uuTien`); `sizes` theo bề rộng thẻ thật. Bấm ảnh hay tên (h3 là nút, vùng chạm 48px) mở hộp chi tiết. Rồi nhãn bảo quản bằng chữ (Thịt mát · Giữ lạnh — kiểu nhãn món), tên (h3 16px), cỡ gói chữ phụ ("Gói 400 g", hay "3 cỡ gói" / "3 cỡ hộp"), giá đậm 800 màu nhấn ("Từ …" khi nhiều cỡ: gói rẻ nhất còn đặt được), và chân thẻ dồn đáy (nút hai thẻ cạnh nhau thẳng hàng): "Đã chọn: …", **một** nút viền "Chọn gói" ("Chọn hộp" cho kim chi). **Một chạm** (sản phẩm một cỡ): bấm nút đặt 1 gói, nút đổi thành cụm −, số, + (0–10; nút 48px, tên đọc màn hình như nút của hộp; số đọc lên nhẹ nhàng — `aria-live="polite"`), con trỏ sang nút +; dưới 380px thẻ không đủ 118px cho một hàng nên số lên dòng riêng, − và + bên dưới (ở 320px hàng nút mượn tối đa 4px đệm mỗi bên); về 0 thì nút "Chọn gói" quay lại và nhận con trỏ. Tắt JavaScript: cùng nút đó mở hộp chi tiết (ô chọn thật nằm ở đó). Sản phẩm nhiều cỡ: nút mở hộp chi tiết. Thẻ đã chọn: viền đỏ dày hơn (viền + vạch trong) cùng dòng "Đã chọn" — không chỉ bằng màu. Thẻ, dòng đơn và thanh luôn cùng một số (một đơn tính từ ô chọn của form). Sản phẩm không còn gói đặt được (hay `het_quay`): "Tạm hết ở quầy" thay nút, không hộp.

**Tên và link trên thẻ** (SEO 23/11/2026, `src/lib/ten-phan-thit.ts`): tên gói trong database là tên khay (Ribeye, Outside Skirt…), nên trang Việt hiện "Đầu thăn ngoại (Ribeye)" — tên Việt lấy từ `BANG_TU` của Trang, tên khay trong ngoặc; trang Hàn hiện "꽃등심 (Ribeye)" cho ba phần Khánh đã chốt tên Hàn; trang Anh giữ tên khay. Chỉ đổi cách hiện (thẻ, hộp chọn, nhãn đọc màn hình, dòng "Đơn của bạn", JSON-LD Product): đơn gửi quán chỉ mang khóa gói và số lượng, tên trên đơn là tên database. Trong hộp chi tiết (hướng A, 07/12/2026) có link `.lien-ket` "Xem phần thịt này →" một dòng (không xuống dòng ở 320 và 390px) tới mục của phần đó ở trang Các phần thịt bò (`#pb-<id>`), chỉ khi trang đó có mục (kim chi, tên lạ: không link). Không bao giờ viết "thăn vai"; chimasal chưa có tên Việt nên chưa có trong bảng.

**Hộp chi tiết** (`<div popover>` trong thẻ, mở bằng `popovertarget` từ ảnh, tên hay nút "Chọn gói" — chạy không cần JavaScript; ô chọn trong hộp gắn vào form bằng `form="mtv-dat"` nên hộp đóng vẫn gửi được): điện thoại là tấm trượt từ đáy rộng hết màn (cao tối đa 85 % màn, cuộn trong hộp); từ 600px giữa màn, rộng tối đa 560px, viền mảnh, bo 6px; nền mờ phía sau là đen của bảng mờ 55 %. Trong hộp: tên, nhãn bảo quản, nút **Đóng** (biểu tượng đỏ kèm chữ), dòng gu ("Gu: Mềm, béo · Lát mỏng" — chỉ phần thịt đã gắn gu ở `/noi-bo/ban-le`), mô tả, "Cách dùng: …" (khi có), link "Xem phần thịt này", rồi mỗi gói một hàng — nhãn gói, giá đậm 700 màu nhấn không xuống dòng, ô chọn số 0–10 (`select` 48px, rộng 72px) với hai nút −/+ vuông 48px (không lớp `.nut`; ra trang với `hidden`, script hiện) và ô ẩn `gia_<khoa>` (giá khách đã thấy — database so khi ghi đơn); gói tạm hết: chữ "Tạm hết ở quầy" thay cụm chọn, giá vẫn hiện. Chân hộp: "Đã chọn: …" và nút chính **Xong** rộng hết hộp. Mở hộp thì con trỏ vào ô chọn đầu; Esc hay bấm ra ngoài đóng hộp, con trỏ về đúng chỗ đã mở hộp (ảnh mở thì về nút tên; nút "Chọn gói" đã thành cụm −/+ thì về nút tên). Mọi quy tắc vị trí của hộp nằm dưới `:popover-open`: trình duyệt chưa biết popover bỏ cả quy tắc, hộp đứng thẳng trong thẻ (xem đoạn dưới).

**Trình duyệt chưa biết popover** (Safari / iOS tới 16.x — iPhone 8, 8 Plus, X dừng ở iOS 16 —, Chrome dưới 114, Firefox dưới 125) nhận một bố cục riêng, cùng quy tắc ở hai chỗ: `@supports not selector(:popover-open)` (cả khi tắt JavaScript) và lớp `.mtv-khong-popover` script gắn lên khối gốc của trang khi API popover vắng (Safari cũ hơn 14.1 chưa hiểu `@supports selector()`; lớp này cũng là cách kiểm thử giả lập). Lưới gói một cột trên điện thoại, hai cột từ 600px (hàng gói cần ~184px). Thẻ: ảnh, nhãn bảo quản, tên là chữ thường (nút tên ẩn bằng `display: none`, hiện span rỗng `.mtv-ten-chu` trong h3, chữ là nội dung sinh `::after` từ `data-mtv-ten` của chính span đó — không còn nút không mở được gì; span hiện nên trình đọc màn hình đọc tên như một phần của h3, đúng một lần, vì phần ẩn nào cũng ẩn bằng `display`. Không chép tên thành chữ thật lần hai: `textContent` của h3 phải còn đúng một tên (công cụ đọc trang không CSS, kiểm thử). Không dùng `visibility` để đổi qua lại: trang của phiên đã hết bị giấu bằng `visibility` trên `<html>`, và `test-noi-bo-dang-xuat` cấm mọi CSS tự bật nó lại), rồi hộp đứng gọn trong thẻ: gu, mô tả, cách dùng, link phần thịt, mỗi cỡ gói một hàng (nhãn, giá, −, ô số, +), "Đã chọn". Bỏ đi: tên và nhãn lặp ở đầu hộp, dòng cỡ gói và giá "Từ" của thẻ (hàng gói đã có), nút "Chọn gói", Đóng, Xong, cụm −, số, + của thẻ (mỗi cỡ gói đúng một cụm chọn). Ảnh không có con trỏ bàn tay (lớp `mtv-anh-bam` chỉ script gắn khi trình duyệt biết popover — tắt JavaScript cũng không). Hộp không còn là hộp thoại: script bỏ `role` và tên hộp thoại. Ảnh hiện to hơn `sizes` khai (cột một), nên trên các trình duyệt này ảnh nhòe hơn một chút. Kiểm thử: `thu-day-du` nhóm 12 «chưa biết popover» (390, 360 và 320px: không tràn, một cụm chọn mỗi cỡ, không chỗ bấm chết, dòng đơn và thanh «Xem đơn» khớp, đơn gửi được).

**Con trỏ không nằm dưới dải «Đặt hàng»:** mọi ô, ô đánh dấu, link và nút trong khối điền (`.mtv-dien`) có `scroll-margin-bottom` bằng chiều cao dải nút Đặt hàng dính đáy (nút 48px, đệm 12px hai đầu, vạch 1px) cộng thanh điều hướng đáy và 12px: Tab hay nút "tiếp" của bàn phím điện thoại đưa ô lên trên cả hai thanh. Ô cao (địa chỉ, ghi chú, địa chỉ hóa đơn) trình duyệt chỉ cuộn tới dòng con trỏ, nên script (`focusin` của form) đẩy cả ô lên trên dải, không quá đầu trang dính (`thu-day-du` nhóm 12: Tab từ ô họ tên tới link chính sách cuối, ô hóa đơn đỏ mở).

**Giá trên trang này** (khác trang Thực đơn): giá gói chủ đã chốt, in qua `dinhDangTien` ("400.000 đ", dấu cách thường) **chỉ** trong phần tử `data-tien` — bộ quét chữ cấm miễn đúng chỗ đó, trên đúng ba đường dẫn của trang. Không giá theo kg hay 100 g; số gam không dấu ngăn ("1000 g").

**Tiếp cận:** hai loại vùng `aria-live="polite"` — tạm tính (có mẩu ẩn "{tên}, {gói}: {n}." khi bấm −/+) và số gói trên thẻ — và một `role="status"` (câu giỏ rỗng khi bấm Đặt hàng); khung kết quả nhận focus (`tabindex="-1"`, không vẽ vòng focus vì không bấm được); nút "Chọn gói", ô chọn và nút −/+ có `scroll-margin-bottom` để các thanh dính đáy không che khi đi bằng Tab; hộp chi tiết `role="dialog"` có tên là tên sản phẩm; giỏ rỗng bấm Đặt hàng thì con trỏ về nút "Chọn gói" đầu; mọi ô có nhãn trên ô, không placeholder; nút chỉ chạy nhờ JavaScript ra trang với `hidden`, mỗi component khai `[hidden] { display: none !important; }`; giảm chuyển động thì không cuộn êm, không chuyển cảnh. Tắt JavaScript: bấm "Chọn gói" (hay ảnh, tên), chọn số bằng ô chọn, Xong, điền ô, bấm Đặt hàng — form POST, trang "đã nhận" do máy chủ dựng.

### Trang Các phần thịt bò — gọn một nửa, chi tiết gập (07/12/2026)

`/phan-thit-bo`, `/en/beef-cuts`, `/ko/beef-cuts` (`components/TrangPhanBo.astro`, chữ ở `src/lib/phan-bo.ts`): trang trụ cột cho người tìm tên các phần thịt. Khánh duyệt bản mẫu A4 (07/12/2026): trang dài khoảng 20 màn điện thoại còn chừng một nửa (đo trên máy, không database, ở 390px, mọi thứ gập, ngày 08/12/2026 sau khi đầu trang trên điện thoại gọn lại: vi 8.588, en 8.664, ko 8.233px (trước đó 8.620, 8.696, 8.265px); main 2315d51 cùng cách đo: vi 16.821, en 17.414, ko 16.033px. Phông chữ trên CI Linux khác nên số ở CI lệch vài chục px; trần của kiểm thử (hạ 32px ngày 08/12/2026): vi, ko 8.668, en 8.768) mà **không bỏ câu nào** — chi tiết gập trong `<details>`, chạy khi tắt JavaScript, chữ gập vẫn trong trang cho máy tìm kiếm và cho tìm trong trang. Thứ tự: mở đầu (h1, đoạn dẫn hiện; đoạn thứ hai gập) → **hàng chip** → "Chọn phần thịt theo khẩu vị" (tiêu đề hiện; đoạn dẫn, bảng so sánh, ghi chú dưới bảng, "Hai thứ nên nhìn trên khay" gập chung một lần) → một **thẻ trắng** (`.the`, đệm chuẩn `--dem-the`, ảnh nằm trong đệm) mỗi phần theo thứ tự `PHAN_BO`, khối thẻ nối liền khối chọn nhanh (cùng nền kem đậm, đệm trên 0 — luật đệm khối của `do-giao-dien.mjs` cho phép 0) → "Nướng tại bàn" (dải đen) → hỏi đáp (đã gập từng câu) → đặt bàn (dải đỏ). Khối nguồn ảnh cuối trang bỏ ngày 12/12/2026.

- **Hàng chip** (`nav.pb-chip`, tên «Các phần thịt bò» = `c.hieu`): mỗi phần một link thường tới neo `#pb-<id>`, nhãn là tên trang đã in, tên có phần giải thích trong ngoặc thì bỏ ngoặc ("LA Galbi"). Nút viền 48px như `.chon-loc`, góc `var(--bo)`, một dòng, cuộn ngang bên trong hàng (trang không tràn). Dính ngay dưới đầu trang (`top: var(--cao-dau)`), màn thấp (cao ≤ 500px) dính mép trên; cao `--pb-cao-chip` 65px (script đo lại khi chữ to), `scroll-padding-top` của trang cộng thêm chừng đó nên neo và Tab dừng dưới hàng chip. Script (chỉ là phần thêm) đánh dấu chip của phần đang xem bằng `aria-current="true"`, nền đặc và chữ 800 — không chỉ màu — và kéo chip đó vào giữa hàng; tính lại khi cuộn, đổi cỡ và khi mở / đóng «Xem thêm».
- **Thẻ một phần:** hiện sẵn ảnh (`AnhPhanBo`, như cũ), tên (h2, 24px trên điện thoại), tên gọi khác, hai dòng "Cảm giác khi ăn" (hàng của bảng so sánh) và "Hợp với ai" — nhãn nhỏ đứng đầu dòng chữ —, link gói Mua thịt về đúng điều kiện cũ; "Nằm ở đâu", "Ăn ra sao", "Cách nướng" và dòng riêng của phần gập dưới «Xem thêm». Điện thoại đứng: ảnh trên, chữ dưới; từ 600px và ở màn thấp: ảnh một bên, chữ một bên, so le (bấm chip thì tên phần thịt nằm ngay dưới hàng chip).
- **Nút gập** (`details.pb-gap > summary`): chữ đậm gạch chân như `.lien-ket`, cao 48px, không biểu tượng; «Xem thêm» khi đóng, «Thu gọn» khi mở (en Show more / Show less, ko 더 보기 / 접기), đổi bằng CSS theo `[open]`; vòng focus chung. Nút trong thẻ có `aria-describedby` trỏ tên phần thịt để trình đọc màn hình không nghe bảy nút giống hệt nhau.
- **Hình con bò bỏ** (bản mẫu A4): dòng "Nằm ở đâu" giữ nguyên chữ; dòng nguồn của hình bỏ theo. Khối "Nguồn ảnh" bỏ ngày 12/12/2026: năm phần thịt dùng ảnh khay chụp tại quán, ảnh diềm thăn CC BY 2.0 (giấy phép đòi ghi tên) không còn dùng, hai ảnh lấy từ web còn lại (lõi vai bò, LA Galbi) có giấy phép không đòi ghi tên; Khánh 07/12/2026: "Rồi nguồn ảnh không cần note đâu". Nguồn từng ảnh vẫn ghi ở `cong-cu/anh/NGUON-ANH-PHAN-BO.md`.
- Kiểm: `crm/test/test-cong-khai-phan-bo.mjs` nhóm 9 (mã) và `kiem-tra/trinh-duyet.mjs` nhóm 14 (trang đã dựng: mọi khối chữ của trang trước khi gọn còn nguyên theo `kiem-tra/chu-phan-thit-bo.json`, cao tối đa 8.668px ở 390px (en 8.768), chip đúng phần và nhảy đúng chỗ ở 390 × 844, 844 × 390, 1440 × 900, bàn phím, tắt JavaScript). Sửa có chủ đích một câu ở `phan-bo.ts` thì sửa đúng câu đó trong `chu-phan-thit-bo.json` cùng PR.

### Từ guideline 21/10/2026 tới web

| Trang guideline | Nội dung | Trên web | Ghi chú |
|---|---|---|---|
| 2 | Dựng logo trên lưới | SVG giữ nguyên path gốc của PDF (`cong-cu/thuong-hieu/tach-logo.mjs`), không vẽ lại, không vẽ bằng AI, không gõ lại chữ BEEFTOWN | Designer gửi PDF mới thì chạy lại công cụ — nó dừng khi số path lệch |
| 3 | Khoảng trống: mỗi phía một ô đầu bò | Đầu trang (thanh trắng 64 / 80px, từ 07/12/2026) dùng logo phụ đỏ rộng 148px (176px từ 1080px) để chừa đủ một ô đầu bò; ảnh chia sẻ chừa khoảng trống quanh logo chính | Logo chính quá thấp ở thanh đầu trang: tagline trong logo còn chưa tới 1/4 chiều cao chữ BEEFTOWN |
| 4 | Cách dùng màu | Đỏ trên trắng (đầu trang công khai từ 07/12/2026, thẻ "Đọc nhãn khay"); trắng trên đỏ (ảnh chia sẻ, biểu tượng app); trắng trên đen (chân trang, đầu trang `/noi-bo` — cặp guideline chưa vẽ); đen trên giấy (trang in của kho) | Không đặt bản đỏ / đen lên nền đỏ / đen |
| 5 | Logo chính, logo phụ, brandmark | Logo chính: chân trang, thẻ "Đọc nhãn khay", trang in. Logo phụ: đầu trang công khai (bản đỏ) và `/noi-bo` (bản trắng). Brandmark: biểu tượng trình duyệt, đầu trang công khai dưới 400px (bản đỏ), đầu trang kho | Mỗi bề mặt một logo |
| 6 | Màu, CMYK, Pantone | Token theo vai — mục 2 | Màn hình thêm năm màu pha (Khánh duyệt 25/10/2026) |
| 7 | Phông của logo: Figtree | Chỉ trong logo (path); chữ của trang là Montserrat — mục 3 | Figtree thiếu chữ có dấu tiếng Việt |

Mockup của PDF nhận diện cũ (mặt tiền, biển hiệu, đồng phục, menu mockup, giá 400.000, câu "Thịt chuẩn - Giá thật", ảnh stock) vẫn **chỉ là tham chiếu** cho brief chụp (mục 8), không dùng trên trang; ảnh stock trong PDF đó chưa có quyền dùng. Mặt tiền tầng trệt trong mockup **không phải** lối vào thật — Beeftown ở tầng 3.

`--than` là tên biến cũ của màu đen (đổi tên ở việc 4 của `../THUONG-HIEU.md` mục 0). Beeftown nướng bằng **vỉ gas**; chữ "than hoa", "than củi", "charcoal", "숯" bị cấm trên mọi trang (`src/lib/chuoi-cam.js`).

---

## 2. Màu theo vai

> **Website dùng bảng 22/10/2026** (`../THUONG-HIEU.md` mục 1): đỏ, đen, trắng của Brand Guidelines 21/10/2026, cùng năm màu pha màn hình Khánh duyệt ngày 25/10/2026 — từ PR "Đổi nhận diện website". Trang công khai (`<body class="ck">`) khai token ở khối `.ck`; **`/noi-bo` và kho** đọc hai khối `:root` của `src/styles/chung.css`, cùng giá trị — phần riêng của hai nơi đó ghi ở cuối mục này. Beeftown Cân chưa đổi. **Từ 07/12/2026** trang công khai thêm hai nền kem (`--kem-am`, `--kem-am-sau`) — chỉ khai ở khối `.ck`; `/noi-bo` và kho không đổi.

Màu chữ theo **bề mặt**, không theo từng chỗ: mỗi khối khai một lớp bề mặt, mọi thứ bên trong đọc biến của bề mặt đó. Thêm khối mới chỉ cần chọn bề mặt, không phải tự chọn màu chữ — và không ai lỡ tay đặt chữ đỏ thường lên nền đen.

### Token của trang công khai

Khai trong khối `.ck` đầu tiên của `src/styles/cong-khai.css`, mỗi biến đúng một lần. `crm/test/test-cong-khai-giao-dien.mjs` nhóm 6 chép tay từng mã và đỏ khi có mã nào lệch. Hai khối `:root` của `src/styles/chung.css` khai **cùng các biến này, cùng giá trị** cho `/noi-bo` và kho; hai nơi chưa gộp, nên đổi một mã là đổi cả hai (`crm/test/test-noi-bo-bang-mau.mjs` nhóm 1 so hai khối với nhau). Tên biến giữ từ bảng trước (`--kem` mang trắng, `--than` mang đen) — đổi tên là việc 4 của `../THUONG-HIEU.md` mục 0. **Ngoại lệ duy nhất:** `--kem-am` và `--kem-am-sau` (07/12/2026) chỉ có ở khối `.ck`, không có trong `:root` — `test-noi-bo-bang-mau.mjs` nhóm 1 đỏ khi khối `.ck` thêm biến màu nào khác hai biến đó, khi `:root` khai chúng, hay khi file của `/noi-bo` và kho dùng chúng.

| Token | Mã | Tên | Vai |
|---|---|---|---|
| `--kem-am` | `#FAF4EA` | kem ấm (07/12/2026) | **Nền trang** (`--nen` của `.ck`, `.be-kem`) — chỉ trang công khai |
| `--kem-am-sau` | `#EFE5D3` | kem đậm (07/12/2026) | Nền khối phụ (`.be-kem-sau`, `.be-kem-dam`, `.muc-sang`) — chỉ trang công khai |
| `--kem` | `#FFFFFF` | Trắng (tên biến cũ) | Thẻ `.the` trên mọi bề mặt; đầu trang và thanh điều hướng đáy (`.be-trang`); ô nhập; chữ trên nền đen và nền đỏ; vòng focus trên nền tối |
| `--kem-sau` | `#F4F4F4` | xám nhạt, màu pha | Nền trang `/noi-bo` và kho. Trang công khai không còn chỗ nào (thẻ form Đặt bàn thành thẻ `.the` trắng ở PR bố cục Đặt bàn, 07/12/2026) |
| `--kem-dam` | `#E2E2E2` | xám vạch, màu pha | Nền nút phụ khi di chuột; nền chờ của khung ảnh; nhãn xám |
| `--do` | `#BD0000` | Đỏ | Nút chính, nhãn, giá, dải đỏ, chữ nhấn cỡ thường trên nền sáng |
| `--do-dam` | `#8F0000` | đỏ đậm, màu pha | Nút khi di chuột / đang gửi; chữ báo lỗi dưới ô nhập |
| `--do-sau` | `#8F0000` | đỏ đậm, cùng mã với `--do-dam` | Chữ nhấn rất nhỏ (≤ 13px) trên nền sáng; chữ nút trên nền đỏ; khung ảnh trên nền đỏ |
| `--than` | `#000000` | Đen (tên biến cũ) | Chữ chính trên nền sáng; nền đầu trang, dải đen, chân trang; vòng focus trên nền sáng |
| `--muc-nhat` | `#555555` | xám chữ phụ, màu pha | Chữ phụ trên nền sáng |
| `--da` | `#E2E2E2` | xám vạch, màu pha | **Chỉ** chữ phụ trên nền đen (16,21 : 1) |
| `--vien-o` | `#767676` | xám viền ô, màu pha | Viền ô nhập: 4,54 : 1 với nền trắng của ô, 4,13 : 1 với thẻ xám nhạt quanh ô (mức tối thiểu cho viền ô là 3 : 1, WCAG 1.4.11) |
| `--vach` · `--vach-kem` | `#E2E2E2` · trắng 22 % | màu pha | Nét kẻ phân cách, viền thẻ trên nền sáng · trên nền đen |
| (không có token) | `rgba(255, 255, 255, .08)` | trắng 8 % | Nền của khung ảnh đặt trên dải đen (`.khung-anh.tren-toi`) và nền chờ của ảnh trên dải đen lúc ảnh chưa về (`.anh.tren-toi`), cả hai trong `cong-khai.css`: sáng hơn nền đen một nấc để khung tách khỏi nền |

Guideline có 3 màu. Màn hình thêm 5 màu pha (Khánh duyệt 25/10/2026): một đỏ đậm cho nút khi di chuột và chữ nhỏ, một xám viền ô, một xám chữ phụ, một nền xám nhạt, một xám vạch. Hai tên `--do-dam` / `--do-sau` giữ lại vì component gọi cả hai, cùng một mã; ba biến `--vach`, `--kem-dam`, `--da` cùng mã `#E2E2E2` nhưng khác vai.

**Nền kem.** Từ 07/12/2026: trang nền kem ấm `#FAF4EA`, khối phụ kem đậm `#EFE5D3`, **thẻ trắng trên mọi bề mặt** (kem, kem đậm, đen, đỏ); tách bằng viền `#E2E2E2`, không bóng đổ. (Trước 07/12/2026: nền trắng, thẻ xám nhạt `#F4F4F4` trên nền trắng.) Không dùng vàng, các xám ấm hay đen ấm của bản mẫu — chưa được duyệt. Ô nhập và ô chọn giờ nền trắng, viền `#767676`; ô đánh dấu tự vẽ. Mã viết thẳng chỉ là mã 6 chữ số của bảng (trắng viết `#FFFFFF` hoặc `var(--kem)` — không `white`, không `#fff`, không `color-mix` với trắng). Nền chờ của khung ảnh cũng là màu của bảng: xám `#E2E2E2`, trắng 8 % trên dải đen, đỏ đậm trên dải đỏ — không dùng màu trung bình của ảnh. `web/kiem-tra/do-giao-dien.mjs` đo màu nền của mọi phần tử trên trang đã dựng (phép đo `nenTrongBang`, không ngoại lệ); `crm/test/test-cong-khai-giao-dien.mjs` nhóm 7 chặn mã màu ngoài bảng trong mã nguồn.

### Bề mặt (đặt lên `<section>`)

| Lớp | Nền | Chữ chính | Chữ phụ | Chữ nhấn | Nút chính | Vòng focus |
|---|---|---|---|---|---|---|
| `.be-kem` (mặc định) | kem ấm `#FAF4EA` | đen | `--muc-nhat` | đỏ (6,07 : 1; nhỏ: đỏ đậm) | đỏ, chữ trắng | đen |
| `.be-kem-sau` | kem đậm `#EFE5D3` | đen | `--muc-nhat` | đỏ (5,32 : 1; nhỏ: đỏ đậm) | đỏ, chữ trắng | đen |
| `.be-kem-dam` | kem đậm `#EFE5D3` (cùng nền `.be-kem-sau`; tên lớp giữ) | đen | `--muc-nhat` | đỏ (5,32 : 1; nhỏ: đỏ đậm) | đỏ, chữ trắng | đen |
| `.be-trang` (07/12/2026) | trắng | đen | `--muc-nhat` | đỏ (nhỏ: đỏ đậm) | đỏ, chữ trắng | đen |
| `.be-toi` | đen | trắng | `--da` | **trắng** (đỏ trên đen chỉ 3,16 : 1) | đỏ, chữ trắng | trắng |
| `.be-do` | đỏ | trắng | trắng | trắng | **trắng, chữ đỏ đậm** | trắng |

`.be-trang` chỉ dùng cho đầu trang và thanh điều hướng đáy — hai thanh trắng tách khỏi nền kem của trang. Nút phụ (`.nut-vien`) cũng theo bề mặt, qua `--nut-phu-nen` / `--nut-phu-chu`: trên bốn bề mặt sáng là **nền trắng, chữ và viền đỏ** (di chuột: nền `#E2E2E2`, chữ và viền đỏ đậm); trên dải đỏ và dải đen là **viền và chữ trắng**, nền trong (di chuột: phủ 12 % trắng). Thẻ `.the` tự là một bề mặt sáng: đặt trong dải nào nó cũng đặt lại biến chữ và nút như `.be-kem`.

### Tương phản (WCAG 2.2, đã tính)

| Cặp | Tỷ lệ | Dùng được cho |
|---|---|---|
| đen / trắng · F4 · E2 | 21,00 · 19,09 · 16,21 : 1 | mọi chữ |
| đen / kem ấm `#FAF4EA` · kem đậm `#EFE5D3` | 19,19 · 16,82 : 1 | mọi chữ trên nền kem (07/12/2026) |
| `--muc-nhat` / kem ấm · kem đậm | 6,81 · 5,97 : 1 | chữ phụ trên nền kem; chữ của ô chưa chọn ở thanh điều hướng đáy đặt trên trắng (7,46) |
| đỏ / kem ấm · kem đậm | 6,07 · 5,32 : 1 | chữ thường, nút trên nền kem |
| đỏ đậm / kem ấm · kem đậm | 8,85 · 7,76 : 1 | chữ rất nhỏ trên nền kem |
| viền ô `#767676` / kem ấm · kem đậm | 4,15 · 3,64 : 1 | viền nút, viền ô đặt thẳng trên nền kem (cần ≥ 3 : 1) |
| `--muc-nhat` / trắng · F4 | 7,46 · 6,78 : 1 | chữ phụ; gợi ý dưới nhãn trong thẻ form (6,78) |
| đỏ / trắng · F4 · E2 | 6,64 · 6,03 · 5,12 : 1 | chữ thường, nút; nút phụ chữ đỏ trên trắng (6,64) |
| đỏ đậm / trắng · F4 · E2 | 9,69 · 8,81 · 7,48 : 1 | chữ rất nhỏ, câu lỗi dưới ô nhập trên thẻ F4 (8,81), nút phụ khi di chuột (7,48) |
| trắng / đỏ · đỏ đậm | 6,64 · 9,69 : 1 | chữ trên dải đỏ, ô giờ đang chọn (6,64); chữ nút khi di chuột |
| trắng / đỏ pha 12 % trắng (`#C51F1F`) | 5,85 : 1 | chữ nút phụ trên dải đỏ khi di chuột |
| trắng / đen | 21,00 : 1 | chữ trên dải đen, đầu trang, chân trang |
| E2 (`--da`) / đen | 16,21 : 1 | chữ phụ trên nền đen, dòng pháp nhân |
| viền ô / trắng · F4 · đen | 4,54 · 4,13 · 4,62 : 1 | viền ô nhập (cần ≥ 3 : 1): ô nền trắng 4,54, đứng trong thẻ F4 4,13; viền nút trên đầu trang đen 4,62 |
| chữ gõ trong ô (đen) / trắng | 21,00 : 1 | ô nhập |
| **đỏ / đen · đỏ đậm / đen** | **3,16 · 2,17 : 1** | **KHÔNG chữ thường màu đỏ trên nền đen** — chỉ chữ ≥ 24px hoặc hình |
| **`--muc-nhat` / đen** | **2,82 : 1** | **KHÔNG làm chữ trên nền đen** |
| **E2 / trắng · F4 / trắng** | **1,30 · 1,10 : 1** | **KHÔNG làm chữ, viền ô hay biểu tượng** — chỉ nền và viền trang trí |
| **E2 / kem ấm · kem đậm; trắng / kem ấm · kem đậm; kem ấm / kem đậm** | **1,18 · 1,04; 1,09 · 1,25; 1,14 : 1** | **KHÔNG làm chữ hay viền ô** — chỉ tách nền: thẻ trắng trên nền kem, nét kẻ của hai thanh trắng |

Nhãn "Ảnh minh họa" nằm trên ảnh nhưng có nền riêng (chữ trắng trên đen 78 %), nên đọc được trên vùng ảnh nào cũng vậy: nền nhãn đặt lên vùng ảnh **trắng tinh** (trường hợp tệ nhất) cho 11,71 : 1, lên vùng xám nhạt `#F4F4F4` cho 12,14 : 1. `crm/test/test-cong-khai-anh.mjs` nhóm 4 tính lại hai con số này từ CSS; `do-giao-dien.mjs` (phép đo `anh`) tính trên nhãn của từng ảnh ở trang đã dựng.

`npm run thu-trinh-duyet` đo tương phản của chữ trên nền đặc ngay trên trang đã dựng, ở 9 cỡ màn hình (320 → 1440px).

### Phần của mỗi màu

Nền kem ấm chiếm phần lớn trang (07/12/2026; trước đó nền trắng, Khánh quyết 25/10/2026); trắng ở đầu trang, thanh điều hướng đáy và thẻ; đen ở chân trang và "Quầy chọn bò" (trang chủ); đỏ cho nút, nhãn, giá. Hai dải đỏ đang chạy — "Đi cùng nhóm" ở trang chủ và trang Đến Beeftown — giữ như trước PR đổi nhận diện; Khánh xem ảnh chụp (`../THUONG-HIEU.md` mục 0, điểm E). Dải đen "Quầy chọn bò" ở lại theo quyết định 11/10/2026. "Bò tại quầy" của trang Thực đơn là thẻ trắng trên nền kem từ 07/12/2026 (brief bản mẫu A: "The black band and the three tabs go away") — mục 1, "Trang Thực đơn". Ba bước tới bàn của trang Đến Beeftown là thẻ trắng trên nền kem từ 07/12/2026 (trước đó là dải đen). Kiểm thử giữ bề mặt của từng khối (`crm/test/test-cong-khai-anh.mjs` nhóm 5; `thu-day-du.mjs` nhóm 7c; phép đo `trangChu`, `thucDon` của `do-giao-dien.mjs`).

### `/noi-bo` và kho — cùng bảng

File này là tài liệu của trang công khai; phần dưới chỉ ghi điều người sửa trang công khai cần biết về hai nơi kia. Luật dựng màn nội bộ: skill `.claude/skills/thiet-ke-beeftown/` (file `tham-khao/noi-bo-va-kho.md`); mã, tương phản và bảy kiểu vẽ trạng thái: `../THUONG-HIEU.md` mục 4.

- **Cùng token, khai ở nơi khác.** `/noi-bo` và kho không có lớp `.ck`: chúng đọc hai khối `:root` của `chung.css`. Hai khối đó mang đúng các giá trị ở bảng "Token của trang công khai". `test-cong-khai-giao-dien.mjs` nhóm 2 chép tay 11 biến gốc của khối `:root` đầu (10 biến màu và `--rong`); `test-noi-bo-bang-mau.mjs` chép đủ 12 biến màu và so với khối `.ck`. Đổi một mã ở khối `.ck` mà quên `:root` (hay ngược lại) là kiểm thử đỏ.
- **Không có hệ bề mặt.** Nội bộ và kho chỉ có nền sáng và đầu trang đen: hai bề mặt khai trên `.nb-than` — nền trang `--nb-nen` (xám nhạt `#F4F4F4`) và thẻ, thanh, menu, ô nhập `--nb-the` (trắng). Cách xếp ngược trang công khai (thẻ xám nhạt trên nền trắng) mà giống khối thẻ đặt trên dải xám nhạt: màn nội bộ dày thẻ, thẻ sáng hơn nền thì đọc dễ hơn. Trên thẻ trắng: chữ đen 21,00 : 1, chữ phụ `--muc-nhat` 7,46, chữ đỏ 6,64, viền ô nhập 4,54.
- **Trạng thái không có màu riêng** (Khánh bỏ xanh, vàng, đỏ nhạt ngày 25/10/2026): trạng thái vẽ bằng chữ, dấu, nét — bảy kiểu K1–K7 khai trong `src/styles/noi-bo.css`, ghi ở `../THUONG-HIEU.md` mục 4. Trang công khai không dùng các kiểu đó.
- **Token của kho** (`--kho-nen`, `--kho-the`, `--kho-vach`, `--kho-vach-dam` trên `.kho-than`) không phải sắc riêng: chúng trỏ về `--nb-nen`, `--nb-the`, `--vach`, `--vien-o`.
- **Còn màu cũ:** Beeftown Cân (`can-app/src/giao-dien.html`, `huong-dan.html` — PR riêng, kèm phiên bản mới) và 15 ảnh chụp trong trang hướng dẫn của kho (`public/kho/hd-*.png`), chờ chụp lại.

---

## 3. Chữ

- **Một họ phông: Montserrat** (tự phát từ 23/11/2026: bản biến thiên 100–900 ở `public/phong/`, hai bộ ký tự latin + vietnamese, `@font-face` ở `styles/chung.css`, preload ở `layouts/Trang.astro`, giấy phép OFL — `public/phong/OFL.txt`; trước đó nạp từ Google Fonts) ở bốn độ đậm: **400** chữ chạy; **600** điều hướng, nhãn ô, chú thích; **700** tiêu đề, nút, tên món; **800** tên thương hiệu (`.ten-thuong-hieu`), số lớn của ba bước và tên nhóm món của trang Thực đơn.
- **Tiếng Hàn:** trang `/ko` tải thêm Noto Sans KR (vẫn từ Google Fonts — chỉ trang này còn kết nối tới Google), xếp ngay sau Montserrat (chữ Latin vẫn là Montserrat), `word-break: keep-all` để không cắt giữa một từ, tiêu đề không siết chữ và dòng thoáng hơn (1,28). Cỡ chữ thì như tiếng Việt và tiếng Anh ở mọi bề rộng — không co riêng: h1 **32/41px → 48/61px**. Câu chính trang chủ tiếng Hàn vì vậy xuống bốn dòng ở màn dưới 375px (như bản tiếng Việt), ba dòng từ 375px.
- **Logo luôn là SVG của bộ 21/10/2026** (path gốc của PDF guideline, `public/thuong-hieu/`) — không bao giờ gõ chữ BEEFTOWN bằng phông nào, kể cả Figtree.
- **Phông của logo** là Figtree ExtraBold / SemiBold (guideline trang 7) — chỉ nằm trong logo. Figtree thiếu chữ có dấu tiếng Việt (ư, ạ, ế, ề, ị, ộ, ữ…), nên chữ của trang là Montserrat (Khánh quyết 26/10/2026). Không thêm phông display; không tự thay bằng một phông "vui" ngẫu nhiên.

### Thang chữ

| Biến | Cỡ | Dùng cho |
|---|---|---|
| `--co-h1` | 32 → 48px (`clamp`; 32px tới 390px, 48px từ 1280px), dòng 1,17: **32/38px → 48/56px**. Tiếng Hàn cùng cỡ, dòng 1,28: 32/41px → 48/61px | Câu chính màn đầu và tiêu đề đầu trang con — một cỡ cho mọi trang, mọi thứ tiếng |
| `--co-h2` | 26 → 36px, dòng 1,2 | Tiêu đề khối — luôn nhỏ hơn h1 |
| `--co-h3` | 18 → 20px | Tiêu đề nhỏ; tên món trên trang Thực đơn |
| `--co-nhom` | 28 → 40px (28px tới 390px, 40px ở 1440px), đậm 800, chữ hoa | Từ 07/12/2026 không còn chỗ dùng (tên nhóm của trang Thực đơn mới là h2 thường); trước đó: tên nhóm món kiểu tiêu đề trang của cuốn menu bản sáng — giữa h2 và h1, không bao giờ to hơn h1 |
| `--co-dan` | 18 → 20px | Đoạn dẫn (`.dan`), tối đa 58 ký tự một dòng; câu dưới tên nhóm món (đậm 700) |
| `--co-than` | **16px, dòng 24px** ở mọi bề rộng | Chữ chạy |
| `--co-nho` | 14px | Chữ phụ (`.nho`), gợi ý dưới ô |
| `--co-ti` | 13px | **Sàn** — nhãn. Không chữ nào nhỏ hơn, trừ dòng nhỏ viết hoa (`.hieu`, nhãn món — 12px, đậm, giãn chữ). Chân trang có sàn riêng: 14px |
| `--co-so` | 44 → 68px | Số thứ tự của ba bước — không quá 3,6 lần cỡ tiêu đề của bước (bản trước tới 104px, lấn nội dung) |

Thang chữ này theo plan redesign ngày 11/10/2026 (mục 4): chữ chạy 16/24px, tiêu đề chính 32/38px trên điện thoại và 48/56px trên máy tính. Bản trước dùng chữ chạy 17px và h1 tới 76px; h1 thu lại nên h2 và h3 thu theo để giữ thứ bậc. Câu hỏi thường gặp 17 → 18px đậm; nhãn ô nhập 15px đậm; điều hướng đầu trang 16px.

Tiêu đề lớn: `line-height` không dưới 1,08 — dấu chồng tiếng Việt (ễ, ậ) cần chỗ, 1,02 cắt dấu. `text-wrap: balance` cho tiêu đề, `pretty` cho đoạn văn.

**Bẫy chữ dính:** Astro 7 bỏ khoảng trắng có xuống dòng giữa hai nút — xem `README.md`, mục "Bẫy khi tách câu". `cd crm && node test/dinh-chu.mjs ../web/src/components/<file>.astro` phải báo 0 chỗ cho mọi component công khai (`crm/test/test-cong-khai-dinh-chu.mjs` quét cả bộ trong `npm test`).

---

## 4. Khoảng cách, khung, mốc màn hình

| Biến | Giá trị |
|---|---|
| `--k-1` … `--k-10` | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128px |
| `--le` (lề hai bên) | `clamp(20px, 5vw, 40px)` — 20px tới màn 400px; từ đó lớn dần theo 5 % bề rộng (430px: 21,5px · 599px: 30px), 40px từ 800px. Phép đo `chu` và `nhanKhay` của `do-giao-dien.mjs` tính lề theo đúng công thức này |
| `--muc-dem` (đệm trên dưới một khối `.muc`) | `clamp(56px, …, 96px)` — 56px ở 390px, 96px ở 1440px (plan: 48–64px trên điện thoại, 72–96px trên máy tính) |
| `.khung` / `.khung-hep` | rộng tối đa 1200px / 760px, cộng lề |
| Đệm đầu trang con (`.mo-dau-trang`, trên / dưới) | Dưới 600px (08/12/2026): `--k-5` / `--k-4` = 24 / 16px, dòng cuối của khối không cộng thêm lề dưới — mọi trang dùng chung. Từ 600px: 64 / 48px; Mua thịt về đang nhận đơn 64 / 16px; Các phần thịt bò 48 / 24px, từ 900px 64 / 32px. 32 / 24px chưa đủ cho điện thoại: ở 390 × 844 hàng ảnh món đầu của Thực đơn phải nằm trên thanh điều hướng đáy (780px) — đo 08/12/2026 đáy ảnh vi 747, en 775, ko 719px (trước đó 837, 865, 809px). Màn đầu trang chủ (`KhoiMoDau`) đệm trên 12px sẵn, không đổi. `thu-day-du.mjs` nhóm 22 giữ |
| `--cao-dau` (đầu trang dính, tính cả nét kẻ dưới) | 64px; 80px từ 1080px |
| `--cao-dhd` (thanh điều hướng đáy, 07/12/2026) | Đúng chiều cao thật của thanh ở từng mốc: `calc(64px + env(safe-area-inset-bottom, 0px))` dưới 1080px; `calc(49px + …)` ở màn thấp (cao ≤ 500px) từ 540px rộng; `0px` từ 1080px. `env(safe-area-inset-bottom)` hiện bằng 0 — trang chưa khai `viewport-fit=cover`, trình duyệt tự chừa vùng an toàn của iPhone; khai nó là việc để sau. `html` đặt `scroll-padding-bottom` theo biến này (tiêu điểm và link neo không dừng dưới thanh); thanh giỏ của Mua thịt về dính `bottom: var(--cao-dhd)` — ngay trên thanh |
| `--cham` | 48px — chiều cao tối thiểu của mọi thứ bấm được |
| `--dem-the` | đệm của thẻ: 20px; 24px từ 600px |
| `--bo` / `--bo-anh` | bo góc 4px (nút, ô) / 6px (ảnh, thẻ) — không bo tròn kiểu viên thuốc |
| `--nhanh` | 180ms cho mọi chuyển màu |

**Mốc màn hình:** dưới 360px — điện thoại rất nhỏ, hoặc máy tính phóng to 400 % (trước 07/12/2026 màn đầu trang chủ đưa ảnh lên ngay sau câu chính ở mốc này; hướng A luôn để dải ảnh trên cùng); **dưới 400px** đầu trang dùng brandmark đỏ (`dau-bo-do.svg`, 07/12/2026 — logo phụ 148px cạnh nút ngôn ngữ và nút Gọi không vừa thanh 390px); **600px** điện thoại → máy tính bảng (ảnh đổi từ khung dọc sang khung ngang, thẻ đệm 20 → 24px, hàng nút thôi xếp dọc); **900px** bố cục hai cột; **1024px** màn rộng; **1080px** đầu trang hiện đủ điều hướng và nút Đặt bàn, thanh điều hướng đáy và nút Gọi ẩn (dưới mốc này: logo, nút ngôn ngữ, nút Gọi trên thanh; năm trang chính ở thanh đáy). **Màn thấp (cao ≤ 500px: điện thoại xoay ngang, máy tính phóng to):** đầu trang thôi dính; thanh điều hướng đáy VẪN có (đầu trang ở đó không còn link nào — 07/12/2026), từ 540px rộng gọn lại: biểu tượng cạnh chữ, cao 49px. Trước 07/12/2026 có thêm mốc 768px (nút ngôn ngữ và Đặt bàn lên thanh; dưới đó là menu gọn) — đã bỏ cùng menu gọn. Kiểm ở 360 / 390 / 768 / 1024 / 1440px.

Không dùng `100vw` (tính cả thanh cuộn → tràn ngang).

---

## 5. Thành phần

**Nút** (`.nut` + `.nut-chinh` | `.nut-vien`, bản gọn `.nut-nho`). Cao tối thiểu **48px**, đệm ngang 20px (bản gọn trên thanh đầu trang: 16px, chữ 15px), bo 4px, chữ 16px đậm, biểu tượng 24px. **Nút chính:** nền đỏ, chữ trắng; di chuột nền đỏ đậm `#8F0000`. **Nút phụ:** nền trắng, chữ và viền đỏ; di chuột nền `#E2E2E2`, chữ và viền đỏ đậm. **Trên dải đỏ:** nút chính nền trắng chữ đỏ đậm, nút phụ viền và chữ trắng. **Trên dải đen:** nút chính đỏ chữ trắng, nút phụ viền và chữ trắng. **Mỗi nhóm nút (`.hang-nut`) chỉ một nút chính.** Di chuột: đổi màu trong 180ms, không phóng to, không bóng đổ. **Kiểu di chuột (`:hover`) của mọi nút, link trên trang công khai nằm trong `@media (hover: hover)`** — trên màn cảm ứng, chạm xong thì phần tử vẫn bị coi là "đang di chuột" tới khi khách chạm chỗ khác, nút vừa đóng mà trông như đang mở. Phản hồi lúc chạm là `:active` (cùng màu với di chuột), đặt ngoài khối đó. **Đang gửi / khóa** (`aria-busy="true"`, `:disabled`): nền đỏ đậm, chữ trắng — tối đi chứ không mờ đi, vì mờ thì tụt tương phản. Dưới 600px các nút trong `.hang-nut` xếp dọc, rộng hết khung. Nút hay link tới `/dat-ban` luôn ghi **"Đặt bàn" / "Book a table" / "테이블 예약"** (`t.datBan`; Khánh đổi từ "Hỏi bàn" ngày 23/11/2026 — câu kết quả vẫn là "đã nhận yêu cầu", không bao giờ "đặt bàn thành công").

**Thẻ** (`.the`). **Trắng trên mọi bề mặt** từ 07/12/2026 (trước đó `#F4F4F4` trên trang trắng); thẻ form, thẻ "đã nhận" và thẻ "chưa mở" của Đặt bàn cũng là `.the` (PR bố cục Đặt bàn, 07/12/2026). Viền mảnh 1px `--vien`, bo 6px; đệm 20px trên điện thoại, 24px từ 600px (`--dem-the`); **không bóng đổ**. Thẻ phải nhìn ra là thẻ: nền khác nền phía sau, hoặc viền tương phản với nền phía sau ít nhất 1,35 : 1 (thẻ trắng trên nền kem: nền khác nền phía sau, cộng viền `#E2E2E2`). Thẻ cần nhấn (lời dặn tầng 3, "đã nhận yêu cầu") thêm một vạch đỏ 4px ở một cạnh. Không còn ngoại lệ: thẻ "Đọc nhãn khay" cũng là một thẻ `.the`.

**Thứ bậc nút ở màn đầu** (`nutMoDau()` trong `src/lib/trang-cong-khai.ts`): form đặt bàn mở → "Đặt bàn" chính, "Khám phá thực đơn" phụ; chưa mở → "Khám phá thực đơn" chính, "Đặt bàn" phụ khi có kênh thật (Facebook, hotline, email), không thì nút phụ "Xem đường lên tầng 3" dẫn sang trang Đến Beeftown.

**Liên kết có mũi tên** (`.lien-ket` + `<BieuTuong ten="mui-ten" />`): chữ đậm gạch chân, vùng chạm cao 48px, mũi tên 24px màu nhấn của bề mặt (đỏ trên nền sáng, trắng trên đỏ và đen), nhích 3px khi di chuột. Dùng cho "Xem thực đơn →", không đóng hộp.

**Đầu trang** (`DauTrang.astro`, 07/12/2026 theo bản mẫu A): thanh **trắng** dính trên cùng (`.be-trang`), cao **64px**, từ 1080px cao **80px** (tính cả nét kẻ dưới `#E2E2E2`). Logo phụ **đỏ** (`chu-beeftown-do.svg`) rộng 148px (176px từ 1080px), là link về trang chủ của thứ tiếng đang xem — 148 / 176px chừa đủ một ô đầu bò khoảng trống (guideline trang 3); **dưới 400px** thanh đổi sang brandmark đỏ 48px (`dau-bo-do.svg`). Luật "logo chính ≥ 160px, brandmark ≥ 48px" giữ từ bộ 09/10/2026. Link "Bỏ qua, tới nội dung chính" giữ nguyên, là thứ đầu tiên Tab tới. **Điện thoại và máy tính bảng (dưới 1080px):** logo · nút ngôn ngữ · nút **Gọi** (`.nut-vien .nut-nho`, biểu tượng điện thoại, `tel:` — **chỉ khi hotline đã công bố**, cùng link với chân trang). Không có menu thả (bỏ 07/12/2026): năm trang chính ở thanh điều hướng đáy, các trang còn lại ở chân trang. **Từ 1080px:** logo · điều hướng **Trải nghiệm / Thực đơn / Đến Beeftown** chữ 16px (thêm **Mua thịt về** ngay sau Thực đơn khi trang Mua thịt về mở — `dieuHuong(ngonNgu, nd)`), mục đang mở có `aria-current="page"`, đổi màu và có gạch dưới · nút ngôn ngữ · **Đặt bàn** là nút đỏ cao 48px; nút Gọi ẩn. **Nút ngôn ngữ** (Khánh quyết 23/11/2026) có ở mọi bề rộng: biểu tượng quả địa cầu đỏ (`dia-cau`) và mã thứ tiếng đang xem **VI / EN / KO**, chữ 15px đậm đen; di chuột nền `#E2E2E2`, đang mở thêm viền đỏ. Nút là `<details class="dt-ngon-ngu">` — tắt JavaScript vẫn mở / đóng được. Bấm thì thả xuống một **danh sách trắng** (viền `#767676`, nét đỏ 2px ở đáy, không bóng đổ) treo ngay dưới nét kẻ của thanh, canh mép phải của nút: đủ ba thứ tiếng theo thứ tự cố định (Tiếng Việt · English · 한국어), mỗi thứ tiếng ghi bằng chính nó, hàng cao 48px, chữ 15px; thứ tiếng đang xem không phải link, in **đậm và có nét gạch 2px màu đỏ** (`aria-current="true"`). Script thêm: Esc đóng và trả tiêu điểm về nút, bấm ra ngoài hay bấm một thứ tiếng thì đóng, Tab ra khỏi mục cuối thì đóng. Mở danh sách không khoá cuộn và không xô gì trên trang (`trinh-duyet.mjs` nhóm 8). **Không dùng `scrollbar-gutter: stable`**: nó chừa 15px cả trên trình duyệt không có thanh cuộn nào chiếm chỗ — mọi ảnh chụp thừa một dải bên phải. Trước 07/12/2026 thanh nền đen, logo trắng, dưới 1080px có nút "Danh mục" mở menu gọn (`<details>` có lớp phủ, khoá cuộn) — đã bỏ cùng các phép thử chỉ của nó.

**Thanh điều hướng đáy** (`DieuHuongDay.astro`, 07/12/2026, thay thanh hành động nhanh `ThanhHanhDong`): dưới 1080px, `<nav class="dieu-huong-day be-trang" aria-label="Điều hướng chính">` dính đáy màn hình, đứng **sau chân trang** trong `<body>` (cuối trang nó nằm ngay dưới chân trang, không che gì). Năm ô theo thứ tự cố định — **Trang chủ · Thực đơn · Mua về · Đặt bàn · Đến quán** (en Home · Menu · Take home · Book a table · Visit; ko 홈 · 메뉴 · 포장 구매 · 테이블 예약 · 오시는 길), link tới trang của thứ tiếng đang xem (`dieuHuongDay(ngonNgu, duongDan)` trong `lib/trang-cong-khai.ts`). Mỗi ô: biểu tượng 24px (`nha`, `thuc-don`, `tui`, `lich`, `ghim`) màu đỏ trên nhãn ≥ 13px, chữ ô chưa chọn `--muc-nhat`; ô cao ≥ 48px (thanh 64px; màn thấp từ 540px rộng: biểu tượng cạnh chữ, ô 48px, thanh 49px). Đệm `env(safe-area-inset-bottom)` hiện bằng 0 — trang chưa khai `viewport-fit=cover`, trình duyệt tự chừa vùng an toàn của iPhone; khai nó là việc để sau. **Ô đang xem:** `aria-current="page"`, chữ đỏ đậm 800 và vạch đỏ 3px ở mép trên — nhận ra không cần màu; trang Các phần thịt bò đánh dấu ô Thực đơn bằng `aria-current="true"` (thuộc mục đó, không phải chính trang đó); trang con của Mua thịt về (kết quả thanh toán) đánh dấu Mua về cũng bằng `aria-current=\"true\"`; `page` chỉ ở đúng năm trang của năm ô; trang khác không ô nào. Link thường, **không JavaScript**. Có cả ở màn thấp (điện thoại xoay ngang); ẩn từ 1080px và khi in. Vòng focus nằm trong ô (`outline-offset: -3px`) để mép màn hình không cắt. Không che nội dung: `scroll-padding-bottom` của `html` theo `--cao-dhd` (mục 4); thanh giỏ của Mua thịt về dính ngay trên thanh; bảng chọn gói và hộp thoại Trợ lý Trang là hộp thoại phủ lên trên thanh. Trang Đến Beeftown vẫn có "Chỉ đường" và nút gọi ngay màn đầu (thân trang). `trinh-duyet.mjs` nhóm 5 kiểm năm ô và đúng một ô đang xem ở sáu trang chính × ba thứ tiếng, Tab qua trang không thứ nào bị thanh che, tắt JavaScript, màn thấp (667 × 375, 844 × 390, 932 × 430, 568 × 320, 640 × 360: đủ năm nhãn, không tràn, `--cao-dhd` đúng chiều cao thật, Tab qua form Đặt bàn không bị che), mốc ẩn và bản in; `do-giao-dien.mjs` (phép đo `dieuHuongDay`) đo ở mọi trang và mọi cỡ.

**Chân trang** (`ChanTrang.astro`, 07/12/2026 theo bản mẫu A): dải tuyển dụng gọn (kem đậm, `.be-kem-dam`) → dải chính đen nền phẳng: logo chính trắng `logo-ngang-trang.svg`; khối **Đến Beeftown** (địa chỉ của chi nhánh, câu lối lên `t.loiLen`, giờ mở cửa khi đã công bố, nút viền **Gọi** với số hotline khi đã công bố và nút viền **Chỉ đường** có mũi tên khi link Google Maps đã công bố); cột **Beeftown** (các mục điều hướng); cột **Thông tin** (Các phần thịt bò, Tuyển dụng, Xóa dữ liệu); mạng xã hội khi đã công bố; link viết đánh giá Google; nhóm **Chính sách** → phần pháp nhân cũng nền đen, ngăn với dải trên bằng vạch `--vien` (trắng 22 %). Chữ trắng hoặc `--da`. Mọi dữ kiện đọc từ nguồn của trang (database đã công bố, `lib/chu.ts`), không viết tay. **Không tem, không chữ BEEFTOWN lặp chìm sau chữ.** Chữ trong chân trang không nhỏ hơn 14px (tên cột là chữ hoa nhỏ 14px; dòng pháp nhân 14px màu xám `#E2E2E2` — 16,21 : 1 trên đen, dải cao theo nội dung); mọi link cao 48px. Pháp nhân là `<footer>` đầu tiên của trang: ba dòng — tên · mã số thuế, địa chỉ, điện thoại (nhãn dịch, số giữ nguyên) — giữ nguyên từng ký tự (`kiem-tra/trinh-duyet.mjs` đọc nó). Ba dòng khớp Thông tin doanh nghiệp trên Meta cho hồ sơ xác minh doanh nghiệp (Khánh quyết 26/10/2026); địa chỉ chép theo mục 4 giấy chứng nhận đăng ký địa điểm kinh doanh, thay đổi lần 2 ngày 20/10/2026, **không phải** địa chỉ nhà hàng: sửa địa điểm không đụng dòng này (`crm/test/test-cong-khai-dia-diem.mjs` nhóm 5). Đổi pháp nhân thì đối chiếu giấy và Meta trước, rồi sửa `PHAP_NHAN`, dòng chép tay trong `kiem-tra/trinh-duyet.mjs` và `test-cong-khai-dia-diem.mjs` cùng lúc. Trang không đặt `<footer>` nào khác.

**Dòng trạng thái** (`.trang-thai`): vạch đỏ bên trái, chữ từ khóa `dong_trang_thai`; chưa công bố thì câu nền "đang chuẩn bị đón bạn".

**Dòng món** (`.mon`, `ThucDonNhom.astro` — nhóm dạng danh sách: bò tại quầy): tên Việt (`.mon-ten`, 18px đậm) → tên gốc (`.mon-goc`) → mô tả (`.mon-mo-ta`, chỉ khi đã duyệt) → nhãn **Món sống** / **Có cồn** (`.nhan-mon`, chữ hoa nhỏ đỏ đậm kèm biểu tượng 24px). Món sống luôn kèm câu cảnh báo (`.canh-bao-mon`); món sống thiếu câu cảnh báo thì không hiện món. Vùng giá (`.mon-gia`) chỉ có khi `gia !== null` và nhóm không phải "xem giá tại quầy" — `gia` null thì **không render phần tử giá**, không ô trống. Không tự thêm nhãn chay, dị ứng, độ cay, khẩu phần, combo.

**Ô món** (`ThucDonO.astro`, `.the .tdo`): thẻ không đệm, ảnh vuông sát mép, phần chữ `.tdo-chu` đệm 12px (từ 600px 16px) — ngoại lệ có chủ đích của luật đệm thẻ `--dem-the` (`do-giao-dien.mjs` đo đúng hai con số này); tên, giá đỏ, nhãn Món sống; phần chi tiết `.tdo-them` (mô tả, khẩu phần, cảnh báo) chỉ hiện khi không có JavaScript. Có JavaScript: nút `.tdo-mo` phủ cả ô bằng `::after` (vùng chạm = cả thẻ), vòng focus quanh thẻ, di chuột / nhấn viền đen. Chỉ trang Thực đơn dùng. Chi tiết ở mục 1, "Trang Thực đơn".

**Hàng nút nhóm** (`ThucDonChip.astro`, `.td-chip`) và **tấm chi tiết món** (`ThucDonChiTiet.astro`, `dialog.td-tam`): mục 1, "Trang Thực đơn". Nút nhóm là link thường mang hình của nút lọc `.chon-loc` (viền 1,5px màu chữ, góc 4px, cao 48px), không pill; tấm là `<dialog>` có nút `.nut .nut-vien` "Đóng".

**Đọc nhãn khay** (`NhanKhay.astro`): xem mục 1. Một thẻ `.the` (nền trắng, viền mảnh, đệm 20 / 24px; nằm trong thẻ Bò tại quầy thì nền `#F4F4F4`), **đặt thẳng, không bóng đổ**, rộng tối đa 880px. Đầu thẻ: logo chính đỏ (`logo-ngang-do.svg`) rộng 160px (mức tối thiểu của logo chính, luật giữ từ bộ 09/10/2026) và tiêu đề, dưới là một nét đỏ 2px. Năm dòng cách nhau bằng nét đứt: số thứ tự trong chấm tròn đỏ 28px, tên trường 17px đậm, lời giải thích 16px; từ 600px ba thứ đó nằm trên một hàng, điện thoại thì lời giải thích xuống dưới tên trường. Thẻ là nội dung thật (không `aria-hidden`). Dùng chung ở khối Quầy chọn bò và phần Bò tại quầy của trang Thực đơn.

**Tầng 3** (`LenTang3.astro`): số "3" lớn cạnh hình thang máy vẽ nét (trang Đến Beeftown: thay bằng **ảnh chụp thật mặt tiền** `mat-tien` — prop `anhMatTien`, xem mục 7, "Ảnh chụp thật tại Beeftown"), địa chỉ **Tầng 3, 63 Hồ Tùng Mậu, TP.HCM**, và câu chỉ đường (`t.loiLen` trong `lib/chu.ts`): **"Lối vào riêng ngay cạnh GS25, đi thang máy lên tầng 3."** Lối vào riêng cạnh GS25 là điều Khánh đã quyết (09/10/2026); địa điểm có thang máy là điều Khánh xác nhận ngày 11/10/2026; chữ của câu ở ba thứ tiếng là Claude đề xuất, chờ Khánh duyệt. Nút thang máy ghi số mấy cho tầng của quán thì chưa biết — trang không ghi số nút. Khối chỉ in hai điều đã biết đó — không chỗ gửi xe, mốc đường, số bước, lối cho xe lăn khi chưa có người xác nhận. "Chỉ đường" chỉ khi link Google Maps đã công bố; "Sao chép địa chỉ" là nút bổ trợ, không có JavaScript thì ẩn hẳn. Có bản gọn (`gon`) cho trang Đặt bàn — đứng ngay sau ba bước "Đặt bàn diễn ra thế nào" (dưới thẻ form trên điện thoại, cột phải dính trên máy tính; trước 07/12/2026 đứng trước form); bản gọn là một thẻ `.the` có vạch đỏ bên trái.


**Giờ mở cửa trên trang** (23/11/2026): JSON-LD đã khai giờ thì khách phải đọc được giờ đó. Chân trang (`.ct-gio`, trong khối địa chỉ) và bản đầy đủ của khối Tầng 3 (`.lt3-gio`, ở trang chủ và "Địa chỉ và lối lên" của trang Đến Beeftown; bản gọn không in) in "Mở cửa mỗi ngày: 11:00–14:00 và 17:00–23:00" (en "Open every day: …", ko "매일 영업: …"). Không mở ca trưa (07/12/2026, migration 0131 — quán tạm nghỉ trưa, chủ chọn "Không mở ca trưa" ở `/noi-bo/cai-dat`): chỉ in "Mở cửa mỗi ngày: 17:00–23:00" (en "Open every day: 17:00–23:00", ko "매일 영업: 17:00–23:00"), JSON-LD một khung, trang đặt bàn và bot Messenger không có giờ trưa. Chữ dựng từ khung giờ đã công bố (`cauGioMoCua`, `lib/gio-mo-cua.ts`) — cùng dữ liệu, cùng hai công tắc (`gio_phuc_vu_da_chot` và `gio_da_chot` của chi nhánh), cùng một lần đọc mỗi lượt xem với JSON-LD; chưa công bố thì không in gì. **Không viết giờ tay, không giờ mặc định** (bảng chi_nhanh có sẵn 17:00–22:00 chưa ai chốt). Không biểu tượng riêng: chữ thẳng hàng với hai dòng trên.
**Câu hỏi thường gặp** (`.cau-hoi` + `<details>` / `<summary>`): mỗi hàng là vùng bấm trên toàn chiều rộng, cao tối thiểu **56px**, chữ 17 → 18px đậm; biểu tượng 24px màu nhấn: **dấu cộng khi đóng, dấu trừ khi mở** (hai biểu tượng trong mã, CSS chọn theo `[open]`). Enter và phím cách mở / đóng; câu trả lời rộng tối đa 66 ký tự. Chỉ trả lời bằng dữ kiện đã xác nhận.

**Form** (`.o`): nhãn trên ô (15px đậm), gợi ý ngay dưới nhãn (`small`), **không dùng placeholder thay nhãn**. Ô nhập, ô chọn, ô ngày cao **đúng 48px** (ô ngày ghim `height: 48px` — Chromium tự cộng 2px cho phần chữ ngày; ô nhiều dòng từ 48px trở lên), chữ 16px (iPhone không tự phóng to), **nền trắng**, viền 1px `--vien-o`; focus viền đỏ 3px. Ô trình duyệt tự điền (`:autofill`) vẫn nền trắng, chữ đen: Chrome và Safari tô nền riêng không ghi đè được bằng `background`, nên phủ bằng bóng trong màu trắng. Thẻ form là thẻ `.the` trắng (07/12/2026; trước đó nền `#F4F4F4`) — viền ô đạt 4,54 : 1 với nền ô và thẻ. Ô đánh dấu tự vẽ 24px: nền trắng, đã chọn thì nền đỏ và dấu ✓ trắng. **Lỗi sát ô:** `.loi-o` ngay dưới ô (chữ đỏ đậm `#8F0000`, 9,69 : 1 trên thẻ trắng, luôn là một câu chữ), ô có `aria-invalid="true"` (viền đỏ đậm) và `aria-describedby` trỏ tới câu lỗi; sau khi gửi, khung kết quả hoặc khung lỗi nhận focus. Mất mạng hay database báo lỗi: dữ liệu đã gõ được giữ lại (trong thẻ trình duyệt đó, 15 phút) để khách gửi lại. Giờ chọn bằng nút radio dạng chip cao 48px: chưa chọn nền trắng, **đang chọn nền đỏ, chữ trắng** kèm dấu ✓. **Bố cục Đặt bàn (07/12/2026, hướng A):** thứ tự trong mã là thứ tự trên màn hình ở mọi bề rộng — đầu trang → thẻ form (hay thẻ "đã nhận", thẻ "chưa mở") → ba bước → khối tầng 3 bản gọn; từ 900px thẻ cột trái (7 phần), ba bước và tầng 3 cột phải (5 phần, dính khi màn cao từ 720px); không CSS `order`. Ngày: ba nút **Hôm nay · Ngày mai · Ngày khác** cao 48px, cách 8px, nhãn tiếng Việt một dòng (đo 08/12/2026: dưới 360px hai cột, «Ngày khác» cả hàng, chữ 16px; 360 đến 599px ba cột, chữ 14px, đệm ngang 2px; từ 600px chữ 16px), nút đang chọn `aria-current="date"`, nền đỏ chữ trắng và dấu ✓ nhỏ ở góc trên, cao hơn dòng chữ, luôn suy ra từ ô lịch (một nguồn sự thật); ô lịch và "Xem ngày này" chỉ hiện khi ngày không phải hôm nay hay ngày mai, hay khi khách bấm "Ngày khác" — tắt JavaScript thì luôn hiện, hai nút đầu là link GET mang ngày, số người, nguồn khách, tới `#hb-gio`. Câu nhắc "ngày đã điền lại ở ô trên" nằm trong khối ô lịch nên chỉ hiện cùng ô đó. Lúc lấy khung giờ của ngày mới: câu trạng thái "Đang lấy khung giờ của ngày bạn chọn." (`role="status"`). Giờ và số người (chip radio 1–8, tên `so_khach`) chung một lưới: 3 cột, 4 cột từ 360px. Hiện sẵn bốn ô bắt buộc (giờ, số người, họ tên, số điện thoại); dịp, ghi chú và ô nhận tin gập trong một `<details>` "Thông tin thêm (không bắt buộc)" kiểu câu hỏi thường gặp (`.cau-hoi`, dòng mở cao 56px như mọi hàng câu hỏi thường gặp), đóng sẵn — mở sẵn khi bản nháp mang dịp hay ghi chú, và bấm gửi lúc phần đó đóng mà có chữ hay ô nhận tin đã đánh dấu thì không gửi, phần đó mở ra. Ô nhận tin: cả hàng là nhãn, cao ≥ 48px. Đặt bàn: đổi ô ngày (chọn, gõ, phím mũi tên) là khung giờ của ngày đó thay tại chỗ sau nửa giây — không tải lại trang, con trỏ ở yên ô ngày, chữ đã điền và ô nhận tin đứng yên, giờ đã chọn của ngày cũ bỏ; ô ngày lệch khung giờ (đang tải, mất mạng) thì bấm gửi đưa con trỏ về ô ngày, không gửi. Nút "Xem ngày này" giữ cho lúc tắt JavaScript. Ô đồng ý nhận tin **không tick sẵn, không bắt buộc**. Bấm gửi → "Đang gửi…", nút khóa, chặn bấm đúp. Kết quả là **"đã nhận yêu cầu"** — thẻ có vạch đỏ 4px ở cạnh trên, không tem — nhà hàng kiểm tra rồi liên hệ xác nhận; không bao giờ "thành công".

**Ảnh** (`Anh.astro`, `.anh`): `<picture>` AVIF rồi WebP, khung riêng cho điện thoại (`khungNho`, dưới 600px — mốc đổi được bằng `mocNho`, chỉ màn đầu trang chủ đặt 900) và màn rộng (`khung`), luôn có `width` / `height`. Khung `<figure>` **tự giữ đúng tỷ lệ của ảnh** (`aspect-ratio` qua `--ti-le` / `--ti-le-nho`) từ trước khi ảnh về — ảnh về chậm thì trang không xô lệch (`kiem-tra/trinh-duyet.mjs` nhóm 10). Nền chờ là màu của bảng theo dải đặt ảnh (`nenKhung` — tên giá trị giữ `kem` / `toi` / `do`: xám `#E2E2E2`, trắng 8 % trên dải đen, đỏ đậm trên dải đỏ). Bo góc 6px, **không bóng đổ, không viền**; không đặt logo hay chữ nào lên ảnh. Ảnh màn đầu `uuTien` (tải ngay, `fetchpriority="high"`) — mỗi trang nhiều nhất một ảnh như vậy, và nó phải nằm trong màn hình đầu; mọi ảnh khác lazy. Ảnh minh họa (ảnh AI) luôn có nhãn **"Ảnh minh họa"** / "Illustrative image" / "연출 이미지" (`.chu-thich-anh`: trong khung, góc dưới trái, chữ trắng 13px trên nền đen 78 %) — component tự gắn, không ai quên được. **Ngoại lệ duy nhất** (07/12/2026): ảnh món của trang Thực đơn — trang truyền `nhanChung` cho `<Anh>`, ảnh không nhãn, trang in một dòng chung «Ảnh món là ảnh minh họa.» (mục 7). **Ảnh tách nền** (`tachNen` trong `DANH_MUC_ANH` — từ 07/12/2026 không ảnh nào đang hiện dùng): khung thêm lớp `.tach-nen` — trong suốt, không bo góc, món đặt thẳng lên nền của dải như trong cuốn; `tao-co-anh.py` chừa sẵn một dải trống 12–14 % chiều cao ở đáy khung, và nhãn nằm giữa đáy khung, trong dải đó — tức là ngay dưới món, không đè lên món (nhãn chỉ đổi chỗ; cỡ chữ, màu, nền riêng giữ nguyên). Nhãn của ảnh tách nền **không che món** có phép đo: `kiem-tra/do-giao-dien.mjs` (phép đo `anh`) vẽ ảnh đang hiện lên canvas đúng cỡ khung và đếm điểm ảnh đặc (độ đục ≥ 50 %) dưới nhãn — phải là 0, ở mọi bề rộng và mọi trạng thái `trinh-duyet.mjs`, `thu-day-du.mjs` đo. Ảnh chưa dựng cỡ → hiện `KhungAnh` thay vào, không bao giờ là thẻ `<img>` trỏ tới file không có.

**Khung ảnh** (`KhungAnh.astro`, `.khung-anh`): chỗ của ảnh chụp thật chưa có. Đúng tỷ lệ của ảnh sau này, nét vẽ đơn giản của chính component (quầy, khay, thang máy, lối vào, bàn nướng) tô theo token — nền `#E2E2E2` nét đỏ đậm; trên dải đen nền trắng 8 % nét trắng; trên dải đỏ nền đỏ đậm nét trắng. Nét đó không phải hình của bộ nhận diện; khung chờ mất khi có ảnh thật (Khánh xem ảnh chụp — `../THUONG-HIEU.md` mục 0, điểm F). Năm loại `quay`, `khay`, `thang-may`, `loi-vao`, `ban-nuong`; nền `kem` | `toi` | `do`. **Không có chữ nào bên trong** ("ảnh đang cập nhật"…) — khách không cần biết chuyện sản xuất. Thay bằng ảnh thật là đổi một thẻ, không đổi bố cục.

**Biểu tượng** (`BieuTuong.astro`): mui-ten, menu, dong, cong, tru, khay, nhan, vi-gas, thang-may, nhom, ghim, sao-chep, da-chep, dien-thoai, tin-nhan, mon-song, co-con, cua, xe-giao, the-tra, dia-cau, và bốn biểu tượng của thanh điều hướng đáy (07/12/2026): nha, thuc-don, tui, lich (`menu` không còn chỗ nào dùng từ khi bỏ menu gọn; `dong` còn ở bảng chọn gói và Trợ lý Trang) — một bộ SVG vẽ trên lưới 24, **hiện ở cỡ 24px**, nét 1,5px **không co theo cỡ** (`vector-effect: non-scaling-stroke`), cùng họ với nét của `KhungAnh`. Không ngoại lệ về cỡ: biểu tượng của nhãn món cũng 24px. Màu theo bề mặt: **đỏ trên nền sáng, trắng trên đỏ và đen**. Biểu tượng nằm trong thứ bấm được luôn đi kèm nhãn chữ. Không dùng emoji làm biểu tượng. Ở khung trang (07/12/2026) chỉ có biểu tượng ở thanh điều hướng đáy, nút ngôn ngữ, nút Gọi (điện thoại) và Chỉ đường (mũi tên).

---

## 6. Tiếp cận

- **Focus:** viền 3px cách 3px, màu theo bề mặt (`--vong-focus`: đen trên nền sáng, trắng trên đen và đỏ) — luôn thấy rõ.
- **Vùng chạm ≥ 48px** cho mọi thứ bấm được: nút, link điều hướng, link chân trang, liên kết có mũi tên, `summary`, ô nhập, ô chọn giờ, hàng ô đánh dấu; hàng câu hỏi 56px. `web/kiem-tra/do-giao-dien.mjs` đo trên trang đã dựng.
- **Bàn phím:** nút ngôn ngữ và câu hỏi thường gặp mở / đóng bằng Enter và phím cách; Esc đóng danh sách ngôn ngữ và trả tiêu điểm về nút; Tab đi qua năm ô của thanh điều hướng đáy, ô nào cũng có vòng focus; không thứ nào đang nhận tiêu điểm bị thanh che (`trinh-duyet.mjs` nhóm 5, 6 và 8).
- **Giảm chuyển động:** `prefers-reduced-motion` tắt mọi animation và transition (`chung.css`); `::backdrop` không theo luật đó, nên tấm chi tiết món (`ThucDonChiTiet.astro`) tự tắt animation của tấm và nền mờ. Không có hiệu ứng khi cuộn.
- **Ảnh:** alt ba thứ tiếng trong `DANH_MUC_ANH` (`src/lib/anh.ts`) tả món, không nói đây là ảnh chụp tại quán. Logo bên cạnh chữ "Beeftown" và khung ảnh: `alt=""` / `aria-hidden`.
- **Cấu trúc:** mỗi trang đúng một `h1`; tagline tiếng Anh trên trang tiếng Việt có `lang="en"`.
- **Không giấu nội dung sau JavaScript:** thanh điều hướng đáy là link thường; nút ngôn ngữ chạy bằng `<details>`; hàng nút nhóm của trang Thực đơn là link neo, ô món không JavaScript in sẵn mô tả và cảnh báo (tấm chi tiết chỉ là phần thêm).
- **Màn cảm ứng:** không kiểu `:hover` nào ngoài `@media (hover: hover)`; nút đổi màu khi đang nhấn (`:active`). `trinh-duyet.mjs` nhóm 7 thử bằng trình duyệt giả màn cảm ứng.
- **Không chỉ dựa vào màu:** mục điều hướng đang mở và thứ tiếng đang xem có gạch dưới và đổi độ đậm; ô giờ đang chọn có dấu ✓; lỗi luôn có câu chữ.
- **Tương phản:** bảng ở mục 2. Không chữ thường màu đỏ hay `#555555` trên nền đen.

---

## 7. Manifest tài sản

Trạng thái: **gốc** = path tách nguyên từ PDF Brand Guidelines 21/10/2026 (`cong-cu/thuong-hieu/tach-logo.mjs`); **dựng lại** = dựng bằng script từ tài sản gốc; **minh họa** = ảnh tạo bằng AI, luôn ghi "Ảnh minh họa" (trang Thực đơn: một dòng chung cho cả trang, xem dưới); **cần chụp** = đang là khung đồ họa, chờ ảnh chụp thật.

### Thương hiệu — `public/thuong-hieu/`, `public/bieu-tuong.svg`, `public/favicon.ico`

Bộ logo 21/10/2026 thay toàn bộ tài sản của PDF nhận diện cũ (logo cũ, đầu bò cũ, hương thảo, vân mỡ, steak, tem tròn, chữ lặp — xóa ở PR "Đổi nhận diện website", Khánh quyết 26/10/2026). Mỗi SVG chỉ có `#BD0000`, `#000000`, `#FFFFFF` (`crm/test/test-cong-khai-giao-dien.mjs` nhóm 3 kiểm tập file và màu từng bản).

| Tài sản | Nguồn | Vị trí dùng | viewBox / cỡ | Trạng thái | Định dạng | Điều kiện thay |
|---|---|---|---|---|---|---|
| `logo-ngang-do.svg` | Guideline trang 5, logo chính; màu theo trang 4 (đỏ, đầu bò trắng) | Thẻ "Đọc nhãn khay" (rộng 160px) | 579 × 131 (hình 578,148 × 130,406) | gốc | SVG | Designer gửi PDF mới → chạy lại `tach-logo.mjs` |
| `logo-ngang-den.svg` | Như trên, bản đen (đầu bò trắng) | Phiếu đặt hàng in và mọi trang in của kho (`InDau.astro`) | như trên | gốc | SVG | Như trên |
| `logo-ngang-trang.svg` | Như trên, bản trắng (đầu bò khoét lộ nền) | Chân trang (dải đen) | như trên | gốc | SVG | Như trên |
| `chu-beeftown-do.svg`, `chu-beeftown-den.svg` | Guideline trang 5, logo phụ (chữ BEEFTOWN) | `chu-beeftown-do`: đầu trang công khai (148px, 176px từ 1080px; từ 07/12/2026); `chu-beeftown-den`: ấn phẩm | 430 × 61 (hình 429,191 × 60,52) | gốc | SVG | Như trên |
| `chu-beeftown-trang.svg` | Như trên, bản trắng | Đầu trang `/noi-bo` (đầu trang công khai tới 07/12/2026) | như trên | gốc | SVG | Như trên |
| `dau-bo-do.svg`, `dau-bo-den.svg` | Guideline trang 5, brandmark (ô bo góc, đầu bò trắng) | `dau-bo-do`: đầu trang công khai dưới 400px (48px, từ 07/12/2026), nguồn của `bieu-tuong.svg`; cả hai: ấn phẩm nhỏ | 177 × 169 (hình 176,809 × 168,371) | gốc | SVG | Như trên |
| `dau-bo-trang.svg` | Như trên, bản trắng (đầu bò khoét) | Đầu trang kho (đầu trang công khai dưới 360px tới 07/12/2026) | như trên | gốc | SVG | Như trên |
| `net-dau-bo.svg` | Guideline trang 1, riêng đầu bò (trắng) | Chỉ để dựng biểu tượng app (nền đỏ tràn) | 369 × 438 (hình 368,975 × 437,709) | gốc | SVG | Như trên |
| `bieu-tuong.svg` (`public/`) | `dau-bo-do.svg` giữa ô 64 × 64 | Tab trình duyệt — trang công khai, `/noi-bo` và kho dùng chung | 64 × 64 | dựng lại | SVG | Chạy lại `tao-bieu-tuong.py` |
| `favicon.ico` (`public/`) | Dựng từ `bieu-tuong.svg` | Trình duyệt cũ, Google | 16 / 32 / 48 | dựng lại | ICO | Như trên |
| `bieu-tuong-180.png` | `net-dau-bo.svg` trắng cao 66 % cạnh trên nền đỏ phủ kín | Biểu tượng màn hình chính iPhone (trang công khai; bản cùng tên trong `public/kho/` cho app kho) | 180 × 180 | dựng lại | PNG | Như trên |
| `chia-se-1200x630.png` | `logo-ngang-trang.svg` rộng 480px giữa nền đỏ phẳng (cách dùng "trắng trên đỏ" của guideline trang 4) | Ảnh chia sẻ link dự phòng (`og:image`) | 1200 × 630 | dựng lại — không ảnh chụp, không ngày, không giá; Khánh xem lại | PNG | Ảnh chụp thật đã duyệt → công bố khóa `anh_chia_se` (nguồn `anh_that`) trong `/noi-bo`; ảnh đó được ưu tiên, file dự phòng giữ lại |

Biểu tượng app kho (`public/kho/bieu-tuong-{180,192,512,maskable-512}.png`) cũng dựng từ bộ này: `web/KHO.md`, mục 4.

### Ảnh minh họa — `public/anh/` (cấu hình: `cong-cu/anh/danh-sach.json`)

Các ảnh dưới đây do **ChatGPT tạo ngày 11/10/2026** (bảy ảnh lúc đầu; `sot-cham` bỏ ngày 07/12/2026 cùng trang Thực đơn cũ), gọi qua Codex CLI bằng gói Plus của Khánh; ảnh mẫu đưa cho ChatGPT là ảnh minh họa trong Brand Guideline (bàn gỗ sáng, bát đĩa màu kem, ghế đỏ, vỉ gas viền thép). File PNG gốc nằm **ngoài repo**, trên máy Khánh (thư mục `Beeftown_Web_Redesign_2026-10-11/03_Anh-ChatGPT`). Bộ ảnh tạo ngày 06/10/2026 bằng công cụ khác không còn dùng. Ràng buộc khi tạo: không than hay củi, không chữ, không logo, không mặt người, không khay skin-pack.

**Khánh quyết ngày 11/10/2026:** đưa ảnh AI lên trang, mỗi ảnh có nhãn "Ảnh minh họa"; **bàn tay người thì được, mặt người thì không**; dùng cả hai ảnh bữa ăn có kim chi và món phụ (`mon-an-chia-se`, `bua-an-cung-ban`) — đó là hình minh họa, câu chữ và alt của trang vẫn không kể tên, không hứa món phụ nào.

| Id | Ảnh | Vị trí dùng | Khung màn rộng – điện thoại (bề rộng đã dựng) | Trạng thái | Điều kiện thay |
|---|---|---|---|---|---|
| `hero-vi-gas` | Bàn tay cầm kẹp đặt lát bò lên vỉ gas tròn viền thép; đĩa bò sống, chén sốt, rau. Bản ngang và bản dọc là hai ảnh của **cùng một cảnh** (vỉ lưới thép, bàn tay từ bên trái; bản dọc tạo lại từ bản ngang làm ảnh mẫu) | **Dự phòng từ 07/12/2026** (màn đầu trang chủ dùng ảnh thật `dau-trang-cat-bo`; file đã dựng bị xóa, alt giữ trong `anh.ts`). Trước đó: màn đầu trang chủ, tải ngay | 4:3 cắt từ bản ngang 16:9 (640 / 960 / 1254) – 4:5 (480 / 720 / 1121) | minh họa | Ảnh chụp hero thật (brief mục 8, cảnh 1) |
| `bo-van-mo-can` | Một miếng bò sống dày có vân mỡ, trên giấy lót màu kem | **Dự phòng từ 07/12/2026** (dải Quầy chọn bò rời trang chủ; file đã dựng bị xóa, alt giữ trong `anh.ts`) | 4:5 (480 / 800 / 1121) – 1:1 (480 / 800 / 1122) | minh họa | Ảnh cận cảnh phần cắt thật tại quầy |
| `bo-cat-lat` | Lát bò sống xếp trên đĩa sứ kem, cạnh chiếc kẹp | **Dự phòng từ 07/12/2026** — Bò tại quầy không còn ảnh; file đã dựng bị xóa (mục `du_phong`, alt giữ trong `anh.ts`) | — | minh họa, chưa dùng | — |
| `mon-an-chia-se` | Đĩa bò nướng cắt lát giữa bàn, quanh là salad, cơm, canh, kim chi, các chén món phụ; không có người | **Dự phòng từ 08/12/2026** (khối Cả bữa đổi sang sáu ô món; file đã dựng bị xóa, alt giữ trong `anh.ts`) | 3:2 – 4:3 (480 / 800 / 1200) | minh họa | Ảnh bàn ăn thật với món đã chốt (mục 8, cảnh 3 – 4) |
| `bua-an-cung-ban` | Nhiều bàn tay cùng gắp bò trên vỉ gas tròn giữa bàn; cơm, rau, món phụ, ba ly nước; không thấy mặt ai | **Dự phòng từ 07/12/2026** (dải Đi cùng nhóm rời trang chủ; file đã dựng bị xóa, alt giữ trong `anh.ts`) | 3:2 – 4:3 (480 / 800 / 1200) | minh họa | Ảnh người cùng ăn thật, có giấy đồng ý (mục 8, cảnh 4) |
| `bo-xeo-vi` | Lát bò đang chín trên vỉ gas tròn, có làn hơi | **Dự phòng — chưa đặt ở trang nào, chưa dựng cỡ** (mục `du_phong` của `danh-sach.json`; alt đã viết sẵn trong `anh.ts`) | — | minh họa, chưa dùng | — |

**Ảnh tạm — quầy và Mua thịt về** (4 ảnh, ChatGPT tạo ngày **10/11/2026** qua cầu nối Codex chạy trong phiên Claude Code trên cloud, Khánh đăng nhập tài khoản ChatGPT bằng mã thiết bị; ảnh mẫu phong cách là `bo-cat-lat`; PNG gốc nằm **ngoài repo**). **Khánh quyết 10/11/2026**, ba ngày trước khai trương: quầy và ảnh sản phẩm Mua thịt về dùng ảnh AI tạm, có nhãn "Ảnh minh họa", tới khi có ảnh chụp thật; **lối vào và thang máy vẫn là khung đồ họa** — ảnh AI vẽ một cánh cửa, một thang máy không giống thật thì khách đi tìm dễ lạc. Ràng buộc khi tạo: vân mỡ vừa phải như bò Úc nuôi hạt (luật "vân mỡ không đẹp hơn thịt quán bán"), nhãn khay để trắng (không chữ, không giá), không người, không chữ, không logo, không than / lửa / khói. Từ 07/12/2026 cả bốn là **ảnh dự phòng**: không trang nào dùng, file đã dựng đã xóa, alt giữ trong `anh.ts`.

| Id | Ảnh | Vị trí dùng | Khung (bề rộng đã dựng) | Điều kiện thay |
|---|---|---|---|---|
| `quay-chon-bo` | Tủ kính mát bày các phần bò đóng skin-pack trên khay đen phẳng, mỗi khay một nhãn trắng. Bản bốn (11/11/2026): sửa từ bản ba cùng bố cục, chỉ đổi cách đóng gói thành skin-pack thật. Bản ba (11/11/2026): sửa từ bản hai cùng bố cục, chỉ đổi khay nhựa trong thành khay đen như khay thật của quán. Bản hai: sửa từ bản một, chỉ hạ vân mỡ (bản một vân mỡ dày kiểu wagyu, đã bỏ) | **Dự phòng từ 07/12/2026** (màn đầu trang chủ dùng ảnh thật `dau-trang-cat-bo`; bước 3 trang Đến Beeftown chỉ còn chữ tới 12/12/2026, rồi dùng ảnh tủ thịt thật `quay-tu-thit`; file đã dựng bị xóa, alt giữ trong `anh.ts`). Trước đó: màn đầu trang chủ, ảnh "1 · Chọn khay tại quầy" từ 600px (`KhoiMoDau`, Khánh cho ngày 12/11/2026) và bước 3 trang Đến Beeftown | 4:3 (480 / 800) | Ảnh quầy thật (mục 8, cảnh 2) |
| `mua-thit-mat` | Một miếng bò sống kiểu ribeye đóng skin-pack trên khay đen phẳng, cạnh khăn vải kem (bản hai, 11/11/2026: đổi sang skin-pack thật) | Dự phòng từ 07/12/2026 (trước đó: thẻ sản phẩm thịt mát) — không dựng cỡ | 4:3 (400 / 800) – 1:1 (200 / 320) | Ảnh khay thật của từng sản phẩm |
| `mua-thit-dong-lanh` | Những cuộn bò thái mỏng đông lạnh đóng skin-pack trên khay đen phẳng, màng phủ chút sương giá (bản hai, 11/11/2026: túi hút chân không đổi sang skin-pack) | Dự phòng từ 07/12/2026 (trước đó: thẻ sản phẩm đông lạnh) — không dựng cỡ | 4:3 (400 / 800) – 1:1 (200 / 320) | Như trên |
| `mua-kim-chi` | Kim chi cải thảo trong hộp nhựa trong, nắp đặt bên cạnh, đĩa nhỏ và đôi đũa inox | Dự phòng từ 07/12/2026 (trước đó: thẻ kim chi) — không dựng cỡ | 4:3 (400 / 800) – 1:1 (200 / 320) | Ảnh hộp kim chi thật của quán |

Ảnh sản phẩm tả **chung loại hàng**, không phải đúng phần thịt của sản phẩm (Ribeye, Ba chỉ… dùng chung một ảnh theo loại). Alt của `mua-kim-chi` gọi tên kim chi — đó là chính hàng khách đặt, không phải món phụ trang hứa (`test-cong-khai-anh.mjs` miễn riêng ảnh này khỏi luật "không kể tên món phụ"). **Quán đóng thịt bằng skin-pack trên khay đen** (Khánh xác nhận 11/11/2026): khay đen phẳng, màng trong ôm sát miếng thịt và dán xuống mặt khay — không khay thành cao phủ màng, không túi. Ba ảnh có thịt (quầy, thịt mát, thịt đông lạnh) đều vẽ như vậy; ảnh AI nào có thịt đóng gói sau này cũng vậy. **Điểm cần người xem lại bằng mắt:** cuộn bò đông lạnh có giống hàng quán bán không, và vân mỡ ở ảnh quầy bản bốn (rõ hơn bản ba một chút — so cạnh nhau vẫn là bò nuôi hạt vân vừa, không phải kiểu wagyu của bản một) có đẹp hơn thịt quán bán không (Sang xem).

**Ảnh món của trang Thực đơn — ảnh của quán và ảnh ChatGPT vẽ** (24 ảnh, từ 07/12/2026; ngày 12/12/2026 15 ảnh thay bằng ảnh của quán, 9 ảnh còn lại ChatGPT vẽ thay ảnh menu; file gốc nằm **ngoài repo**). Khánh 07/12/2026: "Lấy các ảnh trong menu đi", "Có thể ưu tiên ảnh thật nếu có angle tốt". Bảng chọn ảnh theo món là `Claude outputs/UI_Beeftown_2026-12-07/2c_AnhMenu` (không trong repo).

- 14 ảnh **quán chụp ngày 11/12/2026** (thư viện ảnh của quán trên Google Drive, `Beeftown_Footage/03_MonAn/2026-12-11_*`; cắt vuông 1600 px, không mặt người; Khánh 12/12/2026: "Bạn bắt đầu replace các ảnh trong thư viện vào nhé"): ảnh thật, `minhHoa: false`. F04 và F09 thay ảnh quán chụp ngày 24/10/2026 (cách bày món đã đổi). F27 canh đậu phụ mala thêm sau lời "ChatGPT vẽ món thiếu": thư viện có ảnh chụp từ trên xuống của món (thư viện ghi tên này), nên dùng ảnh thật thay vì vẽ.
- 1 ảnh **cắt từ video quán quay món** (F29 Bánh gạo phô mai: khung hình của `Beeftown_Footage/03_MonAn/2026-10-24_BanhGaoPhoMai_Clip03.mp4`, bánh đã rắc bột, rưới sốt; vuông 1080 px, không tay, không mặt người; Khánh 12/12/2026: "Có video thì cắt"): ảnh thật, `minhHoa: false`.
- 9 ảnh **ChatGPT vẽ** ngày 12/12/2026 (Khánh: "ChatGPT vẽ món thiếu"; cầu nối Codex): món và chén bát theo ảnh món trong menu in 26/11/2026 (S02 rau cuốn: menu QR), góc chụp từ trên xuống, bàn gỗ sáng và ánh sáng theo ảnh quán chụp, để cả trang đồng bộ; vuông 1024 px. Là ảnh AI nên luôn là **ảnh minh họa** (`minhHoa: true`): trang có dòng chung «Ảnh món là ảnh minh họa.». Có ảnh chụp thật của món thì thay file gốc.
- **Cân màu đồng bộ** (12/12/2026): 15 ảnh của quán được cân màu bằng code theo màu bàn gỗ chung của cả bộ (chỉ nhân hệ số màu cho cả ảnh, không vẽ lại chi tiết nào); ảnh ChatGPT vẽ cân cùng cách. Bản chưa cân giữ trong thư mục `goc/_chua_chinh_mau`.
- Mỗi ảnh một khung **1x1** (160 / 480 / 800), dùng cho cả ô lưới, hàng Bộ sốt và tấm chi tiết (tấm cắt 4:3 ở giữa). Không tách nền, không dải đáy.
- **Alt là tên món** theo ngôn ngữ của trang (trang đưa tên món của database vào `<Anh alt>`) — không tả thêm. Alt trong `DANH_MUC_ANH` là tên món lúc dựng, dùng khi ảnh hiện ở nơi khác.
- Đồ uống **không có ảnh**. Ảnh cuốn menu bản sáng (26 id `mon-…`, `uong-…`) và `sot-cham` đã xóa khỏi `IdAnh`, `DANH_MUC_ANH`, `danh-sach.json`, `anh-tao-san.ts`, `public/anh/` và các danh sách chép tay của kiểm thử.

| Mã | Id | Nguồn |
|---|---|---|
| F03, F01, F24 | `mon-menu-tartare`, `mon-menu-caesar`, `mon-menu-salad-bo` | **ảnh quán chụp** |
| F04 | `mon-menu-com-trung-ca` | **ảnh quán chụp** |
| F19 | `mon-menu-com-tron-bo-song` | ChatGPT vẽ (ảnh trong thư viện không thấy cơm, có người; thịt bò vẽ theo ảnh đó) |
| F05, F06 | `mon-menu-com-tron-han`, `mon-menu-com-chien` | **ảnh quán chụp** |
| F25 | `mon-menu-mi-y-bulgogi` | **ảnh quán chụp** |
| F26 | `mon-menu-mi-y-tom` | ChatGPT vẽ |
| F09 | `mon-menu-mi-y-bo-bam` | **ảnh quán chụp** |
| F10, F11 | `mon-menu-mien-xao`, `mon-menu-mi-lanh` | **ảnh quán chụp** |
| F12, F13 | `mon-menu-canh-kimchi`, `mon-menu-canh-tuong-dau` | **ảnh quán chụp** |
| F27 | `mon-menu-canh-mala` | **ảnh quán chụp** |
| F28 | `mon-menu-khoai-tay` | **ảnh quán chụp** |
| F30 | `mon-menu-kem` | ChatGPT vẽ |
| F29 | `mon-menu-banh-gao` | **khung hình cắt từ video quán quay món** |
| S02 | `mon-menu-rau-cuon` | ChatGPT vẽ (theo ảnh menu QR) |
| S03, S04, S05, S06, S07 | `mon-menu-sot-pho-mai`, `mon-menu-sot-tare`, `mon-menu-sot-ssamjang`, `mon-menu-dau-ot`, `mon-menu-kimchi` | ChatGPT vẽ |

Bảng mã món → ảnh là `ANH_CUA_MON` (`src/lib/anh.ts`); ảnh chỉ hiện khi món đã công bố; món mới không có trong bảng thì ô chỉ có chữ.

**Ảnh không còn khớp hẳn món** (`ANH_KHONG_KHOP_MON`, trang chủ không dùng): từ lần đổi tên món 30/11/2026 có bốn ảnh menu như thế; ngày 12/12/2026 cả bốn có ảnh mới đúng món (Khoai tây chiên kimchi bò, Canh đậu phụ mala: ảnh quán chụp; Bánh gạo phô mai: khung hình video; Kem: ChatGPT vẽ theo mô tả món), nên danh sách trống. Món đổi tên mà ảnh chưa kịp đổi thì thêm id vào đây.

**Dòng ảnh minh họa thay nhãn trên ảnh — chỉ trang Thực đơn (Khánh 07/12/2026).** Khánh xem bản mẫu: "Hướng A nhưng các nút hạn chế AI một xíu nhé, với đừng note hình minh họa hay gì"; "Rồi nguồn ảnh không cần note đâu". Từ đó: ảnh món của trang Thực đơn **không có nhãn "Ảnh minh họa" trên ảnh**; trang in **đúng một** dòng «Ảnh món là ảnh minh họa.» (en "Dish photos are for illustration.", ko "요리 사진은 연출 이미지예요."; câu Việt là bản A của `ghi-chu-anh-minh-hoa`, lời văn giao diện vòng 4) ngay sau nhóm cuối có ảnh, chỉ khi ít nhất một ảnh món đang hiện là ảnh minh họa; không ảnh món nào hiện, hay chỉ có ảnh quán chụp (`minhHoa: false`: F04 Cơm trứng cá phô mai, F09 Mì Ý bò bằm từ 24/10/2026; 13 món từ 12/12/2026), thì không có dòng (`nhomGhiAnhMinhHoa` trong `src/lib/anh.ts`). Không khối nguồn ảnh. **Mọi trang khác giữ nhãn trên từng ảnh minh họa như cũ.** Cơ chế: `TrangThucDon` / `ThucDonO` truyền `nhanChung` cho `<Anh>` (chỉ hai chỗ đó — `crm/test/test-cong-khai-anh.mjs` nhóm 3 khóa danh sách); kiểm thử: `test-cong-khai-anh.mjs` nhóm 7 (kể cả `nhomGhiAnhMinhHoa` với ba đầu vào: không ảnh, chỉ F04 + F09, có ảnh minh họa), `thu-day-du.mjs` nhóm 11 (dòng có ở vi / en / ko khi có ảnh, không có khi không ảnh, không bao giờ hai), `do-giao-dien.mjs` (phép đo `anh` và `thucDon`). Khánh xác nhận dòng này ngày 07/12/2026 (khoảng 18:20), trả lời câu hỏi chỉ để một dòng chữ nhỏ dưới mục Bộ sốt: "Giữ một dòng nhỏ (Khuyến nghị)".

Mọi file AVIF + WebP ≤ 300 KB, cả thư mục ≤ 8 MB (8.388.608 byte — trần của `tao-co-anh.py`, không nâng).

**Ngân sách ảnh** (đo 12/12/2026, sau khi thay 15 ảnh món và năm ảnh khay bằng ảnh của quán, 9 ảnh món bằng ảnh ChatGPT vẽ, thêm ảnh tủ thịt `quay-tu-thit`): `public/anh/` **5.437.423 byte, 208 file** — còn trống 2.951.185 byte. Đo 08/12/2026 (sau trang chủ hướng A cả hai phần, trang Thực đơn mới, Mua thịt về hướng A và trang Đến Beeftown mới): 4.861.406 byte, 198 file. Trang chủ hướng A phần 1 thôi dựng `hero-vi-gas`, `bo-van-mo-can`, `bua-an-cung-ban` (36 file, 2.403.755 byte) và dựng ảnh bếp thật `dau-trang-cat-bo` (12 file, 338.378 byte). Đo trước đó: 08/12/2026 trước khi gộp trang chủ hướng A 7.455.330 byte, 226 file; 07/12/2026 sau khi đổi ảnh món 7.864.704 byte, 250 file (trước nữa: 8.111.299 byte, 310 file); 13/10/2026 6.722.661 byte (252 file); 11/11/2026 sau bốn ảnh tạm 7.278.268 byte (280 file). Ba ảnh tạm `mua-…` thôi dựng cỡ từ 07/12/2026 (24 file, 409.374 byte — thẻ Mua thịt về dùng ảnh chụp thật hay khung trống); `quay-chon-bo` cũng thôi dựng (Đến Beeftown bước 3 chỉ còn chữ tới 12/12/2026, rồi dùng ảnh thật `quay-tu-thit`). Ảnh nào đã dựng thì phải có chỗ dùng, chỗ nào dùng thì phải đã dựng (`crm/test/test-cong-khai-anh.mjs` nhóm 3) — không để file ảnh chết trong repo.

Ảnh AI **không bao giờ** dùng cho không gian quán, lối vào, thang máy hay mặt người — những chỗ đó là khung đồ họa cho tới khi có ảnh chụp thật. Quầy và khay: chỉ các ảnh tạm ở trên (Khánh quyết 10/11/2026), đúng chỗ của chúng (từ 07/12/2026 cả bốn không đặt ở đâu) — không thêm chỗ nào khác. Không dùng ảnh AI cho quảng cáo và thực đơn in (`../THUONG-HIEU.md` mục 2).

**Điểm cần người xem lại bằng mắt** (ghi lúc đưa ảnh lên, 11/10/2026): miếng bò của `bo-van-mo-can` có vân mỡ khá dày — cần Sang xem có đúng với thịt quán bán không (guideline: ảnh không được có vân mỡ đẹp hơn thịt quán bán); `bua-an-cung-ban` có ba ly nước màu vàng nhạt, người xem có thể hiểu là bia; `hero-vi-gas` vẽ vỉ lưới thép ở cả hai bản — nếu vỉ thật của quán là loại khác thì tạo lại cả hai; `mon-an-chia-se` và `bua-an-cung-ban` bày nhiều món phụ hơn điều trang hứa; `bo-van-mo-can` đứng ở chỗ của khung vẽ khay trong khối "Nhìn tận mắt, chọn tận tay" ở trang chủ — ảnh không vẽ khay hay quầy và có nhãn "Ảnh minh họa", nhưng khách có thể hiểu thịt ở quán bày trên giấy lót chứ không đóng khay: Khánh xem và quyết giữ ảnh hay trả lại khung vẽ khay (`bo-cat-lat` ở trang Thực đơn đã bỏ 07/12/2026).

### Ảnh các phần thịt — trang `/phan-thit-bo` (năm ảnh khay chụp tại quán; hai ảnh chụp thật của người khác)

**Khánh quyết 23/11/2026:** trang Các phần thịt bò (`/phan-thit-bo`, `/en/beef-cuts`, `/ko/beef-cuts` — `components/TrangPhanBo.astro`, chữ ở `src/lib/phan-bo.ts`) dùng **ảnh chụp thật**, **không gắn nhãn "Ảnh minh họa"** (nhãn đó dành cho ảnh AI, đầu file `src/lib/anh.ts`). **Từ 12/12/2026** năm phần thịt dùng ảnh khay của chính quán (thư viện ảnh của quán trên Google Drive, `Beeftown_Footage/01_ThitBo`, chụp 07/12 và 09/12/2026, cắt 4:3 1600 × 1200, không mặt người), thay bốn ảnh lấy từ web và ô chờ của lõi vai bò nguyên gân. Tem cân của quán thấy được trong ảnh: tên phần thịt, ngày, logo giữ rõ, **số tiền (đơn giá, thành tiền) đã làm mờ** vì trang không công bố giá bò tại quầy (mục 8, cảnh 2: "ảnh có số tiền là công bố giá"); bản chưa làm mờ nằm cạnh file gốc. Ảnh diềm thăn bò chỉnh bằng AI (CC BY 2.0, Khánh duyệt 23/11/2026) không còn dùng. Còn hai ảnh lấy từ web, giấy phép cho dùng lại, không đòi ghi tên: lõi vai bò (flat iron) và LA Galbi (gói Mua thịt về) — **ngoại lệ có chủ đích** của luật "ảnh kho không lên trang" (`src/lib/chuoi-cam.js` vẫn chặn chữ unsplash / pexels / shutterstock: tên trang ảnh không được in lên trang). Khối nguồn ảnh cuối trang bỏ ngày 12/12/2026 (Khánh 07/12/2026: "Rồi nguồn ảnh không cần note đâu").

| Id | Phần thịt | Nguồn | Khung (bề rộng đã dựng) |
|---|---|---|---|
| `phan-bo-dau-than-ngoai` | Đầu thăn ngoại | **ảnh quán chụp** 05/12/2026: một lát dày trong khay đen, tem cân ở góc | 4:3 (400 / 640) |
| `phan-bo-de-suon` | Dẻ sườn bò | **ảnh quán chụp** 05/12/2026: khay nhìn từ trên xuống, tem cân ở góc | 4:3 (400 / 640) |
| `phan-bo-diem-than` | Diềm thăn bò | **ảnh quán chụp** 09/12/2026: một khay nắn thẳng từ ảnh chụp chéo trong bếp, tem nhỏ (mờ cả cột giá) | 4:3 (400 / 640) |
| `phan-bo-nac-vai` | Nạc vai bò | **ảnh quán chụp** 07/12/2026: khay nhìn từ trên xuống, tem cân ở góc | 4:3 (400 / 640) |
| `phan-bo-loi-vai` | Lõi vai bò (flat iron, đã lọc gân giữa) | BlackRiv · giấy phép cho dùng lại | 4:3 (400 / 640) |
| `phan-bo-loi-vai-nguyen-gan` | Lõi vai bò nguyên gân (oyster blade, thêm 04/12/2026) | **ảnh quán chụp** 05/12/2026: ba miếng lớn trong khay (tới 12/12/2026: khung chờ `KhungAnh loai="khay"`) | 4:3 (400 / 640) |
| `phan-bo-la-galbi` | LA Galbi (gói Mua thịt về) | 홍대앞고깃집 · giấy phép cho dùng lại | 4:3 (400 / 640) |

Nguồn từng ảnh, kiểm giấy phép, cách dựng lại: `cong-cu/anh/NGUON-ANH-PHAN-BO.md`. Hình con bò nhỏ ở dòng "Nằm ở đâu" (SVG CC0 của krypt, openclipart 169325) đã bỏ ngày 07/12/2026 theo bản mẫu A4 — vị trí của từng phần giờ chỉ nằm trong chữ. Năm ảnh đợt đầu dùng khoảng 468 KB của `public/anh/` (7.746.918 byte), hai ảnh gói mua về (LA Galbi, ba chỉ bò) thêm khoảng 177 KB: đo lại 23/11/2026 là **7.923.813 byte, 308 file — còn trống 464.795 byte (≈ 0,44 MB)**, phần dành cho ảnh chụp thật tại quán nay nhỏ đi tương ứng. Các ảnh đã thay (kể cả ảnh diềm thăn chỉnh bằng AI) ghi ở mục lịch sử của NGUON-ANH-PHAN-BO.md.

**Điểm cần người xem lại bằng mắt:** ảnh lõi vai bò (flat iron) là ảnh khối thịt trên nền be của nhà bán, không phải khay hay quầy; ảnh LA Galbi là ảnh của một nhà hàng Hàn (khay đen, có nấm, củ cải, rau kèm). **Ảnh LA Galbi không thấy rõ các mặt cắt xương tròn của kiểu flanken** (GPT nhận xét 23/11/2026) — nên alt chỉ tả thứ nhìn thấy, không gọi tên phần thịt. Ảnh và mục ba chỉ bò bỏ ngày 04/12/2026 (quán không còn bán); muốn khớp hơn thì thay bằng ảnh khay thật của quán (lõi vai bò flat iron và LA Galbi chưa có ảnh trong thư viện ảnh của quán ngày 12/12/2026). Có ảnh chụp thật tại Beeftown thì thay (đổi nguồn của id trong `danh-sach.json`, chạy `tao-co-anh.py`).

### Ảnh chụp thật tại Beeftown

Ảnh chụp của chính quán — **không nhãn "Ảnh minh họa"** (`minhHoa: false`), alt tả thứ nhìn thấy và được gọi tên Beeftown, nhưng **không ghi số tầng** (dòng chữ pháp lý nhỏ trên biển ghi tầng khác với "tầng 3" của mọi chữ công khai — chữ công khai giữ nguyên). File gốc nằm **ngoài repo**.

| Id | Ảnh | Chỗ dùng | Khung (bề rộng) | Nguồn |
|---|---|---|---|---|
| `dau-trang-cat-bo` | Cận cảnh tay đeo găng cầm dao cắt lát khối bò tươi có vân mỡ trên thớt đỏ; không mặt người, không chữ | Màn đầu trang chủ (`KhoiMoDau`), ảnh tải ngay duy nhất của trang (07/12/2026, hướng A) | 5:2 (480 / 800 / 1200) dưới 900px – 4:5 (480 / 720 / 1000) từ 900px, cắt giữa | Ảnh chụp thật trong bếp Beeftown, bếp gửi qua Zalo tháng 11/2026 (T10, 1500 × 2000; file gốc ngoài repo, bản dựng không mang dữ liệu vị trí hay máy chụp) |
| `mat-tien` | Mặt tiền tòa nhà 63 Hồ Tùng Mậu nhìn từ dưới đường: biển đỏ Beeftown trên cùng, biển các quán khác ở giữa, GS25 ở tầng trệt; không người, không món | Đến Beeftown, khối "Địa chỉ và lối lên" (`LenTang3` với `anhMatTien`), ngay cạnh câu "Lối vào riêng ngay cạnh GS25…" — thay hình vẽ "3 + thang máy"; rộng tối đa 420px (điện thoại 360px). Trang chủ vẫn giữ hình vẽ | 4:5 (400 / 640 / 960), cắt giữa ảnh gốc 3:4, ≈ 0,29 MB cả bộ | Ảnh chụp thật ngày 01/12/2026 (`Claude outputs/Anh_mat_tien_2026-12-01/beeftown-mat-tien-63-ho-tung-mau-loi-vao-canh-gs25.jpg`, 1500 × 2000 — chép thành `mat-tien-3x4.jpg` trước khi chạy `tao-co-anh.py`) |
| `tu-ben-kia-duong` | Số 63 Hồ Tùng Mậu nhìn từ bên kia đường: biển đỏ Beeftown trên cùng, GS25 ở tầng trệt; đã cắt bỏ băng rôn cho thuê và màn hình có số điện thoại của nơi khác | Đến Beeftown, bước 1 | 4:3 (400 / 640 / 960), cắt 1288 × 966 từ ảnh gốc | Ảnh chụp thật ngày 01/12/2026 (ảnh `MT03` đã chọn trong `2_AnhThat/chon/`) — chép phần cắt thành `tu-ben-kia-duong-4x3.jpg` |
| `bien-hieu` | Hai tầng trên cùng nhìn từ dưới đường: biển đỏ Beeftown và biển "Nhà hàng bò nướng"; không thấy GS25 | Đến Beeftown, bước 2 | 4:3 (400 / 640 / 960), cả ảnh 2000 × 1500 | Ảnh chụp thật ngày 01/12/2026 (ảnh `MT02` đã chọn trong `2_AnhThat/chon/`) — chép thành `bien-hieu-4x3.jpg` |
| `quay-tu-thit` | Hai tủ mát cửa kính đặt sát bức tường gạch, các ngăn xếp khay thịt bò đóng skin-pack; không người; tem trên khay quá nhỏ để đọc số tiền ở mọi cỡ đã dựng | Đến Beeftown, bước 3 (từ 600px thẻ bước 3 chiếm cả hàng: ảnh trái, chữ phải; từ 900px về một cột như hai bước kia) | 4:3 (400 / 640 / 960) | Ảnh chụp thật ngày 07/12/2026 (thư viện ảnh của quán trên Google Drive, `Beeftown_Footage/01_ThitBo/2026-12-07_TuThit_Anh01`) — cắt 4:3, chép thành `quay-tu-thit-4x3.jpg` |

Ngân sách sau ảnh này (đo 01/12/2026): `public/anh/` 314 file, 7,84 MB (trần 8 MB, `tao-co-anh.py`). Chỗ còn lại lúc đó (≈ 0,16 MB) không đủ cho bộ ảnh lối vào, thang máy, quầy thật; ảnh món đã thu hồi được dọn ngày 07/12/2026 cùng trang Thực đơn mới (số đo mới ở "Ngân sách ảnh" bên trên); có ảnh thật thì xóa thêm ba ảnh tạm còn lại (≈ 0,4 MB).

Ảnh này **chưa** vào JSON-LD `Restaurant.image` / `og:image`: hai chỗ đó dùng ảnh chụp thật chủ công bố trong `/noi-bo` (khóa ảnh chia sẻ, khung ngang 1200 × 630); ảnh mặt tiền dọc, cắt ngang sẽ mất biển Beeftown hoặc GS25.

### Khung ảnh đồ họa — chờ ảnh chụp thật (`KhungAnh.astro`)

| Loại | Vị trí dùng | Tỷ lệ | Trạng thái | Điều kiện thay |
|---|---|---|---|---|
| `loi-vao` | Chỉ còn là hình thay cho `tu-ben-kia-duong` và `bien-hieu` (Đến Beeftown, bước 1 và 2) nếu ảnh chưa dựng cỡ — từ 07/12/2026 không hiện ở trang nào | 4:3 | **vẫn cần chụp** | Ảnh lối vào riêng ngay cạnh GS25 (mục 8, cảnh 6) |
| `thang-may` | Từ 07/12/2026 không chỗ nào dùng | 4:3 | **vẫn cần chụp** | Ảnh thang máy ở lối vào riêng (mục 8, cảnh 6) |
| `quay` | Chỉ còn là hình thay cho `quay-tu-thit` (Đến Beeftown, bước 3) nếu ảnh chưa dựng cỡ — từ 12/12/2026 không hiện ở trang nào | 4:3 | ảnh tủ thịt đã có; ảnh quầy toàn cảnh vẫn cần chụp | Ảnh quầy thật (mục 8, cảnh 2) |
| `khay` | Chỉ còn là hình thay cho `bo-van-mo-can` nếu ảnh chưa dựng cỡ (thẻ Mua thịt về không dùng nó từ 07/12/2026: khung trống riêng của thẻ) — từ 10/11/2026 không hiện ở trang nào | theo khung của ảnh | cần chụp | Ảnh khay skin-pack có nhãn thật — khi có thì đặt cạnh thẻ đọc nhãn khay |
| `ban-nuong` | Chỉ còn là hình thay cho `hero-vi-gas`, `mon-an-chia-se`, `bua-an-cung-ban` và ảnh món nếu ảnh chưa dựng cỡ — hiện không hiện ở trang nào | theo khung của ảnh | cần chụp | Ảnh bàn nướng có người (mục 8, cảnh 4) |

**Đưa một ảnh chụp thật lên trang:** thêm id vào `IdAnh` và `DANH_MUC_ANH` (`src/lib/anh.ts`, `minhHoa: false`, alt đủ vi / en / ko), khai id trong `cong-cu/anh/danh-sach.json`, chạy `tao-co-anh.py`, rồi đổi `<KhungAnh loai="…" />` thành `<Anh id="…" />`. Ảnh thật không có dòng "Ảnh minh họa".

### Dựng lại tài sản

**Thương hiệu** — cần PDF Brand Guidelines 21/10/2026 (thư mục Drive "LOGO BEEFTOWN"; PDF **không vào repo**), poppler (`pdftocairo`), Pillow, và Chromium của Playwright (để đo khung SVG và dựng PNG). Chạy từ `web/`:

```bash
node cong-cu/thuong-hieu/tach-logo.mjs "<BEEFTOWN_Brand_Guidelines.pdf>" public   # 10 SVG vào public/thuong-hieu/: path gốc, chỉ ba mã màu
python3 -I cong-cu/thuong-hieu/tao-bieu-tuong.py public                         # bieu-tuong.svg, favicon, biểu tượng 180/192/512, ảnh chia sẻ
```

`tach-logo.mjs` đọc trang 5 (logo chính, logo phụ, brandmark) và trang 1 (đầu bò), không vẽ lại gì: mọi path là path gốc của PDF, chỉ dời gốc tọa độ và đổi màu tô theo trang 4. Nó dừng khi số path của PDF khác bản 21/10/2026 — designer gửi bản mới thì xem lại từng file rồi mới chép đè. `tao-bieu-tuong.py` chỉ đọc các SVG đã tách (không cần PDF); chạy lại cho cùng kết quả. Xem từng SVG trên một nền nào đó: `node cong-cu/thuong-hieu/ve-svg.mjs <vao.svg> <ra.png> [rộng] [cao] [--nen=#F4F4F4]`.

**Ảnh** — cần Pillow có AVIF (Pillow ≥ 11.3 cài bằng pip):

```bash
python3 -I web/cong-cu/anh/tao-co-anh.py <thư-mục-ChatGPT> <thư-mục-ảnh-menu>       # mọi ảnh (tìm file gốc lần lượt trong các thư mục)
python3 -I web/cong-cu/anh/tao-co-anh.py <thư-mục-ChatGPT> --chi hero-vi-gas        # một ảnh
python3 -I web/cong-cu/anh/tao-co-anh.py <thư-mục-ảnh-menu> --chi 'mon-menu-*'      # một nhóm ảnh (dấu * khớp như tên file)
```

Ảnh gốc ở các thư mục ngoài repo: PNG của ChatGPT (`Beeftown_Web_Redesign_2026-10-11/03_Anh-ChatGPT` trên máy Khánh), 24 ảnh món (thư mục riêng, tên file đúng trường `goc`: 9 ảnh ChatGPT vẽ như `mon-menu-kem.jpg` — 1024 × 1024; 14 ảnh quán chụp như `mon-menu-tartare.jpg` — 1600 × 1600 cắt từ ảnh ngày 11/12/2026; `mon-menu-banh-gao.jpg` — 1080 × 1080 cắt từ khung hình video, cùng thư mục `Claude outputs/Anh_that_web_2026-12-12/goc` với năm ảnh khay và ảnh tủ thịt; nguồn từng ảnh ở `nguon` của `danh-sach.json`), các ảnh tạm, ảnh phần thịt và ảnh mặt tiền. Mẫu `--chi 'mon-menu-*'` không khớp `mon-an-chia-se` (ảnh bữa ăn của đợt ChatGPT); `--chi 'mon-*'` thì khớp cả hai — chạy với đủ thư mục, hoặc liệt kê từng id.

1. Để file ảnh gốc (PNG của công cụ tạo ảnh, ảnh tách nền, hoặc ảnh chụp) trong một thư mục **ngoài repo**, tên đúng trường `goc` của `danh-sach.json` (vd. `hero-vi-gas-16x9.png`). Ghi nguồn, công cụ, ngày tạo vào `nguon` và bản được chọn vào `nguon.da_chon`. Ảnh đã tách nền (kênh trong suốt) thì khai `tach_nen: { le, duoi }` thay cho `fx`, `fy`; một khung cần dải đáy khác (khung gọn 1:1 của ảnh món) khai `tach_nen` riêng trong khung đó, chỉ `le`, `duoi`.
2. Chạy script. Nó chuyển sRGB, bỏ EXIF và mọi siêu dữ liệu, cắt theo tỷ lệ quanh điểm lấy nét (`fx`, `fy`) — ảnh tách nền thì cắt sát phần có hình rồi đặt vào khung trong suốt, chừa dải trống ở đáy cho nhãn —, thu nhỏ (không phóng to), xuất AVIF + WebP (ảnh tách nền giữ kênh trong suốt) vào `public/anh/`, giữ mỗi file ≤ 300 KB (hạ chất lượng dần) và cả thư mục ≤ 8 MB, rồi ghi `src/lib/anh-tao-san.ts`. Chỉ dựng ảnh ở mục `anh`; ảnh ở mục `du_phong` (chưa đặt ở trang nào) không dựng, file cũ của nó bị xóa. In bảng kết quả; lỗi thì thoát mã 1 và không thay file cũ.
3. Mở từng file vừa xuất xem vùng cắt ở từng khung: không cắt mất món chính, không cắt ngang bàn tay; lệch chủ thể thì chỉnh `fx`, `fy` rồi chạy lại (chạy lại bao nhiêu lần cũng cho cùng kết quả).
4. `git status --short` phải thấy `public/anh/*.avif`, `*.webp` và `anh-tao-san.ts`; không có PNG gốc nào.
5. Ảnh mới (id mới): thêm vào `IdAnh`, `DANH_MUC_ANH` (alt vi / en / ko tả đúng thứ nhìn thấy) **và** vào các danh sách chép tay của kiểm thử — `ANH_CHATGPT` / `ANH_MON` / `ANH_THAT`, `ANH_DA_DAT`, `CO_GOC` trong `crm/test/test-cong-khai-anh.mjs`; `ANH_AI` trong `kiem-tra/do-giao-dien.mjs`; `KHUNG_MONG` trong `kiem-tra/trinh-duyet.mjs` (ảnh hiện khi chưa có database). Ảnh của một món: thêm vào `ANH_CUA_MON` (`src/lib/anh.ts`) và bảng `MONG` của `test-cong-khai-anh.mjs` nhóm 7.

---

## 8. Brief chụp ảnh và quay video

Ảnh thật thay dần khung đồ họa và ảnh minh họa. Mỗi ảnh lên trang phải trả lời được: **ai chụp, chụp khi nào** (phép thử nghiệm thu ở `../README.md`).

**Chung cho mọi cảnh**
- Ánh sáng ấm, tự nhiên, một hướng sáng chính; cùng một nhiệt độ màu cho cả bộ để các ảnh nối được với nhau. Không đèn flash gắn máy.
- Vỉ gas thật của quán. **Không than, không củi, không khói giả.**
- Không chữ, logo của hãng khác trong khung; không đồ trang trí mượn từ mockup PDF.
- Người trong ảnh: có giấy đồng ý chụp và đăng. Ảnh có đồ uống có cồn: chỉ người trưởng thành.
- Giao file gốc độ phân giải cao nhất (cạnh dài ≥ 2400px), không gắn chữ, không lọc màu mạnh; kèm tên người chụp và ngày chụp. Tên file ASCII không dấu, gạch nối: `quay-toan-canh-4x3.jpg`.

| # | Cảnh | Khung | Chỗ dùng | Ghi chú |
|---|---|---|---|---|
| 1 | **Hero**: bò có vân trên vỉ gas, một tay gắp đang đặt lát thịt, một góc bàn chia sẻ (chén sốt, rau, đĩa) | 4:3 **và** 4:5 (chụp riêng, hoặc chụp ngang 16:9 đủ rộng để cắt 4:3) | Màn đầu trang chủ | 4:3 (màn rộng): chủ thể ở giữa – trái; góc dưới bên trái yên — nhãn và chú thích nằm ở đó. 4:5 (điện thoại): chủ thể giữa khung, chừa khoảng thở trên và hai mép. Trang không đặt chữ hay logo lên ảnh (tagline là dải đỏ dưới ảnh); bài đăng, bạt thì chừa khoảng chữ riêng |
| 2 | **Quầy và ba bước**: (a) quầy toàn cảnh với khay xếp ngay ngắn; (b) cận khay skin-pack có nhãn thật; (c) tay khách chọn khay, nhân viên chỉ vào nhãn tư vấn; (d) khay bên vỉ gas, cả bàn cùng nướng | 4:5 và 4:3 | Quầy chọn bò; ba bước; Đến Beeftown bước 3 (ảnh tủ thịt `quay-tu-thit` từ 12/12/2026; quầy toàn cảnh vẫn cần) | **Cùng ánh sáng, cùng góc máy** để nối thành hành trình. Nhãn đọc được tên phần cắt và các trường; khi giá chưa được duyệt công bố thì canh nét sao cho số tiền không đọc rõ — ảnh có số tiền là công bố giá |
| 3 | **Món đi cùng và đồ uống** | 1:1 hoặc 4:3, chọn một cho cả bộ | Trang Thực đơn | Dụng cụ, khẩu phần thật của quán; một nền thống nhất (mặt bàn của quán). Tên file theo mã món: `F05-1x1.jpg`, `D09-1x1.jpg`, `S01-4x3.jpg` (mã theo danh mục cuốn bản sáng 11/10/2026: F01–F23 món ăn, D01–D28 đồ uống, S01 Set 4 sốt). Chỉ chụp món đã chốt công thức. Trang đang dùng ảnh minh họa của cuốn (mục 7); ảnh chụp tách nền trên phông trơn thì đặt được thẳng lên nền trắng như hiện nay |
| 4 | **Người cùng ăn**: người trưởng thành đi cùng gia đình, người thân; bạn bè; nhóm đồng nghiệp — đang chia món, nướng, trò chuyện tự nhiên | 4:3, 16:9 | Đi cùng nhóm, Cả bữa | Không dàn dựng cụng ly quá đà; trẻ em không làm trung tâm |
| 5 | **Không gian** | 4:3, 16:9 | Trang chủ, Đến Beeftown | Ống kính gần góc nhìn người đứng — **không** dùng ống siêu rộng làm phòng rộng hơn thực tế |
| 6 | **Đường đến**: số 63 Hồ Tùng Mậu nhìn từ vỉa hè (thấy số nhà); lối vào riêng ngay cạnh GS25; thang máy; cửa tầng 3 | 4:3 (ba khung của trang Đến Beeftown) + 4:5 cho mạng xã hội | Đến Beeftown, bước 1–3 (bước 1 và 2 đang dùng ảnh mặt tiền, biển hiệu) | Chụp **cả ban ngày và ban đêm** (đèn thật lúc mở cửa) |
| 7 | **Video đường lên**: một cảnh liền từ vỉa hè, qua lối vào riêng cạnh GS25, vào thang máy, tới cửa tầng 3 | dọc 9:16, 15–20 giây | Đến Beeftown, mạng xã hội | Có ảnh poster (khung đầu) và phụ đề vi / en / ko; không tự phát tiếng; không tải trước khi khách bấm |
| 8 | **Phim thương hiệu** | 16:9 và 9:16 | Trang chủ (sau này), mạng xã hội | Cận cảnh món, âm thanh xèo trên vỉ, nhạc nhẹ, ít chữ. Âm thanh do khách bật; có poster; không bắt xem trước khi vào thực đơn |

### Beefy

File Beefy hiện có là **collage tham chiếu** — không dùng trên site, không nhúng cả bảng collage, không tạo mascot mới. Muốn dùng cần nhà thiết kế xuất **pose tách nền sạch** (SVG hoặc PNG nền trong, một pose một file), gợi ý ba pose: chào (Hello), ngon (Yummy), cảm ơn (Thank You). Dùng tối đa vài điểm: câu hỏi thường gặp, trạng thái "đã nhận" của Đặt bàn. Beefy là nhân vật minh họa, **không thay brandmark** (ô bo góc + đầu bò, bộ 21/10/2026); **không dùng** wordmark chữ cong và descriptor "Korean BBQ & Family Restaurant" trong collage — descriptor hiện hành là "Beef Specialty Restaurant".

---

## 9. Bộ campaign

| Mẫu | Cỡ | Dùng cho |
|---|---|---|
| OG | 1200 × 630 | Ảnh xem trước khi chia sẻ link (bản dự phòng: `public/thuong-hieu/chia-se-1200x630.png`) |
| Bài đăng | 1080 × 1350 (4:5) | Facebook, Instagram |
| Story | 1080 × 1920 (9:16) | Story, Reels — chừa khoảng 250px trên và dưới cho giao diện ứng dụng |

Nguyên tắc: logo bộ 21/10/2026, đúng bản màu cho nền, chừa một ô đầu bò mỗi phía; không hình trang trí; chữ Montserrat; ấn phẩm chỉ đỏ, đen, trắng (không màu pha). Chữ chỉ gồm tagline "Pick it, grill it, love it!" (logo chính đã in tagline — không gõ lại cạnh logo), descriptor, câu chính, "Tầng 3, 63 Hồ Tùng Mậu". Ảnh AI trong campaign cũng ghi "Ảnh minh họa". **Không ngày, không giá, không ưu đãi, không đếm ngược** khi chưa được công bố; không câu "Thịt chuẩn - Giá thật"; danh sách chữ cấm của web áp dụng nguyên cho campaign.

---

## 10. Bàn giao

### Nội dung cần Khánh xác nhận

| Việc | Hiện trạng trên trang | Khi có |
|---|---|---|
| Giờ mở cửa | Không hiện giờ; JSON-LD không khai giờ | Lưu giờ ở `/noi-bo/cai-dat` — tự bật công tắc `gio_phuc_vu_da_chot` (khung giờ của form đặt bàn và bot Messenger đọc từ đó). Từ 23/11/2026 JSON-LD tự khai `openingHoursSpecification` (hai khung trưa, tối, cả bảy ngày — `src/lib/gio-mo-cua.ts`; từ 07/12/2026 ca trưa tùy chọn: chủ chọn "Không mở ca trưa" thì chỉ khai khung tối — migration 0131) khi công tắc bật VÀ chi nhánh `gio_da_chot`; quán có ngày nghỉ cố định thì chưa có chỗ ghi — xử lý trước khi bật công tắc. Trang công khai chưa có chỗ in giờ — thêm khi giờ đã chốt |
| Ngày khai trương, dòng trạng thái | Không có dòng ngày, không có dòng trạng thái: trang chạy như nhà hàng đang hoạt động (Khánh quyết 23/11/2026, bỏ câu "đang chuẩn bị đón bạn" và câu "Khai trương …" trong mô tả) | Tùy chọn: công bố `ngay_khai_truong` thì màn đầu ghi "Đón bạn từ …" (trước ngày) hoặc "Mở cửa từ …" (từ ngày đó, giờ Việt Nam); công bố `dong_trang_thai` thì in câu đó. Không công bố cũng được |
| Chỗ gửi xe | Không nói | Ghi thông tin thật — thêm vào trang Đến Beeftown |
| Link Google Maps | Không nút "Chỉ đường" | Công bố `google_maps_url` trong `/noi-bo` — mở thử trên điện thoại, ghim đúng lối vào riêng cạnh GS25 ở 63 Hồ Tùng Mậu |
| Tên phường của 63 Hồ Tùng Mậu | Trang, thẻ mô tả và JSON-LD không ghi phường; quận chỉ ghi "Quận 1 cũ" / "former District 1" / "구 1군" (Khánh quyết 23/11/2026) | JSON-LD đã có `addressLocality` "TP.HCM" (thành phố) và `postalCode` "70000" (mã đại diện TP.HCM) từ 30/11/2026. Có giấy xác nhận thì thêm khóa `phuong` vào `DIA_CHI_PHAN` (`src/lib/chu.ts`), ghép phường vào `streetAddress` và đổi `maBuuChinh` sang mã của phường trong `diaChiCoCauTruc()`, **cùng lúc** sửa kiểm thử đang gác việc không ghi phường: `crm/test/test-cong-khai-dia-diem.mjs` nhóm 4, `test-cong-khai-trang-chu.mjs` nhóm 4, luật `PHUONG_QUAN` và bảng câu thử trong `kiem-tra/mau-dia-diem.mjs`, kiểm tra JSON-LD trong `kiem-tra/trinh-duyet.mjs`, địa chỉ thử của `kiem-tra/thu-day-du.mjs` nhóm 7 |
| Chữ của câu chỉ đường | Trang dùng câu Claude đề xuất, ở ba thứ tiếng | Khánh duyệt chữ; đổi thì sửa `loiLen` (`src/lib/chu.ts`) cùng các bản chép tay trong `crm/test/test-cong-khai-dia-diem.mjs`, `test-cong-khai-cau-chu.mjs`, `kiem-tra/trinh-duyet.mjs` |
| Hotline | Không nút gọi | Công bố `hotline` |
| Trang Facebook | Không nút "Theo dõi"; trang Đặt bàn khi form đóng vẫn nhắc nhắn qua Facebook | Công bố `facebook_url` |
| Tên món tiếng Việt cuối, mô tả | Thực đơn chỉ hiện lời giới thiệu theo nhóm | Duyệt và công bố món theo `THUC-DON.md` |
| Giá | Không giá nào trên trang | Duyệt giá (việc "Duyệt giá" trong `README.md`) |
| Ảnh thật | Màn đầu trang chủ dùng ảnh bếp thật `dau-trang-cat-bo` (07/12/2026); từ 08/12/2026 trang chủ không còn ảnh AI cố định nào, khối Cả bữa dùng ảnh món (sáu ô; từ 12/12/2026 cả sáu là ảnh quán chụp, không có dòng ảnh minh họa); 24 ảnh món ở trang Thực đơn (từ 12/12/2026: 13 ảnh quán chụp, 11 ảnh của menu là minh họa, một dòng chung); bốn ảnh chụp thật ở trang Đến Beeftown (thêm tủ thịt ở bước 3, 12/12/2026); trang Các phần thịt bò: năm ảnh khay của quán (12/12/2026, số tiền trên tem làm mờ); thẻ Mua thịt về: năm gói có ảnh chụp thật, gói khác khung trống; chưa có ảnh lối vào, thang máy, quầy toàn cảnh | Brief chụp mục 8 |
| Dòng «Ảnh món là ảnh minh họa.» thay nhãn trên ảnh món (07/12/2026) | Trang Thực đơn in một dòng chung, ảnh món không nhãn; từ 08/12/2026 trang chủ in cùng dòng (cùng hằng `GHI_ANH_MON_MINH_HOA`) dưới các ô món | Khánh đã xác nhận 07/12/2026: "Giữ một dòng nhỏ (Khuyến nghị)" |
| "Floor 3" trong tiếng Anh; nút thang máy | Trang tiếng Anh ghi "Floor 3", tiếng Hàn "3층". Khánh xác nhận ngày 11/10/2026 địa điểm có thang máy; nút thang máy ghi số mấy cho tầng của quán thì chưa biết, nên trang không ghi số nút | Xác nhận cách gọi thống nhất với biển chỉ dẫn và nút bấm trong thang máy |
| Câu luật rượu | "Beeftown không phục vụ đồ uống có cồn cho người dưới 18 tuổi." — chỉ hiện khi đồ uống có cồn được bật | Xác nhận câu chữ |
| Ảnh minh họa (ChatGPT, 11/10/2026) | Từ 08/12/2026 không ảnh nào trong số đó còn trên site: `hero-vi-gas`, `bo-van-mo-can`, `bua-an-cung-ban` sang dự phòng ngày 07/12, `mon-an-chia-se` ngày 08/12; Khánh cho đưa lên ngày 11/10/2026 | Sang xem vân mỡ của `bo-van-mo-can` và loại vỉ của `hero-vi-gas` có đúng với quán; Khánh xem ba ly nước của `bua-an-cung-ban` (mục 7, "Điểm cần người xem lại bằng mắt"). Ảnh nào không ổn thì tạo lại, thay file gốc, chạy lại `tao-co-anh.py` |

### Phần chỉ là minh họa

Có 9 ảnh món ChatGPT vẽ ở trang Thực đơn (mục 7; ở trang chủ chỉ khi món dự phòng F26 thế chỗ) — luôn có dòng "Ảnh minh họa" (trên ảnh; ảnh món: một dòng chung của trang), không bao giờ dùng cho quầy, khay, không gian, lối vào, thang máy hay mặt người. Món phụ và bàn tay trong hai ảnh bữa ăn là hình minh họa, không phải lời hứa của quán. Hình nét trong khung ảnh là đồ họa, không phải sơ đồ thật của quán.

### Tài sản cần thay

Ảnh chụp theo mục 8 (lối vào, thang máy, quầy toàn cảnh cho trang Đến Beeftown; 9 ảnh món ChatGPT vẽ: F19, F26, F30, S02 đến S07; khay lõi vai bò flat iron và LA Galbi của quán; rồi dần thay ảnh minh họa); pose Beefy tách nền (nếu muốn dùng).

### Ba trạng thái mở cửa

Trang **không tự đổi theo ngày** — mỗi trạng thái là quyết định công bố của Khánh, bật trong `/noi-bo`:

| Trạng thái | Công tắc | Trang làm gì |
|---|---|---|
| Đang chuẩn bị (mặc định) | `form_dat_ban_dang_mo` tắt; `dong_trang_thai` trống hoặc câu "đang chuẩn bị" | Nút chính màn đầu "Khám phá thực đơn"; trang Đặt bàn nói chưa mở đặt bàn trực tuyến và chỉ sang Facebook |
| Mở bán thử | Khánh bật form, đổi `dong_trang_thai` thành câu đã duyệt về bán thử | Nút chính "Đặt bàn"; form nhận yêu cầu (chỉ khi database còn khung giờ trống trong 14 ngày tới) |
| Đã mở | Như trên, `dong_trang_thai` đổi sang câu đã mở; `ngay_khai_truong` nếu muốn hiện ngày | Như trên |

Ngày mở chỉ hiện khi `ngay_khai_truong` đã công bố: trước ngày đó ghi "Đón bạn từ …", từ ngày đó ghi "Mở cửa từ …" — đây là chỗ duy nhất trang đọc ngày; nút, form và dòng trạng thái không đổi theo ngày. Không banner, không đếm ngược, không ưu đãi.

### Kiểm tra trước khi gộp

Kết quả của từng lượt nằm ở PR và tab Actions (Summary), không ghi vào đây.

| Kiểm tra | Lệnh |
|---|---|
| Kiểm thử database và web | `cd crm && npm test` |
| Kiểu dữ liệu | `cd web && npx astro check` |
| Chữ cấm trên trang đã dựng | `npm run quet` |
| Trình duyệt, không database | `npm run thu-trinh-duyet` |
| Trình duyệt, Supabase giả (đầy đủ, bấm đúp, lỗi 500, đứt mạng) | `npm run thu-day-du` |
| Chữ dính trên một component | `cd crm && node test/dinh-chu.mjs ../web/src/components/<file>.astro` |
| Ảnh chụp 360 / 390 / 768 / 1024 / 1440 × vi / en / ko | `npm run thu-day-du -- --chup` |
| Tương phản | bảng mục 2 (tính theo WCAG 2.2) |
| Tách logo từ PDF guideline | `node cong-cu/thuong-hieu/tach-logo.mjs` (dừng khi số path lệch) |
| Dựng cỡ ảnh | `tao-co-anh.py` (sRGB, bỏ siêu dữ liệu, ≤ 300 KB, không phóng to, chạy lại cho cùng kết quả) |
