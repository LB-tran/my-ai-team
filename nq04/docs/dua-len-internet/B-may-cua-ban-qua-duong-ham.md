# Cách B: Máy Windows của Ban qua đường hầm Tailscale Funnel

**Viết ngày 30/12/2026, sửa ngày 01/01/2027.** Bản nháp. **Chưa ai thử các bước này trên máy Windows thật.** Phần đường hầm đã đối chiếu với trang chính thức của Tailscale ngày 31/12/2026, trừ các mục còn dấu "chưa xác minh" (xem `nguon.md`). Các tệp `.bat` và câu trên màn hình lấy từ mã thật của phần mềm, nhưng chưa chạy trên Windows thật.

> Giá, hạn mức miễn phí và giao diện trang của nhà cung cấp có thể đã đổi; xem lại trên trang của họ trước khi làm.

> **CẢNH BÁO: Cách B chỉ dùng dữ liệu mẫu.**
> Đường hầm này do bên thứ ba cung cấp, không phải nơi đặt số liệu thật của cơ quan Đảng.
> Không nhập số liệu thật, không tải tài liệu thật lên.
> Số liệu thật chỉ nhập sau khi có ý kiến của bộ phận CNTT Tỉnh ủy.

**Cách B chỉ đưa bản thử ra Internet.** Bản thử nằm ở thư mục `C:\nq04-thu`, chạy ở cổng `3005`, có dữ liệu mẫu. Không đưa bản chính (`C:\nq04`, cổng `3004`) ra Internet. Máy này phải bật, có mạng, và không ngủ trong suốt thời gian thử. Máy tắt thì hệ thống cũng tắt. Hệ thống chỉ tự mở lại sau khi có người **đăng nhập Windows** (xem Phần 8).

**Thứ tự làm.** Làm theo đúng thứ tự từ Phần 1 đến Phần 9. Chế độ Internet chỉ được bật (Phần 5) sau khi đã kiểm bản thử chạy được trên máy này (Phần 3). Đường hầm chỉ được mở (Phần 6) sau khi chế độ Internet đã bật. Lý do: để phần mềm không bao giờ ra Internet lúc chế độ Internet còn tắt.

---

## Phần 1. Cài bản thử trong `C:\nq04-thu`

Cài phần mềm làm theo **[Hướng dẫn cài đặt và chạy hệ thống trên Windows](../HUONG-DAN-CAI-DAT.md)**, Phần 1 (cài Node.js 22 LTS, đặt thư mục) và Phần 2 (cài đặt), với hai khác biệt:

1. Đặt thư mục phần mềm ở `C:\nq04-thu`, không ở `C:\nq04`. Nếu máy đã có bản chính ở `C:\nq04`, chép sang `C:\nq04-thu` theo HUONG-DAN-CAI-DAT Phần 6 bước 1: **không chép** thư mục `du-lieu` và tệp `.env`.
2. Khi `cai-dat.bat` hỏi mật khẩu của tài khoản quản trị, đặt mật khẩu của **bản thử** (HUONG-DAN-CAI-DAT Phần 6 bước 2).

Xong khi cửa sổ cài in dòng `CAI DAT XONG. Chay tep chay.bat de mo he thong.`

---

## Phần 2. Nạp dữ liệu mẫu vào bản thử

Làm theo **HUONG-DAN-CAI-DAT Phần 6 bước 3 và bước 4**, với các chỗ sau:

1. Trong `C:\nq04-thu`, bấm đúp **nap-du-lieu-mau.bat**.
2. Máy hỏi `Go C roi nhan Enter de tiep tuc, phim khac de thoi:`. Gõ **C**, rồi bấm Enter.
3. Máy in dòng `Thu muc nay la BAN THU, tu nay chay o cong 3005, dia chi http://localhost:3005`. Dòng này xác nhận đây là bản thử.
4. Khi nạp xong, máy hiện bảng tài khoản thử kèm **mật khẩu tạm**, rồi dòng `Hay ghi lai mat khau o tren NGAY truoc khi dong cua so.` **Ghi lại mật khẩu ngay** vào sổ riêng. Mật khẩu chỉ hiện một lần. Không ghi mật khẩu vào tệp chung. Lần đăng nhập đầu của mỗi tài khoản thử phải đổi mật khẩu.
5. Sau lệnh này, tệp `C:\nq04-thu\.env` có dòng `PORT=3005` và dòng `NGAY_GIA_LAP=2027-07-15`. Nếu tệp `.env` đã có sẵn từ trước, máy không sửa dòng `PORT` đang có: kiểm lại dòng đó phải là `PORT=3005`. Hai dòng này được giữ nguyên ở Phần 5.
6. **Nếu chưa có tệp `.env`** (chưa nạp dữ liệu mẫu): quay lại bước 1 của phần này. Không tự tạo tệp `.env` bằng tay, vì khi đó bản thử không được đặt đúng cổng `3005` và không có ngày giả lập.

Chưa thử trên Windows thật.

---

## Phần 3. Kiểm bản thử chạy được, trước khi bật Internet

1. Trong `C:\nq04-thu`, bấm đúp **chay.bat**. Cửa sổ phải có dòng `DANG CHAY HE THONG. Giu cua so nay mo. Dong cua so la tat he thong.`
2. Mở trình duyệt trên máy này, vào `http://localhost:3005`. **Trang Đăng nhập phải hiện.**
3. Đăng nhập bằng một tài khoản thử trong bảng ở Phần 2. Lần đầu đổi mật khẩu. Đầu trang có dòng **"Số liệu minh họa. Ngày giả lập: 15/07/2027."**

Nếu bước 2 hoặc bước 3 không đạt, không làm tiếp các phần sau. Xem mục "Khi gặp trục trặc" cuối trang, và HUONG-DAN-CAI-DAT Phần 10.

Lưu ý: từ Phần 5 trở đi, trình duyệt trên chính máy này không còn vào được `http://localhost:3005`. Đó là chủ ý: khi chế độ Internet bật, phần mềm chỉ nhận yêu cầu mang tên nằm trong `ALLOWED_HOSTS`. Kiểm trên máy sau đó dùng địa chỉ HTTPS ở Phần 6.

---

## Phần 4. Tài khoản Tailscale và HTTPS (làm trước khi mở đường hầm)

### 4.1. Tạo tài khoản

1. Mở trình duyệt, tìm "Tailscale download", vào trang chính thức, bấm **Get started** (trang chính thức có chữ này).
2. Đăng nhập bằng một tài khoản có sẵn. Chưa xác minh danh sách tài khoản được hỗ trợ.
3. Nên dùng thư điện tử của cơ quan, nếu cơ quan cho phép. Ghi tên tài khoản vào sổ riêng. **Không ghi mật khẩu vào tệp chung.**
4. Trang chính thức ghi Funnel dùng được cho mọi gói. Nếu tài khoản đòi nâng gói, dừng lại và báo lãnh đạo Ban.

### 4.2. Cài Tailscale và đặt tên máy

1. Trong trang tải của Tailscale, tải bộ cài cho Windows (tệp đuôi `.exe`) (chưa xác minh tên tệp).
2. Bấm đúp tệp vừa tải. Giữ nguyên lựa chọn mặc định. Bấm **Install** hoặc **Next** cho đến hết.
3. Khi cài xong, Tailscale hiện biểu tượng ở khay hệ thống (góc dưới bên phải). Bấm vào biểu tượng, **đăng nhập bằng cùng tài khoản** ở Phần 4.1.
4. **Đặt tên máy** thành một tên trung tính, không chứa tên cơ quan, ví dụ `may-thu-01`. Tên này sẽ thành một phần của địa chỉ công khai, và có thể bị ghi lên sổ công khai của chứng chỉ HTTPS (trang HTTPS chính thức ghi: tên máy được ghi lên sổ công khai). Cách đổi tên trên trang quản lý: chưa xác minh.

### 4.3. Bật MagicDNS, HTTPS và Funnel

Trên trang quản lý của Tailscale (admin console). Người quản trị tài khoản phải làm các bước này. Nếu không có quyền, nhờ người có quyền.

1. Vào mục **DNS**, bật **MagicDNS** nếu chưa bật. Tên tính năng khớp trang chính thức; vị trí mục DNS trên giao diện chưa xác minh.
2. Trong phần **HTTPS Certificates**, bấm **Enable HTTPS** (bật HTTPS). Đây là điều kiện bắt buộc để Funnel hoạt động.
3. Vào **Access controls** (kiểm soát truy cập), mở mục **Funnel**, bấm **Add Funnel to policy** (thêm Funnel vào chính sách). Trang sẽ tự thêm đoạn sau. Đoạn này khớp trang chính thức (`nodeAttrs` với `attr` là `funnel`):

   ```json
   "nodeAttrs": [
     { "target": ["autogroup:member"], "attr": ["funnel"] }
   ]
   ```

   Bấm **Save** (lưu) (chưa xác minh tên nút).

Lần đầu chạy lệnh `tailscale funnel` ở Phần 6, Tailscale có thể mở một trang hỏi xác nhận bật Funnel. Khi bạn xác nhận, Tailscale tự tạo chứng chỉ HTTPS cho tailnet và tự thêm thuộc tính `funnel` vào chính sách. Nếu trang khác, làm theo trang. Không tự gõ tay đoạn chính sách khi không chắc.

### 4.4. Ghi địa chỉ của máy

Trên trang quản lý, mục **Machines** (máy), máy Windows hiện ra với tên đã đặt ở Phần 4.2. Địa chỉ có dạng `<ten-may>.<ten-mang>.ts.net`. `<ten-mang>` là tên mạng của tài khoản (trang chính thức gọi là tailnet DNS name). Vị trí hiện tên mạng trên trang quản lý: chưa xác minh. Nếu không tìm thấy, hỏi người có quyền trên tài khoản Tailscale.

Ghi phần `<ten-may>.<ten-mang>.ts.net` này vào sổ. Phần này sẽ điền vào dòng `ALLOWED_HOSTS` ở Phần 5.

---

## Phần 5. Bật chế độ Internet cho bản thử

1. Đóng cửa sổ **chay.bat** của `C:\nq04-thu` nếu đang mở.
2. Mở Notepad, chọn **Tệp** → **Mở**, rồi mở tệp `C:\nq04-thu\.env`. Nếu không thấy tệp, ở ô loại tệp chọn **Tất cả tệp** (chưa thử). Tệp đã có hai dòng từ Phần 2: `PORT=3005` và `NGAY_GIA_LAP=2027-07-15`. **Giữ nguyên hai dòng này.**
3. Thêm năm dòng sau xuống cuối tệp:

   ```
   CHAY_TREN_INTERNET=1
   ALLOWED_HOSTS=<ten-may>.<ten-mang>.ts.net
   TRUST_PROXY=1
   HOST=127.0.0.1
   COOKIE_SECURE=true
   ```

   Thay `<ten-may>.<ten-mang>.ts.net` bằng địa chỉ đã ghi ở Phần 4.4. Không ghi `https://`, không ghi cổng.

   Ý nghĩa:

   - `CHAY_TREN_INTERNET=1`: bật chế độ Internet. Khi bật, phần mềm **từ chối chạy** nếu thiếu cấu hình.
   - `ALLOWED_HOSTS`: phần mềm chỉ nhận yêu cầu mang đúng tên này.
   - `TRUST_PROXY=1`: có một lớp trung gian (đường hầm) đứng trước phần mềm. Khi bật chế độ Internet, `TRUST_PROXY=0` luôn bị từ chối lúc khởi động.
   - `HOST=127.0.0.1`: chỉ nhận kết nối từ chính máy này, để không ai vào thẳng cổng của phần mềm từ ngoài.
   - `COOKIE_SECURE=true`: cookie đăng nhập chỉ gửi qua HTTPS.

4. Lưu tệp: **Tệp** → **Lưu**. **Kiểm tên tệp vẫn là `.env`**, không được thành `.env.txt` (chưa thử với Notepad của Windows phiên bản anh đang dùng).
5. Bấm đúp **chay.bat** trong `C:\nq04-thu` để mở lại. Phải thấy dòng:

   ```
   Chế độ Internet: bật. Tên miền cho phép: <ten-may>.<ten-mang>.ts.net.
   ```

6. Từ lúc này, trình duyệt trên chính máy không vào được `http://localhost:3005`. Nếu vào, máy báo `Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.` (chưa thử trên Windows thật). Đó là đúng, vì yêu cầu mang tên `localhost` không nằm trong `ALLOWED_HOSTS`. Kiểm trên máy dùng địa chỉ HTTPS ở Phần 6.

### Nếu cấu hình còn thiếu

Phần mềm không mở ra và in ra màn hình đúng như sau:

```
Chưa mở được hệ thống ở chế độ Internet (CHAY_TREN_INTERNET=1) vì cấu hình chưa đủ:
  - <một hoặc nhiều câu dưới đây>
Sửa tệp .env rồi khởi động lại.
```

Sau đó cửa sổ dừng lại. Bấm phím bất kỳ để đóng. Các câu có thể gặp, và cách sửa:

| Câu máy báo (phần đầu là nguyên văn; phần ví dụ hoặc chỉ dẫn dài ở cuối được bỏ bớt) | Làm gì |
|---|---|
| `ALLOWED_HOSTS đang để trống. Ghi tên miền mà người dùng gõ.` | Ghi tên địa chỉ HTTPS vào dòng `ALLOWED_HOSTS=`, theo Phần 4.4 |
| `TRUST_PROXY đang là 0. Ở chế độ Internet luôn có một lớp chuyển tiếp đứng trước: đặt TRUST_PROXY bằng số lớp đó (thường là 1).` | Sửa dòng thành `TRUST_PROXY=1` |
| `COOKIE_SECURE đang là false. Xóa dòng COOKIE_SECURE trong tệp .env.` | Xóa dòng `COOKIE_SECURE`, hoặc ghi `COOKIE_SECURE=true` |
| `HOST đang cho máy khác vào thẳng cổng của phần mềm. Xóa dòng HOST trong tệp .env, hoặc ghi HOST=127.0.0.1` | Ghi `HOST=127.0.0.1` |

Sau khi sửa, đóng **chay.bat** và bấm đúp lại. Nếu sau khi sửa mà vẫn báo lỗi, chụp màn hình gửi người hỗ trợ.

---

## Phần 6. Mở đường hầm của bản thử

Chỉ làm phần này khi chế độ Internet đã bật (Phần 5 bước 5 đã in dòng `Chế độ Internet: bật`).

1. Mở **Command Prompt** hoặc **PowerShell**. Trang chính thức ghi chuyển tiếp cổng không cần quyền root; cách làm trên Windows chưa xác minh.
2. Gõ lệnh sau. Cú pháp khớp trang lệnh chính thức `tailscale funnel [flags] <cổng>`; đường dẫn tệp `.exe` trên Windows chưa xác minh. Cổng `3005` là cổng của bản thử:

   ```
   "C:\Program Files\Tailscale\tailscale.exe" funnel --bg 3005
   ```

   Ý nghĩa: đưa cổng 3005 của máy này ra Internet qua HTTPS. Tham số `--bg` để chạy nền, không chiếm cửa sổ.

3. Kiểm trạng thái:

   ```
   "C:\Program Files\Tailscale\tailscale.exe" funnel status
   ```

   Lệnh này hiện địa chỉ HTTPS. Ghi địa chỉ đó vào sổ.

4. So địa chỉ vừa ghi với dòng `ALLOWED_HOSTS` trong `C:\nq04-thu\.env`. Nếu khác, sửa dòng `ALLOWED_HOSTS=` cho khớp với phần tên của địa chỉ (không ghi `https://`, không ghi cổng), đóng và mở lại **chay.bat**, rồi làm lại bước 3.

**Địa chỉ nhận được có dạng** `https://<ten-may>.<ten-mang>.ts.net` (trang chính thức: Funnel chỉ dùng được tên thuộc tên miền của tailnet, dạng `.ts.net`).

Theo mã nguồn Tailscale đã đọc (đọc mã, chưa chạy thử), tên máy mà phần mềm nhận là đúng tên người dùng gõ, tức là tên trong `ALLOWED_HOSTS`. Nếu mở địa chỉ HTTPS từ điện thoại mà thấy câu `Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.`, so lại dòng `ALLOWED_HOSTS` với kết quả `funnel status`. Vẫn không được thì chụp màn hình gửi người hỗ trợ.

---

## Phần 7. Kiểm trước khi dùng

1. Từ điện thoại dùng dữ liệu di động, mở địa chỉ HTTPS ở Phần 6. Trang đăng nhập phải hiện, có ổ khóa.
2. Đăng nhập bằng một tài khoản thử đã đổi mật khẩu ở Phần 3. Đầu trang có dòng **"Số liệu minh họa."**.
3. Thử đăng nhập sai nhiều lần để xem máy có báo đúng không (sai đủ số lần sẽ tạm khóa tài khoản thử, rồi mở lại từ quản trị).
4. **Kiểm địa chỉ người truy cập.** Trang Quản trị → **Nhật ký**, xem cột **Địa chỉ mạng** của lần đăng nhập vừa làm từ điện thoại. Nếu cột ghi một địa chỉ khác `127.0.0.1` và đúng là địa chỉ của điện thoại, không cần thêm gì. Nếu cột ghi `127.0.0.1` hoặc không rõ, thêm hai dòng sau vào cuối `C:\nq04-thu\.env`, đóng và mở lại **chay.bat**, rồi làm lại bước này:

   ```
   API_GIOI_HAN_IP=0
   LOGIN_SAI_GIOI_HAN_IP=0
   ```

   Đánh đổi: giới hạn số lần yêu cầu và giới hạn đăng nhập sai theo địa chỉ mạng bị tắt. Khi đó tất cả người dùng qua đường hầm đều bị tính là một địa chỉ, nên giới hạn đó sẽ khóa nhầm. Giới hạn theo tài khoản (sai 5 lần thì khóa 15 phút) vẫn còn. Ghi lại trong sổ việc đã tắt hai giới hạn này. (Cột này chưa thử trên máy thật.)

5. Khởi động lại máy, đăng nhập Windows, kiểm Phần 8.2.

**Điều chưa kiểm được trong bản nháp này:** địa chỉ IP thật của người truy cập có được ghi đúng trong nhật ký không. Xem mục rủi ro bên dưới.

---

## Phần 8. Tự mở lại khi máy khởi động lại

**Điều quan trọng nhất:** tệp `tu-khoi-dong.bat` tạo một việc của Windows tên **`NQ04 tu khoi dong`**. Việc này chạy `chay.bat` **khi người dùng đăng nhập Windows**, không phải khi bật máy.

Hệ quả: nếu máy khởi động lại (mất điện, cập nhật Windows), **phải có người đăng nhập Windows** thì hệ thống mới tự mở lại. Cửa sổ đen của `chay.bat` phải để mở suốt thời gian dùng.

### 8.1. Bật tự mở

1. Trong `C:\nq04-thu`, bấm đúp **tu-khoi-dong.bat**. Màn hình hiện `TU MO HE THONG KHI BAT MAY`.
2. Khi xong, màn hình hiện:

   ```
   DA BAT. Tu lan sau, khi ban dang nhap Windows, he thong tu mo trong mot cua so den.
   Dung dong cua so do khi con dung he thong.
   Muon tat tu mo: chay tep go-tu-khoi-dong.bat.
   Neu chuyen thu muc phan mem sang noi khac thi chay lai tep nay.
   ```

   Bấm phím bất kỳ để đóng.

3. Nếu màn hình báo `LOI: Chua bat duoc tu mo. Bam chuot phai vao tep nay, chon "Run as administrator" roi thu lai.`: bấm chuột phải vào tệp `tu-khoi-dong.bat`, chọn **Run as administrator** (Chạy với quyền quản trị), rồi thử lại. (Chưa thử trên Windows thật.)
4. Nếu máy báo `LOI: Khong thay tep chay.bat cung thu muc. Giu tep nay trong thu muc phan mem roi chay lai.`: tệp `tu-khoi-dong.bat` phải nằm cùng thư mục `C:\nq04-thu` với `chay.bat`.
5. Nếu vẫn không được: chụp màn hình gửi người hỗ trợ.

### 8.2. Kiểm tự mở

1. Khởi động lại máy.
2. Đăng nhập Windows.
3. Chờ vài giây. Cửa sổ `chay.bat` phải tự hiện, có dòng `DANG CHAY HE THONG. Giu cua so nay mo. Dong cua so la tat he thong.`
4. Mở `funnel status`. Địa chỉ HTTPS phải còn.

Nếu bước 3 hoặc 4 không đúng, xem bảng "Khi gặp trục trặc".

### 8.3. Tắt tự mở

Bấm đúp **go-tu-khoi-dong.bat**. Màn hình báo `DA TAT. He thong khong tu mo nua. Cua so dang chay van chay tiep cho toi khi ban dong.` Nếu chưa bật từ trước, màn hình báo `Tu mo chua duoc bat. Khong co gi de go.`

### 8.4. Các mục khác cần biết (chưa xác minh)

- **Tailscale**: chưa xác minh là có tự chạy khi đăng nhập Windows không. Kiểm bằng cách khởi động lại máy, xem biểu tượng Tailscale có tự hiện không.
- **Cấu hình Funnel `--bg`**: trang lệnh chính thức ghi lệnh có `--bg` chạy nền đến khi tắt, và Funnel tự tiếp tục chia sẻ sau khi khởi động lại máy. Lệnh không có `--bg` thì phải chạy lại tay. Vẫn kiểm bằng `funnel status` sau khi khởi động lại máy.

**Ngăn máy ngủ:** nếu máy ngủ, đường hầm và hệ thống đều ngừng. Vào **Cài đặt** → **Hệ thống** → **Nguồn và pin** (Power & battery) và đặt "Khi máy không hoạt động" là không bao giờ ngủ, trong suốt thời gian thử (chưa xác minh tên mục trên từng phiên bản Windows).

---

## Phần 9. Tắt đường hầm

Khi thử xong, tắt đường hầm bằng một trong hai lệnh (cú pháp khớp trang lệnh chính thức: thêm `off` vào lệnh đã bật, hoặc `reset` để xóa toàn bộ cấu hình Funnel):

```
"C:\Program Files\Tailscale\tailscale.exe" funnel --https=443 off
```

hoặc:

```
"C:\Program Files\Tailscale\tailscale.exe" funnel reset
```

Sau khi tắt, kiểm lại bằng `funnel status`. Địa chỉ không còn mở được từ điện thoại.

---

## Theo dõi sau khi đưa lên

- **Nhật ký:** trang Quản trị → **Nhật ký** có cột **Địa chỉ mạng**. Theo mã nguồn của Tailscale (đọc mã, chưa chạy thử), đường hầm chuyển địa chỉ thật của người dùng vào tiêu đề `X-Forwarded-For`, và phần mềm lấy địa chỉ đó khi `TRUST_PROXY=1`. Nếu bước kiểm ở Phần 7 bước 4 cho thấy cột chỉ ghi `127.0.0.1`, thì đường hầm không chuyển như mã đã đọc: thêm hai dòng giới hạn theo Phần 7 bước 4, và ghi vào sổ rằng nhật ký không ghi địa chỉ người dùng. Khi đó nhật ký vẫn ghi được việc gì xảy ra, nhưng không biết ai ở đâu.
- **Lượt đăng nhập bị chặn vì quá nhanh** (`Thao tác quá nhanh. Chờ khoảng N phút rồi thử lại.`) không vào nhật ký.
- **Giới hạn đăng nhập theo tài khoản** (sai 5 lần thì khóa 15 phút) luôn có, kể cả khi hai giới hạn theo địa chỉ mạng đã tắt.
- Mỗi ngày, kiểm trang Quản trị có báo cảnh báo chưa sao lưu hay không (cách sao lưu: `docs/huong-dan/sao-luu-phuc-hoi.md`).
- **Kiểm xuất tệp:** đăng nhập bằng tài khoản Thẩm định (Phòng 2) hoặc Lãnh đạo, xuất một tệp Excel và một tệp Word. Mở được là đạt. Chưa thử trên máy thật.

---

## Điều cần biết (rủi ro)

- **Địa chỉ mạng thật của người dùng: theo mã nguồn thì có được chuyển, chưa chạy thử.** Trang chính thức của Funnel mô tả: relay tạo một TCP proxy tới máy, và địa chỉ IP của máy không bị lộ. Đội kỹ thuật đã đọc mã nguồn công khai của Tailscale (kho `tailscale/tailscale`, nhánh chính, tệp `ipn/ipnlocal/serve.go`, đọc ngày 01/01/2027). Theo đó, lớp chuyển tiếp giữ nguyên tên máy người dùng gõ, và tự ghi `X-Forwarded-For` bằng địa chỉ nguồn. Với Funnel, địa chỉ nguồn lấy từ tiêu đề `Tailscale-Ingress-Src`. Còn ba giới hạn: đây là đọc mã, chưa chạy thử; bản Tailscale cài trên máy Windows có thể khác nhánh chính; chưa biết lớp Funnel điền `Tailscale-Ingress-Src` bằng gì trong mọi trường hợp. Vì vậy vẫn phải làm bước kiểm ở Phần 7 bước 4. Hệ quả nếu không đúng: nhật ký ghi sai địa chỉ, và giới hạn theo địa chỉ mạng sẽ gộp tất cả người dùng vào một. Cách xử lý: Phần 7 bước 4. **Phải thử trước khi dùng.**
- **Đường hầm thuộc bên thứ ba.** Dữ liệu đi qua hạ tầng của Tailscale. Dùng cho dữ liệu mẫu.
- **Máy của Ban là điểm yếu.** Máy tắt, mất mạng, hoặc ngủ thì hệ thống ngừng. Không có người trực khi máy này hỏng. Hệ thống chỉ tự mở lại sau khi có người đăng nhập Windows.
- **Cửa sổ đen phải để mở.** Đóng cửa sổ `chay.bat` là tắt hệ thống.
- **Có thể đổi quy định.** Trang chính thức ghi Funnel dùng được cho mọi gói. Giá và hạn mức có thể đã đổi; xem lại trên trang của Tailscale trước khi làm.
- **Tên máy có thể lộ.** Xem mục 4.2.

---

## Khi gặp trục trặc

| Thấy gì | Làm gì |
|---|---|
| Không có tệp `.env` trong `C:\nq04-thu` | Quay lại Phần 2 bước 1. Không tự tạo tệp tay |
| `localhost:3005` không mở được ở bước kiểm Phần 3 | Kiểm cửa sổ `chay.bat` còn chạy; gõ đúng `http://localhost:3005`; xem HUONG-DAN-CAI-DAT Phần 10 |
| `localhost:3005` báo `Địa chỉ truy cập này không được phép` sau khi bật Internet | Bình thường. Kiểm trên máy dùng địa chỉ HTTPS (Phần 6) |
| `funnel status` báo chưa bật HTTPS | Bật HTTPS ở mục DNS (Phần 4.3 bước 2) |
| `funnel status` báo chưa có quyền Funnel | Kiểm thuộc tính funnel trong chính sách (Phần 4.3 bước 3) |
| Địa chỉ HTTPS không mở được từ ngoài | Kiểm `chay.bat` còn chạy; kiểm `funnel status`; kiểm máy không ngủ |
| Từ điện thoại, địa chỉ HTTPS báo `Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.` | So lại dòng `ALLOWED_HOSTS` với kết quả `funnel status` (Phần 6). Vẫn không được thì chụp màn hình gửi người hỗ trợ |
| `Chưa mở được hệ thống ở chế độ Internet` | Đọc từng dòng `-` trong câu báo, sửa đúng dòng `.env` theo bảng ở Phần 5 |
| `LOI: He thong da dung o buoc khoi dong (npm start)` | Đọc các dòng báo ngay phía trên, sửa theo đó; nếu không rõ, chụp màn hình gửi người hỗ trợ |
| Sau khi khởi động lại máy, `chay.bat` không tự mở | Đăng nhập Windows rồi chờ; kiểm đã làm Phần 8.1 chưa; nếu vẫn không mở, bấm đúp `chay.bat` và chạy lại `funnel --bg 3005` |

---

*Hướng dẫn này chưa được thử trên máy Windows thật. Các bước chưa thử đã đánh dấu trong văn bản.*
