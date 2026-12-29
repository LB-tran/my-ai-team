import { dinhDangSo } from '@app/lib/dinh-dang';

/** Số byte → "850 KB", "1,8 MB". */
export function chuDungLuong(byte: number): string {
  if (byte < 1024 * 1024) return `${dinhDangSo(Math.max(1, Math.round(byte / 1024)))} KB`;
  return `${dinhDangSo(byte / (1024 * 1024))} MB`;
}
