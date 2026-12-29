// Mỗi lần gọi moCsdl() cho một CSDL SQLite tạm RIÊNG, chép từ khuôn đã dựng bằng migration thật.
import { randomUUID } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { inject } from 'vitest';
import { taoDb } from '@/models/db';
import type { PrismaClient } from '@/models/db';

export interface CsdlThu {
  db: PrismaClient;
  url: string;
  tep: string;
  dong(): Promise<void>;
  /** Nội dung tệp CSDL và tệp WAL (nếu có), để quét bí mật. */
  docTho(): Buffer;
}

export async function moCsdl(): Promise<CsdlThu> {
  const tep = path.join(inject('thuMucTam'), `csdl-${randomUUID()}.db`);
  copyFileSync(inject('tepKhuon'), tep);
  const url = `file:${tep}`;
  const db = await taoDb(url);
  return {
    db,
    url,
    tep,
    dong: () => db.$disconnect(),
    docTho: () =>
      Buffer.concat([tep, `${tep}-wal`, `${tep}-journal`].filter((t) => existsSync(t)).map((t) => readFileSync(t))),
  };
}
