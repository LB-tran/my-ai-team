import { z } from 'zod';
import { reqString } from './common';

export const loginBody = z.strictObject({
  username: reqString(50, 'Tên đăng nhập'),
  // Không trim mật khẩu.
  password: z.string().min(1, 'Mật khẩu không được để trống.').max(256, 'Mật khẩu quá dài.'),
});

export const changePasswordBody = z.strictObject({
  currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại.').max(256, 'Mật khẩu quá dài.'),
  newPassword: z.string().min(1, 'Vui lòng nhập mật khẩu mới.').max(256, 'Mật khẩu quá dài.'),
});
