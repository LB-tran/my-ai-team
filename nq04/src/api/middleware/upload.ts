// Tải tệp lên: chặn chung của mọi tuyến nhận tệp, và bộ đọc tệp Excel dạng thân thô (mục 7.3, 9.6, 22.3).
import express from 'express';
import type { RequestHandler } from 'express';
import { fileInvalid, payloadTooLarge, rateLimited } from '@/core/errors';
import { dongNeuChuaNhanHet } from './dong-som';

export const KIEU_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const dungKieu = (req: { headers: { 'content-type'?: string } }): boolean =>
  req.headers['content-type']?.split(';')[0]!.trim().toLowerCase() === KIEU_XLSX;

function nhanExcel(toiDaMb: number): RequestHandler {
  const docTho = express.raw({ type: dungKieu, limit: toiDaMb * 1024 * 1024, inflate: false });
  return (req, res, next) => {
    if (!dungKieu(req)) return next(fileInvalid('Chỉ nhận tệp Excel đuôi .xlsx.'));
    const quaLon = (): void => next(payloadTooLarge(`Tệp Excel vượt quá ${toiDaMb} MB.`));
    // Khai quá lớn thì từ chối ngay, không đọc bỏ cả thân.
    if (Number(req.headers['content-length']) > toiDaMb * 1024 * 1024) return quaLon();
    docTho(req, res, (err?: unknown) => {
      if ((err as { type?: string } | undefined)?.type === 'entity.too.large') return quaLon();
      return next(err);
    });
  };
}

// Cùng câu với chặn của kho tệp PDF (tep-service).
const CAU_DANG_TAI = 'Tài khoản này đang tải một tệp khác lên. Chờ xong rồi tải tiếp.';
const CAU_DUNG_GUI = 'Đường truyền ngừng quá 30 giây nên đã hủy lượt tải. Kiểm tra mạng rồi tải lại.';
const IM_LANG_TOI_DA_MS = 30_000;

/**
 * Gắn sau kiểm quyền, trước bộ đọc thân, cho MỌI tuyến nhận tệp; tạo MỘT lần cho mỗi ứng dụng.
 * Mỗi tài khoản một lượt tải cùng lúc; lượt không gửi thêm dữ liệu trong 30 giây thì bị ngắt (INFO-31.2).
 */
export function taoChanTaiLen(imLangToiDaMs = IM_LANG_TOI_DA_MS): RequestHandler {
  const dangTai = new Set<number>();
  return (req, res, next) => {
    const id = req.auth!.nguoi.taiKhoanId;
    if (dangTai.has(id)) return next(rateLimited(CAU_DANG_TAI));
    dangTai.add(id);
    const sock = req.socket;
    // Đếm byte ở ổ cắm: nghe 'data' trên req sẽ làm luồng chảy trước khi service đọc.
    let daNhan = sock.bytesRead;
    let imTu = 0;
    const nhip = Math.max(1, Math.floor(imLangToiDaMs / 6));
    const hen = setInterval(() => {
      if (req.complete || sock.destroyed) return clearInterval(hen);
      if (sock.bytesRead !== daNhan) {
        daNhan = sock.bytesRead;
        imTu = 0;
        return undefined;
      }
      imTu += nhip;
      if (imTu >= imLangToiDaMs) {
        clearInterval(hen);
        req.log?.warn('Ngắt lượt tải tệp vì không nhận thêm dữ liệu');
        // Trả lời trước rồi mới đóng: cắt ngang thì lớp HTTPS đứng trước để người dùng chờ mãi.
        if (res.headersSent) return sock.destroy();
        const loi = fileInvalid(CAU_DUNG_GUI);
        dongNeuChuaNhanHet(req, res);
        res.status(loi.httpStatus).json(loi.toJSON());
      }
      return undefined;
    }, nhip);
    hen.unref();
    let daNha = false;
    const xong = (): void => {
      clearInterval(hen);
      if (!daNha) dangTai.delete(id);
      daNha = true;
    };
    res.once('finish', xong);
    res.once('close', xong);
    // Nhận đủ thân là hết "lượt tải"; phần xử lý sau đó đã có chặn riêng (lượt đọc Excel, lượt lưu tệp PDF).
    req.once('end', xong);
    return next();
  };
}

/** Danh sách đơn vị (mục 7). */
export const nhanTepExcel = nhanExcel(2);
/** Danh mục dự án, nhà đất (mục 19.12 điểm 3). */
export const nhanTepExcelDanhMuc = nhanExcel(5);
