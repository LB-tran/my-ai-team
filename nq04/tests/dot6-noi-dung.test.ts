// Đợt 6, phần 1 (ARCHITECTURE.md mục 21.3, 21.4, 21.6, 21.9): chữ do Quản trị gõ đi tới trang của đơn vị, Excel, Word, nhật ký.
//
// Điều phải giữ:
//   1. Chữ lạ (thẻ HTML, công thức Excel, trường Word, dấu &, <, ]]>) được lưu và trả ra đúng như chữ: JSON, ô chuỗi của
//      Excel (không ô công thức), <w:t> của Word (không thẻ trường, không thẻ mới).
//   2. Ký tự điều khiển, ký tự vô hình, dấu đổi chiều chữ, xuống dòng bị bỏ trước khi lưu; mỗi trường là một dòng chữ.
//   3. Giới hạn độ dài đếm sau khi chuẩn hóa; chữ thô dài quá hai lần giới hạn bị chặn ngay ở cổng vào.
//   4. Mã việc do hệ thống sinh, không nhận từ ngoài; mã ô chỉ là 1 đến 3 chữ cái La-tinh in hoa và 1 hoặc 2 chữ số.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { BaoCaoQuy, ViecCuaDonVi } from '@/core/kieu';
import { doi } from './helpers/dot-2';
import { datNgayNghiepVu, dienDu, guiBaoCao, layBaoCao, xacNhanBaoCao } from './helpers/dot-3';
import { NGAY_K, docDocx, docXlsxCoKieu, dungBoK, taiTepXuat, trangCua } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import { docDonViSua, dsO, dsViec, goiSuaDonVi, goiSuaO, goiSuaViec, goiThemO, goiThemViec, thanO, thanSuaDonVi, thanSuaO, thanSuaViec, thanViec, themO, themViec, timO, timViec } from './helpers/dot-6';
import { cauLoi } from './helpers/khach';
import { docZip } from './helpers/zip';

const loiO = (res: { body: unknown }): { path: string; message: string }[] => ((res.body as { error?: { details?: { path: string; message: string }[] } }).error?.details ?? []);
const tenThe = (xml: string): string[] => [...new Set([...xml.matchAll(/<([A-Za-z][\w:.-]*)[\s/>]/g)].map((m) => m[1]!))].sort();

// Chữ lạ: mỗi trường một kiểu tấn công khác nhau. Sau chuẩn hóa (một dòng) chúng giữ nguyên từng ký tự.
const LA = {
  tenO: '=HYPERLINK("http://vi-du.invalid/a?b=1&c=2","bấm") <script>alert(1)</script>',
  donViTinh: '=1+1<b>',
  canCu: '<w:fldSimple w:instr="DATE"/> A & B < C ]]> D "E" \'F\'',
  aiBao: '@SUM(1,1) <img src=x onerror=alert(1)>',
  noiDung: '=cmd|\' /C calc\'!A0 </w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText>DDEAUTO x y</w:instrText></w:r><w:r><w:t>',
  tenRutGon: '+1+1 <a href="javascript:alert(1)">x</a>',
  canNop: '-1+1 <w:fldSimple w:instr="DATE"/> &amp; &#x41;',
  tenDonVi: '=HYPERLINK("http://vi-du.invalid") <svg onload=alert(1)> Mẫu',
} as const;

describe('Chữ Quản trị gõ vào danh mục: ra trang đơn vị, Excel, Word, nhật ký đúng như chữ (bộ K)', () => {
  let b: BoK;
  let q2: number;
  let theWordGoc: string[];

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    q2 = b.ky.quy[2];
    theWordGoc = tenThe(docDocx(await taiTepXuat(b.lanhDao.k, 'bao-cao.docx', { kyId: q2 })).xml);
  });
  afterAll(async () => {
    await b.dong();
  });

  it('thêm ô S13, việc CHUNG-11 (lặp lại) và CHUNG-12 (đã quá hạn), đổi tên một đơn vị bằng chữ lạ: được nhận và lưu đúng từng ký tự', async () => {
    const qt = b.quanTri.k;
    const o = await themO(qt, q2, { ma: 'S13', ten: LA.tenO, donViTinh: LA.donViTinh, canCu: LA.canCu, aiBao: LA.aiBao });
    expect(o).toMatchObject({ ma: 'S13', ten: LA.tenO, donViTinh: LA.donViTinh, canCu: LA.canCu, aiBao: LA.aiBao });
    const v = await themViec(b.bo, qt, 'CHUNG', { noiDung: LA.noiDung, tenRutGon: LA.tenRutGon, canNop: LA.canNop, chuKy: 'MOI_QUY' });
    expect(v).toMatchObject({ ma: 'CHUNG-11', noiDung: LA.noiDung, tenRutGon: LA.tenRutGon, canNop: LA.canNop });
    const han = await themViec(b.bo, qt, 'CHUNG', { noiDung: LA.noiDung, tenRutGon: LA.tenRutGon, canNop: LA.canNop, chuKy: 'KHONG', hanNgay: '2027-06-30', xacNhan: 'CHUNG-12' });
    expect(han.ma).toBe('CHUNG-12');
    const d = await docDonViSua(qt, b.dv.K6.id);
    const sua = await goiSuaDonVi(qt, d.id, thanSuaDonVi(d, { ten: LA.tenDonVi }));
    expect(sua.status, cauLoi(sua)).toBe(200);
    const dong = await b.bo.db.donVi.findUniqueOrThrow({ where: { id: d.id }, include: { taiKhoan: true } });
    expect([dong.ten, dong.taiKhoan!.tenDangNhap]).toEqual([LA.tenDonVi, 'dux_k6']);
    expect(dong.tenKhongDau).not.toMatch(/[A-ZẪ]/);
  });

  it('trang của đơn vị nhận chữ lạ dưới dạng JSON (application/json, nosniff), đúng từng ký tự; câu báo lỗi kiểm tra cũng chỉ là chữ', async () => {
    const k = b.dv.BNC.tk!.k;
    const res = await k.get(`/api/bao-cao-quy/cua-toi/${q2}`);
    expect(res.headers['content-type']).toMatch(/^application\/json/);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    const bc = doi<BaoCaoQuy>(res);
    expect(bc.soLieu.find((s) => s.chiTieu.ma === 'S13')!.chiTieu).toMatchObject({ ten: LA.tenO, donViTinh: LA.donViTinh, canCu: LA.canCu, aiBao: LA.aiBao });
    expect(bc.ketQuaViec.find((x) => x.nhiemVu.ma === 'CHUNG-11')!.nhiemVu).toMatchObject({ noiDung: LA.noiDung, tenRutGon: LA.tenRutGon, canNop: LA.canNop });
    expect(JSON.stringify(bc.kiemTra.loi.filter((l) => l.o === 'S13' || l.ma === 'C4'))).not.toMatch(/<script>|<img/);
    const viec = doi<ViecCuaDonVi>(await k.get('/api/viec-cua-toi'));
    expect(viec.coThoiHan.find((x) => x.nhiemVu.ma === 'CHUNG-12')!.nhiemVu).toMatchObject({ noiDung: LA.noiDung, canNop: LA.canNop });
    // Tên đơn vị lạ tới trang của chính đơn vị đó.
    expect((await layBaoCao(b.dv.K6.tk!.k, q2)).donVi.ten).toBe(LA.tenDonVi);
  });

  it('Excel số liệu và Excel nhiệm vụ: chữ lạ nằm trong ô chuỗi, không ô nào thành công thức, không liên kết; Word: chỉ nằm trong <w:t>, không thêm thẻ nào', async () => {
    // BNC gửi quý II có số ô S13 và kết quả việc CHUNG-11; Phòng 2 xác nhận: nội dung mới đi vào ba tệp.
    const k = b.dv.BNC.tk!.k;
    const du = await dienDu(k, q2, { so: { S13: 3 }, viec: { 'CHUNG-11': 'Kết quả việc CHUNG-11 quý II (mẫu).' } });
    expect(du.kiemTra.loi).toEqual([]);
    const gui = doi<BaoCaoQuy>(await guiBaoCao(k, q2, du.phienBan));
    expect((await xacNhanBaoCao(b.thamDinh.k, gui.id!, gui.phienBan, true)).status).toBe(200);

    const tep = { soLieu: await taiTepXuat(b.thamDinh.k, 'so-lieu.xlsx', { kyId: q2 }), nhiemVu: await taiTepXuat(b.thamDinh.k, 'nhiem-vu.xlsx', { kyId: q2 }) };
    for (const [ten, t] of Object.entries(tep)) {
      const x = docXlsxCoKieu(t);
      expect([x.coCongThuc, x.kieuLa], ten).toEqual([false, []]);
      for (const [muc, noiDung] of docZip(t)) {
        const chu = noiDung.toString('utf8');
        if (muc.startsWith('xl/worksheets/')) expect(chu, `${ten} ${muc}`).not.toMatch(/<f[\s>/]|t="(?:str|e|b|inlineStr|d)"|<hyperlink|<dataValidation|<definedName|<oleObject/);
        if (/\.(xml|rels)$/.test(muc)) expect(chu, `${ten} ${muc}`).not.toMatch(/TargetMode="External"|<!DOCTYPE|<!ENTITY|<script|<img|<svg|<w:fld|<w:instrText/);
      }
    }
    const oSoLieu = docXlsxCoKieu(tep.soLieu);
    const moiO = (x: ReturnType<typeof docXlsxCoKieu>): string[] => x.tenTrang.flatMap((t) => trangCua(x, t).flatMap((d) => d.map((o) => String(o))));
    const chuSoLieu = moiO(oSoLieu);
    expect(chuSoLieu).toContain(`S13. ${LA.tenO} (${LA.donViTinh.toLowerCase()})`);
    expect(chuSoLieu).toContain(LA.tenDonVi);
    const chuNhiemVu = moiO(docXlsxCoKieu(tep.nhiemVu));
    expect(chuNhiemVu).toContain(LA.noiDung);
    expect(chuNhiemVu).toContain(LA.tenDonVi);
    // Không ô chuỗi nào chỉ gồm một phần của chữ lạ (chữ không bị tách thành nhiều ô).
    expect(chuNhiemVu.filter((c) => c.includes('DDEAUTO')).every((c) => c.includes(LA.noiDung))).toBe(true);

    const w = docDocx(await taiTepXuat(b.lanhDao.k, 'bao-cao.docx', { kyId: q2 }));
    expect(w.chu).toContain(LA.tenRutGon);
    expect(w.chu).toContain(LA.tenO);
    expect(w.xml).not.toMatch(/<w:(fldSimple|instrText|fldChar|hyperlink|object|altChunk|pict|drawing|smartTag|sdt|customXml|ins|del)[\s>/]/);
    expect(w.xml).not.toMatch(/<(script|img|svg|a|b|f|si|c|v)[\s>/]/);
    expect(tenThe(w.xml)).toEqual(theWordGoc);
  });

  it('nhật ký: giữ đủ nội dung trước và sau của lệnh danh mục dưới dạng chữ; trang nhật ký trả JSON', async () => {
    const dong = await b.bo.db.nhatKy.findMany({ where: { hanhDong: { in: ['danh_muc.them_o', 'danh_muc.them_viec', 'don_vi.sua'] } }, orderBy: { id: 'asc' } });
    expect(dong.map((d) => d.hanhDong)).toEqual(['danh_muc.them_o', 'danh_muc.them_viec', 'danh_muc.them_viec', 'don_vi.sua']);
    expect(dong[0]!.chiTiet).toMatchObject({ maO: 'S13', ma: 'S13', ten: LA.tenO, donViTinh: LA.donViTinh, canCu: LA.canCu, aiBao: LA.aiBao });
    expect(dong[1]!.chiTiet).toMatchObject({ maViec: 'CHUNG-11', noiDung: LA.noiDung, tenRutGon: LA.tenRutGon, canNop: LA.canNop });
    expect(dong[3]!.chiTiet).toMatchObject({ truoc: { ten: 'Xã Mẫu K6' }, sau: { ten: LA.tenDonVi } });
    const res = await b.quanTri.k.get('/api/quan-tri/nhat-ky?hanhDong=danh_muc.them_o');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/^application\/json/);
    expect(JSON.stringify(res.body)).toContain(JSON.stringify(LA.tenO).slice(1, -1));
  });

  it('ký tự điều khiển, ký tự vô hình, dấu đổi chiều chữ, xuống dòng, tab: bị bỏ hoặc gộp thành một dấu cách trước khi lưu (ô, việc, cả khi sửa)', async () => {
    const qt = b.quanTri.k;
    const BAN = '  Tên\u200B có\u202E ký\u0007 tự\u2066 lạ\u2069\r\n dòng\thai\uFEFF \u00A0 cuối  ';
    const SACH = 'Tên có ký tự lạ dòng hai cuối';
    const o = await themO(qt, q2, { ma: ' s14\u200B ', ten: BAN, donViTinh: ' Vụ\u200F ', canCu: BAN, aiBao: BAN });
    expect(o).toMatchObject({ ma: 'S14', ten: SACH, donViTinh: 'Vụ', canCu: SACH, aiBao: SACH });
    const v = await themViec(b.bo, qt, 'HDND', { noiDung: BAN, tenRutGon: BAN, canNop: BAN, chuKy: 'MOI_QUY' });
    expect(v).toMatchObject({ noiDung: SACH, tenRutGon: SACH, canNop: SACH });
    const sua = await goiSuaViec(qt, v.id, thanSuaViec(v, { noiDung: `${BAN} đã sửa\u202E`, tenRutGon: '\u200B \u202E' }));
    expect(sua.status, cauLoi(sua)).toBe(200);
    expect((sua.body as { data: { noiDung: string; tenRutGon: string | null } }).data).toMatchObject({ noiDung: `${SACH} đã sửa`, tenRutGon: null });
    const suaO = await goiSuaO(qt, o.id, thanSuaO(o, { aiBao: ' \u200B ' }));
    expect((suaO.body as { data: { aiBao: string | null } }).data.aiBao).toBeNull();
    // Không dòng nào trong hai bảng danh mục còn ký tự điều khiển, vô hình hay đổi chiều.
    const moi = [...(await b.bo.db.chiTieu.findMany()), ...(await b.bo.db.nhiemVu.findMany())];
    for (const d of moi) expect(JSON.stringify(d)).not.toMatch(/\\u(00[01][0-9a-f]|200[b-f]|202[a-e]|206[6-9]|feff)|\\[nrt]/i);
  });

  it('trường bắt buộc chỉ gồm ký tự vô hình hoặc khoảng trắng coi như để trống: 400 nêu đúng trường, không ghi', async () => {
    const qt = b.quanTri.k;
    const nhomId = (await b.bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: 'CHUNG' } })).id;
    const RONG = ' \u200B\u202E\t ';
    const viec = await goiThemViec(qt, { ...thanViec({ noiDung: RONG, tenRutGon: RONG, canNop: RONG, chuKy: 'MOI_QUY' }), nhomId });
    expect(viec.status).toBe(400);
    expect(loiO(viec)).toEqual([
      { path: 'noiDung', message: 'Ghi nội dung nhiệm vụ.' },
      { path: 'tenRutGon', message: 'Việc chung phải có tên rút gọn để hiện ở trang Tổng quan.' },
      { path: 'canNop', message: 'Ghi đơn vị cần nộp gì.' },
    ]);
    const o = await goiThemO(qt, { ...thanO({ ma: 'S15', ten: RONG, donViTinh: RONG, canCu: RONG }), tuKyId: q2 });
    expect(o.status).toBe(400);
    expect(loiO(o)).toEqual([
      { path: 'ten', message: 'Ghi tên ô số liệu.' },
      { path: 'donViTinh', message: 'Ghi đơn vị tính.' },
      { path: 'canCu', message: 'Ghi căn cứ.' },
    ]);
    expect(await b.bo.db.chiTieu.count({ where: { ma: 'S15' } })).toBe(0);
    expect(await b.bo.db.nhiemVu.count({ where: { ma: 'CHUNG-13' } })).toBe(0);
  });

  it('giới hạn độ dài đếm sau chuẩn hóa: đúng giới hạn thì nhận, quá một ký tự thì 400; chữ gõ dạng tổ hợp không bị đếm oan; chữ thô quá hai lần giới hạn bị chặn ở cổng vào', async () => {
    const qt = b.quanTri.k;
    const nhomId = (await b.bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: 'HDND' } })).id;
    const dai = (n: number): string => 'ă'.repeat(n);
    const GIOI_HAN_VIEC: [string, number, string][] = [['noiDung', 1000, '1.000'], ['tenRutGon', 60, '60'], ['canNop', 300, '300']];
    for (const [truong, n, hien] of GIOI_HAN_VIEC) {
      const qua = await goiThemViec(qt, { ...thanViec({ [truong]: dai(n + 1), chuKy: 'MOI_QUY' }), nhomId });
      expect([qua.status, loiO(qua)], truong).toEqual([400, [{ path: truong, message: `Chỉ viết tối đa ${hien} ký tự.` }]]);
      const tho = await goiThemViec(qt, { ...thanViec({ [truong]: dai(n * 2 + 1), chuKy: 'MOI_QUY' }), nhomId });
      // INFO-104 (đợt 6 phần 2): câu của cổng vào (chữ thô quá hai lần giới hạn) nay cũng viết "1.000" có dấu chấm hàng nghìn,
      // giống câu của lớp đếm sau chuẩn hóa ngay trên; trước đó cổng vào viết "1000".
      expect([tho.status, loiO(tho)], truong).toEqual([400, [{ path: truong, message: `Chỉ viết tối đa ${hien} ký tự.` }]]);
    }
    // Đúng giới hạn ở cả ba trường; nội dung gõ dạng tổ hợp (a + dấu rời) dài gấp đôi khi còn thô.
    const toHop = 'a\u0306'.repeat(1000);
    expect(toHop).toHaveLength(2000);
    const vua = await goiThemViec(qt, { ...thanViec({ noiDung: toHop, tenRutGon: dai(60), canNop: dai(300), chuKy: 'MOI_QUY' }), nhomId });
    expect(vua.status, cauLoi(vua)).toBe(201);
    expect((vua.body as { data: { noiDung: string } }).data.noiDung).toBe(dai(1000));

    const GIOI_HAN_O: [string, number][] = [['ten', 200], ['donViTinh', 30], ['canCu', 300], ['aiBao', 100]];
    for (const [truong, n] of GIOI_HAN_O) {
      const qua = await goiThemO(qt, { ...thanO({ ma: 'S20', [truong]: dai(n + 1) }), tuKyId: q2 });
      expect([qua.status, loiO(qua)], truong).toEqual([400, [{ path: truong, message: `Chỉ viết tối đa ${n} ký tự.` }]]);
      const tho = await goiThemO(qt, { ...thanO({ ma: 'S20', [truong]: dai(n * 2 + 1) }), tuKyId: q2 });
      expect([tho.status, loiO(tho)], truong).toEqual([400, [{ path: truong, message: `Chỉ viết tối đa ${n} ký tự.` }]]);
    }
    const vuaO = await goiThemO(qt, { ...thanO({ ma: 'S20', ten: dai(200), donViTinh: dai(30), canCu: dai(300), aiBao: dai(100) }), tuKyId: q2 });
    expect(vuaO.status, cauLoi(vuaO)).toBe(201);
    // Thân quá lớn (trên giới hạn JSON chung) không tới được dịch vụ.
    const lon = await goiThemViec(qt, { ...thanViec({ noiDung: 'a'.repeat(300_000), chuKy: 'MOI_QUY' }), nhomId });
    expect([400, 413]).toContain(lon.status);
  });

  it('mã việc do hệ thống sinh: gửi kèm mã, nhóm lạ, id lạ đều không đặt được mã; sửa việc không đổi được mã, nhóm', async () => {
    const qt = b.quanTri.k;
    const nhomId = (await b.bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: 'HDND' } })).id;
    const soViec = await b.bo.db.nhiemVu.count();
    for (const them of [{ ma: 'CHUNG-01' }, { ma: 'HDND-99' }, { id: 1 }, { thuTu: 0 }, { anTuLuc: null }, { phienBan: 5 }, { nhomMa: 'CHUNG' }]) {
      const res = await goiThemViec(qt, { ...thanViec({ chuKy: 'MOI_QUY' }), nhomId, ...them });
      expect(res.status, JSON.stringify(them)).toBe(400);
    }
    for (const nhom of [0, -1, 987_654, 1.5, '1', null]) {
      const res = await goiThemViec(qt, { ...thanViec({ chuKy: 'MOI_QUY' }), nhomId: nhom });
      expect([400, 404], JSON.stringify(nhom)).toContain(res.status);
    }
    expect(await b.bo.db.nhiemVu.count()).toBe(soViec);
    const v = await timViec(qt, 'HDND-02');
    for (const them of [{ ma: 'HDND-77' }, { nhomId: 1 }, { id: 1 }]) {
      expect((await goiSuaViec(qt, v.id, { ...thanSuaViec(v), ...them })).status, JSON.stringify(them)).toBe(400);
    }
    expect((await timViec(qt, 'HDND-02')).phienBan).toBe(v.phienBan);
    // Mã mới luôn là số kế tiếp của nhóm, kể cả khi việc có số lớn nhất đang ẩn.
    expect((await dsViec(qt)).nhom.find((n) => n.ma === 'HDND')!.nhiemVu.map((x) => x.ma).every((m) => /^HDND-\d{2}$/.test(m))).toBe(true);
  });

  it('mã ô: chỉ 1 đến 3 chữ cái La-tinh in hoa rồi 1 hoặc 2 chữ số; chữ có dấu, chữ Kirin, chữ rộng, ký hiệu, khoảng trắng ở giữa đều 400; mã lưu luôn là ASCII', async () => {
    const qt = b.quanTri.k;
    const CAU = 'Mã ô gồm 1 đến 3 chữ cái in hoa không dấu rồi 1 hoặc 2 chữ số, ví dụ S13.';
    const SAI = ['', 'S', '13', 'S013', 'ABCD1', 'S 13', 'S-13', 'S13<', "S13'", 'S13;--', 'Đ1', 'Š13', '\u0405' + '13', '\uFF3313', 'S1\uFF13', 'S٣', '../S1', 'S13\nS14', '=S13', '%53%31'];
    for (const ma of SAI) {
      const res = await goiThemO(qt, { ...thanO({ ma }), tuKyId: q2 });
      expect(res.status, JSON.stringify(ma)).toBe(400);
      expect(loiO(res).filter((l) => l.path === 'ma').map((l) => l.message), JSON.stringify(ma)).toEqual([CAU]);
    }
    expect((await goiThemO(qt, { ...thanO({ ma: 'S'.repeat(21) }), tuKyId: q2 })).status).toBe(400);
    expect((await goiThemO(qt, { ...thanO({ ma: 13 }), tuKyId: q2 })).status).toBe(400);
    // Chữ thường và khoảng trắng hai đầu được chấp nhận rồi viết hoa; sửa mã cũng theo đúng mẫu.
    const o = await themO(qt, q2, { ma: ' zz7 ' });
    expect(o.ma).toBe('ZZ7');
    expect((await goiSuaO(qt, o.id, thanSuaO(o, { ma: 'ZZ7<script>' }))).status).toBe(400);
    expect((await goiSuaO(qt, o.id, { ...thanSuaO(o), id: 1 })).status).toBe(400);
    expect((await goiSuaO(qt, o.id, { ...thanSuaO(o), thuTu: 0 })).status).toBe(400);
    for (const c of (await dsO(qt)).chiTieu) expect(c.ma).toMatch(/^[A-Z]{1,3}[0-9]{1,2}$/);
    expect((await timO(qt, 'ZZ7')).phienBan).toBe(o.phienBan);
  });

  it('ô tiền: đơn vị tính luôn là "Triệu đồng" dù gõ gì khác chữ hoa thường; gõ đơn vị khác thì 400', async () => {
    const qt = b.quanTri.k;
    const sai = await goiThemO(qt, { ...thanO({ ma: 'S30', kieu: 'TIEN', donViTinh: 'Nghìn đồng' }), tuKyId: q2 });
    expect([sai.status, loiO(sai)]).toEqual([400, [{ path: 'donViTinh', message: 'Ô tiền luôn nhập và hiện theo triệu đồng: ghi "Triệu đồng".' }]]);
    const dung = await themO(qt, q2, { ma: 'S30', kieu: 'TIEN', donViTinh: ' triệu   ĐỒNG ' });
    expect(dung.donViTinh).toBe('Triệu đồng');
  });
});
