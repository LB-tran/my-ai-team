// Băm, xác minh và sinh mật khẩu (ARCHITECTURE.md mục 6.2).
import { randomInt } from 'node:crypto';
import { hash, parseOptions, verify } from '@node-rs/argon2';
import type { Algorithm, Options } from '@node-rs/argon2';

// `Algorithm` là const enum ambient, không dùng được khi bật isolatedModules: ghi giá trị số.
const ARGON2ID = 2 as Algorithm;

export const ARGON2_OPTIONS: Readonly<Options> = Object.freeze({
  algorithm: ARGON2ID,
  memoryCost: 19456, // KiB = 19 MiB
  timeCost: 2,
  parallelism: 1,
  outputLen: 32,
});

/** Chặn chuỗi khổng lồ làm tốn CPU. */
const DAU_VAO_TOI_DA = 1024;

// NFC trước khi băm: cùng một mật khẩu có dấu gõ ở hai máy có thể ra hai dạng Unicode khác nhau.
export function bamMatKhau(matKhau: string): Promise<string> {
  return hash(matKhau.normalize('NFC'), ARGON2_OPTIONS);
}

/** Không bao giờ ném lỗi: bản băm hỏng → false. */
export async function xacMinhMatKhau(matKhauBam: string, matKhau: string): Promise<boolean> {
  if (matKhau.length > DAU_VAO_TOI_DA) return false;
  try {
    return await verify(matKhauBam, matKhau.normalize('NFC'));
  } catch {
    return false;
  }
}

/** true khi bản băm yếu hơn cấu hình hiện tại: băm lại lúc đăng nhập đúng. */
export function canBamLai(matKhauBam: string): boolean {
  try {
    const o = parseOptions(matKhauBam);
    return (
      (o.algorithm as number) !== (ARGON2ID as number) ||
      o.memoryCost < (ARGON2_OPTIONS.memoryCost ?? 0) ||
      o.timeCost < (ARGON2_OPTIONS.timeCost ?? 0)
    );
  } catch {
    return true;
  }
}

// Bỏ 0 O o 1 l I để đọc trên phiếu giấy và gõ lại không nhầm.
const CHU = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
const SO = '23456789';
const BANG_CHU = CHU + SO;
export const DO_DAI_MAT_KHAU_TAM = 12;

/** Mật khẩu tạm bằng CSPRNG, có ít nhất một chữ và một số. */
export function sinhMatKhauTam(): string {
  // Sinh lại khi thiếu chữ hoặc số (thay vì gán chỗ cố định) để phân bố vẫn đều.
  for (;;) {
    let s = '';
    for (let i = 0; i < DO_DAI_MAT_KHAU_TAM; i++) s += BANG_CHU[randomInt(BANG_CHU.length)];
    if (/[2-9]/.test(s) && /[A-Za-z]/.test(s)) return s;
  }
}
