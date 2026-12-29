/* Khối hiện mật khẩu tạm một lần (GIAO-DIEN.md mục 20.7; đặc tả mục 3.3).
   Mật khẩu nổi bật, chữ 24px, giãn chữ để đọc từng ký tự, có câu nhắc chỉ hiện một lần.
   Thành phần không lưu mật khẩu: chỉ hiển thị giá trị được truyền vào, khi trang rời đi thì mất.

   Props:
   - matKhau: mật khẩu tạm vừa sinh (chỉ có trong trang đang mở).
   - tenTaiKhoan (tùy chọn): tên hiển thị của tài khoản được cấp (tên mẫu trong bản dùng thử).

   Ví dụ: <MatKhauTam matKhau={phanHoi.matKhauTam} tenTaiKhoan="Xã Mẫu 01" /> */

export interface MatKhauTamProps {
  matKhau: string;
  tenTaiKhoan?: string;
}

export function MatKhauTam({ matKhau, tenTaiKhoan }: MatKhauTamProps) {
  return (
    <section className="mat-khau-tam" aria-labelledby="mat-khau-tam-tieu">
      <h2 id="mat-khau-tam-tieu" className="mat-khau-tam__tieu">
        Mật khẩu tạm{tenTaiKhoan ? ` của ${tenTaiKhoan}` : ""}
      </h2>
      <p className="mat-khau-tam__chu">{matKhau}</p>
      <p className="mat-khau-tam__luu-y">
        <strong>Lưu ý:</strong> Mật khẩu tạm chỉ hiện một lần. Ghi lại hoặc tải phiếu ngay; sau khi rời trang không xem lại được.
      </p>
    </section>
  );
}
