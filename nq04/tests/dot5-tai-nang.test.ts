// Đợt 5, phần 1 (ARCHITECTURE.md mục 20.1 "trần công việc", 20.11 điểm 12, 20.14): tải nặng.
//
// Mục tiêu của thiết kế, đo ở 192 đơn vị × 4 quý đủ số liệu và một đơn vị có 5.000 mục dự án, nhà đất:
//   - mỗi đường dẫn tổng hợp trả lời dưới 1 giây, phản hồi dưới 300 KB (riêng khó khăn, đề xuất có trần bằng số đơn vị ×
//     2.000 ký tự, không phân trang);
//   - xuất tệp không giữ luồng chính quá 1 giây, nghĩa là người khác vẫn được trả lời trong lúc một tệp đang dựng.
// Dữ liệu ở đây là trường hợp xấu: mọi báo cáo đã xác nhận, mọi đơn vị viết kín hai ô khó khăn và đề xuất (1.000 ký tự có
// dấu mỗi ô), mọi việc có thời hạn đều chậm và có lý do dài 1.000 ký tự (bảng "việc chậm" của Word chạm trần 500 dòng).
// Số đo in ra màn hình ở dòng bắt đầu bằng "DO5" để ghi vào AUDIT.md; ngưỡng trong test là mục tiêu của thiết kế.
import { monitorEventLoopDelay, performance } from 'node:perf_hooks';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { boDau } from '@/core/chuan-hoa';
import { datNgayNghiepVu } from './helpers/dot-3';
import { dungBoDot5, goiBang, goiHoSo, goiKhoKhan, goiKhoa, goiSoLieu, goiTongQuan, goiXuat, MUOI_HAI_SO } from './helpers/dot-5';
import type { BoDot5 } from './helpers/dot-5';
import type { Khach } from './helpers/khach';

const NGAY = '2028-01-20';
const SO_XA = 166;
const SO_SO = 20;
const KB = 1024;
/** 1.000 ký tự có dấu. */
const DOAN_DAI = 'Khó khăn về nhân lực, kinh phí và thời gian thực hiện (mẫu). '.repeat(20).slice(0, 1000);

interface SoDo {
  ten: string;
  ms: number[];
  kb: number;
}

describe('Tải nặng: 192 đơn vị × 4 quý đủ số liệu, một đơn vị 5.000 mục dự án và nhà đất', () => {
  let b: BoDot5;
  let k: Khach;
  let q: Record<1 | 2 | 3 | 4, number>;
  let idNang: number;
  let idThuong: number;
  const ketQua: SoDo[] = [];

  /** Gọi ba lần, ghi thời gian từng lần và cỡ phản hồi. */
  async function do3(ten: string, goi: () => Promise<{ status: number; body: unknown; text?: string }>): Promise<SoDo> {
    const ms: number[] = [];
    let kb = 0;
    for (let i = 0; i < 3; i++) {
      const t0 = performance.now();
      const res = await goi();
      ms.push(Math.round(performance.now() - t0));
      expect(res.status, ten).toBe(200);
      kb = Math.round(((Buffer.isBuffer(res.body) ? res.body.length : Buffer.byteLength(res.text ?? JSON.stringify(res.body))) / KB) * 10) / 10;
    }
    const d = { ten, ms, kb };
    ketQua.push(d);
    return d;
  }
  const giua = (ms: number[]): number => [...ms].sort((x, y) => x - y)[1]!;

  beforeAll(async () => {
    b = await dungBoDot5();
    datNgayNghiepVu(NGAY);
    k = b.thamDinh.k;
    q = b.ky.quy;
    const db = b.bo.db;
    for (const n of [1, 2, 3] as const) await b.datKy(q[n], 'DA_KHOA');
    await b.datKy(q[4], 'DANG_MO');

    const RIENG: [string, string, 'CONG_AN' | 'VIEN_KIEM_SAT' | 'TOA_AN' | null][] = [
      ['Cơ quan Mẫu T1', 'IV.4', 'CONG_AN'],
      ['Cơ quan Mẫu T2', 'IV.5', 'VIEN_KIEM_SAT'],
      ['Cơ quan Mẫu T3', 'IV.6', 'TOA_AN'],
      ['Cơ quan Mẫu T4', 'IV.2', null],
      ['Cơ quan Mẫu T5', 'IV.8', null],
      ['Cơ quan Mẫu T6', 'IV.3', null],
    ];
    const dong = [
      ...Array.from({ length: SO_XA }, (_, i) => ({ ten: `Xã Mẫu T${String(i + 1).padStart(3, '0')}`, loai: 'XA_PHUONG' as const, mucViecRieng: null, bieuSoRieng: null })),
      ...Array.from({ length: SO_SO }, (_, i) => ({ ten: `Sở Mẫu T${String(i + 1).padStart(2, '0')}`, loai: 'SO_NGANH' as const, mucViecRieng: null, bieuSoRieng: null })),
      ...RIENG.map(([ten, mucViecRieng, bieuSoRieng]) => ({ ten, loai: 'CO_QUAN_RIENG' as const, mucViecRieng, bieuSoRieng })),
    ];
    const donVi = await db.donVi.createManyAndReturn({ data: dong.map((d) => ({ ...d, tenKhongDau: boDau(d.ten) })), select: { id: true, ten: true, mucViecRieng: true, bieuSoRieng: true } });
    expect(donVi).toHaveLength(192);
    idNang = donVi[0]!.id;
    idThuong = donVi[1]!.id;
    const luc = new Date('2027-04-03T02:00:00.000Z');
    await db.soLieuNen.createMany({
      data: donVi.map((d, i) => ({ donViId: d.id, kyId: b.ky.nen, trangThai: 'DA_XAC_NHAN' as const, conPhaiThuHoi: BigInt(100_000 + i * 1_000), donTon: 20 + (i % 7), guiLuc: luc, xacNhanLuc: luc, phienBan: 1 })),
    });

    const chiTieu = await db.chiTieu.findMany({ select: { id: true, ma: true, bieuSoRieng: true } });
    const nhom = await db.nhomNhiemVu.findMany({ include: { nhiemVu: true } });
    const viecChung = nhom.find((n) => n.laViecChung)!.nhiemVu;
    const khongNhapSo = new Set(donVi.filter((d) => d.mucViecRieng === 'IV.3').map((d) => d.id));

    const baoCao = await db.baoCaoKy.createManyAndReturn({
      data: donVi.flatMap((d) => ([1, 2, 3, 4] as const).map((n) => ({ donViId: d.id, kyId: q[n], trangThai: 'DA_XAC_NHAN' as const, khoKhan: DOAN_DAI, deXuat: DOAN_DAI, guiLuc: luc, xacNhanLuc: luc, phienBan: 1 }))),
      select: { id: true, donViId: true, kyId: true },
    });
    expect(baoCao).toHaveLength(768);
    const rieng = new Map(donVi.map((d) => [d.id, d.bieuSoRieng]));
    const soLieu = baoCao.flatMap((bc, i) => {
      if (khongNhapSo.has(bc.donViId)) return [];
      return chiTieu
        .filter((c) => c.bieuSoRieng === null || c.bieuSoRieng === rieng.get(bc.donViId))
        .map((c, j) => {
          const s = MUOI_HAI_SO.indexOf(c.ma as (typeof MUOI_HAI_SO)[number]);
          // S04, S05 không vượt S03; S10 không vượt S09; S08 và S11 nhỏ hơn số phải thu, số đơn nhận để số cuối kỳ không âm.
          const giaTri = c.ma === 'S07' ? 50_000 + (i % 13) * 1_000 : c.ma === 'S08' ? 20_000 + (i % 5) * 1_000 : c.ma === 'S09' ? 30 + (i % 9) : c.ma === 'S11' ? 10 + (i % 4) : s === 3 || s === 4 || s === 9 ? i % 3 : 3 + ((i + j) % 11);
          return { baoCaoKyId: bc.id, chiTieuId: c.id, giaTri: BigInt(giaTri) };
        });
    });
    for (let i = 0; i < soLieu.length; i += 2_000) await db.soLieu.createMany({ data: soLieu.slice(i, i + 2_000) });
    const lapLai = viecChung.filter((v) => v.chuKy !== 'KHONG');
    const ketQuaViec = baoCao.flatMap((bc) => (khongNhapSo.has(bc.donViId) ? [] : lapLai.map((v) => ({ baoCaoKyId: bc.id, nhiemVuId: v.id, noiDung: 'Đã thực hiện trong quý (mẫu).' }))));
    for (let i = 0; i < ketQuaViec.length; i += 2_000) await db.ketQuaViec.createMany({ data: ketQuaViec.slice(i, i + 2_000) });

    // Mọi việc chung có thời hạn đều chậm: nửa đang làm (quá hạn), nửa hoàn thành chậm; lý do dài 1.000 ký tự.
    const coHan = viecChung.filter((v) => v.hanNgay !== null);
    expect(coHan).toHaveLength(4);
    await db.viecDonVi.createMany({
      data: donVi.flatMap((d, i) =>
        khongNhapSo.has(d.id)
          ? []
          : coHan.map((v, j) =>
              (i + j) % 2 === 0
                ? { nhiemVuId: v.id, donViId: d.id, trangThai: 'DANG_LAM' as const, lyDoCham: DOAN_DAI, ngayDuKien: '2028-06-30', phienBan: 1 }
                : { nhiemVuId: v.id, donViId: d.id, trangThai: 'HOAN_THANH' as const, deNghi: 'HOAN_THANH' as const, ngayXongThucTe: '2027-12-01', lyDoCham: DOAN_DAI, guiLuc: luc, xacNhanLuc: luc, phienBan: 2 },
            ),
      ),
    });

    // Một đơn vị có 5.000 mục, rải trên 30 xã.
    const xa = donVi.slice(0, 30).map((d) => d.id);
    const nguoi = b.quanTri.id;
    for (let i = 0; i < 5_000; i += 500) {
      const tao = await db.mucTaiSan.createManyAndReturn({
        data: Array.from({ length: 500 }, (_, j) => {
          const n = i + j;
          const loai = n % 2 === 0 ? ('NHA_DAT' as const) : ('DU_AN' as const);
          const ten = `${loai === 'NHA_DAT' ? 'Trụ sở' : 'Dự án'} mẫu tải nặng số ${n + 1}`;
          const kieu = n % 3;
          return {
            ma: `${loai === 'NHA_DAT' ? 'ND' : 'DA'}-T${String(n).padStart(5, '0')}`,
            loai,
            ten,
            tenSoSanh: boDau(ten),
            donViId: idNang,
            hienTrang: 'Hiện trạng (mẫu).',
            phuongAn: kieu === 0 ? ('CHUA_CO' as const) : ('KHAC' as const),
            phuongAnKhac: kieu === 0 ? null : 'Phương án (mẫu).',
            hanXuLy: kieu === 0 ? null : n % 2 === 0 ? '2027-06-30' : '2028-12-31',
            ngayXuLyXong: kieu === 2 ? '2027-12-01' : null,
            tinhTrang: kieu === 0 ? ('CHUA_CO_PHUONG_AN' as const) : kieu === 1 ? ('DA_CO_PHUONG_AN' as const) : ('DA_XU_LY_XONG' as const),
            phienBan: 1,
            taoBoiId: nguoi,
          };
        }),
        select: { id: true },
      });
      await db.mucTaiSanDiaBan.createMany({ data: tao.map((t, j) => ({ mucTaiSanId: t.id, diaBanId: xa[(i + j) % xa.length]! })) });
    }
    expect(await db.mucTaiSan.count({ where: { donViId: idNang } })).toBe(5_000);
  }, 600_000);

  afterAll(() => b.dong());

  it('sáu đường dẫn tổng hợp: mỗi đường dưới 1 giây (lần giữa trong ba lần) và phản hồi dưới 300 KB; khó khăn, đề xuất trong trần của thiết kế', async () => {
    const tq = await do3('tong-quan', () => goiTongQuan(k, { kyId: q[4] }));
    const sl = await do3('so-lieu S07', () => goiSoLieu(k, { kyId: q[4], chiTieu: 'S07' }));
    const bg = await do3('bang-don-vi (191 dòng)', () => goiBang(k, { kyId: q[4] }));
    const bgLoc = await do3('bang-don-vi lọc cao bất thường', () => goiBang(k, { kyId: q[4], loc: 'CAO_BAT_THUONG' }));
    const kh = await do3('don-vi theo khoa (tổng S01)', () => goiKhoa(k, `so:${q[4]}:S01:TAT_CA`));
    const kh2 = await do3('don-vi theo khoa (việc quá hạn)', () => goiKhoa(k, 'xl:VIEC_QUA_HAN'));
    const hsNang = await do3('ho-so đơn vị 5.000 mục', () => goiHoSo(k, idNang));
    const hs = await do3('ho-so đơn vị thường', () => goiHoSo(k, idThuong));
    const kk = await do3('kho-khan-de-xuat (192 đơn vị viết kín)', () => goiKhoKhan(k, { kyId: q[4] }));
    for (const d of [tq, sl, bg, bgLoc, kh, kh2, hsNang, hs, kk]) expect(giua(d.ms), `${d.ten}: ${d.ms.join(', ')} ms`).toBeLessThan(1_000);
    for (const d of [tq, sl, bg, bgLoc, kh, kh2, hsNang, hs]) expect(d.kb, d.ten).toBeLessThan(300);
    // Trần của khó khăn, đề xuất: 192 đơn vị × 2.000 ký tự. Chữ có dấu chiếm tới 3 byte một ký tự.
    expect(kk.kb).toBeLessThan((192 * 2_000 * 3) / KB + 100);
    // Bảng trả đủ 191 dòng của các đơn vị phải nhập số (đơn vị thứ 192 không nhập số, đếm riêng); danh sách của một con
    // số nhiều nhất bằng số đơn vị.
    const bang = (await goiBang(k, { kyId: q[4] })).body as { data: { dong: unknown[]; tongSoDonVi: number; soDonViDaXacNhan: number; khongNhapSo: { giaTri: number } } };
    expect([bang.data.dong.length, bang.data.tongSoDonVi, bang.data.soDonViDaXacNhan, bang.data.khongNhapSo.giaTri]).toEqual([191, 191, 191, 1]);
    const ds = (await goiKhoa(k, `so:${q[4]}:S01:TAT_CA`)).body as { data: { dong: unknown[] } };
    expect(ds.data.dong).toHaveLength(191);
  }, 300_000);

  it('ba tệp xuất, theo quý và cả năm: mỗi tệp dưới 3 giây; trong lúc dựng tệp, luồng chính không bị giữ quá 1 giây và người khác vẫn được trả lời', async () => {
    const TEP = ['so-lieu.xlsx', 'nhiem-vu.xlsx', 'bao-cao.docx'] as const;
    for (const t of TEP) {
      for (const [nhan, chon] of [['quý', { kyId: q[4] }], ['năm', { nam: 2027 }]] as const) {
        // Lần đầu: đo riêng thời gian luồng chính bị giữ dài nhất.
        const giu = monitorEventLoopDelay({ resolution: 10 });
        giu.enable();
        const t0 = performance.now();
        const res = await goiXuat(k, t, chon);
        const ms = Math.round(performance.now() - t0);
        giu.disable();
        expect(res.status, `${t} ${nhan}`).toBe(200);
        const giuMs = Math.round(giu.max / 1e6);
        ketQua.push({ ten: `xuat ${t} ${nhan}, lần đầu; luồng chính bị giữ dài nhất ${giuMs} ms`, ms: [ms], kb: Math.round(((res.body as Buffer).length / KB) * 10) / 10 });
        expect(ms, `${t} ${nhan}`).toBeLessThan(3_000);
        expect(giuMs, `${t} ${nhan}: luồng chính bị giữ`).toBeLessThan(1_000);
      }
    }
    // Trong lúc tài khoản thẩm định xuất bản Word cả năm, Lãnh đạo gọi trang tổng quan: vẫn được trả lời nhanh.
    const xuat = goiXuat(k, 'bao-cao.docx', { nam: 2027 });
    const t0 = performance.now();
    const nhe = await goiTongQuan(b.lanhDao.k, { kyId: q[4] });
    const msNhe = Math.round(performance.now() - t0);
    expect((await xuat).status).toBe(200);
    expect(nhe.status).toBe(200);
    ketQua.push({ ten: 'tong-quan của người khác trong lúc đang xuất Word cả năm', ms: [msNhe], kb: 0 });
    expect(msNhe).toBeLessThan(2_000);
  }, 300_000);

  it('20 lời gọi tổng hợp cùng lúc của một tài khoản: máy chủ làm lần lượt, mỗi lời gọi vẫn dưới 1 giây; ghi lại thời gian người khác phải chờ (INFO-87)', async () => {
    // Sáu đường dẫn tổng hợp không có giới hạn số lần gọi, và mỗi lời gọi đọc lại cả ảnh chụp trong một mạch. Thiết kế 20.1
    // chỉ đặt mục tiêu cho TỪNG lời gọi (dưới 1 giây), nên test này chỉ giữ mục tiêu đó và đo phần còn lại để ghi vào báo cáo:
    // trong lúc một tài khoản gọi dồn dập, lời gọi của người khác phải chờ gần hết cả loạt.
    const giu = monitorEventLoopDelay({ resolution: 10 });
    giu.enable();
    const t0 = performance.now();
    const loat = Array.from({ length: 20 }, (_, i) => (i % 2 === 0 ? goiTongQuan(k, { kyId: q[4] }) : goiBang(k, { kyId: q[4] })));
    const nhe = b.lanhDao.k.get('/api/ky').then((res) => ({ res, ms: Math.round(performance.now() - t0) }));
    const ket = await Promise.all(loat);
    const tong = Math.round(performance.now() - t0);
    const cuaNguoiKhac = await nhe;
    giu.disable();
    expect(ket.map((r) => r.status)).toEqual(Array.from({ length: 20 }, () => 200));
    expect(cuaNguoiKhac.res.status).toBe(200);
    const giuMs = Math.round(giu.max / 1e6);
    ketQua.push({ ten: `20 lời gọi tổng hợp cùng lúc (10 tổng quan, 10 bảng đơn vị): cả loạt ${tong} ms; luồng chính bận liền dài nhất ${giuMs} ms; lời gọi nhẹ của người khác chờ`, ms: [cuaNguoiKhac.ms], kb: 0 });
    // Trung bình mỗi lời gọi trong loạt vẫn trong mục tiêu của thiết kế.
    expect(tong / 20).toBeLessThan(1_000);
  }, 120_000);

  it('không phản hồi tổng hợp nào mang danh sách 5.000 mục: hồ sơ của đơn vị nặng chỉ có số đếm', async () => {
    const res = await goiHoSo(k, idNang);
    const chu = JSON.stringify(res.body);
    expect(chu).not.toContain('mẫu tải nặng số');
    expect(chu.length).toBeLessThan(100 * KB);
    const tq = JSON.stringify((await goiTongQuan(k, { kyId: q[4] })).body);
    expect(tq).not.toContain('mẫu tải nặng số');
    // 5.000 mục chia đều hai loại: mỗi loại 2.500, chỉ là số đếm.
    const taiSan = ((await goiTongQuan(k, { kyId: q[4] })).body as { data: { taiSan: { loai: string; tong: { giaTri: number } }[] } }).data.taiSan;
    expect(taiSan.map((t) => [t.loai, t.tong.giaTri])).toEqual([['NHA_DAT', 2_500], ['DU_AN', 2_500]]);
  });

  it('in số đo của lượt chạy này (dòng "DO5") để ghi vào báo cáo kiểm toán', () => {
    expect(ketQua.length).toBeGreaterThanOrEqual(17);
    // eslint-disable-next-line no-console
    console.log(`DO5 ${JSON.stringify(ketQua)}`);
  });
});
