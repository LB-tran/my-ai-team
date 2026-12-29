// Đọc tệp Word "phiếu giao tài khoản" do hệ thống sinh ra, để test đếm phiếu và lấy mật khẩu tạm.
import type { Response } from 'supertest';
import type { Khach } from './khach';
import { docZip } from './zip';

export interface PhieuDoc {
  capCho: string;
  tenDangNhap: string;
  matKhauTam: string;
}

const giaiMa = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

/** Chữ của từng đoạn văn trong word/document.xml. */
export function doanVan(tep: Buffer): string[] {
  const xml = docZip(tep).get('word/document.xml');
  if (!xml) throw new Error('Tệp Word không có word/document.xml');
  return [...xml.toString('utf8').matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map((m) =>
    [...m[0].matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((x) => giaiMa(x[1]!)).join(''),
  );
}

/** Mỗi phiếu một phần tử, theo đúng thứ tự trong tệp. */
export function docPhieu(tep: Buffer): PhieuDoc[] {
  const doan = doanVan(tep);
  const ket: PhieuDoc[] = [];
  for (let i = 0; i < doan.length; i++) {
    if (doan[i] !== 'PHIẾU GIAO TÀI KHOẢN') continue;
    const capCho = doan[i + 1]!;
    const ten = doan[i + 2]!;
    if (!capCho.startsWith('Cấp cho: ') || !ten.startsWith('Tên đăng nhập: ') || doan[i + 3] !== 'Mật khẩu tạm:') {
      throw new Error(`Phiếu thứ ${ket.length + 1} không đúng bố cục: ${JSON.stringify(doan.slice(i, i + 5))}`);
    }
    ket.push({ capCho: capCho.slice('Cấp cho: '.length), tenDangNhap: ten.slice('Tên đăng nhập: '.length), matKhauTam: doan[i + 4]! });
  }
  return ket;
}

/** Số lần ngắt trang trong tệp (mỗi phiếu một trang → số phiếu trừ 1). */
export function soNgatTrang(tep: Buffer): number {
  const xml = docZip(tep).get('word/document.xml')!.toString('utf8');
  return (xml.match(/<w:br w:type="page"\s*\/>/g) ?? []).length;
}

/** Gọi API tải phiếu giao, trả phản hồi (thân là Buffer). */
export function taiPhieu(k: Khach, token: string): Promise<Response> {
  return k.post(`/api/quan-tri/phieu-giao/${token}/tai`, undefined, { nhiPhan: true });
}

/** Tải và đọc phiếu; đòi phải thành công. */
export async function taiVaDocPhieu(k: Khach, token: string): Promise<PhieuDoc[]> {
  const res = await taiPhieu(k, token);
  if (res.status !== 200) throw new Error(`Không tải được phiếu giao: ${res.status}`);
  return docPhieu(res.body as Buffer);
}
