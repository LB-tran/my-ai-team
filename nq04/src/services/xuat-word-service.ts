// Xuất Word dự thảo báo cáo trình Ban Thường vụ Tỉnh ủy, theo quý hoặc cả năm (ARCHITECTURE.md mục 20.7).
//
// Hai phần tách rời: soanNoiDung() lấy số từ bộ tính và trả các khối trung tính; dungVanBan() bày các khối đó lên trang.
// Khi có mẫu thể thức của Ban thì chỉ thay dungVanBan().
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  PageOrientation,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { CAC_LOAI_DON_VI } from '@/core/kieu';
import type { KieuChiTieu, KyBaoCao, MaSoTuTinh, PhamViLoai } from '@/core/kieu';
import { tenKyTrongCau } from '@/core/ky';
import { hienNgay } from '@/core/ngay';
import { TEN_LOAI_DON_VI, TEN_LOAI_TAI_SAN, TEN_NHOM_VIEC, TEN_PHAM_VI_LOAI } from '@/core/nhan';
import { hienSo, hienTienTrieu } from '@/core/so';
import { bayGio } from '@/core/thoi-gian';
import { hienThuong } from '@/core/tong-hop';
import type { BoTinh } from '@/core/tong-hop';
import { CAC_NHOM_DEM } from '@/core/viec';
import { ghiNhatKy } from './audit-service';
import { boKyTuHong, nhuong } from './bang-tinh';
import { giaoDich } from './giao-dich';
import type { Db } from './giao-dich';
import { KIEU_TEP_DOCX } from './phieu-giao-service';
import type { TepTaiVe } from './phieu-giao-service';
import { chupBoTinh, docPhamViXuat } from './tong-hop-service';
import type { KyXuat, PhamViXuat } from './tong-hop-service';
import { tenTinhTrang } from './xuat-nhiem-vu-service';
import { CAU_MINH_HOA, cauChuaTinhDuoc, cauPhaiNhap, chuOTrong, chuTrongCuoiNam, coDuLieuMau, gioNgay, tinhTren } from './xuat-so-lieu-service';

/** Trần của mỗi danh sách dài. */
export const SO_DONG_WORD_TOI_DA = 500;
const CHUA_CO = 'Chưa có số liệu';

export type Khoi =
  | { loai: 'muc'; chu: string }
  | { loai: 'doan'; chu: string; dam?: boolean }
  /** `rong`: phần trăm bề rộng từng cột. `cotSo`: từ cột này trở đi căn phải. */
  | { loai: 'bang'; cot: string[]; rong: number[]; dong: string[][]; cotSo: number; dongCong?: boolean }
  /** Phần để trống cho người soạn. */
  | { loai: 'trong' };

const chuSo = (v: number | null, kieu: KieuChiTieu = 'DEM'): string => (v === null ? CHUA_CO : kieu === 'TIEN' ? hienTienTrieu(v) : hienSo(v));
const chuTyLe = (t: { tu: number; mau: number } | null): string =>
  t === null ? CHUA_CO : t.mau === 0 ? 'Không phát sinh' : `${hienThuong(t.tu * 100, t.mau)}%`;
const chiaDeu = (dau: number, soCot: number): number[] => [dau, ...Array.from({ length: soCot }, () => (100 - dau) / soCot)];
const CAC_COT_LOAI: PhamViLoai[] = ['TAT_CA', ...CAC_LOAI_DON_VI];
const TEN_COT_LOAI = CAC_COT_LOAI.map((l) => (l === 'TAT_CA' ? 'Toàn tỉnh' : TEN_PHAM_VI_LOAI[l]));

/** Kỳ dùng cho số ô, số việc ghi trong câu: kỳ đang xuất, hoặc quý gần nhất của năm. `cacKy` không bao giờ rỗng. */
const kyGanNhat = (pv: PhamViXuat): KyBaoCao => pv.ky ?? pv.cacKy.at(-1)!;

/** Cắt ở trần và ghi rõ còn bao nhiêu dòng, xem ở đâu. */
function catDai<T>(ds: readonly T[], xemO: string): { dau: T[]; con: Khoi[] } {
  const con = ds.length - SO_DONG_WORD_TOI_DA;
  return { dau: ds.slice(0, SO_DONG_WORD_TOI_DA), con: con > 0 ? [{ loai: 'doan', chu: `Còn ${hienSo(con)} dòng, xem ${xemO}.` }] : [] };
}

function tinhHinhBaoCao(bo: BoTinh, pv: PhamViXuat): Khoi[] {
  return pv.cacKy.flatMap((ky): Khoi[] => [
    { loai: 'doan', chu: `Báo cáo ${tenKyTrongCau(ky)}, hạn nộp ${hienNgay(ky.hanNop)}: ${tinhTren(bo.dau(ky, false))}.` },
    {
      loai: 'bang',
      cot: ['Loại đơn vị', 'Số đơn vị', 'Đã xác nhận', 'Chờ xác nhận', 'Trả lại', 'Chưa nộp', 'Nộp sau hạn'],
      rong: chiaDeu(28, 6),
      cotSo: 1,
      dongCong: true,
      dong: bo
        .tinhHinh(ky)
        .dong.map((d) => [
          d.loai === 'TAT_CA' ? 'Cộng' : TEN_LOAI_DON_VI[d.loai],
          ...[d.tong, d.daXacNhan, d.daGui, d.traLai, d.chuaNop, d.nopSauHan].map((s) => chuSo(s.giaTri)),
        ]),
    },
  ]);
}

function viecChung(bo: BoTinh, pv: PhamViXuat): Khoi[] {
  const viec = bo.viecChung(pv.ky);
  const ten = (v: (typeof viec)[number]): string => `${v.nhiemVu.ma}. ${v.nhiemVu.tenRutGon ?? v.nhiemVu.noiDung}`;
  const thuongXuyen = pv.cacKy.map((ky) => ({ ky, viec: bo.viecChung(ky).filter((v) => v.thuongXuyen && !v.thuongXuyen.nhacOQuyIV) }));
  return [
    { loai: 'doan', chu: `Việc có thời hạn: số đơn vị theo tình trạng đến ngày ${hienNgay(bo.anh.homNay)}.` },
    {
      loai: 'bang',
      cot: ['Nhiệm vụ', 'Số đơn vị', ...CAC_NHOM_DEM.map((ma) => TEN_NHOM_VIEC[ma])],
      rong: chiaDeu(24, 8),
      cotSo: 1,
      dong: viec.filter((v) => v.nhom).map((v) => [ten(v), chuSo(v.tong.giaTri), ...v.nhom!.map((n) => chuSo(n.so.giaTri))]),
    },
    ...thuongXuyen.flatMap(({ ky, viec: ds }): Khoi[] => [
      { loai: 'doan', chu: `Việc báo cáo hằng quý, ${tenKyTrongCau(ky)}.` },
      {
        loai: 'bang',
        cot: ['Nhiệm vụ', 'Số đơn vị có việc này', 'Đã xác nhận báo cáo', 'Đã báo cáo việc này'],
        rong: chiaDeu(52, 3),
        cotSo: 1,
        dong: ds.map((v) => [ten(v), ...[v.thuongXuyen!.coViec, v.thuongXuyen!.daXacNhan, v.thuongXuyen!.daBaoCao].map((s) => chuSo(s.giaTri))]),
      },
    ]),
    ...soLieuChung(bo, pv),
  ];
}

function soLieuChung(bo: BoTinh, pv: PhamViXuat): Khoi[] {
  const goc = pv.ky ? `so:${pv.ky.id}` : `nam:${pv.nam}`;
  const cot = bo.soChungCua(pv.cacKy);
  const den = bo.tinhDen(pv.nam);
  const tuTinh: string[][] = pv.ky
    ? bo.soTuTinh(pv.ky).map((s) => [
        s.ten + (s.kieu === 'TIEN' ? ' (triệu đồng)' : s.kieu === 'DEM' ? ' (đơn)' : ''),
        ...[s.toanTinh, ...s.theoLoai].map((o) => {
          const chu = s.kieu === 'TY_LE' ? chuTyLe(o.tyLe.tyLe) : chuSo(o.so.giaTri, s.kieu);
          return chu === CHUA_CO ? chuOTrong(o, CHUA_CO) : chu + (o.tamTinh ? ' (tạm tính)' : '');
        }),
      ])
    : (
        [
          ['Còn phải thu hồi cuối quý gần nhất (triệu đồng)', 'THU_HOI_CUOI', 'TIEN'],
          ['Đơn tồn cuối quý gần nhất (đơn)', 'DON_CUOI', 'DEM'],
        ] as const
      ).map(([ten, ma, kieu]) => [
        ten,
        ...CAC_COT_LOAI.map((l) => {
          const v = bo.so(`${goc}:${ma}:${l}`).giaTri;
          const ds = bo.donViNhapSo.filter((d) => l === 'TAT_CA' || d.donVi.loai === l);
          return v === null ? chuTrongCuoiNam(bo, pv.cacKy, ds, CHUA_CO) : chuSo(v, kieu);
        }),
      ]);
  const cauTren = pv.ky
    ? `Số liệu ${tenKyTrongCau(pv.ky)}, ${tinhTren(bo.dau(pv.ky, true))}.`
    : `Số liệu cộng các quý đã xác nhận của năm ${pv.nam}${den ? `, tính đến ${den}` : ''}: ${pv.cacKy
        .map((k) => `${tenKyTrongCau(k)} ${tinhTren(bo.dau(k, true))}`)
        .join('; ')}.`;
  return [
    { loai: 'doan', chu: `${cauTren} ${cauPhaiNhap(bo, kyGanNhat(pv))}` },
    {
      loai: 'bang',
      cot: ['Số liệu', ...TEN_COT_LOAI],
      rong: chiaDeu(44, 4),
      cotSo: 1,
      dong: [
        ...cot.map((c) => [
          `${c.ma}. ${c.ten} (${c.donViTinh.toLowerCase()})`,
          ...CAC_COT_LOAI.map((l) => chuSo(bo.so(`${goc}:${c.ma}:${l}`).giaTri, c.kieu)),
        ]),
        ...tuTinh,
      ],
    },
    ...(pv.ky ? [] : tyLeTungQuy(bo, pv)),
    ...pv.cacKy.flatMap((ky): Khoi[] => {
      const cau = cauChuaTinhDuoc(bo, ky, pv.ky ? 'tổng và tỷ lệ' : 'tỷ lệ');
      return cau === null ? [] : [{ loai: 'doan', chu: `${ky.ten}: ${cau}` }];
    }),
  ];
}

/** Đặc tả không nêu cách tính tỷ lệ cho cả năm nên bản cả năm ghi tỷ lệ của từng quý (mục 20.14 điểm 1). */
function tyLeTungQuy(bo: BoTinh, pv: PhamViXuat): Khoi[] {
  const dong = pv.cacKy.flatMap((ky): string[][] => {
    const dau = bo.dau(ky, true);
    if (dau.soDonViDaXacNhan === 0) return [];
    const tuTinh = bo.soTuTinh(ky);
    const o = (ma: MaSoTuTinh): string => {
      const x = tuTinh.find((s) => s.ma === ma)!.toanTinh;
      return x.tyLe.tyLe === null ? chuOTrong(x, CHUA_CO) : chuTyLe(x.tyLe.tyLe) + (x.tamTinh ? ' (tạm tính)' : '');
    };
    return [[ky.ten, `${dau.soDonViDaXacNhan}/${dau.tongSoDonVi}`, o('TY_LE_THU_HOI'), o('TY_LE_DON')]];
  });
  return [
    { loai: 'doan', chu: 'Tỷ lệ theo từng quý', dam: true },
    { loai: 'doan', chu: 'Cả năm không có tỷ lệ chung; dưới đây là tỷ lệ của từng quý.' },
    dong.length === 0
      ? { loai: 'doan', chu: CHUA_CO }
      : { loai: 'bang', cot: ['Quý', 'Số đơn vị đã xác nhận', 'Tỷ lệ thu hồi', 'Tỷ lệ giải quyết đơn'], rong: chiaDeu(25, 3), cotSo: 1, dong },
  ];
}

function viecRieng(bo: BoTinh, pv: PhamViXuat): Khoi[] {
  return [
    { loai: 'doan', chu: `Tình trạng các việc có thời hạn đến ngày ${hienNgay(bo.anh.homNay)}.` },
    {
      loai: 'bang',
      cot: ['Nhóm việc', 'Số việc', 'Có thời hạn', ...CAC_NHOM_DEM.map((ma) => TEN_NHOM_VIEC[ma])],
      rong: chiaDeu(22, 9),
      cotSo: 1,
      dong: bo.nhomRieng(kyGanNhat(pv)).map((n) => [n.nhom.ten, chuSo(n.soViec), chuSo(n.coThoiHan), ...n.tinhTrang.map((t) => chuSo(t.so.giaTri))]),
    },
  ];
}

function taiSan(bo: BoTinh): Khoi[] {
  return [
    { loai: 'doan', chu: `Số liệu đến ngày ${hienNgay(bo.anh.homNay)}.` },
    {
      loai: 'bang',
      cot: ['Loại', 'Tổng số', 'Chưa có phương án', 'Đã có phương án', 'Đã xử lý xong', 'Quá hạn xử lý', 'Đơn vị chưa khai'],
      rong: chiaDeu(28, 6),
      cotSo: 1,
      dong: bo
        .taiSan()
        .map((t) => [
          TEN_LOAI_TAI_SAN[t.loai],
          ...[t.tong, t.chuaCoPhuongAn, t.daCoPhuongAn, t.daXuLyXong, t.quaHan, t.khai.chuaKhai].map((s) => chuSo(s.giaTri)),
        ]),
    },
  ];
}

function viecCham(bo: BoTinh): Khoi[] {
  const ds = bo.anh.donVi.flatMap((d) =>
    d.nhiemVu.flatMap((v) => {
      const x = d.viec.get(v.id);
      if (x?.tinhTrang !== 'QUA_HAN' && x?.tinhTrang !== 'HOAN_THANH_CHAM') return [];
      return [[d.donVi.ten, `${v.ma}. ${v.tenRutGon ?? v.noiDung}`, hienNgay(v.hanNgay!), tenTinhTrang(x), x.lyDoCham ?? 'Đơn vị chưa nêu']];
    }),
  );
  if (ds.length === 0) return [{ loai: 'doan', chu: 'Không có việc chậm.' }];
  const { dau, con } = catDai(ds, 'trong tệp Excel');
  return [{ loai: 'bang', cot: ['Đơn vị', 'Nhiệm vụ', 'Thời hạn', 'Tình trạng', 'Nguyên nhân'], rong: [20, 28, 12, 14, 26], cotSo: 9, dong: dau }, ...con];
}

function khoKhan(bo: BoTinh, pv: PhamViXuat): Khoi[] {
  const ds = pv.cacKy.flatMap((ky) =>
    bo
      .khoKhan(ky)
      .dong.filter((d) => d.tinhTrang === 'DA_XAC_NHAN')
      .map((d) => [...(pv.ky ? [] : [ky.ten]), d.donVi.ten, d.khoKhan ?? '', d.deXuat ?? '']),
  );
  if (ds.length === 0) return [{ loai: 'doan', chu: 'Không có đơn vị nào nêu khó khăn, đề xuất trong báo cáo đã xác nhận.' }];
  // Tệp Excel không có phần khó khăn, đề xuất nên chỉ người đọc tới trang.
  const { dau, con } = catDai(ds, 'ở trang Khó khăn, đề xuất');
  return [
    {
      loai: 'bang',
      cot: [...(pv.ky ? [] : ['Kỳ']), 'Đơn vị', 'Khó khăn, vướng mắc', 'Đề xuất, kiến nghị'],
      rong: pv.ky ? [24, 38, 38] : [12, 20, 34, 34],
      cotSo: 9,
      dong: dau,
    },
    ...con,
  ];
}

export function soanNoiDung(bo: BoTinh, pv: PhamViXuat): Khoi[] {
  const muc = (chu: string): Khoi => ({ loai: 'muc', chu });
  return [
    muc('1. Tình hình báo cáo'),
    ...tinhHinhBaoCao(bo, pv),
    muc(`2. Kết quả ${bo.viecChung(kyGanNhat(pv)).length} nhóm việc chung`),
    ...viecChung(bo, pv),
    muc('3. Việc giao riêng'),
    ...viecRieng(bo, pv),
    muc('4. Dự án tồn đọng và nhà, đất dôi dư'),
    ...taiSan(bo),
    muc('5. Việc chậm và nguyên nhân'),
    ...viecCham(bo),
    muc('6. Khó khăn, đề xuất của các đơn vị'),
    ...khoKhan(bo, pv),
    muc('7. Nhận định'),
    { loai: 'trong' },
    muc('8. Kiến nghị'),
    { loai: 'trong' },
  ];
}

// ---------- Bày lên trang ----------

const PHONG = 'Times New Roman';
/** Bề rộng phần chữ của khổ A4 nằm ngang, đơn vị twip. */
const BE_RONG = 16838 - 2 * 1134;
const VIEN = { style: BorderStyle.SINGLE, size: 4, color: '808080' };
const CAC_VIEN = { top: VIEN, bottom: VIEN, left: VIEN, right: VIEN };

/** Chữ thường: xuống dòng thành ngắt dòng, không bao giờ thành trường hay thẻ của Word. */
const chuChay = (chu: string, kieu: { bold?: boolean; size?: number; italics?: boolean } = {}): TextRun[] =>
  boKyTuHong(chu)
    .split('\n')
    .map((text, i) => new TextRun({ text, ...kieu, ...(i > 0 ? { break: 1 } : {}) }));

async function dungBang(k: Extract<Khoi, { loai: 'bang' }>): Promise<Table> {
  const rong = k.rong.map((r) => Math.floor((BE_RONG * r) / 100));
  const hang = (o: readonly string[], dam: boolean, laDau: boolean): TableRow =>
    new TableRow({
      tableHeader: laDau,
      cantSplit: true,
      children: o.map(
        (chu, i) =>
          new TableCell({
            width: { size: rong[i]!, type: WidthType.DXA },
            borders: CAC_VIEN,
            margins: { top: 40, bottom: 40, left: 80, right: 80 },
            children: [
              new Paragraph({
                alignment: laDau ? AlignmentType.CENTER : i >= k.cotSo ? AlignmentType.RIGHT : AlignmentType.LEFT,
                children: chuChay(chu, { bold: dam, size: 22 }),
              }),
            ],
          }),
      ),
    });
  const rows = [hang(k.cot, true, true)];
  for (const [i, d] of k.dong.entries()) {
    if (i % 100 === 99) await nhuong();
    rows.push(hang(d, k.dongCong === true && i === k.dong.length - 1, false));
  }
  return new Table({ layout: TableLayoutType.FIXED, width: { size: BE_RONG, type: WidthType.DXA }, columnWidths: rong, rows });
}

export async function dungVanBan(khoi: readonly Khoi[], thongTin: { ten: string; coMau: boolean; luc: Date }): Promise<Buffer> {
  const giua = (chu: string, size: number, bold: boolean, after = 120): Paragraph =>
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after }, children: chuChay(chu, { size, bold }) });
  const children: (Paragraph | Table)[] = [
    ...(thongTin.coMau ? [giua(CAU_MINH_HOA, 28, true)] : []),
    giua('DỰ THẢO', 32, true),
    giua('Thể thức sẽ chỉnh theo mẫu của Ban', 24, false, 360),
    giua('BÁO CÁO', 32, true, 60),
    giua('Kết quả thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU', 28, true, 60),
    giua(thongTin.ten, 28, true, 60),
    giua('Trình Ban Thường vụ Tỉnh ủy', 26, false, 360),
  ];
  for (const k of khoi) {
    if (k.loai === 'muc') {
      children.push(
        new Paragraph({ heading: HeadingLevel.HEADING_1, keepNext: true, spacing: { before: 320, after: 120 }, children: chuChay(k.chu, { bold: true, size: 28 }) }),
      );
    } else if (k.loai === 'doan') {
      children.push(new Paragraph({ spacing: { before: 120, after: 120 }, children: chuChay(k.chu, { bold: k.dam === true }) }));
    } else if (k.loai === 'bang') {
      children.push(await dungBang(k));
    } else {
      for (let i = 0; i < 5; i++) children.push(new Paragraph({ spacing: { after: 160 }, children: [new TextRun('.'.repeat(120))] }));
    }
  }
  children.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 360 },
      children: chuChay(`Hệ thống lập dự thảo lúc ${gioNgay(thongTin.luc)}`, { italics: true, size: 22 }),
    }),
  );
  await nhuong();
  return Packer.toBuffer(
    new Document({
      creator: 'Ban Nội chính Tỉnh ủy Thanh Hóa',
      title: `Dự thảo báo cáo, ${thongTin.ten}`,
      styles: { default: { document: { run: { font: PHONG, size: 26, language: { value: 'vi-VN' } } }, heading1: { run: { font: PHONG, color: '000000' } } } },
      sections: [
        {
          // Khổ A4 nằm ngang, vì có bảng tới mười cột. Thư viện tự đổi chỗ hai cạnh.
          properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
          children,
        },
      ],
    }),
  );
}

export function taoXuatWordService(db: Db) {
  async function xuatWord(chon: KyXuat, nguoi: NguoiThucHien): Promise<TepTaiVe> {
    doiHoiQuyen(nguoi, 'du_lieu.xem_tat_ca');
    const bo = await chupBoTinh(db);
    const pv = docPhamViXuat(bo, chon);
    const noiDung = await dungVanBan(soanNoiDung(bo, pv), { ten: pv.ten, coMau: coDuLieuMau(bo), luc: bayGio() });
    await giaoDich(db, (tx) => ghiNhatKy(tx, { hanhDong: 'tong_hop.xuat_word', nguoi, chiTiet: { loaiTep: 'bao_cao', ky: pv.ten } }));
    return { tenTep: `du-thao-bao-cao-${pv.duoiTen}.docx`, kieu: KIEU_TEP_DOCX, noiDung };
  }
  return { xuatWord };
}
export type XuatWordService = ReturnType<typeof taoXuatWordService>;
