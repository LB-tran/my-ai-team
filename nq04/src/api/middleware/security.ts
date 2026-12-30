import type { RequestHandler } from 'express';
import helmet from 'helmet';

/** CSP và header theo mục 9.7, 9.8, 22.2, 22.3. `luonHsts`: chế độ Internet. */
export function securityHeaders(luonHsts = false): RequestHandler[] {
  const chung = helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        'default-src': ["'self'"],
        'script-src': ["'self'"],
        'style-src': ["'self'"],
        'img-src': ["'self'", 'data:'],
        'font-src': ["'self'"],
        'connect-src': ["'self'"],
        'object-src': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'frame-ancestors': ["'none'"],
      },
    },
    referrerPolicy: { policy: 'no-referrer' },
    strictTransportSecurity: false, // gắn riêng bên dưới, chỉ khi HTTPS
    xContentTypeOptions: true,
    xFrameOptions: { action: 'deny' },
    xPoweredBy: false,
  });
  const hsts: RequestHandler = (req, res, next) => {
    if (luonHsts || req.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    next();
  };
  // Không trang nào của hệ thống nên hiện trên máy tìm kiếm.
  const khongGhiNhan: RequestHandler = (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    next();
  };
  return [chung, hsts, khongGhiNhan];
}

export const noStore: RequestHandler = (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
};
