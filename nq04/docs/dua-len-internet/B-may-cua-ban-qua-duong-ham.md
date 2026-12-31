# Cách B: Máy Windows của Ban qua đường hầm Tailscale Funnel

**Viết ngày 30/12/2026.** Bản nháp. **Chưa ai thử các bước này trên máy Windows thật.** Phần đường hầm đã đối chiếu với trang chính thức của Tailscale ngày 31/12/2026, trừ các mục còn dấu "chưa xác minh" (xem `nguon.md`). Các tệp `.bat` và câu trên màn hình lấy từ mã thật của phần mềm, nhưng chưa chạy trên Windows thật.

> Giá, hạn mức miễn phí và giao diện trang của nhà cung cấp có thể đã đổi; xem lại trên trang của họ trước khi làm.

> **CẢNH BÁO: Cách B chỉ dùng dữ liệu mẫu.**
> Đường hầm này do bên thứ ba cung cấp, không phải nơi đặt số liệu thật của cơ quan Đảng.
> Không nhập số liệu thật, không tải tài liệu thật lên.
> Số liệu thật chỉ nhập sau khi có ý kiến của bộ phận CNTT Tỉnh ủy.

**Cách B đưa một máy đang chạy trong cơ quan ra Internet.** Máy này phải bật, có mạng, và không ngủ trong suốt thời gian thử. Máy tắt thì hệ thống cũng tắt. Hệ thống chỉ tự mở lại sau khi có người **đăng nhập Windows** (xem Phần 6).

---

## Phần 1. Cài hệ thống trên máy Windows

Phần cài phần mềm làm theo **[Hướng dẫn cài đặt và chạy hệ thống trên Windows](../HUONG-DAN-CAI-DAT.md)**, từ Phần 1 đến Phần 3 (cài Node.js, đặt thư mục, chạy `cai-dat.bat`, chạy `chay.bat`).

Kiểm xong hệ thống chạy được trên máy này ở địa chỉ `http://localhost:3004` rồi mới làm tiếp phần đường hầm.

---

## Phần 2. Bật chế độ Internet trong tệp `.env`

Phần mềm chỉ được mở ra Internet khi chế độ Internet được bật trong tệp `.env`. Làm như sau:

1. Mở **Notepad** (gõ "Notepad" vào ô tìm kiếm trên thanh tác vụ).
2. Trong Notepad, chọn **Tệp** → **Mở**, rồi mở tệp `C:\nq04\.env`. Nếu không thấy tệp, ở ô loại tệp chọn **Tất cả tệp** (chưa thử).
3. Thêm hoặc sửa các dòng sau. Dòng `PORT=3004` (nếu có) giữ nguyên, không đổi.

   ```
   CHAY_TREN_INTERNET=1
   ALLOWED_HOSTS=<ten-may>.<ten-mang>.ts.net
   TRUST_PROXY=1
   HOST=127.0.0.1
   COOKIE_SECURE=true
   ```

   Ý nghĩa:

   - `CHAY_TREN_INTERNET=1`: bật chế độ Internet. Khi bật, phần mềm **từ chối chạy** nếu thiếu cấu hình.
   - `ALLOWED_HOSTS`: địa chỉ HTTPS của máy, lấy ở Phần 4. Không ghi cổng. Chỉ ghi tên, không ghi `https://`.
   - `TRUST_PROXY=1`: có một lớp trung gian đứng trước phần mềm (ở đây là đường hầm). Khi bật chế độ Internet, `TRUST_PROXY=0` luôn bị từ chối lúc khởi động.
   - `HOST=127.0.0.1`: chỉ nhận kết nối từ chính máy này, để không ai vào thẳng cổng của phần mềm từ ngoài.
   - `COOKIE_SECURE=true`: cookie đăng nhập chỉ gửi qua HTTPS.

4. **Nếu đường hầm không chuyển được địa chỉ mạng thật của người dùng**, thêm thêm hai dòng sau. Chưa biết có cần hay không cho đến khi làm bài thử ở Phần 7.

   ```
   API_GIOI_HAN_IP=0
   LOGIN_SAI_GIOI_HAN_IP=0
   ```

   Đánh đổi: giới hạn số lần yêu cầu và giới hạn đăng nhập sai theo địa chỉ mạng bị tắt. Khi đó tất cả người dùng qua đường hầm đều bị tính là một địa chỉ, nên giới hạn đó sẽ khóa nhầm. Giới hạn theo tài khoản (sai 5 lần thì khóa 15 phút) vẫn còn. Ghi lại trong sổ việc đã tắt hai giới hạn này.

5. Lưu tệp: **Tệp** → **Lưu**. **Kiểm tên tệp vẫn là `.env`**, không được thành `.env.txt` (chưa thử với Notepad của Windows phiên bản anh đang dùng).
6. Đóng cửa sổ `chay.bat` nếu đang mở, rồi bấm đúp **chay.bat** để mở lại.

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
| `ALLOWED_HOSTS đang để trống. Ghi tên miền mà người dùng gõ.` | Ghi tên địa chỉ HTTPS vào dòng `ALLOWED_HOSTS=`, theo Phần 4 |
| `TRUST_PROXY đang là 0. Ở chế độ Internet luôn có một lớp chuyển tiếp đứng trước: đặt TRUST_PROXY bằng số lớp đó (thường là 1).` | Sửa dòng thành `TRUST_PROXY=1` |
| `COOKIE_SECURE đang là false. Xóa dòng COOKIE_SECURE trong tệp .env.` | Xóa dòng `COOKIE_SECURE`, hoặc ghi `COOKIE_SECURE=true` |
| `HOST đang cho máy khác vào thẳng cổng của phần mềm. Xóa dòng HOST trong tệp .env, hoặc ghi HOST=127.0.0.1` | Ghi `HOST=127.0.0.1` |

Sau khi sửa, đóng `chay.bat` và bấm đúp lại. Khi cấu hình đủ, máy in:

```
Chế độ Internet: bật. Tên miền cho phép: <tên địa chỉ>.
```

Nếu sau khi sửa mà vẫn báo lỗi, chụp màn hình gửi người hỗ trợ.

---

## Phần 3. Tạo tài khoản Tailscale

1. Mở trình duyệt, vào trang chính của Tailscale (tìm bằng từ khóa "Tailscale download"). Bấm **Get started** (trang chính thức có chữ này).
2. Đăng nhập bằng một tài khoản có sẵn (thư điện tử, hoặc tài khoản đăng nhập khác nếu trang cho phép). Chưa xác minh danh sách tài khoản được hỗ trợ.
3. Nên dùng một tài khoản thư điện tử của cơ quan (không dùng tài khoản cá nhân), nếu cơ quan cho phép. Ghi tên tài khoản vào sổ riêng. **Không ghi mật khẩu vào tệp chung.**
4. Trang chính thức ghi Funnel dùng được cho mọi gói. Nếu khi làm, tài khoản đòi nâng gói, dừng lại và báo lãnh đạo Ban.

---

## Phần 4. Cài Tailscale trên Windows và bật HTTPS

### 4.1. Cài Tailscale

1. Trong trang tải của Tailscale, tải bộ cài cho Windows (tệp đuôi `.exe`) (chưa xác minh tên tệp).
2. Bấm đúp tệp vừa tải. Giữ nguyên lựa chọn mặc định. Bấm **Install** (cài) hoặc **Next** cho đến hết.
3. Khi cài xong, Tailscale hiện biểu tượng ở khay hệ thống (góc dưới bên phải). Bấm vào biểu tượng, **đăng nhập bằng cùng tài khoản** ở Phần 3.
4. Trên trang quản lý của Tailscale, mục **Machines** (máy), máy Windows của Ban hiện ra. Kiểm tên máy.

**Đặt tên máy:** nên đổi tên máy thành một tên trung tính, không chứa tên cơ quan, ví dụ `may-thu-01`. Tên này sẽ thành một phần của địa chỉ công khai, và có thể bị ghi lên sổ công khai của chứng chỉ HTTPS (trang HTTPS chính thức ghi: tên máy được ghi lên sổ công khai, nên không đặt tên có thông tin nhạy cảm).

### 4.2. Bật HTTPS và MagicDNS

Trên trang quản lý của Tailscale (admin console):

1. Vào mục **DNS**.
2. Bật **MagicDNS** nếu chưa bật (tên tính năng khớp trang chính thức; vị trí mục DNS trên giao diện chưa xác minh).
3. Trong phần **HTTPS Certificates**, bấm **Enable HTTPS** (bật HTTPS). Trang chính thức có đúng hai mục này.

Đây là điều kiện bắt buộc để Funnel hoạt động. Người quản trị tài khoản Tailscale phải làm bước này. Nếu không có quyền, nhờ người có quyền.

### 4.3. Bật Funnel trong chính sách

Funnel cần một thuộc tính đặc biệt trong chính sách truy cập của tài khoản.

1. Trên trang quản lý, vào **Access controls** (kiểm soát truy cập).
2. Mở mục **Funnel**, bấm **Add Funnel to policy** (thêm Funnel vào chính sách). Trang chính thức có đúng mục và nút này. Trang sẽ tự thêm đoạn như sau:

   ```json
   "nodeAttrs": [
     { "target": ["autogroup:member"], "attr": ["funnel"] }
   ]
   ```

3. Bấm **Save** (lưu) (chưa xác minh tên nút).

Đoạn trên khớp với trang chính thức (mục Funnel, `nodeAttrs` với `attr` là `funnel`).

Lần đầu chạy lệnh `tailscale funnel` (ở Phần 5), Tailscale mở một trang web hỏi xác nhận bật Funnel. Khi bạn xác nhận, Tailscale tự tạo chứng chỉ HTTPS cho tailnet và tự thêm thuộc tính `funnel` vào chính sách. Hai bước 4.2 và 4.3 ở trên là cách làm tay, dùng khi lệnh không tự làm. Nếu trang khác, làm theo trang. Không tự gõ tay đoạn chính sách khi không chắc.

---

## Phần 5. Mở đường hầm từ máy Windows

Đường hầm nối cổng `3004` của máy (nơi `chay.bat` đang chạy) ra địa chỉ HTTPS công khai.

1. Mở **Command Prompt** hoặc **PowerShell**. Trang chính thức ghi chuyển tiếp cổng không cần quyền root; cách làm trên Windows chưa xác minh.
2. Gõ lệnh sau (cú pháp khớp trang lệnh chính thức `tailscale funnel [flags] <cổng>`; đường dẫn tệp `.exe` trên Windows chưa xác minh):

   ```
   "C:\Program Files\Tailscale\tailscale.exe" funnel --bg 3004
   ```

   Ý nghĩa: đưa cổng 3004 của máy này ra Internet qua HTTPS. Tham số `--bg` để chạy nền, không chiếm cửa sổ.

3. Kiểm trạng thái:

   ```
   "C:\Program Files\Tailscale\tailscale.exe" funnel status
   ```

   Lệnh này hiện địa chỉ HTTPS. Ghi địa chỉ đó vào sổ.

**Địa chỉ nhận được có dạng** `https://<ten-may>.<ten-mang>.ts.net` (trang chính thức: Funnel chỉ dùng được tên thuộc tên miền của tailnet, dạng `.ts.net`). `<ten-mang>` là tên mạng của tài khoản Tailscale (trang chính thức gọi là tailnet DNS name, dạng `tên.ts.net`), xem trên trang quản lý. Điền đúng phần `<ten-may>.<ten-mang>.ts.net` này vào `ALLOWED_HOSTS` ở Phần 2.

**Thử từ ngoài:** mở điện thoại, **tắt Wi-Fi** của cơ quan (dùng dữ liệu di động), vào địa chỉ trên. Trang đăng nhập phải hiện, có ổ khóa.

### Tắt đường hầm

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

## Phần 6. Tự mở lại khi máy khởi động lại

**Điều quan trọng nhất:** tệp `tu-khoi-dong.bat` tạo một việc của Windows tên **`NQ04 tu khoi dong`**. Việc này chạy `chay.bat` **khi người dùng đăng nhập Windows**, không phải khi bật máy.

Hệ quả: nếu máy khởi động lại (mất điện, cập nhật Windows), **phải có người đăng nhập Windows** thì hệ thống mới tự mở lại. Cửa sổ đen của `chay.bat` phải để mở suốt thời gian dùng.

### 6.1. Bật tự mở

1. Trong `C:\nq04`, bấm đúp **tu-khoi-dong.bat**. Màn hình hiện `TU MO HE THONG KHI BAT MAY`.
2. Khi xong, màn hình hiện:

   ```
   DA BAT. Tu lan sau, khi ban dang nhap Windows, he thong tu mo trong mot cua so den.
   Dung dong cua so do khi con dung he thong.
   Muon tat tu mo: chay tep go-tu-khoi-dong.bat.
   Neu chuyen thu muc phan mem sang noi khac thi chay lai tep nay.
   ```

   Bấm phím bất kỳ để đóng.

3. Nếu màn hình báo `LOI: Chua bat duoc tu mo. Bam chuot phai vao tep nay, chon "Run as administrator" roi thu lai.`: bấm chuột phải vào tệp `tu-khoi-dong.bat`, chọn **Run as administrator** (Chạy với quyền quản trị), rồi thử lại. (Chưa thử trên Windows thật.)
4. Nếu máy báo `LOI: Khong thay tep chay.bat cung thu muc. Giu tep nay trong thu muc phan mem roi chay lai.`: tệp `tu-khoi-dong.bat` phải nằm cùng thư mục `C:\nq04` với `chay.bat`.
5. Nếu vẫn không được: chụp màn hình gửi người hỗ trợ.

### 6.2. Kiểm tự mở

1. Khởi động lại máy.
2. Đăng nhập Windows.
3. Chờ vài giây. Cửa sổ `chay.bat` phải tự hiện, có dòng `DANG CHAY HE THONG. Giu cua so nay mo. Dong cua so la tat he thong.`
4. Mở `funnel status`. Địa chỉ HTTPS phải còn.

Nếu bước 3 hoặc 4 không đúng, xem bảng "Khi gặp trục trặc".

### 6.3. Tắt tự mở

Bấm đúp **go-tu-khoi-dong.bat**. Màn hình báo `DA TAT. He thong khong tu mo nua. Cua so dang chay van chay tiep cho toi khi ban dong.` Nếu chưa bật từ trước, màn hình báo `Tu mo chua duoc bat. Khong co gi de go.`

### 6.4. Các mục khác cần biết (chưa xác minh)

- **Tailscale**: chưa xác minh là có tự chạy khi đăng nhập Windows không. Kiểm bằng cách khởi động lại máy, xem biểu tượng Tailscale có tự hiện không.
- **Cấu hình Funnel `--bg`**: trang lệnh chính thức ghi lệnh có `--bg` chạy nền đến khi tắt, và Funnel tự tiếp tục chia sẻ sau khi khởi động lại máy. Lệnh không có `--bg` thì phải chạy lại tay. Vẫn kiểm bằng `funnel status` sau khi khởi động lại máy.

**Ngăn máy ngủ:** nếu máy ngủ, đường hầm và hệ thống đều ngừng. Vào **Cài đặt** → **Hệ thống** → **Nguồn và pin** (Power & battery) và đặt "Khi máy không hoạt động" là không bao giờ ngủ, trong suốt thời gian thử (chưa xác minh tên mục trên từng phiên bản Windows).

---

## Phần 7. Kiểm trước khi dùng

1. Từ điện thoại dùng dữ liệu di động, mở địa chỉ HTTPS. Trang đăng nhập phải hiện.
2. Đăng nhập bằng tài khoản thử. Lần đầu phải đổi mật khẩu.
3. Đầu trang có dòng **"Số liệu minh họa."**.
4. Thử đăng nhập sai nhiều lần để xem máy có báo đúng không (sai đủ số lần sẽ tạm khóa tài khoản thử, rồi mở lại từ quản trị).
5. **Kiểm địa chỉ người truy cập.** Trang Quản trị → **Nhật ký**, xem cột **Địa chỉ mạng** của lần đăng nhập vừa làm từ điện thoại. Nếu cột ghi một địa chỉ khác `127.0.0.1` và đúng là địa chỉ của điện thoại, không cần thêm hai dòng ở Phần 2 bước 4. Nếu cột ghi `127.0.0.1` hoặc không rõ, thêm hai dòng đó vào `.env`, đóng và mở lại `chay.bat`, rồi làm lại bước này. (Cột này chưa thử trên máy thật.)
6. Khởi động lại máy, đăng nhập Windows, kiểm Phần 6.2.

**Điều chưa kiểm được trong bản nháp này:** địa chỉ IP thật của người truy cập có được ghi đúng trong nhật ký không. Xem mục rủi ro bên dưới.

---

## Theo dõi sau khi đưa lên

- **Nhật ký:** trang Quản trị → **Nhật ký** có cột **Địa chỉ mạng**. Ở cách B, cột này có thể chỉ ghi `127.0.0.1` cho mọi người, vì đường hầm có thể không chuyển địa chỉ thật (xem Phần 7 bước 5). Khi đó nhật ký vẫn ghi được việc gì xảy ra, nhưng không biết ai ở đâu.
- **Lượt đăng nhập bị chặn vì quá nhanh** (`Thao tác quá nhanh. Chờ khoảng N phút rồi thử lại.`) không vào nhật ký.
- **Giới hạn đăng nhập theo tài khoản** (sai 5 lần thì khóa 15 phút) luôn có, kể cả khi hai giới hạn theo địa chỉ mạng đã tắt.
- Mỗi ngày, kiểm trang Quản trị có báo cảnh báo chưa sao lưu hay không (cách sao lưu: `docs/huong-dan/sao-luu-phuc-hoi.md`).
- **Kiểm xuất tệp:** đăng nhập bằng tài khoản Thẩm định (Phòng 2) hoặc Lãnh đạo, xuất một tệp Excel và một tệp Word. Mở được là đạt. Chưa thử trên máy thật.

---

## Điều cần biết (rủi ro)

- **Địa chỉ mạng thật của người dùng có thể không được giữ lại.** Trang chính thức của Funnel mô tả: relay tạo một TCP proxy tới máy, và địa chỉ IP của máy không bị lộ. Trang không nói có gửi kèm `X-Forwarded-For` (cho biết địa chỉ mạng thật) đến phần mềm phía sau không, nên chưa xác minh. Tóm tắt từ kết quả tra cứu gợi ý nó có thể không giữ địa chỉ thật. Hệ quả: nhật ký ghi sai địa chỉ, và giới hạn theo địa chỉ mạng sẽ gộp tất cả người dùng vào một. Cách xử lý: Phần 2 bước 4 và Phần 7 bước 5. **Phải thử trước khi dùng.**
- **Đường hầm thuộc bên thứ ba.** Dữ liệu đi qua hạ tầng của Tailscale. Dùng cho dữ liệu mẫu.
- **Máy của Ban là điểm yếu.** Máy tắt, mất mạng, hoặc ngủ thì hệ thống ngừng. Không có người trực khi máy này hỏng. Hệ thống chỉ tự mở lại sau khi có người đăng nhập Windows.
- **Cửa sổ đen phải để mở.** Đóng cửa sổ `chay.bat` là tắt hệ thống.
- **Có thể đổi quy định.** Trang chính thức ghi Funnel dùng được cho mọi gói. Giá và hạn mức có thể đã đổi; xem lại trên trang của Tailscale trước khi làm.
- **Tên máy có thể lộ.** Xem mục 4.1.

---

## Khi gặp trục trặc

| Thấy gì | Làm gì |
|---|---|
| `funnel status` báo chưa bật HTTPS | Bật HTTPS ở mục DNS (Phần 4.2) |
| `funnel status` báo chưa có quyền Funnel | Kiểm thuộc tính funnel trong chính sách (Phần 4.3) |
| Địa chỉ HTTPS không mở được từ ngoài | Kiểm `chay.bat` còn chạy; kiểm `funnel status`; kiểm máy không ngủ |
| `Chưa mở được hệ thống ở chế độ Internet` | Đọc từng dòng `-` trong câu báo, sửa đúng dòng `.env` theo bảng ở Phần 2 |
| `LOI: He thong da dung o buoc khoi dong (npm start)` | Đọc các dòng báo ngay phía trên, sửa theo đó; nếu không rõ, chụp màn hình gửi người hỗ trợ |
| Sau khi khởi động lại máy, `chay.bat` không tự mở | Đăng nhập Windows rồi chờ; kiểm đã làm Phần 6.1 chưa; nếu vẫn không mở, bấm đúp `chay.bat` và chạy lại `funnel --bg 3004` |

---

*Hướng dẫn này chưa được thử trên máy Windows thật. Các bước chưa thử đã đánh dấu trong văn bản.*
