/* Ô "Chi tiết" của nhật ký: chữ thường; nội dung dài và phần Trước, Sau thì thu gọn. */
import type { MucNhatKy } from '@/core/kieu';
import { chuChiTiet, truongDoi } from './chu-nhat-ky';

const DAI = 200;

export function ChiTietNhatKy({ chiTiet }: { chiTiet: MucNhatKy['chiTiet'] }) {
  const chu = chuChiTiet(chiTiet);
  const doi = truongDoi(chiTiet);
  return (
    <>
      {chu.length > DAI ? (
        <details className="chu-thich-gon">
          <summary>Xem chi tiết</summary>
          <p>{chu}</p>
        </details>
      ) : (
        // Chỉ có phần Trước, Sau thì không cần dấu gạch.
        (chu !== '–' || doi.length === 0) && <span>{chu}</span>
      )}
      {doi.length > 0 && (
        <details className="chu-thich-gon">
          <summary>Xem thay đổi ({doi.length} mục)</summary>
          {doi.map((t) => (
            <p key={t.khoa}>
              <strong>{t.nhan}</strong>
              <br />
              Trước: {t.truoc}
              <br />
              Sau: {t.sau}
            </p>
          ))}
        </details>
      )}
    </>
  );
}
