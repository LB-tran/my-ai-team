# Hướng dẫn cài đặt và chạy hệ thống trên Windows

Hướng dẫn này dành cho người cài đặt và quản trị hệ thống. Làm theo đúng thứ tự, từng bước.

**Lưu ý trước khi bắt đầu:** các tệp `.bat` (cài đặt, chạy, nạp dữ liệu mẫu, đặt lại mật khẩu) **chưa được chạy thử trên máy Windows thật** trong quá trình phát triển. Nếu màn hình khác với hướng dẫn, hoặc có lỗi, hãy chụp màn hình và gửi cho người hỗ trợ.

---

## Phần 1. Chuẩn bị (chỉ làm một lần)

### Bước 1. Cài Node.js 22 LTS

1. Mở trình duyệt, vào trang nodejs.org.
2. Tải bản **22 LTS mới nhất** cho Windows 64-bit (phiên bản 22.16 trở lên; bản tải từ trang chủ hiện nay đều đạt). File tải về có đuôi `.msi`.
   - Nếu máy đã có Node.js 22 nhưng bản cũ, gỡ bản cũ trước, hoặc cài đè bản 22 LTS mới nhất lên, rồi khởi động lại máy.
3. Bấm đúp vào file vừa tải. Bấm **Next** ở các bước, giữ nguyên lựa chọn mặc định. Bấm **Install**.
4. Khi cài xong, **khởi động lại máy tính**.

### Bước 2. Đặt thư mục hệ thống vào ổ đĩa

1. Lấy thư mục `nq04` từ người phát triển (có thể là một file `.zip`).
2. Nếu là file `.zip`: bấm chuột phải vào file, chọn **Giải nén tất cả...**, chọn đích là `C:\`. Sau khi giải nén, phải có thư mục `C:\nq04`.
3. Nên để thư mục ở đường dẫn không có dấu tiếng Việt và không có khoảng trắng, ví dụ `C:\nq04`.

---

## Phần 2. Cài đặt (chỉ làm một lần)

### Bước 3. Chạy cài đặt

1. Mở thư mục `C:\nq04`.
2. Bấm đúp vào tệp **cai-dat.bat**.
3. Cửa sổ màu đen hiện ra, chạy lần lượt 5 bước:
   - `[Buoc 1/5] Cai thu vien ...`
   - `[Buoc 2/5] Tao ma ket noi co so du lieu ...`
   - `[Buoc 3/5] Tao co so du lieu ...`
   - `[Buoc 4/5] Dung giao dien va may chu ...`
   - `[Buoc 5/5] Tao tai khoan quan tri ...`

Bước 1 và bước 4 có thể mất vài phút. **Trong lúc này không đóng cửa sổ.**

**Cần có mạng Internet mỗi lần chạy `cai-dat.bat`**, kể cả khi chỉ cập nhật phần mềm (lúc đó máy tải lại các thư viện cần thiết). Khi đã cài xong, lúc chạy `chay.bat` không cần Internet.

### Bước 4. Đặt mật khẩu cho tài khoản quản trị

Đến bước 5, máy hiện dòng:

`Đặt mật khẩu cho tài khoản quantri: tối thiểu 10 ký tự. Khi gõ sẽ không hiện chữ.`

Làm như sau:

1. Tại dòng **Mật khẩu:**, gõ mật khẩu rồi bấm **Enter**. **Khi gõ, màn hình không hiện chữ hay dấu sao. Đây là bình thường.**
2. Tại dòng **Gõ lại mật khẩu:**, gõ lại đúng mật khẩu đó rồi bấm **Enter**.

Các trường hợp máy báo lỗi:

- Mật khẩu chưa đủ 10 ký tự: máy báo "Mật khẩu mới phải có tối thiểu 10 ký tự." và hỏi lại.
- Mật khẩu trùng tên đăng nhập `quantri`: máy báo "Mật khẩu mới không được trùng tên đăng nhập."
- Hai lần gõ không giống nhau: máy báo "Hai lần gõ không giống nhau. Làm lại." và hỏi lại từ đầu.

**Ghi mật khẩu ra giấy và cất ở nơi an toàn.** Không gửi mật khẩu qua tin nhắn, thư điện tử hay chụp ảnh lưu trên máy.

### Bước 5. Kết thúc cài đặt

Khi thấy dòng `CAI DAT XONG. Chay tep chay.bat de mo he thong.`, cài đặt đã xong. Bấm phím bất kỳ để đóng cửa sổ.

**Nếu cài đặt bị lỗi:** cửa sổ hiện `LOI o buoc ...` và `Cai dat CHUA xong.`. Hãy:

1. Chụp màn hình cửa sổ đó và gửi cho người hỗ trợ.
2. Nếu lỗi là `LOI: Can Node.js tu ban 22.16 tro len.`, làm lại Bước 1: cài bản 22 LTS mới nhất rồi khởi động lại máy.
3. Các lỗi khác: sau khi người hỗ trợ xem, có thể chạy lại `cai-dat.bat`. Chạy lại không làm mất dữ liệu.

---

## Phần 3. Mở hệ thống để dùng (mỗi lần dùng)

### Bước 6. Chạy hệ thống

1. Trong thư mục `C:\nq04`, bấm đúp vào tệp **chay.bat**.
2. Cửa sổ hiện dòng `DANG CHAY HE THONG. Giu cua so nay mo. Dong cua so la tat he thong.`
3. Sau đó cửa sổ hiện:

```
Hệ thống đã chạy. Mở trình duyệt và vào địa chỉ:
  Trên máy này:  http://localhost:3004
  Máy khác trong mạng nội bộ:  http://192.168.x.x:3004
```

Dòng "Máy khác trong mạng nội bộ" chỉ hiện khi máy có kết nối mạng nội bộ. Địa chỉ `192.168.x.x` thay đổi tùy máy; hãy ghi lại đúng địa chỉ hiện trên máy của bạn.

**Khi đang dùng, không đóng cửa sổ này.** Muốn tắt hệ thống thì làm theo Bước 9.

### Bước 7. Mở trên máy đang dùng

1. Mở trình duyệt **Chrome** hoặc **Microsoft Edge**.
2. Gõ `http://localhost:3004` vào thanh địa chỉ rồi bấm **Enter**.
3. Trang **Đăng nhập** hiện ra, có hai ô: **Tên đăng nhập** và **Mật khẩu**.

### Bước 8. Cho máy khác trong cơ quan dùng

1. Trên máy khác, nối vào cùng mạng nội bộ của cơ quan.
2. Mở trình duyệt, gõ địa chỉ dạng `http://<địa chỉ IP>:3004`, đúng như dòng "Máy khác trong mạng nội bộ" hiện trên máy chạy hệ thống.
3. Nếu Windows hỏi về **tường lửa** (Windows Defender Firewall) trên máy chạy hệ thống, chọn cho phép trên **mạng riêng** (Private) rồi bấm nút cho phép. Không chọn mạng công cộng.

### Bước 9. Tắt hệ thống

Cách đơn giản nhất: **đóng cửa sổ `chay.bat` bằng nút X** ở góc phải. Dữ liệu đã lưu không mất khi tắt.

**Không tắt hệ thống khi có người đang nhập danh sách từ Excel** (đang bấm **Tạo tài khoản**). Nếu lỡ tắt giữa chừng, lượt đó không tạo tài khoản nào. Mở lại hệ thống rồi nhập lại từ đầu. Danh sách giao tài khoản chưa tải cũng mất khi tắt.

Cũng có thể bấm **Ctrl + C** trong cửa sổ `chay.bat`. Nếu Windows hỏi `Terminate batch job (Y/N)?` thì gõ **Y** rồi bấm Enter.

Cách tắt này chưa được chạy thử trên máy Windows thật. Nếu cửa sổ không đóng được, báo người hỗ trợ.

---

## Phần 4. Đăng nhập lần đầu và việc của quản trị

### Bước 10. Đăng nhập bằng tài khoản quản trị

1. Ở trang **Đăng nhập**, gõ **Tên đăng nhập:** `quantri`.
2. Gõ **Mật khẩu:** là mật khẩu đã đặt ở Bước 4.
3. Bấm **Đăng nhập**.

Tài khoản `quantri` không bị bắt đổi mật khẩu ở lần đăng nhập đầu. Sau khi đăng nhập, hệ thống mở mục **Quản trị**.

### Bước 11. Cấp tài khoản quản trị thứ hai

Nên có ít nhất hai người quản trị, để khi một người quên mật khẩu vẫn có người cấp lại.

1. Vào **Quản trị** → **Tài khoản**.
2. Bấm **Cấp tài khoản của Ban**. Phần **Cấp tài khoản của Ban** mở ra.
3. Điền **Tên đăng nhập**, **Họ tên**, chọn **Quyền** là **Quản trị**. Bấm **Cấp tài khoản**.
4. Màn hình hiện **Mật khẩu tạm** của tài khoản vừa cấp. Mật khẩu này **chỉ hiện một lần**. Ghi lại hoặc đưa cho người được cấp.
5. Bấm **Đã ghi lại, ẩn mật khẩu**.

Người được cấp đăng nhập bằng mật khẩu tạm và sẽ được yêu cầu đặt mật khẩu mới.

Quyền trong hệ thống gồm: **Thẩm định** (cán bộ Phòng 2), **Lãnh đạo** và **Quản trị**. Tài khoản của đơn vị không cấp bằng cách này mà cấp bằng nhập danh sách từ Excel (Phần 5).

### Bước 12. Các việc của quản trị ở đợt 1

Mục **Quản trị** có bốn phần: **Tài khoản**, **Nhập danh sách từ Excel**, **Nhật ký**, **Dữ liệu mẫu**.

- **Tài khoản:** xem danh sách, tìm theo tên có dấu hoặc không dấu. Có các nút **Khóa**, **Mở khóa**, **Đặt lại mật khẩu** cho từng tài khoản. Chọn nhiều tài khoản rồi bấm **Cấp lại mật khẩu cho N tài khoản đã chọn** để cấp lại hàng loạt.
- **Nhập danh sách từ Excel:** tạo tài khoản cho các đơn vị (Phần 5).
- **Nhật ký:** xem ai đã đăng nhập, cấp tài khoản, khóa, đặt lại mật khẩu, tải danh sách giao tài khoản. Lọc theo hành động, tên đăng nhập, khoảng ngày.
- **Dữ liệu mẫu:** xem và xóa dữ liệu mẫu (Phần 6).

---

## Phần 5. Nhập danh sách đơn vị từ file Excel

### Chuẩn bị file Excel

File có đuôi `.xlsx`, không quá 2 MB, không quá 2.000 dòng dữ liệu.

- **Dòng đầu tiên là tiêu đề.** Hệ thống đọc sáu cột theo đúng tên sau đây, thứ tự cột tùy ý. Cột khác (ví dụ STT, Ghi chú) bị bỏ qua:

  **Tên đơn vị · Loại đơn vị · Tên đăng nhập · Mục việc riêng · Biểu số riêng · Cấp tài khoản**

- **Loại đơn vị** chỉ nhận một trong ba chữ: `Xã, phường`, `Sở, ngành`, `Cơ quan có việc riêng`.
- **Mục việc riêng** (chỉ cho cơ quan có việc riêng): ghi các mục từ IV.1 đến IV.13, cách nhau bằng dấu phẩy, ví dụ `IV.7, IV.1`.
- **Biểu số riêng** (chỉ cho cơ quan có việc riêng, không bắt buộc): `Công an`, `Viện Kiểm sát` hoặc `Tòa án`.
- **Tên đăng nhập:** có thể để trống. Khi trống, máy tự tạo từ tên đơn vị. Nếu ghi, chỉ dùng chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang, từ 3 đến 50 ký tự, bắt đầu bằng chữ hoặc số.
- **Cấp tài khoản:** chỉ dòng ghi `Có` mới tạo tài khoản. Dòng khác bị bỏ qua.
- **Không ghi mật khẩu vào file này.**
- **Hệ thống chỉ nhận tệp do Excel lưu bình thường.** Giới hạn áp cho mọi trang tính trong tệp: không quá 10.000 dòng, không quá 256 cột, không quá 20 trang tính, kể cả dòng hoặc cột trống nằm rất xa. Cả tệp, tính mọi trang tính, không được quá 200.000 ô tính, kể cả các ô trống nằm giữa bảng. Nếu tệp có các trang tính khác (bảng thống kê, bảng tính lớn), xóa các trang đó và chỉ để lại trang "Danh sách đơn vị". Trong trang danh sách, xóa các dòng và cột thừa ở phía dưới và bên phải bảng. Lưu lại bằng Excel rồi tải lên lại.
- Nếu tệp có dạng lạ thì bị từ chối để bảo vệ hệ thống. Khi đó mở tệp bằng Excel, lưu thành tệp `.xlsx` mới rồi tải lên lại.

### Các bước nhập

1. Vào **Quản trị** → **Nhập danh sách từ Excel**.
2. Bấm **Chọn tệp Excel**, chọn file, rồi bấm **Xem trước**.
3. Màn hình hiện bảng xem trước với các ô đếm: **Sẽ tạo**, **Đã có**, **Không cấp**, **Lỗi**.
   - **Sẽ tạo:** dòng sẽ tạo tài khoản mới.
   - **Đã có:** đơn vị đã có sẵn với đúng tài khoản đó. Bỏ qua, không phải lỗi.
   - **Không cấp:** cột "Cấp tài khoản" không ghi "Có". Bỏ qua.
   - **Lỗi:** dòng sai. Cần sửa.
4. Nếu có dòng **Lỗi**, nút **Tạo N tài khoản** bị khóa, và màn hình ghi `Còn N dòng lỗi. Sửa trong tệp Excel rồi tải lên lại.` Mở file Excel, sửa các dòng lỗi, lưu, rồi bấm **Hủy, chọn tệp khác** và chọn lại file.
5. Khi không còn dòng lỗi, bấm **Tạo N tài khoản** (N là số dòng **Sẽ tạo**). Có thể mất tới một phút. **Không đóng trang trong lúc này.** Khi xong, màn hình hiện `Đã tạo N tài khoản.`

**Lưu ý khi nhập Excel:**

- Hệ thống chỉ đọc một tệp Excel tại một thời điểm. Nếu có người khác đang tải tệp lên, bấm **Xem trước** sẽ hiện `Hệ thống đang đọc một tệp khác. Thử lại sau ít phút.` Chờ vài phút rồi bấm lại.
- Mỗi lần xem trước tệp mới, lượt xem trước cũ của chính người đó bị hủy. Nếu mở hai thẻ trình duyệt để xem trước hai tệp, chỉ bản xem trước mới nhất dùng được; thực hiện từ thẻ còn lại sẽ báo `Lần nhập danh sách này đã bị hủy. Tải tệp lên lại.` Muốn tạo từ tệp nào thì xem trước lại tệp đó trong thẻ đang dùng.

### Tải danh sách giao tài khoản (chỉ tải một lần)

Ngay sau khi tạo, màn hình có nút **Tải danh sách giao tài khoản**.

1. Bấm nút này. Máy tải về một file Word, tên có dạng `phieu-giao-tai-khoan-` cộng ngày và giờ tải (năm, tháng, ngày, giờ, phút), đuôi `.docx`. **Mỗi đơn vị một trang**, mỗi trang là một phiếu có tên đăng nhập và mật khẩu tạm.
2. Mở file, kiểm tra số trang đúng bằng số tài khoản đã tạo.
3. In và giao từng phiếu cho đúng đơn vị. Trên phiếu có dòng **Địa chỉ truy cập** để Ban tự điền.
4. Cất file ở nơi an toàn. File chứa mật khẩu tạm, cần giữ như tài liệu nội bộ.

**Quan trọng:**

- Danh sách này **chỉ tải được một lần**. Mật khẩu tạm **không hiện lại** trên màn hình.
- Nếu đóng trang, đăng xuất hoặc tắt hệ thống trước khi tải, danh sách sẽ mất. Khi đó phải dùng **Đặt lại mật khẩu** cho từng tài khoản.
- Khi đang có danh sách chưa tải, hệ thống hỏi lại trước khi đóng trang hoặc đăng xuất. Đừng bấm **Rời trang** hay **Đăng xuất** khi chưa tải.

---

## Phần 6. Bản thử và bản chính

Nên tách hai bản: **bản chính** để dùng thật, và **bản thử** để thử, học và làm quen. Hai bản nằm ở hai thư mục riêng, dùng hai cổng khác nhau, mỗi bản có dữ liệu riêng.

| | Bản chính | Bản thử |
|---|---|---|
| Thư mục | `C:\nq04` | `C:\nq04-thu` |
| Cổng | 3004 | 3005 |
| Địa chỉ trên máy | `http://localhost:3004` | `http://localhost:3005` |
| Có dữ liệu mẫu không | Không | Có, khi nạp |

### Tạo bản thử và nạp dữ liệu mẫu

Làm đúng thứ tự:

1. **Chép thư mục.** Chép thư mục `C:\nq04` sang `C:\nq04-thu`. Khi chép, **không chép** thư mục `du-lieu` và **không chép** tệp `.env` nếu bản chính có tệp này. Bản thử phải có dữ liệu riêng và không nhận cổng của bản chính. Nếu lỡ chép rồi, xóa thư mục `du-lieu` và tệp `.env` trong `C:\nq04-thu` trước khi làm tiếp.
2. **Cài đặt bản thử.** Trong `C:\nq04-thu`, bấm đúp **cai-dat.bat** và làm như Bước 3 và Bước 4. Mật khẩu đặt ở đây là mật khẩu của `quantri` **của bản thử**.
3. **Nạp dữ liệu mẫu.** Trong `C:\nq04-thu`, bấm đúp **nap-du-lieu-mau.bat**. Tệp này cũng tự thêm dòng `NGAY_GIA_LAP=2027-07-15` vào `.env` nếu chưa có, để bản thử giả như đang ở tháng 7/2027 (dùng cho báo cáo quý, xem [Hướng dẫn tự thử đợt 3](HUONG-DAN-DUNG-THU-DOT-3.md)). Máy hiện:

```
NAP DU LIEU MAU
Tep nay lam hai viec:
  1. Dat thu muc nay lam BAN THU, chay o cong 3005.
  2. Nap du lieu mau.
KHONG chay tep nay o thu muc BAN CHINH.

Go C roi nhan Enter de tiep tuc, phim khac de thoi:
```

   Gõ **C** rồi bấm Enter.

   - Nếu thư mục **chưa có** tệp `.env`, máy tự tạo tệp này với dòng `PORT=3005` và hiện:

```
Thu muc nay la BAN THU, tu nay chay o cong 3005, dia chi http://localhost:3005
Neu cua so chay.bat cua thu muc nay dang mo, hay dong lai roi mo lai de nhan cong moi.
```

   - Nếu thư mục **đã có** tệp `.env`, máy hiện `Da co tep .env: giu nguyen cau hinh dang co.` và không sửa dòng nào đang có. Nếu trong `.env` chưa có dòng `NGAY_GIA_LAP=`, máy tự thêm dòng `NGAY_GIA_LAP=2027-07-15` và hiện:

```
Da them dong NGAY_GIA_LAP=2027-07-15 vao tep .env de thu bao cao quy.
Neu cua so chay.bat cua thu muc nay dang mo, hay dong lai roi mo lai.
```

   Nếu máy không thêm được dòng đó, hiện `LOI: Khong them duoc dong NGAY_GIA_LAP vao tep .env. Kiem tra tep .env co bi khoa hoac chi doc khong. Chua nap du lieu.` và chưa nạp dữ liệu mẫu.
   - Nếu nạp dữ liệu mẫu bị lỗi, máy hiện `LOI o buoc nap du lieu mau (npm run du-lieu-mau). Doc thong bao phia tren.` và tự bỏ tệp `.env` vừa tạo, rồi báo `Da bo tep .env vua tao, cau hinh cong tro lai nhu cu.`. Nếu không bỏ được, máy báo `Khong xoa duoc tep .env vua tao. Hay xoa tay tep nay.`
   - Nếu không tạo được tệp `.env`, máy báo `LOI o buoc tao tep .env. Kiem tra quyen ghi vao thu muc nay. Chua nap du lieu.`

4. **Ghi lại mật khẩu ngay.** Khi nạp xong, máy hiện bảng **8 tài khoản thử** (sáu đơn vị và hai tài khoản của Ban) kèm **mật khẩu tạm** (các cột Tên đăng nhập, Mật khẩu tạm, Đơn vị hoặc họ tên), rồi dòng:

```
Hay ghi lai mat khau o tren NGAY truoc khi dong cua so.
```

   **Ghi lại mật khẩu ngay.** Mật khẩu chỉ hiện một lần. Lần đăng nhập đầu của mỗi tài khoản thử phải đổi mật khẩu. Sau đó bấm phím bất kỳ để đóng cửa sổ.

5. **Mở bản thử.** Bấm đúp **chay.bat** trong `C:\nq04-thu`. Mở trình duyệt, vào `http://localhost:3005`.
6. **Kiểm tra dải ngày giả lập.** Đăng nhập và xem đầu trang. Phải có dòng **"Số liệu minh họa. Ngày giả lập: 15/07/2027."**. Nếu không có, đóng cửa sổ **chay.bat** rồi mở lại, rồi kiểm tra lại.

Nếu đã nạp rồi, chạy lại lệnh sẽ không tạo thêm. Màn hình ghi `Đã tạo 0 đơn vị mẫu, 0 tài khoản mẫu. Đã có sẵn: ...` và `Không tạo tài khoản thử mới.` Nếu cần mật khẩu của tài khoản thử, quản trị dùng chức năng đặt lại mật khẩu.

Khi còn dữ liệu mẫu, các trang đều có dòng **"Số liệu minh họa."** để nhắc đây là dữ liệu thử.

### Nếu lỡ chạy nap-du-lieu-mau.bat ở bản chính

Hệ thống chỉ từ chối nạp dữ liệu mẫu khi đã có đơn vị thật. Khi bản chính còn trống, tệp này vẫn nạp được, nên có thể bị chạy nhầm. Cách xử lý phụ thuộc vào dòng nào hiện trên cửa sổ khi chạy tệp.

**Cách nhận biết:** cửa sổ hỏi "Go C roi nhan Enter...". Gõ **C** rồi bấm Enter. Ngay sau đó cửa sổ hiện một trong hai dòng sau (hai dòng này chỉ hiện sau khi đã gõ C, không hiện trước câu hỏi):

- Nếu hiện **"Thu muc nay la BAN THU, tu nay chay o cong 3005..."** thì trước đó chưa có tệp `.env`, và tệp này vừa được tạo: đây là **trường hợp A**.
- Nếu hiện **"Da co tep .env: giu nguyen cau hinh dang co."** thì tệp `.env` đã có từ trước (ví dụ đã đặt `ALLOWED_HOSTS` theo hướng dẫn ở cuối tài liệu): đây là **trường hợp B**.

**Trường hợp A** (tệp `.env` vừa được tạo, có hai dòng `PORT=3005` và `NGAY_GIA_LAP=2027-07-15`):

1. Bấm đúp **chay.bat** trong `C:\nq04`. Lúc này bản chính chạy ở cổng 3005. Mở địa chỉ in trên cửa sổ, `http://localhost:3005`.
2. Mọi trang sẽ có dòng **"Số liệu minh họa."**. Đăng nhập `quantri`, vào **Quản trị** → **Dữ liệu mẫu**, xóa theo phần "Xóa dữ liệu mẫu" bên dưới.
3. Đóng cửa sổ `chay.bat` của `C:\nq04`. Xóa tệp `.env` trong `C:\nq04` để bản chính trở về cổng 3004.
4. Bấm đúp **chay.bat** lần nữa. Mở `http://localhost:3004`.

**Trường hợp B** (tệp `.env` đã có từ trước): **không xóa tệp `.env`**. Tệp này giữ nguyên cấu hình, kể cả `ALLOWED_HOSTS`. Nếu `.env` chưa có dòng `NGAY_GIA_LAP=`, lệnh tự thêm dòng `NGAY_GIA_LAP=2027-07-15` vào cuối tệp. Dòng đó vô hại, chỉ có tác dụng khi còn dữ liệu mẫu; nếu bản chính không cần, có thể xóa dòng đó khỏi `.env`.

1. Bấm đúp **chay.bat** trong `C:\nq04`. Mở đúng địa chỉ "Trên máy này" in trên cửa sổ, thường là `http://localhost:3004`. Bản chính vẫn chạy ở cổng 3004 miễn là trong `.env` không có dòng PORT=3005.
2. Mọi trang sẽ có dòng **"Số liệu minh họa."**. Đăng nhập `quantri`, vào **Quản trị** → **Dữ liệu mẫu**, xóa theo phần "Xóa dữ liệu mẫu" bên dưới.
3. Đóng cửa sổ `chay.bat`. Không sửa tệp `.env`.

Trong cả hai trường hợp, nếu sau khi xóa mà dòng "Số liệu minh họa." còn hiện thì báo người hỗ trợ.

### Xóa dữ liệu mẫu

1. Đăng nhập bằng tài khoản quản trị, vào **Quản trị** → **Dữ liệu mẫu**.
2. Bấm **Xóa toàn bộ dữ liệu mẫu**.
3. Hộp xác nhận hiện ra. Gõ đúng cụm từ **XOA DU LIEU MAU** rồi bấm **Xóa dữ liệu mẫu**.
4. Máy báo `Đã xóa N đơn vị mẫu và M tài khoản mẫu.`

Việc xóa chỉ bỏ dữ liệu mẫu. Dữ liệu thật và nhật ký được giữ nguyên.

---

## Phần 7. Sao lưu và phục hồi (tự động và thủ công)

Từ bản đợt 6, máy có sao lưu tự động mỗi ngày và các lệnh `sao-luu.bat` và `phuc-hoi.bat`. Xem `docs/huong-dan/sao-luu-phuc-hoi.md`. Cách chép tay dưới đây vẫn dùng được và vẫn nên làm trước khi cập nhật.

**Nên sao lưu:** trước mỗi lần cập nhật phần mềm, và thường xuyên theo quy định của Ban.

### Cách sao lưu

1. **Tắt hệ thống:** đóng cửa sổ `chay.bat` (Bước 9).
2. Mở thư mục `C:\nq04\du-lieu`.
3. Chép **cả thư mục `du-lieu`** sang USB hoặc ổ đĩa khác. Thư mục này gồm hai phần: tệp cơ sở dữ liệu (và các tệp đuôi `-wal`, `-shm` nếu có) và thư mục **`tep`**, chứa các tệp PDF minh chứng. **Phải chép cả hai.** Nếu chỉ chép tệp cơ sở dữ liệu, các tệp PDF sẽ không có khi phục hồi.
4. Đặt tên thư mục đích theo ngày, ví dụ `du-lieu-ngay-dd-mm-yyyy`.
5. Chạy lại `chay.bat` khi cần dùng.

### Cách phục hồi

1. Tắt hệ thống: đóng cửa sổ `chay.bat` (Bước 9).
2. Đổi tên thư mục `C:\nq04\du-lieu` hiện tại thành `du-lieu-hong`. **Không xóa**, để phòng khi cần.
3. Chép thư mục sao lưu vào `C:\nq04` và đổi tên thành `du-lieu`.
4. Chạy `chay.bat`. Kiểm tra dữ liệu đã đúng.

---

## Phần 8. Cập nhật phiên bản mới

Khi có bản mới, làm theo [Hướng dẫn cập nhật phần mềm](HUONG-DAN-CAP-NHAT.md). Hướng dẫn đó có một phần cho mỗi lần cập nhật (từ bản đợt 1 đến bản mới nhất); đọc phần ứng với bản đang dùng. Tóm tắt:

1. **Sao lưu** cả thư mục `du-lieu` (Phần 7).
2. **Tắt hệ thống:** đóng cửa sổ `chay.bat` (Bước 9).
3. Chép đè các tệp mới vào `C:\nq04`. **Giữ nguyên** thư mục `du-lieu` và tệp `.env` (nếu có). Khi cần **lùi về bản cũ**, không chép đè: làm theo mục "Quay về bản cũ" trong hướng dẫn cập nhật, đổi tên thư mục cũ rồi chép nguyên thư mục bản cũ.
4. Bấm đúp **cai-dat.bat**. Việc này không làm mất dữ liệu. Không hỏi lại mật khẩu `quantri` vì tài khoản đã có.
5. Bấm đúp **chay.bat** để mở hệ thống. Nếu cửa sổ báo "Cơ sở dữ liệu chưa được cập nhật cho bản mới", chạy lại `cai-dat.bat` rồi mở lại.

---

## Phần 9. Quên mật khẩu

### Người dùng thường (đơn vị, cán bộ Ban)

Hệ thống không tự gửi lại mật khẩu. Người dùng liên hệ quản trị:

1. Quản trị vào **Quản trị** → **Tài khoản**, tìm tài khoản đó.
2. Bấm **Đặt lại mật khẩu**, rồi bấm **Đặt lại mật khẩu** trong hộp xác nhận.
3. Ghi lại **mật khẩu tạm** hiện trên màn hình (chỉ hiện một lần) và đưa cho người dùng.
4. Người dùng đăng nhập bằng mật khẩu tạm và đặt mật khẩu mới.

Quản trị **không xem được mật khẩu cũ**. Chỉ có thể cấp mật khẩu tạm mới.

### Quên mật khẩu của tài khoản quantri

Nếu còn một quản trị khác, người đó đặt lại mật khẩu cho tài khoản này như trên.

Nếu không còn ai đăng nhập được quản trị:

1. Đóng cửa sổ `chay.bat` nếu đang mở.
2. Bấm đúp vào **dat-lai-quan-tri.bat**.
3. Gõ **C** rồi bấm Enter để tiếp tục.
4. Đặt mật khẩu mới, làm như Bước 4. Các phiên đăng nhập đang có của quantri sẽ bị đăng xuất.
5. Bấm đúp **chay.bat** để mở lại hệ thống.

---

## Phần 10. Khi gặp trục trặc

| Thấy gì | Làm gì |
|---|---|
| Cửa sổ `chay.bat` đóng ngay, hoặc có dòng `Cổng 3004 đang được dùng. Có thể hệ thống đã chạy ở một cửa sổ khác.` | Có thể hệ thống đã chạy ở cửa sổ khác. Tìm cửa sổ có chữ `DANG CHAY HE THONG` và dùng cửa sổ đó. Nếu không tìm được, khởi động lại máy rồi chạy lại. Ở bản thử, cổng là 3005. |
| `LOI: He thong chua duoc cai dat` | Chạy `cai-dat.bat` trước (Phần 2). |
| `LOI: Can Node.js tu ban 22.16 tro len.` kèm dòng `Cai Node.js 22 LTS ban moi nhat, khoi dong lai may roi chay lai tep nay.` | Cài Node.js 22 LTS mới nhất (Bước 1), hoặc gỡ bản cũ trước, rồi khởi động lại máy và chạy lại tệp. |
| Trình duyệt không mở được `localhost:3004` | Kiểm tra cửa sổ `chay.bat` còn mở. Gõ đúng `http://localhost:3004`. Thử trình duyệt khác. Ở bản thử, dùng `localhost:3005`. |
| Máy khác không vào được | Kiểm tra máy chạy hệ thống vẫn mở `chay.bat`. Kiểm tra cùng mạng nội bộ. Kiểm địa chỉ IP trên cửa sổ `chay.bat`. Kiểm tường lửa (Bước 8). |
| Cửa sổ cài đặt hoặc nạp dữ liệu mẫu hiện `Hệ thống đang chạy. Đóng cửa sổ chay.bat rồi chạy lại.` (hoặc có chữ tiếng Anh `database is locked`) | Cơ sở dữ liệu đang được cửa sổ `chay.bat` giữ. Đóng cửa sổ `chay.bat` của thư mục đó, rồi chạy lại lệnh vừa làm. |
| `Tên đăng nhập hoặc mật khẩu chưa đúng.` | Kiểm tra phím **Caps Lock**. Tên đăng nhập viết liền, không dấu. Nếu quên mật khẩu, xem Phần 9. |
| `Tài khoản tạm khóa vì nhập sai 5 lần. Thử lại sau khoảng N phút.` | Chờ đủ số phút được báo, rồi thử lại. Hoặc nhờ quản trị vào **Tài khoản** bấm **Mở khóa**. |
| `Tài khoản đã bị khóa. Liên hệ quản trị.` | Liên hệ quản trị. |
| Về trang **Đăng nhập** có dòng `Phiên làm việc đã hết vì không thao tác trong 30 phút.` | Hệ thống tự đăng xuất sau 30 phút không thao tác. Đăng nhập lại. |
| Về trang **Đăng nhập** có dòng `Phiên làm việc đã hết. Đăng nhập lại để tiếp tục.` | Phiên đã kết thúc (ví dụ tài khoản vừa được đặt lại mật khẩu). Đăng nhập lại. |
| Hiện trang `Không có quyền` | Tài khoản không được dùng mục đó. Đúng như thiết kế. Cần dùng thì nhờ quản trị. |
| Hiện trang `Không tìm thấy trang` | Địa chỉ không có hoặc không thuộc phần việc của tài khoản. Bấm nút **Về trang chính**. |
| Hiện trang `Trang gặp lỗi` | Tải lại trang. Nếu vẫn lỗi, báo quản trị, chụp màn hình. |
| Khi mở `chay.bat` có dòng `Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.` | Đóng `chay.bat`, chạy `cai-dat.bat` cho đến khi thấy `CAI DAT XONG`, rồi mở lại `chay.bat`. Xem thêm [Hướng dẫn cập nhật](HUONG-DAN-CAP-NHAT.md). |
| Khi mở `chay.bat` có dòng `Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.` | Chưa có dữ liệu nào, thường là chưa chạy cài đặt lần nào, hoặc tệp cơ sở dữ liệu đã bị xóa. Chạy `cai-dat.bat` cho đến khi thấy `CAI DAT XONG`, rồi mở lại `chay.bat`. Nếu tệp dữ liệu đã từng có và bị mất, **đừng** chạy cài đặt ngay: báo người hỗ trợ và phục hồi từ bản sao lưu (Phần 7). |
| Khi mở `chay.bat` hoặc chạy `cai-dat.bat`, máy có dòng `Có một lượt phục hồi đang dở: chưa có tệp cơ sở dữ liệu, nhưng thư mục dữ liệu còn tệp của lượt phục hồi đó.` (kèm `ĐỪNG cài đặt lại...`) | Không chạy `cai-dat.bat`, không xóa tệp nào. Chạy lại `phuc-hoi.bat` (xem [Hướng dẫn sao lưu và phục hồi](huong-dan/sao-luu-phuc-hoi.md)), chọn lại bản sao lưu và gõ `PHUC HOI`. Dữ liệu cũ vẫn ở thư mục `du-lieu`, tên có đuôi `truoc-phuc-hoi-<giờ>`. Vẫn không được thì chụp màn hình gửi người hỗ trợ. |
| Khi mở `chay.bat` có dòng `Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ.` | Đang dùng phần mềm cũ hơn dữ liệu. Câu này chỉ có từ bản đợt 2 trở đi; bản đợt 1 không báo gì khi gặp dữ liệu mới và vẫn ghi thêm vào đó. Chép lại đúng bản phần mềm đã tạo dữ liệu, hoặc làm theo mục "Quay về bản cũ" trong [Hướng dẫn cập nhật](HUONG-DAN-CAP-NHAT.md), trong đó bước chép lại `du-lieu` từ bản sao lưu là bắt buộc. Không chạy `cai-dat.bat` của bản cũ trên dữ liệu mới. |
| Khi chạy `chay.bat` hoặc `cai-dat.bat` có dòng `THU_MUC_TEP: không được nằm trong thư mục mã hoặc thư mục phục vụ tĩnh của phần mềm` | Thư mục chứa tệp PDF đang đặt sai chỗ. Trong thư mục cài đặt `nq04`, chỉ được dùng `du-lieu\`. Mở tệp `.env`, sửa dòng `THU_MUC_TEP` thành `./du-lieu/tep`, hoặc xóa dòng đó, hoặc trỏ ra một thư mục ngoài `nq04`. Rồi chạy lại. |
| Khi tải tệp PDF hiện `Tệp này không phải PDF hợp lệ. Mở tệp rồi lưu hoặc in lại thành PDF, sau đó tải lên lại.` | Mở tệp bằng trình đọc PDF, lưu hoặc in lại thành PDF, rồi tải lên lại. |
| Khi tải tệp PDF hiện `Tệp vượt quá 20 MB.` | Tệp quá lớn. Giảm kích thước tệp (ví dụ quét với độ phân giải thấp hơn), rồi tải lên lại. |
| Đóng cửa sổ `chay.bat` mà cửa sổ không đóng hết, hoặc Windows hỏi `Terminate batch job (Y/N)?` | Gõ **Y** rồi bấm Enter. Nếu vẫn không đóng được, báo người hỗ trợ. |
| Khi nhập Excel hiện `Hệ thống đang đọc một tệp khác. Thử lại sau ít phút.` | Có người khác đang tải tệp lên. Chờ vài phút rồi bấm **Xem trước** lại. |
| Khi nhập Excel hiện `Tệp có dòng hoặc cột nằm quá xa bảng danh sách. Xóa các dòng, cột thừa ở cuối bảng và các trang tính không cần, lưu rồi tải lên lại.` | Nếu tệp có các trang tính khác, xóa các trang đó, chỉ để lại trang "Danh sách đơn vị". Trong trang danh sách, xóa các dòng và cột thừa phía dưới và bên phải bảng. Lưu lại bằng Excel rồi tải lên lại. |
| Khi nhập Excel hiện `Tệp có quá nhiều trang tính (tối đa 20). Xóa các trang tính không cần rồi tải lên lại.` | Xóa các trang tính không cần, chỉ giữ trang "Danh sách đơn vị", lưu lại, rồi tải lên lại. |
| Khi nhập Excel hiện `Nội dung tệp Excel quá lớn. Chỉ để lại trang tính "Danh sách đơn vị" rồi tải lên lại.` | Xóa các trang tính khác, chỉ để lại trang "Danh sách đơn vị", lưu lại, rồi tải lên lại. |
| Khi nhập Excel hiện `Tệp Excel bị hỏng, không đọc được. Mở tệp bằng Excel, lưu lại rồi tải lên lại.` | Mở tệp bằng Excel, lưu lại, rồi tải lên lại. Nếu vẫn lỗi, lưu thành tệp `.xlsx` mới. |
| Khi nhập Excel hiện `Tệp không phải Excel dạng .xlsx, hoặc có đặt mật khẩu. ...` | Mở tệp bằng Excel, chọn "Lưu thành" loại "Excel Workbook (.xlsx)", không đặt mật khẩu, rồi tải lên lại. |
| Khi nhập Excel hiện `Không đọc được tệp này. Mở tệp bằng Excel, lưu thành tệp .xlsx mới rồi tải lên lại.` | Mở tệp bằng Excel, lưu thành tệp `.xlsx` mới, rồi tải lên lại. Hệ thống từ chối tệp có dạng lạ để bảo vệ chính nó. |
| Khi nhập Excel hiện `Bản xem trước đã quá 30 phút. Tải tệp lên lại.` hoặc `Lần nhập danh sách này đã bị hủy. Tải tệp lên lại.` | Bản xem trước đã hết hạn hoặc đã bị lượt xem trước mới hủy. Chọn lại tệp và bấm **Xem trước**. |
| Cửa sổ `chay.bat` hoặc cài đặt hiện `LOI: Khong vao duoc thu muc chua tep nay. Hay chep thu muc ve o dia cua may (vi du C:\nq04) roi chay lai.` | Tệp đang được mở từ nơi không vào được (ví dụ ổ mạng hoặc thư mục nén chưa giải nén). Chép cả thư mục `nq04` về ổ đĩa của máy, ví dụ `C:\nq04`, rồi chạy lại. |

---

## Phần 11. Điều cần biết trước khi dùng thật

- **Đường truyền chưa mã hóa.** Bản này chạy bằng địa chỉ `http://` trong mạng nội bộ, nên mật khẩu đi trên mạng chưa được mã hóa. Đặc tả yêu cầu HTTPS trước khi chạy chính thức, và cần ý kiến của bộ phận công nghệ thông tin Tỉnh ủy.
- **Các tệp `.bat` chưa được chạy thử trên máy Windows thật** trong quá trình phát triển.
- **Danh sách mật khẩu tạm chỉ tải một lần**, và được giữ trong bộ nhớ. Tắt hệ thống trước khi tải thì mất, phải đặt lại mật khẩu.
- **Không nhập hoặc tải lên:** tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo. Đây là quy định của đặc tả.
- **Chỉ nhận yêu cầu gửi đúng tới địa chỉ của máy chủ (ALLOWED_HOSTS).** Khi cài để dùng thật, người hỗ trợ kỹ thuật nên đặt biến `ALLOWED_HOSTS` trong tệp `.env` của bản chính, ghi đúng địa chỉ và cổng mà người dùng gõ để vào hệ thống. Khi đó hệ thống từ chối yêu cầu gửi tới tên khác, với thông báo `Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.`
  - Ví dụ, nếu máy chủ có địa chỉ minh họa `192.168.1.10`, dòng cấu hình là: `ALLOWED_HOSTS=localhost:3004,192.168.1.10:3004`
  - Các địa chỉ cách nhau bằng dấu phẩy, có kèm cổng. Phải có `localhost:3004` để máy chủ tự vào được. Ghi không kèm cổng (ví dụ `192.168.1.10`) thì nhận mọi cổng.
  - Trong tệp `.env` của bản chính **không sửa dòng PORT**: bản chính dùng cổng mặc định 3004.
  - Sau khi sửa `.env`, đóng và mở lại `chay.bat`. Việc này do người hỗ trợ kỹ thuật làm; người dùng thường không cần sửa.
- **Có sao lưu tự động** mỗi ngày lúc 1 giờ sáng, từ bản đợt 6. Tự sao lưu chạy khi cửa sổ `chay.bat` đang mở. Vẫn nên sao lưu thủ công trước mỗi lần cập nhật, theo Phần 7. Cách đổi giờ, nơi cất bản sao lưu và cách phục hồi xem [Hướng dẫn sao lưu và phục hồi](huong-dan/sao-luu-phuc-hoi.md).
- **Tệp PDF minh chứng** nằm trong thư mục `du-lieu\tep`, cùng với cơ sở dữ liệu. Vì vậy sao lưu và phục hồi phải làm với cả thư mục `du-lieu`.
- **Danh mục 79 nhiệm vụ** được nạp tự động khi cài đặt, nếu danh mục còn trống. Không cần làm gì thêm.
- **Các tài liệu khác trong thư mục `docs`:** [Hướng dẫn cập nhật](HUONG-DAN-CAP-NHAT.md), [Hướng dẫn tự thử đợt 2](HUONG-DAN-DUNG-THU-DOT-2.md) và [Hướng dẫn tự thử đợt 3: báo cáo quý](HUONG-DAN-DUNG-THU-DOT-3.md) và [Hướng dẫn tự thử đợt 4: dự án, nhà đất](HUONG-DAN-DUNG-THU-DOT-4.md).
- **Các phần việc của hệ thống** (báo cáo quý, dự án và nhà đất, tổng hợp, biểu đồ, xuất Word và Excel, quản trị danh mục, sao lưu và phục hồi) đã có trong các bản từ đợt 3 đến đợt 6. Xem [README](../README.md).

---

## Phần 12. Đưa hệ thống lên Internet (không cần cho máy trong cơ quan)

Các bước trong hướng dẫn này là để cài trên **máy chỉ dùng trong mạng nội bộ**. Nếu cài trên máy trong mạng nội bộ của cơ quan, **không cần bật gì thêm**: chế độ Internet mặc định là tắt, và mọi biến mới trong `.env` đều có giá trị mặc định.

Khi muốn người ngoài cơ quan vào được hệ thống, phải làm theo thư mục [docs/dua-len-internet](dua-len-internet/00-chon-cach-nao.md). Thư mục đó có ba cách đặt máy, bảng câu hỏi gửi bộ phận công nghệ thông tin Tỉnh ủy và danh sách kiểm trước khi chạy chính thức. Chưa đưa số liệu thật lên Internet trước khi có ý kiến của bộ phận công nghệ thông tin.
