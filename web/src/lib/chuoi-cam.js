/**
 * DANH SÁCH CHỮ CẤM — một nguồn, hai người dùng
 * =============================================
 *
 * Trước 0036 danh sách này nằm trong web/kiem-tra/quet-chuoi-cam.mjs và chỉ
 * máy quét đọc. Giờ có thêm người thứ hai: máy dịch. Bản dịch máy lên trang
 * KHÔNG qua mắt người, nên nó phải qua đúng bộ lọc mà máy quét dùng cho trang
 * thật — và "đúng bộ lọc" nghĩa là cùng một file, không phải một bản chép sẽ
 * lệch dần theo thời gian.
 *
 * File JavaScript thuần (kèm chuoi-cam.d.ts cho TypeScript) vì máy quét chạy
 * bằng node trần, không qua Vite. Đuôi .js chứ không .mjs/.d.mts: web/ đã là
 * "type": "module", và .gitignore của repo chỉ mở web/ theo những đuôi đã
 * liệt kê — .d.mts không có trong đó, nên file kiểu sẽ lặng lẽ không vào git.
 *
 * MỖI DÒNG KÈM LÝ DO. Khi phép thử đỏ, người đọc cần biết vì sao câu đó bị
 * cấm — nếu không họ sẽ xóa từ đó đi và viết lại cùng ý bằng chữ khác.
 *
 * Mẫu tiếng Anh và tiếng Hàn đứng CẠNH mẫu tiếng Việt cùng lý do, không tách
 * nhóm: luật là một ("không claim so sánh nhất"), chỉ cách viết khác nhau.
 * Máy dịch hay dịch "nướng" thành 숯불구이 (nướng than) vì đó là cách nói quen
 * của BBQ Hàn — trong khi nhà hàng nướng vỉ gas. Đó là lý do chính để bản dịch
 * phải đi qua đây.
 */

/**
 * MẪU SỐ NGÀY Ủ — viết riêng ở đây cho đọc được. Bắt:
 *   · tiếng Việt: "43 ngày" (claim của bản nháp cũ), "ủ 21 ngày", "ủ ướt 21 ngày", "ủ ít nhất 2 tuần", "thời gian ủ: 14 đến
 *     21 ngày", "ủ hai tuần", "21 ngày ủ"; đơn vị ngày, tuần, tháng; tối đa ba chữ giữa "ủ" và con số. Trước 15/12/2026 mẫu
 *     chỉ bắt "ủ <số> ngày" liền nhau: "ủ ướt 21 ngày" và "ủ 2 tuần" lọt qua;
 *   · tiếng Anh: "43 days", "aged 21 days", "aged for at least 2 weeks", "21-day dry-aged";
 *   · tiếng Hàn: "21일 숙성", "2주간 숙성", "숙성 3개월".
 * "ủ" phải đứng riêng thành một chữ: "tủ lạnh 3 ngày", "đủ 2 ngày", "của 2 tuần" không phải số ngày ủ (mẫu cũ bắt nhầm
 * "tủ 3 ngày"; bài giữ thịt ở nhà nói nhiều về tủ lạnh). Ngoại lệ duy nhất: timChuoiCamBai ở cuối file.
 */
const CHU_CAI = String.raw`[\p{L}\p{M}]`;
const SO_VI = String.raw`(?:\d+(?:[.,]\d+)?|một|mốt|hai|ba|bốn|tư|năm|lăm|sáu|bảy|tám|chín|mười|mươi)`;
const DON_VI_VI = String.raw`(?:ng(?:à|a)y|tu(?:ầ|a)n|th(?:á|a)ng)`;
const SO_EN = String.raw`(?:\d+(?:[.,]\d+)?|one|two|three|four|five|six|seven|eight|nine|ten)`;
const DON_VI_EN = String.raw`(?:days?|weeks?|months?)`;
const SO_NGAY_U = new RegExp([
  String.raw`43\s?ng(?:à|a)y`,
  String.raw`(?<!${CHU_CAI})ủ(?!${CHU_CAI})(?:\s+${CHU_CAI}+){0,3}[\s:]*${SO_VI}(?:\s*(?:đến|tới|hoặc|hay|~|–|-)\s*${SO_VI})?\s*${DON_VI_VI}(?!${CHU_CAI})`,
  String.raw`(?<!${CHU_CAI}|\d)${SO_VI}\s*${DON_VI_VI}\s+ủ(?!${CHU_CAI})`,
  String.raw`\b43[\s-]?days?\b`,
  String.raw`\b(?:aged|ageing|aging)\s+(?:for\s+)?(?:(?:at\s+least|a\s+minimum\s+of|up\s+to|over|about|around|nearly|almost)\s+)?${SO_EN}\s?${DON_VI_EN}\b`,
  String.raw`\b${SO_EN}[\s-]?${DON_VI_EN}[\s-]+(?:(?:dry|wet)[\s-]?)?aged\b`,
  String.raw`\d+\s?(?:일|주|개월)\s?(?:간\s?)?숙성`,
  String.raw`숙성\s?(?:기간\s?)?\d+\s?(?:일|주|개월)`,
].join('|'), 'iu');

export const CAM = [
  { re: /unsplash|pexels|shutterstock/i,
    vi_sao: 'Ảnh kho. Mọi ảnh phải là ảnh thật, khai nguồn trong bảng tep_anh.' },
  { re: /0900[\s.]?000/i,
    vi_sao: 'Hotline mẫu của bản nháp cũ. Số thật vào khóa hotline trong cổng nội dung.' },
  { re: /\[s(ố|o) nh(à|a)\]|\[t(ê|e)n đường\]|\[placeholder\]/i,
    vi_sao: 'Chỗ trống chưa điền lọt ra trang. Chưa có địa chỉ thì ẨN, không hiện ngoặc vuông.' },
  { re: /wagyu|와규|\bMB\s?9\b|\bA5\b/i,
    vi_sao: 'Grade và giống bò chưa được xác nhận. Tài liệu thương hiệu cấm tự thêm.' },
  { re: /229[.,]000|199[.,]000/,
    vi_sao: 'Giá của một chiến dịch chưa duyệt. Không giá nào trong CSV nguồn được duyệt.' },
  { ma: 'so-ngay-u', re: SO_NGAY_U,
    vi_sao: 'Số ngày ủ là một claim cụ thể chưa ai xác nhận.' },
  { re: /than\s?hoa|than\s?củi|charcoal|숯/i,
    vi_sao: 'Nhà hàng nướng bằng vỉ gas, không phải than.' },
  { re: /ph(ò|o)ng\s?ri(ê|e)ng|private\s+room|프라이빗\s?룸|개별\s?룸|단독\s?룸|별실|개인실/i,
    vi_sao: 'Tiện ích chưa xác nhận. Hứa trên web rồi khách tới không có là lỗi nặng nhất.' },
  { re: /rẻ hơn|giá tốt hơn|tiết kiệm \d+%|cheaper than|lowest price|best price|best value|더\s?저렴|보다\s?저렴|최저가|가성비/i,
    vi_sao: 'Tài liệu thương hiệu cấm lấy lợi thế giá làm hook.' },
  { re: /số một|s(ố|o) 1 (về|ve)|duy nhất tại|best beef|ngon nhất|tốt nhất|\bthe best\b|number one|\bno\.\s?1\b|#1\b|most delicious|최고|넘버\s?원|유일한|가장\s?맛있/i,
    vi_sao: 'Claim so sánh nhất, không chứng minh được và vi phạm quảng cáo.' },
  { re: /đặt bàn thành công|booking confirmed|reservation confirmed|table (is )?(booked|reserved|confirmed)|예약\s?(이\s?)?(확정|완료)|예약되었습니다/i,
    vi_sao: 'Yêu cầu đặt bàn KHÁC với bàn đã giữ. Chỉ nói "đã nhận yêu cầu".' },
  { re: /c(ò|o)n \d+ b(à|a)n|chỉ c(ò|o)n \d+|only \d+ (tables?|seats?) left|\d+\s?(개\s?)?(테이블|자리|석)\s?(만\s?)?남/i,
    vi_sao: 'Hook khan hiếm. Số bàn trống bị chặn ở tầng server, không được tới trình duyệt.' },
  { re: /\d+(\.\d{3})+\s?(đ|vnđ|vnd|₫|동|원)|\d+(,\d{3})+\s?(đ|vnđ|vnd|₫|dong|동|원)/i,
    vi_sao: 'Giá tiền. Chưa món nào có gia_da_duyet = true.' },
];

/**
 * NGOẠI LỆ DUY NHẤT của mẫu "Giá tiền" ở trên: khoảng chi tiêu mỗi người của cả bữa, Khánh nói 24/11/2026 ("giá:
 * 300.000–500.000 đ/người"). Đúng khoảng đó, ở các cách viết vi ("300.000–500.000 đ"), en ("300,000–500,000 VND"),
 * ko ("300,000–500,000동") — dùng cho trang Đến Beeftown (hỏi đáp) và priceRange của JSON-LD. Từ 07/12/2026 câu hỏi đáp
 * tiếng Việt viết "300.000 đến 500.000 đ" (bỏ gạch ngang), nên chữ "đến" giữa đúng hai con số đó cũng được. Mọi con số khác, kể cả
 * "300.000–600.000 đ" hay một giá món, vẫn bị chặn. Bỏ khoảng này khỏi đoạn chữ TRƯỚC khi so mẫu.
 */
export const KHOANG_GIA_DA_DUYET = /300[.,]000(?:\s?[–\-~]\s?|\sđến\s)500[.,]000\s?(?:đ|vnđ|vnd|₫|동)/gi;

/**
 * NGOẠI LỆ DUY NHẤT của mẫu "Grade và giống bò": đúng cụm "호주산 와규" (wagyu Úc) trên tên và mô tả tiếng Hàn của nạc vai
 * bò, quán yêu cầu ghi đủ 29/12/2026. "와규" đứng một mình, "wagyu", MB9, A5 ở mọi thứ tiếng vẫn bị chặn.
 */
export const WAGYU_UC_DA_DUYET = /호주산 와규/g;

/**
 * Tìm mọi mẫu cấm trong một đoạn chữ. Trả về mảng rỗng nếu sạch.
 * Mỗi mẫu báo tối đa ba chỗ khác nhau — đủ để người đọc thấy vấn đề, không
 * đủ để làm ngập màn hình khi một trang lặp một từ hai chục lần.
 *
 * Chuẩn hóa trước khi so (NFKC): chữ gõ bằng Unikey chế độ "Unicode tổ hợp" hay dán
 * từ PDF có "ò" là "o" + dấu huyền rời, nên "phòng riêng" không khớp mẫu và lọt qua
 * (tiếng Hàn tách thành chữ cái rời cũng vậy); NFKC còn đổi dấu cách không ngắt và
 * chữ số toàn khổ ("２２９") về dạng thường. Ký tự vô hình (gạch nối mềm, ký tự rộng 0)
 * có thể nằm giữa một từ ("Wag​yu") hoặc thay dấu cách ("phòng​riêng") — thử cả hai
 * cách đọc. crm/test/test-chuoi-cam.mjs giữ chuyện này.
 */
const CO_VO_HINH = /[­​-‍⁠﻿]/;
const VO_HINH = new RegExp(CO_VO_HINH.source, 'g');

export function timChuoiCam(chu) {
  const thay = [];
  const goc = String(chu ?? '').normalize('NFKC').replace(KHOANG_GIA_DA_DUYET, ' ').replace(WAGYU_UC_DA_DUYET, ' ');
  const cacBan = CO_VO_HINH.test(goc) ? [goc.replace(VO_HINH, ''), goc.replace(VO_HINH, ' ')] : [goc];
  for (const { re, vi_sao } of CAM) {
    const tim = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    const m = cacBan.flatMap(ban => ban.match(tim) ?? []);
    if (m.length) thay.push({ tim_thay: [...new Set(m)].slice(0, 3).join(' · '), vi_sao });
  }
  return thay;
}

/**
 * NGOẠI LỆ CỦA MẪU SỐ NGÀY Ủ — chỉ cho chữ bài kiến thức (web/src/lib/kien-thuc.ts). Khánh quyết 15/12/2026 ("Cho nới luật
 * nhé"). Số ngày ủ được lên bài khi CÙNG CÂU có mã nguồn [K5] của một nguồn trong danh sách nguồn của bài: số của nghiên cứu,
 * hay số của chính quán khai thành một nguồn của Beeftown ([B1], không link). Không mã nguồn thì vẫn bị chặn như mọi trang.
 * Các mẫu khác (wagyu, A5, giá, "ngon nhất"…) không đổi, kể cả trong câu có mã nguồn. Mọi trang khác dùng timChuoiCam ở trên.
 *
 * `chu`: một khối chữ của bài, mã nguồn còn dạng [K5]: một đoạn, một dòng danh sách, một ô bảng, một chú thích, một câu trả
 * lời. Câu: cắt sau . ! ? … có khoảng trắng theo sau, và ở mỗi dòng mới (bộ quét bản build xuống dòng ở cuối mỗi thẻ khối:
 * web/kiem-tra/chu-hien-ra.mjs). Mã ở câu khác, ô bảng khác không tính.
 * `maNguon`: mã nguồn có trong danh sách nguồn của bài. Mã có trong danh sách được bỏ khỏi chữ trước khi so mẫu: "[A5]" là mã
 * nguồn, không phải grade bò. Mã không có trong danh sách giữ nguyên và không mở ngoại lệ.
 */
const MA_NGUON_TRONG_CHU = /\[([A-Z]{1,3}\d{1,3})\]/g;
const HET_CAU = /(?<=[.!?…])\s+|\n/;

export function timChuoiCamBai(chu, maNguon) {
  const co = new Set(maNguon ?? []);
  const boSoNgayU = new RegExp(SO_NGAY_U.source, SO_NGAY_U.flags + 'g');
  const cacCau = String(chu ?? '').normalize('NFKC').split(HET_CAU).map(cau => {
    let coMa = false;
    const boMa = cau.replace(MA_NGUON_TRONG_CHU, (ca, ma) => (co.has(ma) ? ((coMa = true), ' ') : ca));
    return coMa ? boMa.replace(boSoNgayU, ' ') : boMa;
  });
  return timChuoiCam(cacCau.join('\n'));
}
