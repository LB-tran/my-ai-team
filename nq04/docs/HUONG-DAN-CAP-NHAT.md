# Hướng dẫn cập nhật phần mềm (Windows)

Hướng dẫn này dành cho người quản trị hệ thống. Mục tiêu: cập nhật phần mềm **mà không mất dữ liệu thật**. Có sáu phần: cập nhật từ bản đợt 6 lên bản đợt 7 (Phần 6, dùng cho bản hiện tại), cập nhật từ bản đợt 5 lên bản đợt 6 (Phần 5), cập nhật từ bản đợt 4 lên bản đợt 5 (Phần 4), cập nhật từ bản đợt 3 lên bản đợt 4 (Phần 3), cập nhật từ bản đợt 2 lên bản đợt 3 (Phần 2), và cập nhật từ bản đợt 1 lên bản đợt 2 (Phần 1).

---

## Phần 6. Cập nhật từ bản đợt 6 lên bản đợt 7

Bản đợt 7 **không đổi cơ sở dữ liệu**: không có bước cập nhật cấu trúc mới. Không tệp nào của bản đợt 6 bị xóa hay đổi tên, nên cách làm là chép đè như các đợt trước, trừ các thư mục dữ liệu. Các biến cấu hình mới đều có giá trị mặc định. Máy trong mạng nội bộ **không phải sửa `.env`**.

Bản đợt 7 có thêm hai tệp `tu-khoi-dong.bat` và `go-tu-khoi-dong.bat`. Hai tệp này chỉ dùng khi đưa hệ thống lên Internet (xem `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md`). Máy trong mạng nội bộ không cần dùng.

**Lưu ý trước khi bắt đầu:**

- Làm đúng thứ tự. Bước 2 là bản sao lưu để quay về nếu có sự cố.
- Bước 4 (chạy `cai-dat.bat`) vẫn cần **mạng Internet**.
- Thư mục `sao-luu` (nếu có trong `C:\nq04`) không xóa và không chép đè.

### Bước 1. Dừng hệ thống

Làm như Bước 1 của Phần 3: đóng cửa sổ **chay.bat** và đợi cho cửa sổ đóng hẳn.

### Bước 2. Sao lưu toàn bộ dữ liệu

1. Mở thư mục `C:\nq04`. Chép cả thư mục **`du-lieu`** sang USB hoặc ổ đĩa khác, đặt tên theo ngày, ví dụ `du-lieu-truoc-dot-7-dd-mm-yyyy`.
2. Mở thư mục vừa chép và kiểm tra có đủ nội dung của thư mục `du-lieu` như trong `C:\nq04`. Nếu thiếu, dừng lại, không làm tiếp.
3. Chép thêm cả thư mục `C:\nq04` (bản đợt 6, gồm cả chương trình) sang nơi khác, đặt tên `nq04-truoc-dot-7`, để có thể quay về bản đợt 6 nguyên vẹn.

### Bước 3. Chép bản mới đè lên bản cũ

1. Lấy bản mới của phần mềm từ người phát triển.
2. Chép bản mới vào `C:\nq04`, đè lên các tệp cũ.
3. **Giữ nguyên** thư mục **`du-lieu`**, tệp **`.env`** và thư mục **`sao-luu`** (nếu có) trong `C:\nq04`. Không chép đè các thứ này.
4. Nếu Windows hỏi "Có muốn thay thế thư mục `du-lieu`?" hoặc "sao-luu", chọn **Bỏ qua** (không thay thế).

### Bước 4. Chạy cài đặt

1. Trong `C:\nq04`, bấm đúp **cai-dat.bat**. Cần có mạng Internet.
2. Khi cập nhật từ bản đợt 6, cửa sổ in ra đúng các dòng sau, theo thứ tự này:

> Cơ sở dữ liệu đã ở bản mới nhất.
>
> Tài khoản quantri đã có, giữ nguyên.
>
> Nếu quên mật khẩu, chạy: npm run dat-lai-quan-tri

Dòng `Cơ sở dữ liệu đã ở bản mới nhất.` nghĩa là không có gì phải đổi trong dữ liệu. Dòng `Tài khoản quantri đã có, giữ nguyên.` nghĩa là tài khoản quản trị không bị đổi, không phải đặt lại mật khẩu `quantri`.

3. Khi thấy `CAI DAT XONG. Chay tep chay.bat de mo he thong.`, bấm phím bất kỳ để đóng cửa sổ.

Nếu cài đặt dừng và báo lỗi, làm theo mục "Sự cố khi cập nhật (đợt 6)" của Phần 5. **Không xóa thư mục `du-lieu`** trong mọi trường hợp.

### Bước 5. Mở hệ thống và kiểm tra

1. Bấm đúp **chay.bat**. Nếu cửa sổ báo `Cơ sở dữ liệu chưa được cập nhật cho bản mới`, đóng cửa sổ, làm lại Bước 4, rồi mở lại.
2. Mở trình duyệt, vào `http://localhost:3004` (bản thử: `http://localhost:3005`).
3. Đăng nhập `quantri`, vào **Quản trị** → **Sao lưu**. Bảng **Các bản sao lưu** vẫn có các bản cũ.
4. Đăng nhập một tài khoản đơn vị và một tài khoản Phòng 2 (ở bản thử là `xa_mau01` và `canbo_mau1`; ở bản chính dùng tài khoản thật của Ban). Mỗi tài khoản mở được các trang của mình như trước khi cập nhật.

### Quay về bản đợt 6

Dùng khi bản đợt 7 có sự cố không tự xử lý được và cần chạy lại bản đợt 6. Làm như mục **Quay về bản đợt 5** của Phần 5, với các bước sau:

1. Đóng **chay.bat**, đợi cửa sổ đóng hẳn.
2. Trong `C:\`, đổi tên thư mục `C:\nq04` thành `nq04-loi`. **Không xóa.**
3. Chép nguyên thư mục bản đợt 6 đã giữ ở Bước 2 (`nq04-truoc-dot-7`) vào `C:\` rồi đổi tên thành `nq04`. Chép cả thư mục, **không chép đè** lên thư mục đang có. Nếu không có thư mục `nq04-truoc-dot-7`, dừng và báo người hỗ trợ trước khi làm tiếp.
4. Trong `C:\nq04` vừa chép, đổi tên thư mục `du-lieu` thành `du-lieu-loi`.
5. Chép thư mục `du-lieu` đã làm ở Bước 2 vào `C:\nq04`, rồi đổi tên thành `du-lieu`. Mở thư mục vừa chép và kiểm tra có đủ nội dung như ở Bước 2.
6. Bấm đúp **chay.bat**. Đăng nhập tài khoản Phòng 2 và mở **Tổng quan**: số đơn vị đã xác nhận và số việc chung phải giống như trước khi cập nhật.

Nếu vẫn không mở được sau khi làm lại, dừng và báo người hỗ trợ.

---

## Phần 5. Cập nhật từ bản đợt 5 lên bản đợt 6

Bản đợt 6 **thay đổi cơ sở dữ liệu**, nhưng chỉ bằng cách **thêm cột** (không thêm bảng, không xóa cột). Trước khi đổi cơ sở dữ liệu, lệnh cập nhật **tự sao lưu**. Nếu không sao lưu được, lệnh dừng và dữ liệu không bị đổi.

Lần này vẫn chép tay thư mục `du-lieu` ở Bước 2. Lý do: bản đợt 5 chưa có lệnh phục hồi, nên bản chép tay là cách duy nhất để quay về bản đợt 5 nếu cần.

**Lưu ý trước khi bắt đầu:**

- Làm đúng thứ tự. Bước 2 là bản sao lưu để quay về nếu có sự cố.
- Bước 4 (chạy `cai-dat.bat`) vẫn cần **mạng Internet**.
- Thư mục `sao-luu` (nếu có trong `C:\nq04`) là thư mục sao lưu tự động. Khi chép bản mới, **không xóa và không chép đè** thư mục này.
- Không cần thêm biến nào trong `.env`. Nếu muốn đặt thư mục sao lưu ở ổ khác, xem mục "Nơi cất bản sao lưu" trong `docs/huong-dan/sao-luu-phuc-hoi.md` sau khi cập nhật xong.

### Bước 1. Dừng hệ thống

Làm như Bước 1 của Phần 3: đóng cửa sổ **chay.bat** và đợi cho cửa sổ đóng hẳn.

### Bước 2. Sao lưu toàn bộ dữ liệu

1. Mở thư mục `C:\nq04`. Chép cả thư mục **`du-lieu`** sang USB hoặc ổ đĩa khác, đặt tên theo ngày, ví dụ `du-lieu-truoc-dot-6-dd-mm-yyyy`.
2. Mở thư mục vừa chép và kiểm tra có đủ nội dung của thư mục `du-lieu` như trong `C:\nq04`. Nếu thiếu, dừng lại, không làm tiếp.
3. Nên chép thêm cả thư mục `C:\nq04` (bản đợt 5, gồm cả chương trình) sang nơi khác, đặt tên `nq04-truoc-dot-6`, để có thể quay về bản đợt 5 nguyên vẹn.

### Bước 3. Chép bản mới đè lên bản cũ

1. Lấy bản mới của phần mềm từ người phát triển.
2. Chép bản mới vào `C:\nq04`, đè lên các tệp cũ.
3. **Giữ nguyên** thư mục **`du-lieu`**, tệp **`.env`** và thư mục **`sao-luu`** (nếu có) trong `C:\nq04`. Không chép đè các thứ này.
4. Nếu Windows hỏi "Có muốn thay thế thư mục `du-lieu`?" hoặc "sao-luu", chọn **Bỏ qua** (không thay thế).

### Bước 4. Chạy cài đặt để cập nhật cơ sở dữ liệu

1. Trong `C:\nq04`, bấm đúp **cai-dat.bat**. Cần có mạng Internet.
2. Cửa sổ chạy lần lượt năm bước, mỗi bước có một dòng ghi số thứ tự (ví dụ `[Buoc 3/5] Tao co so du lieu ...`). Khi nâng cấp từ bản đợt 5, cửa sổ in ra đúng các dòng sau, theo thứ tự này:

> Đã sao lưu dữ liệu trước khi cập nhật: bản lúc 22:56 ngày 30/12/2026.
>
> Đã cập nhật cơ sở dữ liệu.
>
> Cơ sở dữ liệu đã ở bản mới nhất.
>
> Tài khoản quantri đã có, giữ nguyên.
>
> Nếu quên mật khẩu, chạy: npm run dat-lai-quan-tri

Giờ và ngày trong dòng sao lưu là giờ và ngày thật của máy lúc chạy.

3. Khi thấy `CAI DAT XONG. Chay tep chay.bat de mo he thong.`, bấm phím bất kỳ để đóng cửa sổ.

Dòng `Tài khoản quantri đã có, giữ nguyên.` có nghĩa là tài khoản quản trị không bị đổi, không phải đặt lại mật khẩu `quantri`.

Nếu cài đặt dừng và báo lỗi, làm theo mục "Sự cố khi cập nhật (đợt 6)" bên dưới. **Không xóa thư mục `du-lieu`** trong mọi trường hợp.

### Bước 5. Mở hệ thống và kiểm tra

1. Bấm đúp **chay.bat**. Nếu cửa sổ báo `Cơ sở dữ liệu chưa được cập nhật cho bản mới`, đóng cửa sổ, làm lại Bước 4, rồi mở lại.
2. Mở trình duyệt, vào `http://localhost:3004` (bản thử: `http://localhost:3005`).
3. Kiểm tra theo bảng sau.

| Đăng nhập bằng | Phải thấy |
|---|---|
| `canbo_mau1` (Phòng 2) | Thanh mục có **Số liệu**, ngay sau **Chờ xác nhận**. Trang **Tổng quan** mở được |
| `lanhdao_mau1` (Lãnh đạo Ban) | Thanh mục có **Số liệu**. Không có **Chờ xác nhận** |
| `xa_mau01` (đơn vị) | Thanh mục **không** có **Số liệu**. Các mục cũ (**Việc của đơn vị**, **Số liệu nền**, **Dự án, nhà đất**, **Báo cáo quý**) vẫn có |
| `quantri` | Mục **Quản trị** mở được, và khi mở ra có mục con **Sao lưu**. Trang **Sao lưu** có nút **Sao lưu ngay** và bảng **Các bản sao lưu** |

Với tài khoản `quantri`, bấm **Sao lưu ngay** một lần để chắc chắn tự sao lưu mới hoạt động. Trang báo "Đã sao lưu xong. Bản mới nằm đầu bảng." là đúng.

### Sự cố khi cập nhật (đợt 6)

Mỗi câu dưới đây là chữ máy in ra. Làm đúng việc ghi trong cột bên phải.

| Câu máy báo | Làm gì |
|---|---|
| `CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG THÀNH CÔNG. Dữ liệu chưa bị đổi.` | Đóng **chay.bat** (nếu đang mở), chạy lại **cai-dat.bat**. Nếu vẫn hỏng, chụp màn hình gửi người hỗ trợ. Không cần phục hồi, vì dữ liệu chưa đổi. |
| `CHƯA CẬP NHẬT CƠ SỞ DỮ LIỆU vì không sao lưu được trước khi cập nhật. Dữ liệu chưa bị đổi.` | Đọc dòng lý do ngay bên dưới, xử lý lý do đó, rồi chạy lại **cai-dat.bat**. Không xóa `du-lieu`. |
| `CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG HOÀN TẤT. Chưa xác định được dữ liệu đã đổi đến đâu.` | Đừng mở hệ thống, đừng chạy lại, đừng xóa `du-lieu`. Bấm đúp **phuc-hoi.bat**, chọn bản mới nhất ghi **Trước khi cập nhật phần mềm** (phục hồi xong, hệ thống tự cập nhật lại). Nếu không làm được, chụp màn hình gửi người hỗ trợ. |
| `CHÚ Ý: N tệp PDF không có bản sao đúng trong bản sao lưu này. Báo người hỗ trợ.` | Cập nhật vẫn xong, nhưng báo người hỗ trợ số tệp này. |
| `Cơ sở dữ liệu thuộc bản mới hơn phần mềm này` | Phần mềm đang chạy là bản cũ. Làm như mục **Quay về bản đợt 5** bên dưới. |

Các câu lỗi đầy đủ và cách xử lý khi phục hồi nằm trong `docs/huong-dan/sao-luu-phuc-hoi.md`.

### Quay về bản đợt 5

Dùng khi bản đợt 6 có sự cố không tự xử lý được và cần chạy lại bản đợt 5.

**Vì sao không được chép đè:** bản đợt 6 có thêm tệp mà bản đợt 5 không có (ví dụ thư mục migration của đợt 6). Nếu chép bản đợt 5 đè lên thư mục đang có bản đợt 6, các tệp của bản mới còn sót lại, và bản đợt 5 sẽ không chịu chạy. Vì vậy phải đổi tên thư mục hiện có đi và chép **nguyên thư mục** bản cũ.

1. Đóng **chay.bat**, đợi cửa sổ đóng hẳn.
2. Trong `C:\`, đổi tên thư mục `C:\nq04` thành `nq04-loi`. **Không xóa.**
3. Chép nguyên thư mục bản đợt 5 đã giữ ở Bước 2 (`nq04-truoc-dot-6`) vào `C:\` rồi đổi tên thành `nq04`. Chép cả thư mục, **không chép đè** lên thư mục đang có. Nếu không có thư mục `nq04-truoc-dot-6`, dừng và báo người hỗ trợ trước khi làm tiếp.
4. Trong `C:\nq04` vừa chép, đổi tên thư mục `du-lieu` thành `du-lieu-loi`.
5. Chép thư mục `du-lieu` đã làm ở Bước 2 vào `C:\nq04`, rồi đổi tên thành `du-lieu`. Mở thư mục vừa chép và kiểm tra có đủ nội dung như ở Bước 2.
6. Bấm đúp **chay.bat**. Đăng nhập tài khoản Phòng 2 và mở **Tổng quan**: số đơn vị đã xác nhận và số việc chung phải giống như trước khi cập nhật.

Nếu cửa sổ in một trong hai câu sau, làm như dưới đây.

- Câu `Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.`: **KHÔNG chạy cai-dat.bat.** Câu này nghĩa là thư mục `C:\nq04` còn tệp của bản mới. Đóng chay.bat, làm lại từ bước 2: đổi tên `C:\nq04` (không xóa), rồi chép lại nguyên thư mục bản đợt 5.
- Câu `Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ.`: dữ liệu trong `du-lieu` vẫn là của bản mới, chưa được chép lại từ Bước 2. Đóng chay.bat, làm lại bước 4 và bước 5. **Không chạy cai-dat.bat.**

Nếu vẫn không mở được sau khi làm lại, dừng và báo người hỗ trợ.

---

## Phần 4. Cập nhật từ bản đợt 4 lên bản đợt 5

Bản đợt 5 **không thay đổi cơ sở dữ liệu**: không có bảng mới, không có cột mới. Đo thật trên bản sao có dữ liệu đợt 4: số bước dựng cơ sở dữ liệu vẫn là 4 trước và sau khi cập nhật, số báo cáo quý (17) và số mục dự án, nhà đất (24) vẫn y nguyên, và số liệu tổng hợp quý I vẫn ra 18. Vì vậy các bước dưới đây không xóa và không nạp lại gì.

**Lưu ý trước khi bắt đầu:**

- Làm đúng thứ tự. Bước 2 là bản sao lưu để quay về nếu có sự cố.
- Bước 4 (chạy `cai-dat.bat`) vẫn cần **mạng Internet**.
- Không cần thêm biến môi trường mới trong `.env`.

### Bước 1. Dừng hệ thống

Làm như Bước 1 của Phần 3: đóng cửa sổ **chay.bat** và đợi cho cửa sổ đóng hẳn.

### Bước 2. Sao lưu toàn bộ dữ liệu

1. Mở thư mục `C:\nq04`. Chép cả thư mục **`du-lieu`** sang USB hoặc ổ đĩa khác, đặt tên theo ngày, ví dụ `du-lieu-truoc-dot-5-dd-mm-yyyy`.
2. Mở thư mục vừa chép và kiểm tra có đủ nội dung của thư mục `du-lieu` như trong `C:\nq04`. Nếu thiếu, dừng lại, không làm tiếp.

> Từ bản đợt 6, máy còn tự sao lưu trước khi cập nhật (xem Phần 5). Cách chép tay ở Bước 2 vẫn dùng được và vẫn nên làm.

### Bước 3. Chép bản mới đè lên bản cũ

1. Lấy bản mới của phần mềm từ người phát triển.
2. Chép bản mới vào `C:\nq04`, đè lên các tệp cũ.
3. **Giữ nguyên** thư mục **`du-lieu`** và tệp **`.env`** trong `C:\nq04`. Không chép đè hai thứ này.

### Bước 4. Chạy cài đặt

1. Trong `C:\nq04`, bấm đúp **cai-dat.bat**. Cần có mạng Internet.
2. Ở bước tạo tài khoản quản trị, máy báo `Tài khoản quantri đã có. Không thay đổi gì.` Đây là đúng. Không đặt lại mật khẩu `quantri`.
3. Khi thấy `CAI DAT XONG. Chay tep chay.bat de mo he thong.`, bấm phím bất kỳ để đóng cửa sổ.

### Bước 5. Mở hệ thống và kiểm tra

1. Bấm đúp **chay.bat**. Nếu cửa sổ báo `Cơ sở dữ liệu chưa được cập nhật cho bản mới`, đóng cửa sổ, làm lại Bước 4, rồi mở lại.
2. Mở trình duyệt, vào `http://localhost:3004` (bản thử: `http://localhost:3005`).
3. Kiểm tra theo bảng sau.

| Đăng nhập bằng | Phải thấy |
|---|---|
| `canbo_mau1` (Phòng 2) | Thanh mục có **Số liệu**, ngay sau **Chờ xác nhận**. Trang **Tổng quan** mở được |
| `lanhdao_mau1` (Lãnh đạo Ban) | Thanh mục có **Số liệu**. Không có **Chờ xác nhận** |
| `xa_mau01` (đơn vị) | Thanh mục **không** có **Số liệu**. Các mục cũ (**Việc của đơn vị**, **Số liệu nền**, **Dự án, nhà đất**, **Báo cáo quý**) vẫn có |
| `quantri` | Thanh mục **không** có **Tổng quan** và **Số liệu**. Mục **Quản trị** vẫn mở được |

**Cách nhận biết đã lên bản đợt 5:** thanh mục của Phòng 2 và Lãnh đạo có mục **Số liệu**; trang **Hồ sơ đơn vị** của Ban có phần số liệu các quý và liên kết dự án, nhà đất (không liệt kê từng mục).

### Sự cố thường gặp (đợt 5)

- Nếu sau bước 5 thanh mục vẫn không có **Số liệu** dù đã đăng nhập đúng tài khoản Phòng 2: đóng **chay.bat**, mở lại, và xóa bộ nhớ đệm của trình duyệt (hoặc bấm F5). Nếu vẫn không có, dừng lại và báo người hỗ trợ.
- Nếu máy báo `Cơ sở dữ liệu thuộc bản mới hơn phần mềm này`, làm như mục **Quay về bản đợt 4** (dùng bản sao lưu ở Bước 2).

### Quay về bản đợt 4

Dùng khi bản đợt 5 có sự cố không tự xử lý được và cần chạy lại bản đợt 4. Bản đợt 4 phải có sẵn, lấy từ người phát triển, vì bước sao lưu của đợt 4 chỉ chép dữ liệu, không chép chương trình.

**Vì sao không được chép đè:** bản đợt 5 có thể có tệp mới mà bản đợt 4 không có. Nếu chép bản đợt 4 đè lên thư mục đang có bản đợt 5, các tệp của bản mới còn sót lại, và bản đợt 4 sẽ không chịu chạy. Vì vậy phải đổi tên thư mục hiện có đi và chép **nguyên thư mục** bản cũ.

1. Đóng **chay.bat**, đợi cửa sổ đóng hẳn.
2. Trong `C:\`, đổi tên thư mục `C:\nq04` thành `nq04-loi`. **Không xóa.**
3. Chép nguyên thư mục bản đợt 4 vào `C:\` rồi đổi tên thành `nq04`. Chép cả thư mục, **không chép đè** lên thư mục đang có.
4. Trong `C:\nq04` vừa chép, đổi tên thư mục `du-lieu` thành `du-lieu-loi`.
5. Chép thư mục `du-lieu` đã làm ở Bước 2 của Phần 4 vào `C:\nq04`, rồi đổi tên thành `du-lieu`. Mở thư mục vừa chép và kiểm tra có đủ nội dung.
6. Bấm đúp **chay.bat**. Đăng nhập tài khoản Phòng 2 và mở **Tổng quan**: số liệu phải giống như trước khi cập nhật.

Nếu cửa sổ in một trong hai câu sau, làm như dưới đây.

- Câu `Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.`: **KHÔNG chạy cai-dat.bat.** Câu này nghĩa là thư mục `C:\nq04` còn tệp của bản mới. Đóng chay.bat, làm lại từ bước 2, chép lại nguyên thư mục bản đợt 4.
- Câu `Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ.`: dữ liệu trong `du-lieu` vẫn là của bản mới, chưa được chép lại từ Bước 2. Đóng chay.bat, làm lại bước 4 và bước 5. **Không chạy cai-dat.bat.**

Nếu vẫn không mở được sau khi làm lại, dừng và báo người hỗ trợ.

---

## Phần 3. Cập nhật từ bản đợt 3 lên bản đợt 4

Làm theo đúng thứ tự. Mục này dùng cho cả bản chính và bản thử. Phần **Bước 5** chỉ làm trên bản thử.

### Bước 1. Dừng hệ thống

1. Tìm cửa sổ **chay.bat** đang mở (cửa sổ có chữ `DANG CHAY HE THONG`). Đóng cửa sổ đó, đợi cho nó đóng hẳn.

### Bước 2. Sao lưu toàn bộ dữ liệu

1. Mở thư mục `C:\nq04`. Chép cả thư mục **`du-lieu`** sang USB hoặc ổ đĩa khác, đặt tên theo ngày, ví dụ `du-lieu-truoc-dot-4-dd-mm-yyyy`.
2. Mở thư mục vừa chép và kiểm tra có đủ nội dung của thư mục `du-lieu` như trong `C:\nq04`. Nếu thiếu, dừng lại, không làm tiếp.

> Từ bản đợt 6, máy còn tự sao lưu trước khi cập nhật (xem Phần 5). Cách chép tay ở Bước 2 vẫn dùng được và vẫn nên làm.

### Bước 3. Chép bản mới đè lên bản cũ

1. Lấy bản mới của phần mềm từ người phát triển.
2. Chép bản mới vào `C:\nq04`, đè lên các tệp cũ.
3. **Giữ nguyên** thư mục **`du-lieu`** và tệp **`.env`** trong `C:\nq04`. Không chép đè hai thứ này.

### Bước 4. Chạy cài đặt để cập nhật cơ sở dữ liệu

1. Trong `C:\nq04`, bấm đúp **cai-dat.bat**. Cần có mạng Internet.
2. Khi thấy `CAI DAT XONG. Chay tep chay.bat de mo he thong.`, bấm phím bất kỳ để đóng cửa sổ.

Đợt 4 thêm bảng dự án, nhà đất và các mục gộp, giữ riêng. Lệnh cài đặt tự thêm các bảng này, không xóa dữ liệu thật.

### Bước 5. Chỉ trên bản thử: xóa dữ liệu mẫu đợt 3 và nạp lại

Trình tự này: xóa trong giao diện, đóng **chay.bat**, chạy **nap-du-lieu-mau.bat**, rồi mở lại **chay.bat**.

1. Bấm đúp **chay.bat** để mở hệ thống (cửa sổ có chữ `DANG CHAY HE THONG`). Đăng nhập `quantri`, bấm **Quản trị**, rồi bấm **Dữ liệu mẫu**, rồi bấm **Xóa toàn bộ dữ liệu mẫu**.
2. Trong hộp, gõ đúng cụm `XOA DU LIEU MAU`, rồi bấm **Xóa dữ liệu mẫu** trong hộp.
3. Đóng cửa sổ **chay.bat** (nên đóng trước cho chắc). Bấm đúp **nap-du-lieu-mau.bat**, gõ **C**. Máy báo **Đã nạp 24 mục dự án, nhà đất mẫu.** cùng các dòng về đơn vị và việc mẫu. Ghi lại bảng mật khẩu tạm.
4. Bấm đúp **chay.bat** để mở lại hệ thống.

### Bước 6. Mở hệ thống và kiểm tra

1. Bấm đúp **chay.bat**. Nếu cửa sổ báo `Cơ sở dữ liệu chưa được cập nhật cho bản mới`, đóng cửa sổ, làm lại Bước 4, rồi mở lại.
2. Đăng nhập bằng bảng sau và kiểm tra.

| Đăng nhập bằng | Phải thấy |
|---|---|
| `xa_mau01` (đơn vị, bản thử) | Thanh mục đầu trang có **Dự án, nhà đất**. Mở mục này có khối **Nhà, đất dôi dư** và **Dự án, công trình tồn đọng** |
| `canbo_mau1` (Phòng 2) | Thanh mục có **Dự án, nhà đất**. Trang toàn tỉnh ghi **Tính trên 14 đơn vị đã khai; 9 đơn vị chưa khai.** ở mỗi khối |
| `quantri` | **Không** có mục **Dự án, nhà đất** (Quản trị không xem danh mục này) |

**Cách nhận biết đã lên bản đợt 4:** thanh mục của đơn vị và của Phòng 2 có mục **Dự án, nhà đất**. Trên bản thử có dữ liệu mẫu, mọi trang có dải "Số liệu minh họa. Ngày giả lập: 15/07/2027.".

### Sự cố thường gặp (đợt 4)

- Khi nạp dữ liệu mẫu, nếu máy báo "Hệ thống đã có đơn vị thật. Không nạp dữ liệu mẫu vào bản chính. Chỉ nạp ở bản thử.", máy từ chối nạp. Đó là đúng: bản chính không có dữ liệu mẫu. Bỏ qua Bước 5.
- Khi nạp dữ liệu mẫu, nếu máy báo "Đang có dữ liệu mẫu cũ. Vào Quản trị, mục Dữ liệu mẫu, bấm Xóa toàn bộ dữ liệu mẫu rồi nạp lại.", làm như Bước 5.
- Khi chạy `cai-dat.bat` (Bước 4), nếu cửa sổ hiện dòng "Lần cập nhật trước bị dừng giữa chừng và chưa đổi gì trong dữ liệu. Đang làm lại.", đó là bình thường. Máy tự làm lại. Đợi đến khi thấy `CAI DAT XONG`.
- Nếu cửa sổ hiện một trong hai câu sau, dừng lại và làm theo các bước bên dưới:
  - **"CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG THÀNH CÔNG. Dữ liệu chưa bị đổi."** Câu này nghĩa là dữ liệu chưa bị đổi.
  - **"CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG HOÀN TẤT. Chưa xác định được dữ liệu đã đổi đến đâu."** Câu này nghĩa là chưa biết dữ liệu đã đổi đến đâu. Không được chạy lại nhiều lần.

  Sau một trong hai câu trên, cửa sổ còn có dòng `LOI o buoc ...` và `Cai dat CHUA xong.` (ở bước 3, Tạo cơ sở dữ liệu). Đây là cùng một sự cố.

  Các bước:
  1. Không mở **chay.bat**, không xóa gì. Chụp lại màn hình. Cửa sổ phải có dòng `Mã lỗi: ...`.
  2. Trong `C:\nq04`, đổi tên thư mục **du-lieu** hiện có thành **du-lieu-loi**. Giữ lại thư mục này, không xóa.
  3. Chép bản sao lưu **du-lieu** đã làm ở Bước 2 (thư mục đặt tên theo ngày) vào `C:\nq04`, rồi đổi tên thành **du-lieu**. Mở thư mục vừa chép và kiểm tra có đủ nội dung của thư mục **du-lieu** như trong `C:\nq04` (Bước 2).
  4. Bấm đúp **cai-dat.bat** một lần.
  5. Nếu vẫn hiện một trong hai câu trên, hoặc không có bản sao lưu ở Bước 2: gửi ảnh chụp màn hình (có dòng "Mã lỗi") cho người hỗ trợ, rồi chờ. Không tự thử cách khác.

### Quay về bản đợt 3

Dùng khi bản đợt 4 có sự cố không tự xử lý được và cần chạy lại bản đợt 3. Bản đợt 3 phải có sẵn, lấy từ người phát triển, vì bước sao lưu của đợt 3 chỉ chép dữ liệu, không chép chương trình.

**Vì sao không được chép đè:** bản đợt 4 có thể có tệp mới mà bản đợt 3 không có. Nếu chép bản đợt 3 đè lên thư mục đang có bản đợt 4, các tệp của bản mới còn sót lại, và bản đợt 3 sẽ không chịu chạy. Vì vậy phải đổi tên thư mục hiện có đi và chép **nguyên thư mục** bản cũ.

1. Đóng **chay.bat**, đợi cửa sổ đóng hẳn.
2. Trong `C:\`, đổi tên thư mục `C:\nq04` thành `nq04-loi`. **Không xóa.**
3. Chép nguyên thư mục bản đợt 3 vào `C:\` rồi đổi tên thành `nq04`. Chép cả thư mục, **không chép đè** lên thư mục đang có.
4. Trong `C:\nq04` vừa chép, đổi tên thư mục `du-lieu` thành `du-lieu-loi`.
5. Chép thư mục `du-lieu` đã làm ở Bước 2 của Phần 3 vào `C:\nq04`, rồi đổi tên thành `du-lieu`. Mở thư mục vừa chép và kiểm tra có đủ nội dung.
6. Bấm đúp **chay.bat**. Đăng nhập tài khoản Phòng 2 và mở **Tổng quan**: số liệu phải giống như trước khi cập nhật.

Nếu cửa sổ in một trong hai câu sau, làm như dưới đây.

- Câu `Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.`: **KHÔNG chạy cai-dat.bat.** Câu này nghĩa là thư mục `C:\nq04` còn tệp của bản mới. Đóng chay.bat, làm lại từ bước 2, chép lại nguyên thư mục bản đợt 3.
- Câu `Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ.`: dữ liệu trong `du-lieu` vẫn là của bản mới, chưa được chép lại từ Bước 2. Đóng chay.bat, làm lại bước 4 và bước 5. **Không chạy cai-dat.bat.**

Nếu vẫn không mở được sau khi làm lại, dừng và báo người hỗ trợ.

---

## Phần 2. Cập nhật từ bản đợt 2 lên bản đợt 3

Bản đợt 3 thêm phần **báo cáo quý**: đơn vị nhập số và gửi báo cáo, Phòng 2 xác nhận hoặc trả lại, Quản trị mở và khóa kỳ báo cáo. Dữ liệu thật của đợt 2 (đơn vị, tài khoản, việc, số liệu nền, nhật ký) được giữ nguyên.

**Lưu ý trước khi bắt đầu:**

- Làm đúng thứ tự. Bước 2 (sao lưu) là bản để quay về nếu có sự cố.
- Bước cài đặt (Bước 4) cần **mạng Internet**.
- Bước 5 (xóa và nạp lại dữ liệu mẫu) chỉ làm trên **bản thử**, không làm trên bản chính.
- Các tệp `.bat` và bước này **chưa được thử trên máy Windows thật**. Nếu màn hình khác với hướng dẫn, dừng lại, chụp màn hình và gửi người hỗ trợ.

### Bước 1. Dừng hệ thống

Làm như Bước 1 của Phần 1: đóng cửa sổ **chay.bat** và đợi cho cửa sổ đóng hẳn.

### Bước 2. Sao lưu toàn bộ dữ liệu

1. Mở thư mục `C:\nq04`. Chép cả thư mục **`du-lieu`** sang USB hoặc ổ đĩa khác, đặt tên theo ngày, ví dụ `du-lieu-truoc-dot-3-dd-mm-yyyy`.
2. Mở thư mục đích và kiểm tra: phải có tệp cơ sở dữ liệu **và** thư mục `tep`.
3. Nên chép thêm cả thư mục `C:\nq04` (bản đợt 2) sang nơi khác, đặt tên `nq04-truoc-dot-3`, để có thể quay về bản đợt 2 nguyên vẹn (xem cuối Phần 2).

> Từ bản đợt 6, máy còn tự sao lưu trước khi cập nhật (xem Phần 5). Cách chép tay ở Bước 2 vẫn dùng được và vẫn nên làm.

### Bước 3. Chép bản mới đè lên bản cũ

1. Lấy bản mới của phần mềm từ người phát triển.
2. Chép các tệp của bản mới vào `C:\nq04`, chọn **Đồng ý / Thay thế** khi Windows hỏi có ghi đè không.
3. **Giữ nguyên** thư mục **`du-lieu`** và tệp **`.env`** trong `C:\nq04`. Không chép đè hai thứ này. Nếu Windows hỏi "Có muốn thay thế thư mục `du-lieu`?", chọn **Bỏ qua**.
4. Nếu `.env` có dòng `THU_MUC_TEP` đặt sai chỗ, sửa theo Bước 3 của Phần 1.

### Bước 4. Chạy cài đặt để tạo bảng báo cáo quý

1. Trong `C:\nq04`, bấm đúp **cai-dat.bat**. Cần có mạng Internet.
2. Khi xong, cửa sổ hiện `CAI DAT XONG. Chay tep chay.bat de mo he thong.`. Bấm phím bất kỳ để đóng.
3. Ở bước tạo tài khoản quản trị, máy báo `Tài khoản quantri đã có. Không thay đổi gì.` Đây là đúng. Không phải đặt lại mật khẩu `quantri`.

Bước này thêm các bảng của báo cáo quý và tạo bốn kỳ quý năm 2027 ở trạng thái **chưa mở**. Quản trị mở từng kỳ khi cần (xem bản hướng dẫn thử đợt 3).

### Bước 5. Chỉ trên bản thử: xóa dữ liệu mẫu đợt 2 và nạp lại

Nếu bản thử đang có dữ liệu mẫu của đợt 2 (các đơn vị "Xã Mẫu 01", "Sở Mẫu A"...), phải nạp lại để có báo cáo quý mẫu. Bản chính không có dữ liệu mẫu, bỏ qua bước này.

1. Bấm đúp **chay.bat** để mở hệ thống (cửa sổ có chữ `DANG CHAY HE THONG`). Đăng nhập `quantri`, bấm **Quản trị**, rồi bấm **Dữ liệu mẫu**, rồi bấm **Xóa toàn bộ dữ liệu mẫu**.
2. Trong hộp, gõ đúng cụm `XOA DU LIEU MAU`, rồi bấm **Xóa dữ liệu mẫu** trong hộp. Máy báo **Đã xóa 23 đơn vị mẫu và 25 tài khoản mẫu.** Dữ liệu thật và nhật ký được giữ nguyên.
3. Đóng cửa sổ **chay.bat** (nên đóng trước cho chắc). Bấm đúp **nap-du-lieu-mau.bat**, gõ **C**. Sau khi nạp xong, bấm đúp **chay.bat** để mở lại hệ thống.

   Nếu bản thử đã nhập đơn vị thật từ Excel, lệnh nạp từ chối với câu "Hệ thống đã có đơn vị thật. Không nạp dữ liệu mẫu vào bản chính. Chỉ nạp ở bản thử.". Khi đó không nạp được dữ liệu mẫu; dùng một bản thử mới, không dùng bản đã có đơn vị thật.
4. Tệp này tự thêm dòng `NGAY_GIA_LAP=2027-07-15` vào cuối `.env` nếu `.env` chưa có dòng đó, và báo "đã thêm". Không cần tự mở `.env`. Dòng này làm máy tính giả như đang ở tháng 7/2027, để thử báo cáo quý. Chỉ có hiệu lực khi còn dữ liệu mẫu.
5. Máy in ra tài khoản thử và mật khẩu tạm. Ghi lại ngay, vì chỉ hiện một lần.
6. Sau khi xóa dữ liệu mẫu, dải **Số liệu minh họa. Ngày giả lập: 15/07/2027.** không còn hiện trên các trang (đã đo ở trang Quản trị). Nếu sau khi nạp lại dải đầu trang không có "Ngày giả lập: 15/07/2027.", đóng cửa sổ **chay.bat** rồi mở lại.

### Bước 6. Mở hệ thống và kiểm tra

1. Bấm đúp **chay.bat**. Nếu cửa sổ báo `Cơ sở dữ liệu chưa được cập nhật cho bản mới`, đóng cửa sổ, làm lại Bước 4, rồi mở lại.
2. Mở trình duyệt, vào `http://localhost:3004` (bản thử: `http://localhost:3005`).
3. Kiểm tra theo bảng sau.

| Đăng nhập bằng | Phải thấy |
|---|---|
| `canbo_mau1` (Phòng 2) | Thanh mục có **Chờ xác nhận**, **Hồ sơ đơn vị**, **Dự án, nhà đất**, **Danh mục nhiệm vụ**. Trong **Chờ xác nhận** có chip **Báo cáo quý** |
| `xa_mau01` (đơn vị, bản thử) | Thanh mục đầu trang có **Việc của đơn vị**, **Số liệu nền**, **Dự án, nhà đất**, **Báo cáo quý** |
| `quantri` | Mục **Quản trị** có **Kỳ báo cáo**. Trong đó có bốn kỳ quý năm 2027 |

**Cách nhận biết đã lên bản đợt 3:** thanh mục đầu trang của đơn vị có mục **Báo cáo quý**, Phòng 2 thấy chip **Báo cáo quý**, và Quản trị có mục **Kỳ báo cáo**. Trên bản thử có dữ liệu mẫu, mọi trang có dải "Số liệu minh họa. Ngày giả lập: 15/07/2027.".

### Sự cố thường gặp

- Khi nạp dữ liệu mẫu, nếu máy báo **"Đang có dữ liệu mẫu cũ. Vào Quản trị, mục Dữ liệu mẫu, bấm Xóa toàn bộ dữ liệu mẫu rồi nạp lại."**: đăng nhập `quantri`, vào **Quản trị**, mục **Dữ liệu mẫu**, bấm **Xóa toàn bộ dữ liệu mẫu**, gõ đúng cụm `XOA DU LIEU MAU`, rồi bấm **Xóa dữ liệu mẫu** trong hộp. Sau đó đóng **chay.bat**, chạy **nap-du-lieu-mau.bat** (gõ **C**), rồi mở lại **chay.bat**.

### Quay về bản đợt 2

Dùng khi bản đợt 3 có sự cố không tự xử lý được và cần chạy lại bản đợt 2. Bản đợt 2 **từ chối chạy** trên dữ liệu đã lên đợt 3. Dùng bản chương trình đợt 2 đã chép ở Bước 2 của Phần 2 (`nq04-truoc-dot-3`).

**Vì sao không được chép đè:** bản đợt 3 có thể có tệp mới mà bản đợt 2 không có. Nếu chép bản đợt 2 đè lên thư mục đang có bản đợt 3, các tệp của bản mới còn sót lại, và bản đợt 2 sẽ không chịu chạy. Vì vậy phải đổi tên thư mục hiện có đi và chép **nguyên thư mục** bản cũ.

1. Đóng **chay.bat**, đợi cửa sổ đóng hẳn.
2. Trong `C:\`, đổi tên thư mục `C:\nq04` thành `nq04-loi`. **Không xóa.**
3. Chép nguyên thư mục bản đợt 2 đã giữ (`nq04-truoc-dot-3`) vào `C:\` rồi đổi tên thành `nq04`. Chép cả thư mục, **không chép đè** lên thư mục đang có.
4. Trong `C:\nq04` vừa chép, đổi tên thư mục `du-lieu` thành `du-lieu-loi`.
5. Chép thư mục `du-lieu` đã làm ở Bước 2 của Phần 2 vào `C:\nq04`, rồi đổi tên thành `du-lieu`. Mở thư mục vừa chép và kiểm tra có đủ nội dung.
6. Bấm đúp **chay.bat**. Đăng nhập tài khoản Phòng 2 và mở **Tổng quan**: số liệu phải giống như trước khi cập nhật.

Nếu cửa sổ in một trong hai câu sau, làm như dưới đây.

- Câu `Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.`: **KHÔNG chạy cai-dat.bat.** Câu này nghĩa là thư mục `C:\nq04` còn tệp của bản mới. Đóng chay.bat, làm lại từ bước 2, chép lại nguyên thư mục bản đợt 2.
- Câu `Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ.`: dữ liệu trong `du-lieu` vẫn là của bản mới, chưa được chép lại từ Bước 2. Đóng chay.bat, làm lại bước 4 và bước 5. **Không chạy cai-dat.bat.**

Nếu vẫn không mở được sau khi làm lại, dừng và báo người hỗ trợ.

---

## Phần 1. Cập nhật từ bản đợt 1 lên bản đợt 2

**Lưu ý trước khi bắt đầu:**

- Làm đúng thứ tự. **Bước 2 là quan trọng nhất**: đó là bản sao lưu để quay về nếu có sự cố.
- Các tệp `.bat` và bước này **chưa được thử trên máy Windows thật** trong quá trình phát triển. Nếu màn hình khác với hướng dẫn, dừng lại, chụp màn hình và gửi người hỗ trợ.
- Trước khi cập nhật, cần chắc chắn không có ai đang dùng hệ thống, đặc biệt không có người đang nhập danh sách hoặc đang tải tệp PDF lên.
- **Bước 4 (chạy `cai-dat.bat`) cần có mạng Internet**, kể cả khi chỉ cập nhật phần mềm. Máy tải lại các thư viện cần thiết. Nếu máy không có mạng, làm bước này ở nơi có mạng trước.

---

## Bước 1. Dừng hệ thống

1. Tìm cửa sổ **chay.bat** đang mở (cửa sổ có chữ `DANG CHAY HE THONG`).
2. Đóng cửa sổ đó bằng nút **X** ở góc phải. Hoặc bấm **Ctrl + C** trong cửa sổ đó; nếu Windows hỏi `Terminate batch job (Y/N)?` thì gõ **Y** rồi bấm Enter.
3. Đợi vài giây cho cửa sổ đóng hẳn.

---

## Bước 2. Sao lưu toàn bộ dữ liệu (làm trước khi chép bất cứ thứ gì)

Dữ liệu của hệ thống nằm trong thư mục **`du-lieu`** bên trong thư mục `C:\nq04`. Thư mục này gồm:

- tệp cơ sở dữ liệu (ví dụ `nq04.db`, có thể kèm tệp `-wal` và `-shm`);
- thư mục **`tep`** chứa các tệp PDF minh chứng đã tải lên.

**Phải chép cả thư mục `du-lieu`**, không chỉ tệp cơ sở dữ liệu. Nếu chỉ chép tệp cơ sở dữ liệu, các tệp PDF sẽ mất.

1. Mở thư mục `C:\nq04`.
2. Chép cả thư mục **`du-lieu`** sang USB hoặc ổ đĩa khác. Đặt tên thư mục đích theo ngày, ví dụ `du-lieu-truoc-cap-nhat-dd-mm-yyyy`.
3. Mở thư mục đích và kiểm tra: phải có tệp cơ sở dữ liệu **và** thư mục `tep`.

**Nên làm thêm:** chép cả thư mục `C:\nq04` (bản đợt 1, gồm cả chương trình) sang nơi khác, đặt tên `nq04-truoc-cap-nhat`. Khi đó có thể quay về bản cũ nguyên vẹn (xem phần cuối).

---

> Từ bản đợt 6, máy còn tự sao lưu trước khi cập nhật (xem Phần 5). Cách chép tay ở Bước 2 vẫn dùng được và vẫn nên làm.

## Bước 3. Chép bản mới đè lên bản cũ

1. Lấy bản mới của phần mềm từ người phát triển (thư mục `nq04` hoặc file `.zip`).
2. Chép các tệp của bản mới vào `C:\nq04`, chọn **Đồng ý / Thay thế** khi Windows hỏi có ghi đè không.
3. **Giữ nguyên** thư mục **`du-lieu`** và tệp **`.env`** (nếu có) trong `C:\nq04`. Không chép đè hai thứ này.
4. Mở tệp `.env` (nếu có) bằng Notepad và tìm dòng bắt đầu bằng `THU_MUC_TEP`. Nếu có dòng này, và đường dẫn trỏ vào **trong** `C:\nq04` nhưng **không** nằm trong `du-lieu\` (ví dụ `C:\nq04\tep`), phải sửa lại: đổi thành `./du-lieu/tep`, hoặc xóa dòng đó, hoặc trỏ ra một thư mục ngoài `C:\nq04`. Lý do: trong thư mục cài đặt chỉ được dùng `du-lieu\` để chứa tệp PDF. Nếu không sửa, máy sẽ từ chối khởi động và báo `THU_MUC_TEP: không được nằm trong thư mục mã hoặc thư mục phục vụ tĩnh của phần mềm...`. Cách sửa chi tiết ở Phần 10 của [Hướng dẫn cài đặt](HUONG-DAN-CAI-DAT.md).

Nếu Windows hỏi "Có muốn thay thế thư mục `du-lieu`?", chọn **Bỏ qua** (không thay thế).

---

## Bước 4. Chạy cài đặt để cập nhật cơ sở dữ liệu

1. Trong `C:\nq04`, bấm đúp **cai-dat.bat**.
2. Cửa sổ chạy lần lượt các bước: cài thư viện (cần mạng Internet), tạo mã kết nối cơ sở dữ liệu, **cập nhật cơ sở dữ liệu** (thêm các bảng của đợt 2), dựng giao diện, và bước tạo tài khoản quản trị.
3. Ở bước tạo tài khoản quản trị, máy báo `Tài khoản quantri đã có. Không thay đổi gì.` Đây là đúng. **Không** phải đặt lại mật khẩu `quantri`.
4. Khi thấy `CAI DAT XONG. Chay tep chay.bat de mo he thong.`, bấm phím bất kỳ để đóng cửa sổ.

Ghi chú: danh mục 79 nhiệm vụ được nạp tự động khi cài đặt, nếu danh mục còn trống. Không cần làm gì thêm.

Nếu cửa sổ hiện `LOI o buoc ...` và `Cai dat CHUA xong.`, dừng lại, chụp màn hình và gửi người hỗ trợ. Không cố chạy lại nhiều lần khi chưa được hướng dẫn.

---

## Bước 5. Mở hệ thống

1. Bấm đúp **chay.bat** trong `C:\nq04`.
2. Cửa sổ hiện `DANG CHAY HE THONG...` và địa chỉ truy cập, như trước.
3. Mở trình duyệt, vào `http://localhost:3004`. Đăng nhập bằng `quantri` để kiểm tra.

### Nếu máy báo "chưa được cập nhật cho bản mới"

Nếu khi mở hệ thống, cửa sổ in ra câu:

> Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.

Làm đúng như câu đó:

1. Đóng cửa sổ `chay.bat`.
2. Bấm đúp **cai-dat.bat**, đợi đến dòng `CAI DAT XONG`.
3. Bấm đúp **chay.bat** lần nữa.

Cửa sổ `chay.bat` có thể hiện thêm dòng `LOI: He thong da dung o buoc khoi dong (npm start). Doc thong bao phia tren.` Đọc dòng phía trên để biết lý do. Câu "chưa được cập nhật" là lý do thường gặp nhất.

### Các thông báo khác khi khởi động

| Câu máy hiện | Nghĩa là | Làm gì |
|---|---|---|
| `Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.` | Chưa có tệp cơ sở dữ liệu trong `du-lieu\`. | Chạy `cai-dat.bat` cho đến khi thấy `CAI DAT XONG`, rồi mở lại `chay.bat`. **Nếu đây là bản cập nhật và `du-lieu` đã có dữ liệu**, dừng lại: thư mục `du-lieu` có thể đã bị chép thiếu hoặc đổi tên. Kiểm tra lại theo Bước 2 và Bước 3, rồi báo người hỗ trợ. Không chạy `cai-dat.bat` khi chưa rõ lý do. |
| `Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ.` | Cơ sở dữ liệu đã được tạo bởi bản mới hơn bản phần mềm đang chạy. Câu này chỉ có từ bản đợt 2 trở đi. Bản đợt 1 không báo gì khi gặp dữ liệu của bản đợt 2 (xem mục "Quay về bản cũ"). | Chép lại đúng bản phần mềm đã tạo dữ liệu. Hoặc, nếu cần dùng bản cũ, làm theo mục **Quay về bản cũ** dưới đây (dùng bản sao lưu `du-lieu` từ Bước 2). Không chạy `cai-dat.bat` của bản cũ trên dữ liệu đã cập nhật. |

Ghi chú: hai câu này không tự sửa được bằng cách bấm lại. Nếu gặp và không chắc, dừng lại và báo người hỗ trợ, đừng chạy lệnh nhiều lần.

---

## Bước 6. Kiểm tra sau khi cập nhật

Đăng nhập `quantri`, rồi kiểm tra:

- Mục **Quản trị** vẫn mở được, có các phần Tài khoản, Nhập danh sách từ Excel, Nhật ký, Dữ liệu mẫu.
- Trang **Hồ sơ đơn vị** mở được.
- Với tài khoản Phòng 2 (nếu đã có), mục **Chờ xác nhận** và **Danh mục nhiệm vụ** hiện ra.

Nếu có dữ liệu thật từ đợt 1, các đơn vị, tài khoản và nhật ký vẫn còn như trước.

---

## Quay về bản cũ (khi cập nhật bị lỗi và cần lùi)

Chỉ làm khi người hỗ trợ kỹ thuật đồng ý, hoặc khi không thể khởi động được bản mới.

1. Đóng cửa sổ `chay.bat` nếu đang mở.
2. Đổi tên thư mục `C:\nq04` hiện tại thành `nq04-loi` (**không xóa**).
3. Chép thư mục bản cũ đã lưu (`nq04-truoc-cap-nhat`, nếu đã sao lưu ở Bước 2) vào `C:\` và đổi tên thành `nq04`.
4. Trong `C:\nq04`, đổi tên thư mục `du-lieu` hiện có (nếu có) thành `du-lieu-loi`.
5. **BẮT BUỘC:** chép thư mục `du-lieu` **từ bản sao lưu ở Bước 2** vào `C:\nq04`, rồi đổi tên thành `du-lieu`. Bước này không được bỏ qua.
6. Bấm đúp **chay.bat**. Đăng nhập kiểm tra.

**Cách nhận biết mình đang chạy bản cũ (đợt 1):** khi đăng nhập, thanh mục ở đầu trang **không còn** các mục của đợt 2:

- Tài khoản Phòng 2 (ví dụ `canbo_mau1`): không thấy **Chờ xác nhận** và **Danh mục nhiệm vụ**. Chỉ thấy **Tổng quan** và **Hồ sơ đơn vị**.
- Tài khoản đơn vị (ví dụ `xa_mau01`): không thấy **Số liệu nền**. Chỉ thấy **Việc của đơn vị**.
- Tài khoản `quantri`: không thấy **Danh mục nhiệm vụ**. Chỉ thấy **Quản trị** và **Hồ sơ đơn vị**.

Nếu thấy các mục đó, bản đang chạy là bản đợt 2 (hoặc mới hơn), không phải bản cũ.

Lý do phải dùng bản sao lưu của `du-lieu`: khi cập nhật, cơ sở dữ liệu đã được thêm bảng mới. Bản cũ của chương trình cần cơ sở dữ liệu cũ. Nếu không có bản sao lưu từ Bước 2, không quay về được.

Lưu ý quan trọng: **bản đợt 1 không báo gì** khi chạy trên dữ liệu đã cập nhật lên đợt 2. Bản đợt 1 vẫn chạy được và **ghi thêm vào dữ liệu đó**. Vì vậy, nếu quay về bản cũ mà bỏ qua bước 4 và 5 ở trên, sẽ không có cảnh báo nào, và dữ liệu sẽ bị ghi lẫn. Khi đó phải dừng lại, đóng `chay.bat`, rồi làm lại bước 4 và 5, dùng đúng bản sao lưu `du-lieu` từ Bước 2.

Câu "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này..." chỉ có từ bản đợt 2 trở đi. Nó giúp báo khi các lần cập nhật sau bị chạy lẫn bản.

Sau khi quay về bản cũ, **không** chạy `cai-dat.bat` của bản mới trên dữ liệu cũ.

---

## Phần còn lại cần biết

- Bên phát triển đã thử cập nhật từ cơ sở dữ liệu của bản đợt 1 trên máy Linux: dữ liệu cũ giữ nguyên, và 79 việc của danh mục tự nạp. Đây là thử trên Linux, không phải trên Windows.
- Đã thử quay về bản đợt 1 trên Linux bằng một bản sao cơ sở dữ liệu đợt 2: bản đợt 1 vẫn chạy và không báo gì, đúng như mục "Quay về bản cũ" mô tả. Vì vậy bước chép lại `du-lieu` từ bản sao lưu là bắt buộc.
- Bản cập nhật này **chưa được thử trên máy Windows thật**. Các bước ở trên dựa trên thiết kế của phần mềm.
- Nên cập nhật ở bản thử trước. Khi bản thử chạy ổn, mới cập nhật bản chính.
- Ở bản đợt 2, sao lưu chỉ làm thủ công. Từ bản đợt 6 có sao lưu tự động mỗi ngày và trang Sao lưu trong mục Quản trị (xem Phần 7 của [Hướng dẫn cài đặt](HUONG-DAN-CAI-DAT.md) và [Hướng dẫn sao lưu và phục hồi](huong-dan/sao-luu-phuc-hoi.md)).
- Đường cập nhật từ đợt 2 lên đợt 3 đã thử một phần trên Linux: xóa dữ liệu mẫu bằng giao diện quản trị, nạp lại bằng lệnh tương đương với `nap-du-lieu-mau.bat`, và chạy lại cài đặt (báo "Tài khoản quantri đã có. Không thay đổi gì."). Chưa thử được bản đợt 2 thật có dữ liệu đơn vị thật, chưa thử tệp `.bat` trên Windows.
