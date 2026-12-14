/**
 * CHỈ CHẠY VÀI NHÓM CỦA MỘT BỘ THỬ TRÌNH DUYỆT — `--chi 5,7` — HOẶC MỘT PHẦN CỦA BỘ — `--phan 2/3`
 * ================================================================================================
 *
 *     npm run thu-trinh-duyet -- --khong-build --chi 5,7   ← chỉ nhóm 5 và 7
 *     npm run thu-day-du -- --chi 12                       ← chỉ nhóm 12 (nhóm 0 luôn chạy)
 *     npm run thu-day-du -- --phan 2/3                     ← phần 2 trong 3 phần (CI: mỗi phần một máy)
 *
 * Dùng chung cho trinh-duyet.mjs và thu-day-du.mjs.
 *   · --chi: sửa nhanh một chỗ thì chạy riêng nhóm đó, khỏi chờ cả bộ. CI không bao giờ truyền --chi
 *     (crm/test/test-web-chon-nhom.mjs giữ).
 *   · --phan i/n (15/12/2026, CI chậm ~18 phút): bộ thử khai `chiaPhan` — danh sách nhóm của phần 1 … n−1; phần n
 *     (phần cuối) chạy MỌI nhóm còn lại, cả nhóm thêm về sau mà chưa ai xếp, và nhóm không mang số. Nên n phần
 *     cộng lại luôn đúng bằng cả bộ, mỗi nhóm đúng một lần. CI chạy n máy cùng lúc, mỗi máy một phần
 *     (kiem-thu.yml, job web-day-du); n phải bằng số phần bộ thử đã khai.
 *
 * Gõ sai thì đỏ, không bao giờ đạt suông ("TẤT CẢ 0 KIỂM TRA ĐỀU ĐẠT" khi không nhóm nào khớp):
 *   · --chi thiếu số, có mục không phải số, hay ghi hai lần; --phan sai dạng, sai số phần, ghi hai lần, đi cùng
 *     --chi, hay bộ thử không chia phần → `loi`: bộ thử in lỗi và dừng trước khi bật máy chủ.
 *   · số không ứng với nhóm nào đã chạy (gõ nhầm, nhóm bị --url bỏ qua; nhóm ghi trong chiaPhan mà bộ không còn)
 *     → baoNhomThieu(ok, lyDo) ở cuối bộ thử in một dòng ✗ cho từng số đó.
 * Dòng tổng của một lần chạy một phần mang `ghiChu` — dán kết quả vào mô tả PR không bị đọc nhầm thành cả bộ đã đạt.
 */

/** Số đứng đầu tên nhóm ("7b · …" → "7"), hoặc undefined khi tên không mở đầu bằng số. */
const soCua = ten => /^(\d+)/.exec(ten)?.[1];

/**
 * @param {string[]} argv process.argv của bộ thử
 * @param {{ luonChay?: string[], chiaPhan?: string[][] }} [tuyChon]
 *   luonChay: số của các nhóm chạy cả khi không được chọn (thu-day-du: nhóm 0) — ở --phan thì chạy ở mọi phần.
 *   chiaPhan: số nhóm của phần 1, 2, …, n−1 cho --phan; phần n là mọi nhóm còn lại. Không khai thì bộ không chia phần.
 */
export function taoChonNhom(argv, { luonChay = [], chiaPhan = null } = {}) {
  const laChi = t => t === '--chi' || t.startsWith('--chi=');
  const laPhan = t => t === '--phan' || t.startsWith('--phan=');
  const coChi = argv.some(laChi), coPhan = argv.some(laPhan);
  const daChay = new Set();
  const loiNgay = loi => ({ loi, ghiChu: '', chay: () => false, khongCo: () => [], baoNhomThieu() {} });

  if (coChi && coPhan) return loiNgay('--chi và --phan không đi cùng nhau — chọn một, ví dụ --chi 5,7 hoặc --phan 2/3');
  if (!coChi && !coPhan) return { loi: null, ghiChu: '', chay: () => true, khongCo: () => [], baoNhomThieu() {} };

  /** Số đã xin (theo --chi, hay theo danh sách của phần) mà không nhóm nào mang số đó được chạy. */
  const khongCoTrong = theoSo => () => theoSo.filter(so => !daChay.has(so));
  const baoNhomThieu = khongCo => (ok, lyDo) => {
    for (const so of khongCo()) ok(`--chi / --phan: nhóm ${so} được chạy`, false,
      `không nhóm nào mang số này được chạy — gõ nhầm số, hay ${lyDo}`);
  };

  if (coPhan) {
    const i = argv.findIndex(laPhan);
    const giaTri = argv[i] === '--phan' ? (argv[i + 1] ?? '') : argv[i].slice('--phan='.length);
    const m = /^(\d+)\/(\d+)$/.exec(giaTri.trim());
    const soPhan = Array.isArray(chiaPhan) ? chiaPhan.length + 1 : 0;
    // Một nhóm ghi ở hai phần thì chạy hai lần — lỗi cấu hình của bộ thử, báo ngay.
    const daGhi = (chiaPhan ?? []).flat().map(s => String(Number(s)));
    const ghiHaiLan = daGhi.filter((so, k) => daGhi.indexOf(so) !== k);
    const loi = argv.filter(laPhan).length > 1 ? '--phan chỉ ghi một lần, ví dụ --phan 2/3'
      : !soPhan ? 'bộ thử này không chia phần — bỏ --phan (chạy cả bộ) hoặc dùng --chi 5,7'
      : ghiHaiLan.length ? `chiaPhan của bộ thử ghi nhóm ${[...new Set(ghiHaiLan)].join(', ')} ở hai phần — mỗi nhóm một phần`
      : !m ? `--phan cần dạng phần/số phần, ví dụ --phan 2/${soPhan} — thấy «${giaTri}»`
      : Number(m[2]) !== soPhan ? `bộ thử này chia ${soPhan} phần — viết --phan 1/${soPhan} … ${soPhan}/${soPhan}, thấy «${giaTri}»`
      : Number(m[1]) < 1 || Number(m[1]) > soPhan ? `--phan ${giaTri}: phần phải từ 1 tới ${soPhan}`
      : null;
    if (loi) return loiNgay(loi);
    const phan = Number(m[1]);
    const laCuoi = phan === soPhan;
    const cuaPhan = laCuoi ? [] : [...new Set(chiaPhan[phan - 1].map(s => String(Number(s))))].sort((a, b) => a - b);
    const caXep = new Set(daGhi);
    const khongCo = khongCoTrong(cuaPhan);
    return {
      loi: null,
      ghiChu: ` — phần ${phan}/${soPhan} (--phan: ${laCuoi ? 'mọi nhóm không xếp vào phần khác' : `nhóm ${cuaPhan.join(', ')}`}`
        + `${luonChay.length ? `, và nhóm luôn chạy ${luonChay.join(', ')}` : ''}): các phần khác chạy ở máy CI khác, không phải cả bộ`,
      /** Nhóm tên `ten` có thuộc phần này không: phần 1 … n−1 theo chiaPhan, phần cuối là mọi nhóm còn lại. */
      chay(ten) {
        const so = soCua(ten);
        if (so !== undefined && luonChay.includes(so)) { daChay.add(so); return true; }
        const co = laCuoi ? (so === undefined || !caXep.has(so)) : (so !== undefined && cuaPhan.includes(so));
        if (co && so !== undefined) daChay.add(so);
        return co;
      },
      khongCo,
      baoNhomThieu: baoNhomThieu(khongCo),
    };
  }

  const i = argv.findIndex(laChi);
  const giaTri = argv[i] === '--chi' ? (argv[i + 1] ?? '') : argv[i].slice('--chi='.length);
  const muc = giaTri.startsWith('--') ? [] : giaTri.split(',').map(s => s.trim()).filter(Boolean);
  const loi = argv.filter(laChi).length > 1 ? '--chi chỉ ghi một lần — gộp các nhóm lại, ví dụ --chi 5,7'
    : !muc.length ? `--chi cần danh sách số nhóm, ví dụ --chi 5,7 — thấy «${giaTri}»`
    : muc.some(m => !/^\d+$/.test(m)) ? `--chi chỉ nhận số nhóm cách nhau bằng dấu phẩy, ví dụ --chi 5,7 — thấy «${giaTri}»`
    : null;
  if (loi) return loiNgay(loi);
  // "05" và "5" là một nhóm.
  const theoSo = [...new Set(muc.map(m => String(Number(m))))].sort((a, b) => a - b);
  const chi = new Set(theoSo);
  const khongCo = khongCoTrong(theoSo);
  return {
    loi: null,
    ghiChu: ` — chỉ nhóm ${theoSo.join(', ')}${luonChay.length ? ` (và nhóm luôn chạy ${luonChay.join(', ')})` : ''}, chạy bằng --chi: không phải cả bộ`,
    /** Nhóm tên `ten` ("5 · …") có chạy không. Ghi lại số của nhóm được chạy cho khongCo(). */
    chay(ten) {
      const so = soCua(ten);
      const co = so !== undefined && (chi.has(so) || luonChay.includes(so));
      if (co) daChay.add(so);
      return co;
    },
    /** Số đã xin mà không nhóm nào mang số đó được chạy: gõ nhầm, hay nhóm bị bộ thử bỏ qua (--url, thiếu --chup). */
    khongCo,
    /**
     * Gọi ở cuối bộ thử, trước dòng tổng: mỗi số trong khongCo() một dòng ✗ qua ok() của bộ thử.
     * @param {(ten: string, dieuKien: boolean, chiTiet?: string) => unknown} ok
     * @param {string} lyDo vì sao một nhóm có thật mà không chạy ở bộ thử này, ví dụ "nhóm bị --url bỏ qua"
     */
    baoNhomThieu: baoNhomThieu(khongCo),
  };
}
