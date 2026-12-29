// Chạy một lần cho cả lượt test: dựng CSDL khuôn từ migration thật, trong thư mục tạm NGOÀI kho mã.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { TestProject } from 'vitest/node';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

declare module 'vitest' {
  export interface ProvidedContext {
    thuMucTam: string;
    tepKhuon: string;
  }
}

export default function setup(project: TestProject): () => void {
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
  return () => rmSync(thuMucTam, { recursive: true, force: true });
}
