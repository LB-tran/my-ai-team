// Chạy một lần cho cả lượt test: dựng CSDL khuôn từ migration thật, trong thư mục tạm NGOÀI kho mã.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { TestProject } from 'vitest/node';
import { cauKhoMaBiGhi, chupKhoMa, soAnhKhoMa } from '../helpers/canh-kho-ma';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

declare module 'vitest' {
  export interface ProvidedContext {
    thuMucTam: string;
    tepKhuon: string;
  }
}

export default function setup(project: TestProject): () => void {
  // Phép canh (đợt 6, AUDIT.md INFO-97): chụp nq04/du-lieu và nq04/sao-luu trước lượt chạy, so lại khi xong.
  const anhTruoc = chupKhoMa(GOC);
  const thuMucTam = mkdtempSync(path.join(os.tmpdir(), 'nq04-test-'));
  const tepKhuon = path.join(thuMucTam, 'khuon.db');

  // Gọi thẳng CLI của Prisma bằng node (không qua npx) để chạy được trên mọi hệ điều hành.
  const goi = createRequire(import.meta.url).resolve('prisma/package.json');
  const r = spawnSync(
    process.execPath,
    [path.join(path.dirname(goi), 'build', 'index.js'), 'migrate', 'deploy', '--config', path.join(GOC, 'prisma.config.ts')],
    { cwd: GOC, env: { ...process.env, DATABASE_URL: `file:${tepKhuon}` }, encoding: 'utf8' },
  );
  if (r.status !== 0 || !existsSync(tepKhuon)) {
    rmSync(thuMucTam, { recursive: true, force: true });
    throw new Error(`Không dựng được CSDL khuôn từ migration:\n${r.stdout ?? ''}\n${r.stderr ?? ''}`);
  }

  project.provide('thuMucTam', thuMucTam);
  project.provide('tepKhuon', tepKhuon);
  return () => {
    rmSync(thuMucTam, { recursive: true, force: true });
    const cau = cauKhoMaBiGhi(soAnhKhoMa(anhTruoc, chupKhoMa(GOC)));
    if (cau !== null) {
      // Ném lỗi thôi chưa chắc làm lượt chạy đỏ ở mọi bản Vitest: đặt thẳng mã thoát.
      process.exitCode = 1;
      throw new Error(cau);
    }
  };
}
