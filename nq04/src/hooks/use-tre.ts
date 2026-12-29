import { useEffect, useState } from 'react';

/** Giá trị chỉ đổi sau khi người dùng ngừng gõ. */
export function useTre<T>(giaTri: T, miliGiay = 350): T {
  const [tre, setTre] = useState(giaTri);
  useEffect(() => {
    const hen = setTimeout(() => setTre(giaTri), miliGiay);
    return () => clearTimeout(hen);
  }, [giaTri, miliGiay]);
  return tre;
}
