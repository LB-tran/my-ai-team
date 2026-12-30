// Cách viết giờ, cỡ tệp cho hai lệnh sao lưu và phục hồi.
const hai = (n: number): string => String(n).padStart(2, '0');

/** dd/mm/yyyy hh:mm theo giờ Việt Nam. */
export function gioVn(iso: string): string {
  const d = new Date(Date.parse(iso) + 7 * 3_600_000);
  return `${hai(d.getUTCDate())}/${hai(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${hai(d.getUTCHours())}:${hai(d.getUTCMinutes())}`;
}

export function coTep(byte: number): string {
  if (byte < 1024 * 1024) return `${Math.max(1, Math.round(byte / 1024))} KB`;
  return `${(byte / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}
