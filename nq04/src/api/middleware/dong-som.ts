// Từ chối khi thân yêu cầu chưa nhận hết (INFO-31.3): trả lời kèm Connection: close rồi đóng, không đọc bỏ cả thân.
import type { Request, Response } from 'express';

// Đóng ngay lúc còn dữ liệu tới thì máy gửi nhận RST và mất câu báo: đọc bỏ thêm một lát rồi mới cắt.
const CHO_DONG_MS = 2_000;

const coThan = (req: Request): boolean =>
  req.headers['transfer-encoding'] !== undefined || Number(req.headers['content-length']) > 0;

/** Gọi TRƯỚC khi gửi phản hồi lỗi. */
export function dongNeuChuaNhanHet(req: Request, res: Response): void {
  if (req.complete || req.destroyed || !coThan(req)) return;
  const sock = req.socket;
  res.setHeader('Connection', 'close');
  // Node gọi destroySoon() ngay khi phản hồi xong; thay bằng đóng chiều gửi trước, cắt hẳn sau.
  (sock as typeof sock & { destroySoon: () => void }).destroySoon = () => {
    sock.end();
    // Sau khi đã trả lời, Node không còn báo cho `req` biết kết nối đóng: phải tự hủy, nếu không nơi đang đọc thân
    // chờ mãi và giữ luôn lượt tải lên.
    const cat = (): void => {
      clearTimeout(hen);
      if (!req.complete && !req.destroyed) req.destroy();
      sock.destroy();
    };
    const hen = setTimeout(cat, CHO_DONG_MS);
    hen.unref();
    sock.once('close', cat);
    req.on('error', () => undefined);
    req.resume();
  };
}
