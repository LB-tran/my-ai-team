# Hướng dẫn cập nhật từ bản đợt 1 lên bản đợt 2 (Windows)

Hướng dẫn này dành cho người quản trị hệ thống. Mục tiêu: cập nhật phần mềm **mà không mất dữ liệu**.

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
- Sao lưu thủ công là cách duy nhất ở đợt 2. Lệnh sao lưu tự động sẽ có ở đợt sau.
