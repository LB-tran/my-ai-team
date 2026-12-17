/** Chính sách mật khẩu — ARCHITECTURE.md mục 8.1. Server vẫn là nơi quyết định. */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export type PasswordCheck = { id: string; label: string; ok: boolean };

export function checkPassword(
  password: string,
  context: { username?: string; currentPassword?: string } = {},
): PasswordCheck[] {
  const username = context.username?.trim().toLowerCase();
  return [
    { id: 'length', label: `Từ ${PASSWORD_MIN_LENGTH} đến ${PASSWORD_MAX_LENGTH} ký tự`, ok: password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH },
    { id: 'upper', label: 'Có chữ hoa', ok: /\p{Lu}/u.test(password) },
    { id: 'lower', label: 'Có chữ thường', ok: /\p{Ll}/u.test(password) },
    { id: 'digit', label: 'Có chữ số', ok: /\d/.test(password) },
    { id: 'special', label: 'Có ký tự đặc biệt', ok: /[^\p{L}\p{N}\s]|_/u.test(password) },
    {
      id: 'username',
      label: 'Không chứa tên đăng nhập',
      ok: password.length > 0 && (!username || !password.toLowerCase().includes(username)),
    },
    {
      id: 'different',
      label: 'Khác mật khẩu hiện tại',
      ok: password.length > 0 && (!context.currentPassword || password !== context.currentPassword),
    },
  ];
}

export function isPasswordValid(checks: PasswordCheck[]): boolean {
  return checks.every((check) => check.ok);
}
