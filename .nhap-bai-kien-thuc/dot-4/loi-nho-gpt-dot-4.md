Nhờ GPT Astra 6.3 (mô hình gpt-6.3-astra qua cầu nối Codex trên máy này) viết lại chữ của 4 bài kiến thức mới cho beeftown.vn, theo đúng giọng đã được anh Khánh duyệt ở các đợt trước. Lời anh Khánh cho mọi bài (nguyên văn): "Bạn làm sao work với GPT sao cho ngôn ngữ thật dễ hiểu với phù hợp GEO nha, với hạn chế đánh mấy cái như trích nguồn ấy".

Đầu vào: 4 file *-nhap-claude.md trong thư mục này (Claude viết, đã soát số với nguồn):
- bai-17-ten-cac-phan-thit-bo-nhap-claude.md (bảng tên phần thịt Việt, Anh, Hàn; giữ nguyên chữ Hàn, chữ Anh, và mọi ô bảng)
- bai-18-chon-thit-bo-tuoi-nhap-claude.md
- bai-19-van-mo-thit-bo-nhap-claude.md
- bai-20-bo-an-co-va-bo-an-ngu-coc-nhap-claude.md

Mục tiêu:
A. Thật dễ hiểu: từ ngữ hằng ngày, câu ngắn (thường dưới 20 chữ), mỗi đoạn 2 đến 3 câu. Bỏ chữ chuyên môn khi có chữ thường thay được (ví dụ "myoglobin" chỉ nhắc một lần, giải thích ngay bằng lời thường).
B. Hợp GEO (để ChatGPT, Gemini dễ trích): mỗi tiêu đề mục là câu hỏi khách hay hỏi; câu đầu tiên dưới tiêu đề trả lời thẳng câu hỏi, đứng một mình vẫn hiểu, nêu rõ chủ ngữ (ví dụ "Thịt bò xay cần nấu tới 71°C", không viết "nó"). Đoạn trả lời ngay (sapo) 2 đến 3 câu.
C. Bớt trích nguồn trong câu: KHÔNG viết tên cơ quan, trường, tạp chí, nghiên cứu hay người làm thí nghiệm vào câu ("Theo Cục An toàn và Kiểm tra thực phẩm Mỹ...", "Một nghiên cứu năm 2018 mời 210 người...", "Đại học Clemson khuyên...", "Trong một thí nghiệm năm 2024..."). Nói thẳng điều cần biết. Chỉ giữ con số khi khách dùng được nó (nhiệt độ, thời gian, số ngày); bỏ số chỉ để chứng minh (số người thử, điểm chấm, năm nghiên cứu) nếu câu vẫn đúng khi bỏ.
D. Mã nguồn trong ngoặc vuông [K30], [Q45]... vẫn GIỮ ở cuối câu có thông tin lấy từ nguồn đó (web sẽ không hiện mã này cho khách; Claude dùng mã để kiểm số). Không thêm mã mới, không gắn mã cho câu không có thông tin từ nguồn đó. Câu nào bỏ hẳn thông tin thì bỏ luôn mã của nó.

Luật giữ nguyên :
1. Không thêm số, sự kiện, lời khuyên hay lời hứa mới. Mọi con số còn lại phải giữ nguyên giá trị và đơn vị.
2. An toàn thực phẩm phải đủ và đúng khi rút gọn: giữ nguyên mọi nhiệt độ, thời gian (4°C, 0°C đến 4°C, 2 giờ, 1 giờ trên 32°C, 63°C), và câu "ngửi thấy bình thường chưa chắc đã an toàn".
3. Không gạch ngang (-, –, —) trong câu chữ. Khoảng số viết "đến". Số kiểu Việt Nam: phẩy thập phân, ngày dd/mm.
4. Không chữ cấm: giá tiền, "ngon nhất", "tốt nhất", "số 1", "rẻ hơn", wagyu, A5, nướng than. Không nói Beeftown ủ khô. Không câu nào làm người đọc hiểu quán bán hay giao thịt đông lạnh. Không nêu tên chuyên gia hay nhân viên của quán.
5. Tiêu đề mục, câu hỏi hỏi đáp, tên bảng, tên cột, ô bảng: không mã nguồn, không số ngày ủ.
6. Giữ nguyên cấu trúc: tiêu đề bài (dòng #), dòng Đường dẫn, Mô tả Google (50 đến 160 ký tự), nhãn "## Đoạn trả lời ngay (sapo)", "## Hỏi đáp", "## Nguồn", dòng "[Bảng] Tên bảng (nguồn ...)" giữ nguyên phần "(nguồn ...)", các link [chữ](/...), phần Nguồn để nguyên không sửa.
7. Xưng "bạn".

Ví dụ trước và sau (một bài cũ, mục thịt mềm), làm theo đúng giọng này cho cả 4 bài:

TRƯỚC:
Nếu thích ăn thịt bò nướng mềm, bạn có thể chọn lõi vai bò hoặc nạc vai bò. Nhiều người nghĩ thịt vai bò thường dai. Thế nhưng, trong bảng xếp hạng độ mềm của 40 cơ thịt bò do Đại học Nebraska công bố, lõi vai nằm trong nhóm mềm nhất, cùng nhóm với thăn nội [K30].
Những người ăn thử cũng đánh giá cao độ mềm của thịt vai bò. Một nghiên cứu năm 2018 mời 210 người chấm điểm từng miếng bò nướng theo thang từ 0 đến 100 [K31]. Về độ mềm, nạc vai bò được 78,4 điểm, lõi vai bò được 75,9 điểm, còn thăn lưng được 63,2 điểm [K31]. Về độ mọng nước, lõi vai bò thuộc nhóm cao nhất trong 9 phần thịt được thử, với 73,7 điểm [K31].

SAU:
Thích thịt mềm, bạn chọn lõi vai bò hoặc nạc vai bò. Thịt vai không dai như nhiều người nghĩ: lõi vai thuộc nhóm phần thịt mềm nhất của con bò, cùng nhóm với thăn nội [K30].
Khi ăn thử, người ta chấm nạc vai và lõi vai mềm hơn hẳn thăn lưng [K31]. Lõi vai còn là một trong những phần mọng nước nhất [K31].


Thêm cho đợt này: không tự đặt tên tiếng Việt cho phần thịt mà bản nháp ghi "Chưa có tên chung"; không nói thịt của quán là giống, hạng, xuất xứ hay kiểu nuôi nào; không thêm "ba chỉ bò" hay tên Việt nào mới.

Trả về: mỗi bài một file, đổi đuôi "-nhap-claude.md" thành "-gpt.md", cùng định dạng markdown, cùng thư mục. Đẩy commit lên đúng nhánh này (claude/nhap-kien-thuc-dot-4).
