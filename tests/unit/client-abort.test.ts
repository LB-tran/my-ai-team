/**
 * Kiểm thử đơn vị cho bộ phân loại `isClientAbort` theo quyết định 13.32 (bản sửa SEC-007).
 *
 * Quy tắc: chỉ coi là "client hủy kết nối" khi
 *   (a) lỗi mang `code` thuộc danh sách tường minh CLIENT_ABORT_CODES, VÀ
 *   (b) socket của yêu cầu đã bị hủy thật (`req.socket.destroyed === true`);
 * NGOẠI LỆ duy nhất không cần (a): lỗi của bộ đọc thân có `type === 'request.aborted'` (luôn là client hủy).
 * Mọi trường hợp khác — không có `req`, không có socket, socket còn sống, mã ngoài danh sách, không có mã,
 * giá trị không phải đối tượng — đều KHÔNG phải client hủy, nên lỗi sẽ đi theo đường 500 + log mức error ở
 * `errorHandler`. Quy tắc cũ `syscall === 'write'` đã bị bỏ: một lỗi ghi mang mã ngoài danh sách không còn
 * được coi là client hủy.
 *
 * Đây là phần "chốt chặn" của hai chiều mà SEC-007 đòi hỏi:
 *   (i)  người chưa đăng nhập ngắt kết nối không sinh được log mức error — bảo vệ bởi nhánh (a)+(b)=true;
 *   (ii) lỗi phía máy chủ mang mã kết nối khi client CÒN kết nối vẫn là 500 + log — bảo vệ bởi (b)=false.
 */
import type { Request, Response } from 'express';
import { describe, expect, it } from 'vitest';

import { isClientAbort } from '@/api/middleware/client-abort';

/** Dựng `req` giả tối thiểu: tùy chọn có socket với cờ `destroyed`, và cờ `destroyed` của chính req. */
function fakeReq(opts: { socketDestroyed?: boolean | 'no-socket'; reqDestroyed?: boolean } = {}): Request {
  const socket = opts.socketDestroyed === 'no-socket' ? undefined : { destroyed: opts.socketDestroyed ?? false };
  return { socket, destroyed: opts.reqDestroyed ?? false } as unknown as Request;
}
const res = {} as Response;

const LIST_CODES = ['ECONNABORTED', 'ECONNRESET', 'EPIPE', 'ETIMEDOUT', 'ERR_STREAM_PREMATURE_CLOSE', 'ERR_STREAM_DESTROYED', 'ERR_STREAM_WRITE_AFTER_END', 'ERR_HTTP_REQUEST_TIMEOUT'];
const NON_LIST_CODES = ['ENOSPC', 'EIO', 'EACCES', 'ENOENT', 'EISDIR', 'ECONNREFUSED', 'EHOSTUNREACH', 'ENOTCONN', 'ENETUNREACH', 'ECANCELED', 'P1001', 'P1017', 'P1008'];

describe('isClientAbort — danh sách mã + điều kiện socket (quyết định 13.32)', () => {
  describe('(a)+(b): mã trong danh sách VÀ socket đã bị hủy → client hủy (true)', () => {
    it.each(LIST_CODES)('code=%s, socket.destroyed=true → true', (code) => {
      expect(isClientAbort({ code }, fakeReq({ socketDestroyed: true }), res)).toBe(true);
    });
  });

  describe('(b) sai: mã trong danh sách nhưng socket CÒN sống → KHÔNG phải client hủy (false)', () => {
    it.each(LIST_CODES)('code=%s, socket.destroyed=false → false', (code) => {
      expect(isClientAbort({ code }, fakeReq({ socketDestroyed: false }), res)).toBe(false);
    });
  });

  describe('(a) sai: mã NGOÀI danh sách, dù socket đã bị hủy → KHÔNG phải client hủy (false)', () => {
    it.each(NON_LIST_CODES)('code=%s, socket.destroyed=true → false', (code) => {
      expect(isClientAbort({ code }, fakeReq({ socketDestroyed: true }), res)).toBe(false);
    });
  });

  it('bỏ quy tắc cũ `syscall === "write"`: mã ngoài danh sách + syscall=write + socket đã hủy → vẫn false', () => {
    expect(isClientAbort({ code: 'ENOTCONN', syscall: 'write' }, fakeReq({ socketDestroyed: true }), res)).toBe(false);
    expect(isClientAbort({ syscall: 'write' }, fakeReq({ socketDestroyed: true }), res)).toBe(false);
    // Ngay cả mã kết nối: nếu socket còn sống thì vẫn không phải client hủy (chính là lỗ hổng SEC-007 cũ).
    expect(isClientAbort({ code: 'EPIPE', syscall: 'write' }, fakeReq({ socketDestroyed: false }), res)).toBe(false);
  });

  it('không có mã (lỗi thường) → false dù socket đã bị hủy', () => {
    expect(isClientAbort(new Error('lỗi thường'), fakeReq({ socketDestroyed: true }), res)).toBe(false);
    expect(isClientAbort({ message: 'x' }, fakeReq({ socketDestroyed: true }), res)).toBe(false);
  });

  it('mã trong danh sách nhưng thiếu `req` hoặc thiếu socket → false', () => {
    expect(isClientAbort({ code: 'ECONNRESET' })).toBe(false);
    expect(isClientAbort({ code: 'ECONNRESET' }, undefined, res)).toBe(false);
    expect(isClientAbort({ code: 'ECONNRESET' }, fakeReq({ socketDestroyed: 'no-socket' }), res)).toBe(false);
  });

  it('chỉ xét socket của yêu cầu, KHÔNG xét `req.destroyed`: req.destroyed=true nhưng socket còn sống → false', () => {
    expect(isClientAbort({ code: 'ECONNRESET' }, fakeReq({ reqDestroyed: true, socketDestroyed: false }), res)).toBe(false);
  });

  describe('ngoại lệ bộ đọc thân: `type === "request.aborted"` luôn là client hủy, không cần mã và không cần socket', () => {
    it('type=request.aborted, không có mã, socket còn sống → true', () => {
      expect(isClientAbort({ type: 'request.aborted' }, fakeReq({ socketDestroyed: false }), res)).toBe(true);
    });
    it('type=request.aborted, không có socket → true', () => {
      expect(isClientAbort({ type: 'request.aborted' }, fakeReq({ socketDestroyed: 'no-socket' }), res)).toBe(true);
    });
    it('type=request.aborted nhưng thiếu req → vẫn false (cần có req)', () => {
      expect(isClientAbort({ type: 'request.aborted' })).toBe(false);
    });
  });

  it('giá trị không phải đối tượng (chuỗi/null/undefined/số) → false', () => {
    for (const v of ['ECONNRESET', null, undefined, 42, true]) {
      expect(isClientAbort(v, fakeReq({ socketDestroyed: true }), res)).toBe(false);
    }
  });
});
