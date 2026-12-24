Nhờ GPT Astra 6.3 (mô hình gpt-6.3-astra qua cầu nối Codex trên máy này) viết lại chữ của 8 bài kiến thức đợt 3 cho beeftown.vn, theo đúng cách đã làm cho 5 bài đợt 2 (anh Khánh đã duyệt và đã cho lên lịch). Lời anh Khánh: "nhớ cùng GPT Astra 6.3 để làm giọng văn gần gũi, dễ hiểu, giống người nhé" (21/12); "ngôn ngữ thật dễ hiểu với phù hợp GEO nha, với hạn chế đánh mấy cái như trích nguồn ấy" (23/12); "Tiếp tục đẩy các bài viết SEO GEO theo quy tắc cũ nhé" (24/12).

Đầu vào: 8 file *-nhap-claude.md trong thư mục này (bản nháp Claude đã gắn mã nguồn):
- bai-9-de-suon-bo, bai-10-diem-than-bo, bai-11-loi-vai-bo, bai-12-nac-vai-bo, bai-13-dau-than-ngoai-va-than-ngoai, bai-14-an-thit-nuong-han-quoc, bai-15-nuong-thit-bo-tai-nha, bai-16-thit-bo-nhap-khau-mat-va-dong

Mục tiêu:
A. Thật dễ hiểu: từ ngữ hằng ngày, câu ngắn (thường dưới 20 chữ), mỗi đoạn 2 đến 3 câu. Bỏ chữ chuyên môn khi có chữ thường thay được (ví dụ "myoglobin" chỉ nhắc một lần, giải thích ngay bằng lời thường).
B. Hợp GEO (để ChatGPT, Gemini dễ trích): mỗi tiêu đề mục là câu hỏi khách hay hỏi; câu đầu tiên dưới tiêu đề trả lời thẳng câu hỏi, đứng một mình vẫn hiểu, nêu rõ chủ ngữ (ví dụ "Thịt bò xay cần nấu tới 71°C", không viết "nó"). Đoạn trả lời ngay (sapo) 2 đến 3 câu.
C. Bớt trích nguồn trong câu: KHÔNG viết tên cơ quan, trường, tạp chí, nghiên cứu hay người làm thí nghiệm vào câu ("Theo Cục An toàn và Kiểm tra thực phẩm Mỹ...", "Một nghiên cứu năm 2018 mời 210 người...", "Đại học Clemson khuyên...", "Trong một thí nghiệm năm 2024..."). Nói thẳng điều cần biết. Chỉ giữ con số khi khách dùng được nó (nhiệt độ, thời gian, số ngày); bỏ số chỉ để chứng minh (số người thử, điểm chấm, năm nghiên cứu) nếu câu vẫn đúng khi bỏ.
D. Mã nguồn trong ngoặc vuông [K30], [Q45]... vẫn GIỮ ở cuối câu có thông tin lấy từ nguồn đó (web sẽ không hiện mã này cho khách; Claude dùng mã để kiểm số). Không thêm mã mới, không gắn mã cho câu không có thông tin từ nguồn đó. Câu nào bỏ hẳn thông tin thì bỏ luôn mã của nó.

Luật giữ nguyên của các đợt trước:
1. Không thêm số, sự kiện, lời khuyên hay lời hứa mới. Mọi con số còn lại phải giữ nguyên giá trị và đơn vị.
2. An toàn thực phẩm phải đủ và đúng khi rút gọn: bài mức chín giữ 63°C và nghỉ 3 phút cho miếng nguyên, 71°C cho thịt xay, thịt xăm kim làm mềm cũng 63°C và nghỉ 3 phút, bốn nhóm nên ăn chín kỹ (người từ 65 tuổi, trẻ dưới 5 tuổi, người miễn dịch yếu, phụ nữ mang thai), màu thịt không cho biết đã chín; nước chanh, giấm không diệt khuẩn. Bài rã đông giữ đủ ba cách, 4,4°C, thay nước mỗi 30 phút, nấu ngay sau khi rã bằng nước lạnh hay lò vi sóng, không để ngoài quá 2 giờ, không dùng nước nóng, nấu thẳng từ đông đá lâu hơn khoảng 50%. Bài ướp giữ: ướp trong tủ lạnh, tối đa 24 giờ, thịt mềm 15 đến 30 phút, đun sôi nước ướp trước khi dùng lại.
3. Không gạch ngang (-, –, —) trong câu chữ. Khoảng số viết "đến". Số kiểu Việt Nam: phẩy thập phân, ngày dd/mm.
4. Không chữ cấm: giá tiền, "ngon nhất", "tốt nhất", "số 1", "rẻ hơn", wagyu, A5, nướng than. Không nói Beeftown ủ khô. Không câu nào làm người đọc hiểu quán bán hay giao thịt đông lạnh. Không nêu tên chuyên gia hay nhân viên của quán.
5. Tiêu đề mục, câu hỏi hỏi đáp, tên bảng, tên cột, ô bảng: không mã nguồn, không số ngày ủ.
6. Giữ nguyên cấu trúc: tiêu đề bài (dòng #), dòng Đường dẫn, Mô tả Google (50 đến 160 ký tự), nhãn "## Đoạn trả lời ngay (sapo)", "## Hỏi đáp", "## Nguồn", dòng "[Bảng] Tên bảng (nguồn ...)" giữ nguyên phần "(nguồn ...)", các link [chữ](/...), phần Nguồn để nguyên không sửa.
7. Xưng "bạn".

Ví dụ trước và sau (bài 4, mục thịt mềm), làm theo đúng giọng này cho cả 5 bài:

TRƯỚC:
Nếu thích ăn thịt bò nướng mềm, bạn có thể chọn lõi vai bò hoặc nạc vai bò. Nhiều người nghĩ thịt vai bò thường dai. Thế nhưng, trong bảng xếp hạng độ mềm của 40 cơ thịt bò do Đại học Nebraska công bố, lõi vai nằm trong nhóm mềm nhất, cùng nhóm với thăn nội [K30].
Những người ăn thử cũng đánh giá cao độ mềm của thịt vai bò. Một nghiên cứu năm 2018 mời 210 người chấm điểm từng miếng bò nướng theo thang từ 0 đến 100 [K31]. Về độ mềm, nạc vai bò được 78,4 điểm, lõi vai bò được 75,9 điểm, còn thăn lưng được 63,2 điểm [K31]. Về độ mọng nước, lõi vai bò thuộc nhóm cao nhất trong 9 phần thịt được thử, với 73,7 điểm [K31].

SAU:
Thích thịt mềm, bạn chọn lõi vai bò hoặc nạc vai bò. Thịt vai không dai như nhiều người nghĩ: lõi vai thuộc nhóm phần thịt mềm nhất của con bò, cùng nhóm với thăn nội [K30].
Khi ăn thử, người ta chấm nạc vai và lõi vai mềm hơn hẳn thăn lưng [K31]. Lõi vai còn là một trong những phần mọng nước nhất [K31].

8. Thêm cho đợt này: bài nào dài quá 1.000 chữ (không tính phần Nguồn) thì rút gọn còn khoảng 800 đến 1.000 chữ, bỏ ý phụ chứ không bỏ ý an toàn thực phẩm hay câu trả lời thẳng dưới mỗi tiêu đề. Không thêm tên món phụ, không hứa món gì ở quán. Bài 16 giữ nguyên ý hai câu có mã [B1] (thịt của quán là thịt mát, không qua cấp đông; thịt nhập khẩu đi máy bay, giữ lạnh suốt hành trình), không thêm nước, hãng hay nhà cung cấp nào. Bài 12 không dùng chữ "chuck flap".

Trả về: mỗi bài một file, đổi đuôi "-nhap-claude.md" thành "-gpt.md", cùng định dạng markdown, cùng thư mục. Không sửa file nào khác.
