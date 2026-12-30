/* Bộ hiển thị cho ĐÚNG tập con Markdown ở mục 21.14 điểm 8. Chỉ tạo phần tử chữ, không chèn HTML;
   cú pháp ngoài tập con hiện nguyên văn. */
import type { ReactNode } from 'react';

export type KhoiChu =
  | { loai: 'tieu'; cap: 1 | 2 | 3; chu: string }
  | { loai: 'doan'; chu: string }
  | { loai: 'luu-y'; chu: string }
  | { loai: 'ds'; so: number | null; muc: string[] }
  | { loai: 'bang'; dau: string[]; dong: string[][] };

const DONG_SO = /^(\d+)\. (.*)$/;
const DONG_NGAN = /^\|(\s*-{3,}\s*\|)+\s*$/;
const tachO = (dong: string): string[] => dong.trim().slice(1, -1).split('|').map((o) => o.trim());
const laDongBang = (d: string): boolean => /^\|.*\|\s*$/.test(d);

export function tachKhoi(van: string): KhoiChu[] {
  const dong = van.replace(/\r\n?/g, '\n').split('\n');
  const ra: KhoiChu[] = [];
  const batDauKhoi = (i: number): boolean => {
    const d = dong[i]!;
    return (
      d.trim() === '' ||
      /^#{1,3} /.test(d) ||
      d.startsWith('- ') ||
      DONG_SO.test(d) ||
      d.startsWith('> ') ||
      (laDongBang(d) && DONG_NGAN.test(dong[i + 1] ?? ''))
    );
  };
  let i = 0;
  while (i < dong.length) {
    const d = dong[i]!;
    const tieu = /^(#{1,3}) (.*)$/.exec(d);
    if (d.trim() === '') i++;
    else if (tieu) {
      ra.push({ loai: 'tieu', cap: tieu[1]!.length as 1 | 2 | 3, chu: tieu[2]!.trim() });
      i++;
    } else if (d.startsWith('- ')) {
      const muc: string[] = [];
      while (dong[i]?.startsWith('- ')) muc.push(dong[i++]!.slice(2));
      ra.push({ loai: 'ds', so: null, muc });
    } else if (DONG_SO.test(d)) {
      const so = Number(DONG_SO.exec(d)![1]);
      const muc: string[] = [];
      while (DONG_SO.test(dong[i] ?? '')) muc.push(DONG_SO.exec(dong[i++]!)![2]!);
      ra.push({ loai: 'ds', so, muc });
    } else if (d.startsWith('> ')) {
      const chu: string[] = [];
      while (dong[i]?.startsWith('> ')) chu.push(dong[i++]!.slice(2));
      ra.push({ loai: 'luu-y', chu: chu.join(' ') });
    } else if (laDongBang(d) && DONG_NGAN.test(dong[i + 1] ?? '')) {
      const dau = tachO(d);
      i += 2;
      const hang: string[][] = [];
      while (i < dong.length && laDongBang(dong[i]!)) hang.push(tachO(dong[i++]!));
      ra.push({ loai: 'bang', dau, dong: hang });
    } else {
      const chu = [d];
      i++;
      while (i < dong.length && !batDauKhoi(i)) chu.push(dong[i++]!);
      ra.push({ loai: 'doan', chu: chu.join(' ') });
    }
  }
  return ra;
}

/** `**đậm**` và `` `nguyên văn` ``; không có gì khác. */
export function trongDong(chu: string): ReactNode[] {
  return chu.split(/(`[^`]+`|\*\*(?:`[^`]*`|[^*`])+\*\*)/).map((p, i) => {
    if (p.length > 2 && p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>;
    if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{trongDong(p.slice(2, -2))}</strong>;
    return p;
  });
}

/** Một khối không phải tiêu đề. */
export function HienKhoi({ k, nhan }: { k: Exclude<KhoiChu, { loai: 'tieu' }>; nhan: string }) {
  if (k.loai === 'doan') return <p>{trongDong(k.chu)}</p>;
  if (k.loai === 'luu-y') {
    return (
      <blockquote>
        <p>{trongDong(k.chu)}</p>
      </blockquote>
    );
  }
  if (k.loai === 'ds') {
    const muc = k.muc.map((m, i) => <li key={i}>{trongDong(m)}</li>);
    return k.so === null ? <ul>{muc}</ul> : <ol start={k.so}>{muc}</ol>;
  }
  return (
    <div className="bang-wrap" role="region" aria-label={nhan} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {k.dau.map((o, i) => (
              <th key={i} scope="col">
                {trongDong(o)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {k.dong.map((hang, i) => (
            <tr key={i}>
              {hang.map((o, j) => (
                <td key={j}>{trongDong(o)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
