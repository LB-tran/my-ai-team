# Cách A: Máy chủ ảo miễn phí trên Oracle Cloud

**Viết ngày 30/12/2026.** Bản nháp. **Chưa ai thử các bước này trên máy thật.** Phần phía nhà cung cấp (Oracle, DuckDNS) đã đối chiếu với trang chính thức ngày 31/12/2026, trừ các mục còn dấu "chưa xác minh" (xem `nguon.md`). Phần cài trên máy Ubuntu là theo tệp cài thật của phần mềm (bản sao mã đợt 7), nhưng chưa chạy trên máy Ubuntu thật. Khi làm, nếu màn hình khác với hướng dẫn, hãy dừng lại và hỏi.

> Giá, hạn mức miễn phí và giao diện trang của nhà cung cấp có thể đã đổi; xem lại trên trang của họ trước khi làm.

> **CẢNH BÁO: Cách A chỉ dùng dữ liệu mẫu.**
> Máy này đặt ở nước ngoài, không phải nơi đặt số liệu thật của cơ quan Đảng.
> Không nhập số liệu thật. Không tải tài liệu thật, tệp PDF thật lên máy này.
> Số liệu thật chỉ nhập sau khi có ý kiến của bộ phận CNTT Tỉnh ủy.

---

## Trước khi bắt đầu

Chuẩn bị sẵn:

- Một máy tính chạy Windows 10 hoặc 11.
- Một địa chỉ thư điện tử và một số điện thoại dùng được (để nhận mã xác nhận).
- Một thẻ tín dụng. Trang chính thức ghi: để tạo tài khoản thường cần số điện thoại và thẻ tín dụng, và thẻ không bị trừ tiền nếu không nâng cấp tài khoản. Loại thẻ (Visa hoặc Mastercard) chưa xác minh.
- Một cuốn sổ hoặc tệp ghi chú **riêng, cất ở chỗ an toàn**, để ghi các thông tin làm trong hướng dẫn này: tên đăng nhập, IP của máy, tên miền. **Không ghi mật khẩu vào tệp chung hay gửi qua thư điện tử.**
- Khoảng một ngày làm việc, chia ra nhiều buổi được.
- Gói phần mềm NQ 04 do đội kỹ thuật gửi, là một tệp nén `.tar.gz`. Tên tạm là `nq04-dot-7.tar.gz`. **Tên thật có thể khác: lấy đúng tên trong gói được giao.**

Ghi sẵn các giá trị sẽ dùng (thay bằng giá trị của anh):

| Thông tin | Giá trị của anh |
|---|---|
| Tên máy ảo | `<ten-may-cua-anh>` (ví dụ `nq04-thu`) |
| Địa chỉ IP công cộng của máy | `<ip-cua-may>` |
| Tên miền DuckDNS | `<ten-cua-anh>.duckdns.org` |
| Tệp khóa SSH (khóa đăng nhập máy) | `<duong-dan-khoa-cua-anh>` |

---

## Phần 1. Phía nhà cung cấp (Oracle Cloud)

### Bước 1. Đăng ký tài khoản miễn phí

1. Mở trình duyệt, vào trang Oracle Cloud Free Tier (tìm bằng từ khóa "Oracle Cloud Free Tier"). Trang chính thức có mục "Start for Free" về đăng ký. Tên nút đăng ký trên màn hình chưa xác minh.
2. Điền tên, địa chỉ thư điện tử, số điện thoại và tạo mật khẩu cho tài khoản Oracle. **Ghi mật khẩu vào sổ riêng, không lưu trên máy dùng chung.**
3. Chọn **vùng chính** (home region), tức là nơi đặt tài khoản. Chọn vùng gần nhất trong danh sách. Trang chính thức khuyên chọn vùng chính cẩn thận, vì máy miễn phí chỉ tạo được trong vùng chính. Việc vùng có đổi được sau khi đăng ký hay không chưa xác minh.
4. Nhập thẻ để xác minh. Trang chính thức ghi thẻ không bị trừ tiền nếu không nâng cấp tài khoản. Chuyện khoản ủy quyền (tiền tạm giữ) trên thẻ chưa xác minh, nên **đọc kỹ dòng chữ bên cạnh ô thẻ** trước khi nhập.
5. Nếu không đồng ý với điều kiện thẻ, **dừng lại** và hỏi lãnh đạo Ban trước khi làm tiếp.
6. Làm theo hướng dẫn xác minh qua thư điện tử và điện thoại. Khi thấy trang chủ của bảng điều khiển (console), bước này xong.

### Bước 2. Tạo máy ảo Ubuntu 24.04

1. Trong bảng điều khiển, mở menu (biểu tượng ba gạch ngang) rồi vào **Compute**, chọn **Instances** (chưa xác minh đường dẫn menu).
2. Bấm **Create instance**.
3. Ô **Name**: gõ tên máy, ví dụ `nq04-thu`.
4. Mục **Image**: bấm **Change image**. Chọn **Canonical Ubuntu**, phiên bản **24.04**. Nếu trong danh sách không có 24.04 thì **dừng lại** và báo đội kỹ thuật (trang chính thức ghi có ảnh "Ubuntu" trong danh sách miễn phí, nhưng không nêu phiên bản; phiên bản 24.04 chưa xác minh).
5. Mục **Shape**: bấm **Change shape**. Chọn **VM.Standard.E2.1.Micro**, là kiểu máy thuộc nhóm "Always Free" theo trang chính thức (1/8 OCPU, 1 GB bộ nhớ, tối đa hai máy). Nếu không chọn được vì hết chỗ, thử lại sau hoặc chọn vùng khác. Không chọn kiểu máy trả phí.
6. Mục **Networking**: để mặc định là tạo mạng ảo mới. Đảm bảo có chọn **Assign a public IPv4 address** (gán địa chỉ IP công cộng) (chưa xác minh tên mục).
7. Mục **SSH keys** (khóa đăng nhập): chọn **Generate a key pair for me** (tự tạo cặp khóa). Bấm **Save private key** để tải tệp khóa về máy. Tệp có đuôi `.key`.
   - Đổi tên tệp thành `nq04-khoa.key` và chép vào thư mục `C:\Users\<ten-cua-anh>\.ssh\`.
   - **Tệp khóa này là chìa khóa vào máy. Mất khóa là không vào được máy.** Không gửi qua thư điện tử, không để ở thư mục chia sẻ.
8. Bấm **Create**. Chờ trạng thái đổi thành **Running** (chạy). Thường mất vài phút (chưa xác minh).
9. Trên trang chi tiết của máy, tìm dòng **Public IP address** (địa chỉ IP công cộng). Chép địa chỉ đó vào sổ. Ví dụ địa chỉ minh họa `203.0.113.10`. Địa chỉ của anh sẽ khác.

### Bước 3. Mở cổng 80 và 443

Cổng 80 và 443 là cổng cho trình duyệt vào trang web qua HTTP và HTTPS. Phải mở ở **hai nơi**:

**Nơi thứ nhất: mạng ảo của Oracle (anh làm bằng tay).**

1. Trong bảng điều khiển, vào **Networking**, chọn **Virtual Cloud Networks**. Chọn mạng ảo vừa tạo.
2. Chọn **Subnet** (mạng con), rồi chọn **Security List** mặc định (tên thường là "Default Security List").
3. Bấm **Add Ingress Rules** (thêm quy tắc vào chiều đi vào).
4. Điền:
   - **Source CIDR**: `0.0.0.0/0` (cho phép từ mọi địa chỉ Internet).
   - **Destination port range**: `80`.
5. Bấm **Add Ingress Rules** lần nữa, lặp lại với cổng `443`.
6. Kiểm: quy tắc cho cổng 22 (SSH) đã có sẵn. Không xóa quy tắc đó.

Tên ô và tên nút có thể khác trên trang thật (chưa xác minh). Nếu không tìm thấy, dừng và báo đội kỹ thuật.

**Nơi thứ hai: tường lửa trong máy Ubuntu (tệp cài làm giúp).**

Tệp cài tự xử lý tường lửa trong máy ở bước "Tường lửa" (Phần 2). Cách làm:

- Nếu tường lửa `ufw` đang bật: tệp cài chạy lệnh mở cổng 80 và 443.
- Nếu `iptables` có luật chặn: tệp cài thêm luật cho cổng 80 và 443. Nếu máy có `netfilter-persistent` thì luật được lưu lại. Nếu không có, tệp cài in `CHÚ Ý: máy không có netfilter-persistent, luật mở cổng sẽ mất khi khởi động lại máy. Báo người hỗ trợ.`
- Nếu tường lửa không chặn, tệp cài in `Tường lửa của máy không chặn, không cần mở cổng.`
- Nếu máy không đọc được trạng thái tường lửa, tệp cài in `CHÚ Ý: chưa đọc được trạng thái tường lửa của máy nên chưa mở cổng nào. Tự kiểm cổng 80 và 443 đã mở chưa.` Khi đó không có cổng nào được mở trong máy: tự kiểm, và mở đúng như Nơi thứ nhất.

Dù tường lửa trong máy thế nào, tệp cài luôn in câu này. Anh vẫn phải làm thật ở Nơi thứ nhất:

`Nhớ mở cổng 80 và 443 ở cả trang quản lý của nhà cung cấp máy chủ.`

### Bước 4. Lấy tên miền miễn phí DuckDNS

Tên miền DuckDNS là một tên như `<ten-cua-anh>.duckdns.org`, trỏ về địa chỉ IP của máy. Nhờ có tên này, Caddy mới xin được chứng chỉ HTTPS.

1. Mở trình duyệt, vào trang **duckdns.org** (trang chính thức: www.duckdns.org; dịch vụ cấp tên miền con của duckdns.org và trỏ tới IP anh chọn).
2. Bấm đăng nhập. Trang cho đăng nhập bằng một tài khoản có sẵn (chưa xác minh tài khoản nào được hỗ trợ). Dùng tài khoản đã có, không cần tạo mới.
3. Trong ô **sub domain** (tên miền con), gõ tên ngắn, chỉ dùng chữ thường không dấu, số và dấu gạch ngang. Ví dụ `nq04-thu-<ten-cua-anh>`. Tên phải chưa có ai đặt. Bấm nút thêm tên (chưa xác minh tên nút).
4. Trong ô **current ip** (địa chỉ hiện tại), gõ địa chỉ IP công cộng của máy ở Bước 2. Bấm **update ip** (cập nhật) (chưa xác minh tên nút).
5. **Kiểm tên miền đã trỏ đúng chưa.** Mở cửa sổ Command Prompt (Dấu nhắc lệnh) trên Windows, gõ:

   ```
   nslookup <ten-cua-anh>.duckdns.org
   ```

   Kết quả phải hiện đúng địa chỉ IP của máy. Nếu chưa đúng, đợi vài phút rồi thử lại. (Lệnh này chưa thử trong bản nháp.)

Ghi chú: nếu địa chỉ IP của máy đổi, tên miền phải được cập nhật lại. Chưa xác minh DuckDNS có tự cập nhật hay không.

### Bước 5. Vào máy bằng SSH từ Windows

SSH là cách gõ lệnh từ xa vào máy Ubuntu. Windows 10 và 11 thường có sẵn công cụ này.

**5.1. Kiểm công cụ `ssh` và `scp`**

1. Mở **Cài đặt** (Settings), vào **Hệ thống** (System), chọn **Tính năng tùy chọn** (Optional features).
2. Tìm **OpenSSH Client** trong danh sách đã cài. Nếu có, bỏ qua mục 5.2.
3. Nếu chưa có: bấm **Thêm tính năng tùy chọn** (Add an optional feature), tìm **OpenSSH Client**, rồi cài.
4. Cách khác, mở PowerShell **với quyền quản trị** (chuột phải vào biểu tượng PowerShell, chọn "Chạy với quyền quản trị"), gõ:

   ```
   Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0
   ```

5. Kiểm: mở Command Prompt, gõ `ssh -V`. Nếu hiện số phiên bản là được.

(Các lệnh này đã đối chiếu với trang chính thức của Microsoft ngày 31/12/2026, khớp về lệnh và về tên tính năng. Chưa thử trên máy Windows thật.)

**5.2. Vào máy**

Trong Command Prompt, gõ (thay đường dẫn và địa chỉ của anh):

```
ssh -i "C:\Users\<ten-cua-anh>\.ssh\nq04-khoa.key" ubuntu@<ip-cua-may>
```

- Lần đầu, máy hỏi "Are you sure you want to continue connecting". Gõ `yes` rồi bấm Enter.
- Tên đăng nhập `ubuntu` là tên mặc định của ảnh Ubuntu trên Oracle (chưa xác minh).
- Khi thấy dấu nhắc kiểu `ubuntu@nq04-thu:~$`, anh đã vào được máy.
- Thoát khỏi máy: gõ `exit` rồi Enter.

**Nếu báo "UNPROTECTED PRIVATE KEY FILE" hoặc "Permissions are too open":** Windows không cho dùng khóa khi quyền đọc quá rộng. Chạy lệnh sau trong Command Prompt (chưa thử):

```
icacls "C:\Users\<ten-cua-anh>\.ssh\nq04-khoa.key" /inheritance:r /grant:r "%USERNAME%:R"
```

**Nếu không vào được:** kiểm lại địa chỉ IP, kiểm tệp khóa đúng đường dẫn, kiểm quy tắc cổng 22 trong Security List (Bước 3).

### Bước 6. Chép gói phần mềm lên máy

Chép bằng lệnh `scp` từ cửa sổ PowerShell hoặc Command Prompt, đứng trong thư mục chứa tệp gói:

```
scp -i "C:\Users\<ten-cua-anh>\.ssh\nq04-khoa.key" .\nq04-dot-7.tar.gz ubuntu@<ip-cua-may>:~/
```

Lệnh này chưa thử. Thay `nq04-dot-7.tar.gz` bằng tên thật của tệp gói.

Sau khi chép xong, vào máy bằng SSH (Bước 5.2) rồi giải nén trong thư mục nhà của `ubuntu`:

```
cd ~
tar -xzf nq04-dot-7.tar.gz
ls
```

Màn hình hiện tên một thư mục (thường là `nq04`), hoặc các thư mục `scripts`, `src`, `package.json` nằm ngay trong thư mục nhà `~`. Ghi lại tên thư mục đó để dùng ở Phần 2. (Chưa thử với gói thật.)

---

## Phần 2. Cài trên máy Ubuntu

Cài đặt chạy bằng một tệp duy nhất. Tệp này tự làm hết: cài Node.js, tạo người dùng chạy phần mềm, dựng phần mềm, hỏi tên miền và mật khẩu quản trị, cài dịch vụ, cài Caddy, mở cổng trong máy.

**Lưu ý:** tệp chỉ chạy trên **Ubuntu 24.04**, máy kiến trúc `amd64` hoặc `arm64`. Máy khác, tệp sẽ dừng và báo rõ.

### 2.1. Chạy tệp cài

1. Đứng trong thư mục gốc của gói, tức là thư mục có chứa `scripts`, `src`, `package.json`. Nếu gói giải nén ra thư mục `nq04`, gõ `cd nq04` trước.
2. Chạy:

   ```
   sudo bash scripts/may-chu/cai-may-chu.sh
   ```

3. Nếu máy hỏi mật khẩu của tài khoản `ubuntu` (do lệnh `sudo`), gõ mật khẩu rồi bấm Enter. Khi gõ không hiện chữ. Nếu máy không hỏi thì bỏ qua. Trên ảnh Oracle, việc có hỏi hay không chưa xác minh.
4. Nếu máy báo `Cần chạy bằng sudo: sudo bash ...`, chạy lại đúng lệnh có `sudo` ở bước 2.

Các dòng màn hình sẽ lần lượt hiện theo từng mục, có dạng `== Tên bước ==`, theo thứ tự: `Chuẩn bị máy`, `Cài Node.js 22`, `Tạo người dùng chạy phần mềm`, `Dựng phần mềm vào /opt/nq04`, `Thư mục dữ liệu và cấu hình`, `Cơ sở dữ liệu và tài khoản quản trị`, `Cài dịch vụ tự chạy`, `Cài Caddy (lớp HTTPS)`, `Tường lửa`.

Các dòng đáng chú ý:

- Nếu máy dưới 2 GB bộ nhớ: `Máy có dưới 2 GB bộ nhớ: tạo vùng nhớ tráo 2 GB.`
- Khi tải Node.js: `Đang tải Node.js 22 từ nodejs.org ...`, rồi `Đã cài Node.js ... và kiểm mã băm.`
- Khi cài thư viện: `Đang cài thư viện (có thể mất vài phút) ...`, rồi `Đang dựng giao diện và máy chủ ...`. Đây là phần lâu nhất. **Đừng đóng cửa sổ.**

### 2.2. Nhập tên miền

Máy hỏi (trong câu dưới, `nq04.vi-du.vn` là tên ví dụ; thay bằng tên miền của anh, và trên màn hình thật phần ví dụ có thể khác):

`Tên miền trỏ về máy chủ này (ví dụ nq04.vi-du.vn):`

Gõ tên miền DuckDNS của anh, không có `https://` và không có dấu `/` ở cuối, ví dụ `<ten-cua-anh>.duckdns.org`. Chỉ gõ tên, không có khoảng trắng hoặc dấu tiếng Việt. Nếu sai, máy báo:

`Tên miền chưa đúng. Chỉ gõ tên, không có khoảng trắng, dấu tiếng Việt hay đường dẫn phía sau.`

Máy hỏi lại cho đến khi đúng.

Nếu đã có tệp cấu hình từ lần chạy trước, máy không hỏi nữa mà báo `Đã có tệp cấu hình, giữ nguyên (tên miền: ...)`. Tệp cấu hình được giữ nguyên.

Với máy mới, máy ghi tệp `/opt/nq04/.env` có các dòng chính: bật chế độ Internet (`CHAY_TREN_INTERNET=1`), tên miền vừa gõ (`ALLOWED_HOSTS`), `TRUST_PROXY=1`, `HOST=127.0.0.1` và `PORT=3004`. Màn hình báo `Đã ghi tệp cấu hình /opt/nq04/.env`. Ở dòng `ALLOWED_HOSTS`, chỉ ghi tên miền: không ghi `https://`, không ghi dấu `/`, không ghi `:443`. (Suy từ mã và từ cách trình duyệt gửi tiêu đề Host; chưa thử qua lớp HTTPS thật.)

Tệp `/opt/nq04/.env` thuộc `root`, nhóm `nq04`, quyền `640`. Phần mềm (người dùng `nq04`) chỉ đọc được, không sửa được tệp cấu hình. Vì vậy **mọi lần sửa `.env` trên máy chủ đều phải dùng `sudo`**, ví dụ `sudo nano /opt/nq04/.env`, rồi chạy `sudo systemctl restart nq04`. (Chưa thử trên máy Ubuntu thật.)

### 2.3. Đặt mật khẩu quản trị

Đến bước "Cơ sở dữ liệu và tài khoản quản trị", máy hiện:

`Đặt mật khẩu cho tài khoản quantri: tối thiểu 10 ký tự. Khi gõ sẽ không hiện chữ.`

1. Tại dòng `Mật khẩu:`, gõ mật khẩu rồi bấm Enter. **Khi gõ không hiện chữ hay dấu sao. Đây là bình thường.**
2. Tại dòng `Gõ lại mật khẩu:`, gõ lại đúng mật khẩu đó rồi bấm Enter.

Nếu hai lần gõ khác nhau, máy báo `Hai lần gõ không giống nhau. Làm lại.` và hỏi lại từ đầu.

**Ghi mật khẩu quantri vào sổ riêng.** Không gửi qua thư điện tử, không chụp ảnh lưu trên máy.

**Chưa thử trên máy thật:** lệnh cài đã được thử với bàn phím giả trên một người dùng không phải root, nhưng chưa thử qua `sudo` từ một phiên SSH thật. **Nếu không thấy máy hỏi mật khẩu quantri**, dừng lại và chạy đúng lệnh này để đặt mật khẩu:

```
sudo bash /opt/nq04/scripts/may-chu/lenh.sh dat-lai-quan-tri
```

### 2.4. Kết thúc cài đặt

Khi cài xong, màn hình hiện:

```
CÀI ĐẶT XONG.
Mở https://<ten-cua-anh>.duckdns.org trên trình duyệt và đăng nhập tài khoản quantri.
Lần đầu có thể phải chờ vài phút để máy chủ lấy chứng chỉ. Không mở được: kiểm tên miền đã trỏ đúng về máy này và cổng 80, 443 đã mở.
```

Nếu có lỗi, máy in `LỖI ở bước: <tên bước>. Cài đặt CHƯA xong.` và dòng `Chụp lại màn hình này và gửi người hỗ trợ. Xử lý xong thì chạy lại đúng lệnh cũ.` Xử lý lỗi theo bảng "Khi gặp trục trặc" cuối trang.

**Chạy lại lệnh cài khi đã có bản cài.** Nếu lệnh cài đã chạy một phần và đã có bản phần mềm ở `/opt/nq04`, máy in:

`Đã có bản phần mềm ở /opt/nq04: giữ nguyên mã, chỉ làm lại phần cấu hình.`

`Muốn đổi sang bản mới thì chạy cap-nhat-may-chu.sh trong thư mục bản mới.`

Lúc này chỉ làm lại phần cấu hình. **Không** dùng lệnh cài để đổi sang bản mới; muốn đổi bản, làm theo Phần 4.

Nếu máy báo lỗi về tệp cấu hình, đọc đúng dòng máy chỉ ra và sửa bằng `sudo nano /opt/nq04/.env`, rồi chạy lại lệnh cài:

- `LỖI: Dòng <n> (ALLOWED_HOSTS) trong tệp /opt/nq04/.env chưa đúng: chỉ ghi tên miền, nhiều tên thì cách nhau dấu phẩy, không ghi gì thêm trên dòng đó. Sửa tệp rồi chạy lại.`
- `LỖI: Dòng <n> (PORT) trong tệp /opt/nq04/.env chưa đúng: chỉ ghi số cổng từ 1 đến 65535. Sửa tệp rồi chạy lại.`

(Các câu này lấy từ tệp cài trong kho, chưa thử trên máy Ubuntu thật.)

Nếu bước "Cài dịch vụ tự chạy" không chạy được phần mềm, máy in: `Phần mềm chưa chạy. Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50`. Gõ đúng lệnh đó để xem lý do.

Nếu tệp `/etc/caddy/Caddyfile` đang có nội dung khác bản sắp ghi (ví dụ anh đã sửa tay), tệp cài giữ bản đang có thành một tệp cạnh nó, tên có giờ Việt Nam, và in `Tệp Caddyfile đang có khác bản sắp ghi. Đã giữ bản đang có thành <đường dẫn>`. Ví dụ: `/etc/caddy/Caddyfile.truoc-20261230-225600`. Chạy lại bộ cài không làm mất phần `Caddyfile` đã sửa tay; bản cũ nằm cạnh để anh so sánh. Mỗi lần chạy lại bộ cài mà `Caddyfile` khác thì có thêm một tệp `Caddyfile.truoc-<ngày giờ>`. Các tệp này không tự dọn; người quản trị xóa bản cũ khi không còn cần.

**Thời gian chạy:** chưa đo. Tệp cài tải Node.js và thư viện từ Internet nên có thể mất nhiều phút (chưa thử).

### 2.5. Kiểm dịch vụ

Gõ các lệnh sau để kiểm (chưa thử):

```
sudo systemctl status nq04
sudo journalctl -u nq04 -n 50
```

Dòng `Active: active (running)` nghĩa là phần mềm đang chạy. Nếu không, xem dòng báo lỗi trong nhật ký.

---

## Phần 3. Nạp dữ liệu mẫu và mở thử

> **Nhắc lại: chỉ dùng dữ liệu mẫu.**

### 3.1. Nạp dữ liệu mẫu

Gõ đúng lệnh sau (chưa thử):

```
sudo bash /opt/nq04/scripts/may-chu/lenh.sh du-lieu-mau
```

Máy in:

- `Đã tạo N đơn vị mẫu, M tài khoản mẫu. Đã có sẵn: ...`
- Nếu đã nạp rồi: `Không tạo tài khoản thử mới. Cần mật khẩu thì quản trị dùng chức năng đặt lại mật khẩu.`
- Khi nạp mới, máy in bảng tài khoản kèm mật khẩu tạm, dưới dòng `CÁC TÀI KHOẢN THỬ. Ghi lại ngay: mật khẩu chỉ hiện MỘT lần.`, và cuối cùng `Đăng nhập lần đầu phải đổi mật khẩu.`

**Ghi lại mật khẩu tạm ngay** vào sổ riêng. Không chụp ảnh lưu. Vì máy này nằm trên Internet, **đổi mật khẩu các tài khoản mẫu ngay**, hoặc chỉ phát cho người thử đã được hướng dẫn.

Sau khi lệnh chạy xong, máy có thể in thêm dòng `Trên máy chủ: nếu phía trên bảo thêm dòng NGAY_GIA_LAP thì sửa tệp bằng lệnh: sudo nano /opt/nq04/.env , rồi chạy: sudo systemctl restart nq04`. Đó là phần dành cho thử báo cáo quý bằng ngày giả. Chỉ làm theo dòng đó khi anh cần thử báo cáo quý: dùng `sudo nano /opt/nq04/.env`, thêm dòng `NGAY_GIA_LAP=` do màn hình chỉ, rồi chạy `sudo systemctl restart nq04`. Chưa thử.

### 3.2. Mở thử bằng điện thoại

1. Trên điện thoại, mở trình duyệt, vào `https://<ten-cua-anh>.duckdns.org`.
2. Lần đầu có thể chờ vài chục giây để Caddy xin chứng chỉ (chưa thử).
3. Trình duyệt hiện trang **Đăng nhập**, có biểu tượng ổ khóa và địa chỉ bắt đầu bằng `https://`.
4. Đăng nhập bằng tài khoản thử đã ghi. Lần đầu, hệ thống yêu cầu đổi mật khẩu.
5. Đầu trang phải có dòng **"Số liệu minh họa."**. Dòng này nhắc đây là dữ liệu thử.

Nếu trang không mở, xem mục "Khi gặp trục trặc" cuối trang.

---

## Phần 4. Cập nhật phần mềm

Dùng khi có bản mới. **Không chạy trong thư mục `/opt/nq04`.** Giải nén bản mới vào thư mục riêng, rồi chạy tệp cập nhật trong thư mục đó.

1. Chép gói bản mới lên máy (như Bước 6), giải nén trong thư mục nhà `~` vào một thư mục khác với `/opt/nq04`, ví dụ `~/nq04-moi`.
2. Đứng trong thư mục đó, chạy:

   ```
   sudo bash scripts/may-chu/cap-nhat-may-chu.sh
   ```

   Nếu chạy trong `/opt/nq04`, máy báo `Đang chạy từ chính thư mục cài. Giải nén bản mới vào thư mục khác rồi chạy tệp này trong đó.` và dừng.

Tệp cập nhật làm lần lượt:

1. Kiểm Node.js. Dựng bản mới ở `/opt/nq04.moi` trong khi phần mềm vẫn chạy bản cũ.
2. Dừng phần mềm.
3. Sao lưu dữ liệu. Bản sao này có nhãn `Chạy lệnh trên máy chủ`.
4. Thay thư mục mã: bản cũ được giữ ở `/opt/nq04.truoc-<ngày-giờ>`, với giờ Việt Nam, ví dụ `/opt/nq04.truoc-20261230-225600`. Dữ liệu (`du-lieu`, `sao-luu`, `.env`) được chuyển sang, không chép đè.
5. Cập nhật cơ sở dữ liệu.
6. Chạy lại phần mềm.

Khi xong, máy báo:

```
CẬP NHẬT XONG. Phần mềm đã chạy lại.
Bản cũ giữ ở /opt/nq04.truoc-<ngày-giờ> (chỉ giữ 2 bản gần nhất). Tệp Caddyfile giữ nguyên như cũ.
```

Tệp giữ tối đa 2 bản cũ gần nhất. Nếu máy báo `CHÚ Ý: ... còn dữ liệu hoặc tệp cấu hình nên không xóa. Báo người hỗ trợ.`, báo người hỗ trợ.

### Nếu đứt phiên SSH hoặc máy bị ngắt giữa chừng

**Đứt phiên SSH đang chạy lệnh cập nhật:**

1. Đăng nhập lại bằng SSH (Bước 5.2).
2. Xem phần mềm có đang chạy không:

   ```
   sudo systemctl is-active nq04
   ```

   Máy trả `active` nếu phần mềm đang chạy, `inactive` nếu đang tắt.
3. Nếu đứt trước khi đổi cơ sở dữ liệu, máy tự trả lại bản cũ và bản cũ chạy. Nếu thấy `active`, không cần làm gì thêm.
4. Trong lúc cập nhật cơ sở dữ liệu, **đừng bấm Ctrl+C**. Lệnh cập nhật bỏ qua đứt phiên: nếu phiên SSH đứt, lệnh vẫn chạy tiếp tới khi xong. Nếu lỡ bấm Ctrl+C, bước này bị cắt: máy in `Cập nhật CHƯA xong` và khối **CÁCH LÙI VỀ BẢN CŨ**. Khi đó làm theo đúng khối máy in ra. Sau khi đứt phiên, đăng nhập lại và xem `sudo systemctl is-active nq04`. Nếu phần mềm **đang tắt và không có câu báo nào** trên màn hình, chạy lại đúng lệnh cập nhật (Phần 4, bước 2) trong thư mục bản mới. (Kiểm toán đo trên máy thử; chưa thử trên máy Ubuntu thật.)

**Máy báo `Lần cập nhật trước bị ngắt giữa chừng: dữ liệu đang nằm một phần ở /opt/nq04.moi. Đừng xóa thư mục nào. Chụp màn hình này và gửi người hỗ trợ.`** (câu này có ở cả lệnh cài và lệnh cập nhật):

1. **Dừng.** Không chạy lại lệnh cài, không chạy lại lệnh cập nhật.
2. **Không xóa thư mục nào**, kể cả `/opt/nq04.moi`, `/opt/nq04` và các thư mục `nq04.truoc-...`.
3. Chụp màn hình và gọi người hỗ trợ kỹ thuật.

**Đoạn cho người hỗ trợ kỹ thuật.** Theo kiểm toán đo trên máy thử: khi tiến trình bị giết cả nhóm, hoặc mất điện đúng lúc đổi thư mục, thì `du-lieu` nằm ở `/opt/nq04.moi`, và phần mềm không tự tạo cơ sở dữ liệu rỗng. Việc cần làm:

- Xác định dữ liệu đang nằm ở đâu: có `du-lieu` và `.env` trong `/opt/nq04.moi` không, và `/opt/nq04` còn mã không.
- Không xóa thư mục nào.
- Chuyển tay dữ liệu về đúng chỗ, rồi chạy lại đúng lệnh cài hoặc cập nhật. **Mã không nêu lệnh chuyển tay này**; thao tác chưa thử trên máy Ubuntu thật, người hỗ trợ tự làm và ghi lại từng bước.

### Nếu cập nhật bị lỗi giữa chừng

Màn hình báo lỗi ở bước nào (`LỖI ở bước: ... Cập nhật CHƯA xong.`), rồi làm theo trường hợp dưới đây.

**Hỏng trước khi đổi cơ sở dữ liệu.** Máy in một dòng riêng, `Chưa thay mã, chưa đổi dữ liệu.` hoặc `Đã trả lại bản cũ, chưa đổi cơ sở dữ liệu.`. Dòng sau là một trong các câu sau:

- `Phần mềm vẫn đang chạy bản cũ.`: không cần làm gì thêm.
- `Phần mềm đang tắt từ trước lượt cập nhật này. Bật bằng: sudo systemctl start nq04`: gõ đúng lệnh đó. Riêng khi máy vừa báo lượt phục hồi đang dở (mục "Khi có một lượt phục hồi đang dở" ở Phần 5.3), đừng bật theo dòng này: bật cũng không lên; làm theo bốn dòng của mục đó.
- `Đã cho phần mềm chạy lại bản cũ.`: không cần làm gì thêm.
- `Đã bật lại nhưng phần mềm CHƯA chạy. Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50`: gõ lệnh đó, chụp màn hình gửi người hỗ trợ.

Nếu máy in `KHÔNG tự trả lại được. Phần mềm đang DỪNG. Đừng xóa thư mục nào trong: ...`, **không xóa thư mục nào**, báo người hỗ trợ ngay.

**Hỏng sau khi đã đổi cơ sở dữ liệu.** Máy không tự lùi. Máy in:

- `Mã bản mới đã ở /opt/nq04, cơ sở dữ liệu có thể đã đổi nên KHÔNG tự lùi. Bản cũ còn nguyên ở ...`
- Một trong hai dòng: `Phần mềm đang bật nhưng chưa chắc dùng được.` hoặc `Phần mềm đang TẮT.`
- Khối **CÁCH LÙI VỀ BẢN CŨ** ngay bên dưới. Dòng `lúc ...` trong khối cho biết giờ bản sao lưu được tạo. Làm theo đúng thứ tự từng dòng màn hình in ra. **Trước khi chạy dòng phục hồi cơ sở dữ liệu, báo người hỗ trợ.**

Câu `Chụp lại màn hình này và gửi người hỗ trợ.` luôn đứng cuối.

**Khi có lệnh khác đang chạy.** Nếu máy in `Đang có một lệnh cài đặt, cập nhật hoặc lệnh hằng ngày khác chạy trên máy này. Chờ lệnh đó xong rồi chạy lại. Lượt này chưa đổi gì.`, không mở thêm cửa sổ thứ hai. Chờ lệnh kia xong (ví dụ lệnh sao lưu hoặc cài đặt đang chạy), rồi chạy lại.

**Khi máy báo `LỖI: Đã có thư mục ... Chưa đổi gì. Chờ một phút rồi chạy lại.`:** đợi một phút, chạy lại đúng lệnh cập nhật.

Khối lùi có dạng (đường dẫn và giờ thật sẽ khác theo màn hình của anh):

```
CÁCH LÙI VỀ BẢN CŨ (chạy lần lượt từng dòng):
  sudo systemctl stop nq04
  sudo mv -T /opt/nq04 /opt/nq04.hong-20261231-093015
  sudo mv -T /opt/nq04.truoc-20261231-093000 /opt/nq04
  sudo mv /opt/nq04.hong-20261231-093015/du-lieu /opt/nq04.hong-20261231-093015/sao-luu /opt/nq04.hong-20261231-093015/.env /opt/nq04/
Nếu cơ sở dữ liệu đã đổi, phục hồi đúng bản sao lưu lệnh cập nhật vừa làm (lúc 31/12/2026 09:30):
  sudo bash /opt/nq04/scripts/may-chu/lenh.sh phuc-hoi nq04-20261231-093000.db
  sudo systemctl start nq04
```

Khối trên là **ví dụ**: ngày giờ và tên thư mục đều thay theo màn hình của anh. **Chép đúng các dòng máy in ra, không chép từ hướng dẫn.** Tên thư mục bản hỏng `nq04.hong-<ngày>-<giờ>` và tên bản cũ `nq04.truoc-<ngày>-<giờ>` dùng giờ Việt Nam; nếu trùng tên có sẵn thì thêm `-2`, `-3`. Hai dòng `mv -T` không làm thư mục chui vào trong nhau, kể cả khi dán lại lần nữa.

Thư mục `nq04.hong-<ngày>-<giờ>` **không tự bị dọn**. Khi bản đang chạy đã ổn, người quản trị xóa thư mục đó. Thư mục `nq04.truoc-<ngày>-<giờ>` chỉ giữ 2 bản gần nhất: sau mỗi lần cập nhật xong, bản cũ hơn tự được xóa, trừ khi trong đó còn `du-lieu` hoặc `.env`; khi đó máy in `CHÚ Ý: <thư mục> còn dữ liệu hoặc tệp cấu hình nên không xóa. Báo người hỗ trợ.`

Nếu máy báo `Không đặt được tên cho thư mục bản hỏng nên không in cách lùi. Bản cũ còn nguyên ở <thư mục bản cũ>. Báo người hỗ trợ.`, **không tự làm tay**; báo người hỗ trợ. Giờ và tên bản trong khối là thật khi máy in ra; nếu máy ghi `lúc không rõ` hoặc không có tên bản, **dừng và báo người hỗ trợ**, không tự chọn bản. Cách phục hồi bản sao lưu chi tiết ở Phần 5.3.

---

## Phần 5. Sao lưu và chép bản sao về máy Ban

Sao lưu là việc bắt buộc trước khi tắt máy. Nếu không chép bản sao về, mọi thứ trên máy sẽ mất khi xóa máy.

### 5.1. Chạy sao lưu trên máy

```
sudo bash /opt/nq04/scripts/may-chu/lenh.sh sao-luu
```

Lệnh này chưa thử. Máy in `Đang sao lưu. Kho tệp PDF lớn thì có thể mất vài phút ...`, rồi khi xong:

```
ĐÃ SAO LƯU XONG.
  Thời điểm: ...
  Tên bản: nq04-...db
  Cỡ dữ liệu: ...
  Tệp PDF mới chép thêm: ...
```

Nếu có dòng `CHÚ Ý: ...` về tệp PDF, ghi lại số và báo người hỗ trợ. Số liệu vẫn được sao lưu đủ.

Thư mục sao lưu mặc định là `/opt/nq04/sao-luu`. Thư mục này thuộc người dùng `nq04`, người dùng `ubuntu` **không đọc được trực tiếp**. Vì vậy phải chép ra một thư mục tạm trước:

```
sudo cp -a /opt/nq04/sao-luu ~/sao-luu-tam
sudo chown -R ubuntu:ubuntu ~/sao-luu-tam
```

(Chưa thử. Nếu lệnh báo lỗi, báo người hỗ trợ.)

### 5.2. Chép về máy Ban

Chạy trên Windows, trong PowerShell (chưa thử):

```
scp -i "C:\Users\<ten-cua-anh>\.ssh\nq04-khoa.key" -r ubuntu@<ip-cua-may>:~/sao-luu-tam ".\nq04-sao-luu-tu-A"
```

Sau khi chép xong, **mở thử** một bản trong thư mục vừa chép, kiểm tên tệp và dung lượng có hợp lý không.

Rồi xóa bản tạm trên máy ảo:

```
rm -rf ~/sao-luu-tam
```

Bản sao chứa toàn bộ số liệu thử và mật khẩu đã băm. Cất như tài liệu nội bộ: không gửi qua thư điện tử, không để ở thư mục chia sẻ.

### 5.3. Phục hồi (chỉ khi người hỗ trợ hướng dẫn, hoặc khi khối lùi ở Phần 4 yêu cầu)

Phục hồi đưa dữ liệu về đúng thời điểm của một bản sao lưu. Mọi số liệu nhập sau thời điểm đó sẽ mất. Trước khi làm, hỏi lãnh đạo Ban để chắc đúng bản cần dùng.

```
sudo bash /opt/nq04/scripts/may-chu/lenh.sh phuc-hoi
```

Lệnh này tự tắt phần mềm trước và tự bật lại sau. Máy in và hỏi theo thứ tự:

1. `Các bản sao lưu đang có (mới nhất đứng đầu):`, rồi danh sách có số thứ tự. Gõ số của bản cần dùng, rồi Enter. Để trống rồi Enter để thôi: máy báo `Đã thôi. Không thay đổi gì.`
2. Máy in bảng "BẢN SẮP PHỤC HỒI" và "DỮ LIỆU HIỆN CÓ". Đọc kỹ. Nếu bản sắp phục hồi ít hơn hẳn dữ liệu hiện có, dừng và hỏi người phụ trách.
3. Máy in `CHÚ Ý: mọi số liệu nhập sau thời điểm của bản sao lưu sẽ không còn trong hệ thống.` Gõ đúng `PHUC HOI` (chữ in hoa) rồi Enter. Gõ khác, máy báo `Không gõ đúng PHUC HOI. Không thay đổi gì.` và không làm gì cả.
4. Chờ. Không tắt máy, không đóng cửa sổ.
5. Khi xong, máy báo `ĐÃ PHỤC HỒI bản chụp lúc ...`, rồi số tệp PDF chép lại và số tệp còn thiếu. Nếu số tệp còn thiếu khác 0, chép lại số đó và báo người hỗ trợ.

Trước khi tắt phần mềm, lệnh kiểm tệp `/opt/nq04/.env`. Nếu `.env` sai, lệnh từ chối và **chưa đổi gì**; máy in đúng dòng sai, ví dụ `LỖI: Dòng <n> (ALLOWED_HOSTS) trong tệp /opt/nq04/.env chưa đúng: ...` hoặc `LỖI: Dòng <n> (PORT) trong tệp /opt/nq04/.env chưa đúng: ...`. Sửa bằng `sudo nano /opt/nq04/.env` rồi chạy lại.

Sau khi phục hồi xong, lệnh tự bật lại phần mềm và máy báo `Đã bật lại phần mềm.`. Nếu phần mềm không trả lời, có ba dạng:

- **Phục hồi đã xong nhưng phần mềm không lên**: máy in `Phục hồi đã xong nhưng phần mềm CHƯA chạy lại.`, rồi `Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50`, `KHÔNG chạy cài đặt và KHÔNG cần phục hồi lại.` và `Chụp màn hình này và kết quả của lệnh xem lý do, rồi gửi người hỗ trợ.` Gõ lệnh xem lý do và gửi kết quả. Không chạy phục hồi lại.
- **Chưa thay dữ liệu nào nhưng phần mềm không lên** (đã hủy, hoặc gõ sai cụm từ; dữ liệu còn nguyên): máy in `Chưa thay dữ liệu nào nhưng phần mềm CHƯA chạy lại.`, rồi ba dòng như trường hợp trên. Làm như trường hợp trên: gõ lệnh xem lý do, gửi kết quả, không phục hồi lại. Máy không in dòng cách xử lý, để không đè dữ liệu đang tốt bằng bản cũ hơn.
- **Chưa thay dữ liệu nào và máy chưa có tệp cơ sở dữ liệu** (lượt trước bị cắt, lượt này lại thôi giữa chừng): máy in `Chưa thay dữ liệu nào, nhưng máy chưa có tệp cơ sở dữ liệu nên phần mềm không chạy được.`, rồi `KHÔNG chạy cài đặt. Dữ liệu cũ, nếu đã đổi tên, nằm trong /opt/nq04/du-lieu, tên có đuôi truoc-phuc-hoi-<giờ>.`, `Cách xử lý: chạy lại lệnh  sudo bash /opt/nq04/scripts/may-chu/lenh.sh phuc-hoi  rồi chọn lại bản sao lưu. Máy báo phần mềm đang tắt thì bật bằng: sudo systemctl start nq04` và `Vẫn không được thì chụp màn hình này và gửi người hỗ trợ.` Chạy lại lệnh phục hồi. Cụm này in cả khi phần mềm đang tắt từ trước, thay cho câu "Bật bằng".

Nếu lần chạy lại phục hồi từ trạng thái dở xong mà dịch vụ đang tắt từ trước, máy in `Phần mềm đang tắt từ trước nên vẫn để tắt. Bật bằng: sudo systemctl start nq04`. Gõ đúng lệnh đó để bật.

**Khi đang phục hồi, bấm Ctrl+C hoặc phiên SSH đứt:**

- **Chưa thay gì** (đang ở chỗ chọn bản hoặc chỗ gõ `PHUC HOI`): Ctrl+C là hủy. Lệnh bật lại phần mềm, dữ liệu vẫn nguyên.
- **Đang thay dữ liệu**: Ctrl+C không cắt được. Máy in `Đang phục hồi, không dừng được. Chờ cho xong.`; phục hồi xong, lệnh bật lại phần mềm và kết thúc bình thường.
- **Phiên SSH đứt**: lệnh bỏ qua đứt phiên và chạy tới xong. Sau đó đăng nhập lại và xem `sudo systemctl is-active nq04`.
- **Lệnh dừng mạnh (TERM) đúng lúc đang thay dữ liệu**: máy in `Lệnh phục hồi vẫn đang chạy. Chờ nó xong, đừng tắt máy ...` và chờ tiến trình phục hồi chạy tới xong. Sau đó lệnh vẫn in nhánh `Phục hồi bị cắt hoặc hỏng sau khi đã bắt đầu thay dữ liệu nên phần mềm ĐANG TẮT. Đừng bật.` và thoát với mã 143. Không bật bằng tay; chạy lại lệnh phục hồi theo mục dưới.

Đăng nhập lại SSH rồi xem `sudo systemctl is-active nq04`:

- Nếu đang `active`: mở lại trang Tổng quan bằng tài khoản Phòng 2 và kiểm số đơn vị đã xác nhận như trước khi phục hồi.
- Nếu đang `inactive` sau một lượt bị cắt: **không bật bằng tay**. Chạy lại lệnh phục hồi như mục "Khi có một lượt phục hồi đang dở" bên dưới.

(Chưa thử trên máy Ubuntu thật.)

**Nếu phục hồi bị cắt hoặc hỏng sau khi đã bắt đầu thay dữ liệu**, máy in `Phục hồi bị cắt hoặc hỏng sau khi đã bắt đầu thay dữ liệu nên phần mềm ĐANG TẮT. Đừng bật.`, rồi `KHÔNG chạy cài đặt...`, rồi `Cách xử lý: chạy lại lệnh  sudo bash /opt/nq04/scripts/may-chu/lenh.sh phuc-hoi  rồi chọn lại bản sao lưu. Máy báo phần mềm đang tắt thì bật bằng: sudo systemctl start nq04` và `Vẫn không được thì chụp màn hình này và gửi người hỗ trợ.`. Khi đó **không bật bằng tay**: làm theo mục "Khi có một lượt phục hồi đang dở". Nếu lệnh chỉ dừng ở chỗ chọn bản hoặc chỗ gõ `PHUC HOI` (chưa thay gì) và phần mềm trước đó đang chạy, lệnh đã tự bật lại. Chưa thử trên máy thật.

Nếu phần mềm khởi động hỏng liên tiếp, `sudo systemctl start nq04` có thể bị từ chối một lúc: tệp dịch vụ đặt tối đa 10 lần khởi động trong 300 giây. Gỡ theo tài liệu `systemd`: `sudo systemctl reset-failed nq04`, rồi bật lại, hoặc chờ 5 phút. Chưa ai đo trên máy Ubuntu thật.

**Khi có một lượt phục hồi đang dở**, lệnh cài, lệnh sao lưu (`sao-luu`), khi khởi động phần mềm và các lệnh `cai-dat`, `du-lieu-mau`, `dat-lai-quan-tri` đều từ chối và in:

- `Có một lượt phục hồi đang dở: chưa có tệp cơ sở dữ liệu, nhưng thư mục dữ liệu còn tệp của lượt phục hồi đó.`
- `ĐỪNG cài đặt lại (sẽ ra hệ thống trống) và đừng xóa tệp nào. Dữ liệu cũ vẫn ở thư mục du-lieu, tên có đuôi truoc-phuc-hoi-<giờ>.`
- `Cách xử lý: chạy lại lệnh phục hồi rồi chọn lại bản sao lưu. Windows: phuc-hoi.bat. Máy chủ: sudo bash /opt/nq04/scripts/may-chu/lenh.sh phuc-hoi (xong mà máy báo phần mềm đang tắt thì: sudo systemctl start nq04).`
- `Vẫn không được thì chụp màn hình này và gửi người hỗ trợ.`

**Lệnh cập nhật** từ chối ở bước sao lưu, trước khi đổi mã: máy in bốn dòng trên, rồi `LỖI ở bước: Sao lưu dữ liệu. Cập nhật CHƯA xong.`, rồi `Chưa thay mã, chưa đổi dữ liệu.`. Dòng sau là một trong các câu ở mục "Hỏng trước khi đổi cơ sở dữ liệu" phía trên. Máy không in khối CÁCH LÙI, và thư mục mã không đổi. Nếu dòng sau là `Phần mềm đang tắt từ trước lượt cập nhật này. Bật bằng: sudo systemctl start nq04`, đừng bật theo dòng đó lúc này: bật cũng không lên. Làm theo bốn dòng phía trên, tức là chạy lại lệnh phục hồi. Làm theo thứ tự dưới đây.

Thứ tự làm, khi thấy các câu này:

1. **Không cài đặt lại** và **không xóa tệp nào**.
2. Chạy lại lệnh phục hồi (trên máy chủ: `sudo bash /opt/nq04/scripts/may-chu/lenh.sh phuc-hoi`), chọn lại đúng bản sao lưu và gõ `PHUC HOI`.
3. Nếu xong mà máy báo `Phần mềm đang tắt từ trước nên vẫn để tắt. Bật bằng: sudo systemctl start nq04`, gõ đúng lệnh đó để bật.
4. Vẫn không được thì chụp màn hình và gửi người hỗ trợ kỹ thuật.

(Theo đo trên bản dựng sạch; chưa thử trên máy Ubuntu thật.)

---

## Theo dõi sau khi đưa lên

- **Nhật ký:** trang Quản trị, mục Nhật ký, có cột **Địa chỉ mạng**. Cột này đúng khi lớp đứng trước máy chủ chuyển địa chỉ thật của người dùng. Caddy 2.6.2 (bản của Ubuntu 24.04, đúng bản tệp cài dùng) đã được thử trong máy thử: nhật ký ghi đúng địa chỉ nguồn, và `X-Forwarded-For` do người ngoài tự gửi bị bỏ qua. Trên máy chủ thật vẫn nên kiểm lại bằng điện thoại: sau khi đăng nhập từ điện thoại dùng dữ liệu di động, xem cột này có ghi địa chỉ khác `127.0.0.1` không.
- **Lượt đăng nhập bị chặn vì quá nhanh** (thông báo `Thao tác quá nhanh. Chờ khoảng N phút rồi thử lại.`) không vào nhật ký.
- **Tên máy lạ qua Caddy:** yêu cầu mang tên máy lạ (không phải tên miền của hệ thống) không tới phần mềm. Đo trên máy thử với Caddy 2.6.2 và chứng chỉ nội bộ; với chứng chỉ thật thì chưa đo. Tệp cấu hình mẫu không bật nhật ký truy cập của Caddy (để không ghi cookie ra tệp), nên bản cài mặc định không ghi dòng nhật ký nào cho các yêu cầu này. Chi tiết từng cách gọi: xem `C-van-phong-tinh-uy.md`, mục 2.6.
- **Giới hạn mặc định** (`.env.example` là nguồn đúng): số yêu cầu mỗi địa chỉ mạng trong 5 phút là 3000; số lần đăng nhập sai mỗi địa chỉ trong 15 phút là 100; số lần gọi đăng nhập mỗi địa chỉ mạng trong 15 phút là 300 (`LOGIN_RATE_LIMIT`, không đặt về 0 được); số tệp tải lên cùng lúc cả hệ thống là 20. Người quản trị có thể đổi các giá trị này trong `.env`. Không tắt chúng ở bản chạy thật.
- **Kiểm sau khi đưa lên, xuất tệp:** đăng nhập bằng tài khoản Thẩm định (Phòng 2) hoặc Lãnh đạo, xuất một tệp Excel và một tệp Word. Mở được là đạt. Đã thử trong máy thử với Caddy 2.6.2; trên máy thật chưa thử.

---

## Điều cần biết (rủi ro)

- **Máy có thể bị thu hồi.** Trang chính thức ghi: máy được xem là nhàn rỗi nếu trong 7 ngày, mức CPU (phần trăm thứ 95), mạng và (với máy Arm) bộ nhớ đều dưới 20%. Khi đó Oracle có thể thu hồi máy (xem `nguon.md`). Đừng để máy chạy mãi sau khi thử xong.
- **Máy miễn phí có thể hết chỗ** ở một số vùng. Trang chính thức ghi lỗi "out of host capacity" nghĩa là tạm thời thiếu kiểu máy miễn phí trong vùng chính. Hãy thử lại sau, hoặc thử ở vùng khả dụng (availability domain) khác nếu có.
- **Giao diện trang có thể đã đổi.** Tên nút và đường dẫn ghi trong hướng dẫn có thể khác. Đọc kỹ và dừng khi không khớp.
- **Dữ liệu nằm ở nước ngoài.** Chỉ dùng cho dữ liệu mẫu.
- **Mật khẩu tạm và tài khoản mẫu.** Đổi ngay hoặc chỉ phát cho người thử.
- **Câu về cổng viết cho máy Windows (chưa sửa).** Khi cổng của phần mềm bị chương trình khác chiếm, lệnh phục hồi in `Cổng ... đang có chương trình chạy, có thể là hệ thống này. Đóng cửa sổ chay.bat rồi chạy lại.` Trên máy chủ hiểu là: dừng chương trình đang chiếm cổng, rồi chạy lại lệnh. Kiểm toán đo trên máy thử; chưa thử trên máy Ubuntu thật.

---

## Khi gặp trục trặc

| Thấy gì | Làm gì |
|---|---|
| Đăng ký Oracle báo lỗi, hoặc báo thông tin chưa đầy đủ, sau khi nhập thẻ | Kiểm loại thẻ. Theo kết quả tra cứu ngày 01/01/2027, chưa đọc trực tiếp trang chính thức: Oracle nhận thẻ tín dụng và thẻ ghi nợ dùng được như thẻ tín dụng; không nhận thẻ ghi nợ cần mã PIN, thẻ ảo, thẻ dùng một lần, thẻ trả trước; có thể có khoản tạm giữ để kiểm thẻ; mỗi người một tài khoản. **Chưa xác minh.** Không thử lại nhiều lần. Vẫn không được thì chuyển sang cách B (`B-may-cua-ban-qua-duong-ham.md`) |
| Không tạo được máy, báo hết chỗ | Thử lại sau vài giờ hoặc vài ngày; hoặc báo đội kỹ thuật |
| Không vào được máy bằng SSH | Kiểm địa chỉ IP, đường dẫn tệp khóa, quy tắc cổng 22 |
| `Cần chạy bằng sudo` hoặc `Tệp cài này chỉ dùng cho Ubuntu 24.04` | Chạy đúng lệnh có `sudo`, trên đúng Ubuntu 24.04 |
| `Tên miền chưa đúng. Chỉ gõ tên...` | Gõ lại tên miền, không có `https://`, không có khoảng trắng |
| `Không thấy mã phần mềm ở ...` | Giải nén cả gói, rồi chạy tệp cài nằm trong thư mục đã giải nén |
| Không thấy máy hỏi mật khẩu quantri | Chạy `sudo bash /opt/nq04/scripts/may-chu/lenh.sh dat-lai-quan-tri` (Phần 2.3) |
| `Phần mềm chưa chạy. Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50` | Chạy lệnh đó, chụp màn hình gửi người hỗ trợ |
| `LỖI ở bước: ...` | Chụp màn hình, gửi người hỗ trợ; xử lý xong thì chạy lại đúng lệnh cũ |
| `Đang có một lệnh cài đặt, cập nhật hoặc lệnh hằng ngày khác chạy trên máy này. Chờ lệnh đó xong rồi chạy lại. Lượt này chưa đổi gì.` | Có lệnh khác đang chạy. Chờ lệnh kia xong, rồi chạy lại. Không mở cửa sổ thứ hai để chạy song song |
| `LỖI: Đã có thư mục ... Chưa đổi gì. Chờ một phút rồi chạy lại.` | Đợi một phút rồi chạy lại đúng lệnh cập nhật |
| `Tệp Caddyfile đang có khác bản sắp ghi. Đã giữ bản đang có thành ...` | Không phải lỗi. Bản đã sửa tay được giữ cạnh tệp mới, tên có giờ Việt Nam |
| `Đã bật lại nhưng phần mềm CHƯA chạy. Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50` | Gõ lệnh đó, chụp màn hình gửi người hỗ trợ |
| `LỖI: Dòng <n> (ALLOWED_HOSTS) trong tệp /opt/nq04/.env chưa đúng: ...` | Mở tệp bằng `sudo nano /opt/nq04/.env`, sửa đúng dòng đó, rồi chạy lại lệnh cài |
| `LỖI: Dòng <n> (PORT) trong tệp /opt/nq04/.env chưa đúng: ...` | Mở tệp bằng `sudo nano /opt/nq04/.env`, sửa dòng `PORT` thành số cổng từ 1 đến 65535, rồi chạy lại lệnh cài |
| `Đã có bản phần mềm ở /opt/nq04: giữ nguyên mã, chỉ làm lại phần cấu hình.` | Không phải lỗi. Máy chỉ làm lại phần cấu hình. Muốn đổi bản thì làm theo Phần 4 |
| `Lần cập nhật trước bị ngắt giữa chừng: dữ liệu đang nằm một phần ở /opt/nq04.moi. Đừng xóa thư mục nào. Chụp màn hình này và gửi người hỗ trợ.` | Dừng. Không chạy lại lệnh cài, không xóa thư mục nào. Gọi người hỗ trợ (xem Phần 4) |
| Đứt phiên SSH giữa lúc cập nhật | Đăng nhập lại, xem `sudo systemctl is-active nq04`, rồi làm theo Phần 4 |
| `Không đặt được tên cho thư mục bản hỏng nên không in cách lùi. Bản cũ còn nguyên ở <thư mục bản cũ>. Báo người hỗ trợ.` | Không tự làm tay. Bản cũ vẫn còn nguyên; báo người hỗ trợ ngay |
| Đứt phiên SSH khi đang phục hồi | Lệnh vẫn chạy tới xong. Đăng nhập lại, xem `sudo systemctl is-active nq04`. Đang chạy: kiểm số đơn vị ở Tổng quan. Đang tắt: không bật bằng tay; chạy lại lệnh phục hồi (Phần 5.3) |
| `Đang phục hồi, không dừng được. Chờ cho xong.` | Đã bấm Ctrl+C lúc đang thay dữ liệu. Không tắt máy; chờ phục hồi xong, lệnh bật lại phần mềm |
| `Lệnh phục hồi vẫn đang chạy. Chờ nó xong, đừng tắt máy ...` | Tiến trình phục hồi chưa xong. Chờ đến khi lệnh kết thúc, không tắt máy |
| `Chưa thay dữ liệu nào nhưng phần mềm CHƯA chạy lại.` rồi `Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50`, `KHÔNG chạy cài đặt và KHÔNG cần phục hồi lại.`, `Chụp màn hình này và kết quả của lệnh xem lý do, rồi gửi người hỗ trợ.` | Đã hủy hoặc gõ sai cụm từ, dữ liệu còn nguyên. Gõ lệnh xem lý do, gửi người hỗ trợ; không phục hồi lại |
| `Phục hồi đã xong nhưng phần mềm CHƯA chạy lại.` rồi ba dòng như trên | Phục hồi xong mà phần mềm không lên. Gõ lệnh xem lý do, gửi người hỗ trợ; không phục hồi lại. Kiểm toán đo được một nguyên nhân: cổng của phần mềm bị chương trình khác chiếm (xem "Điều cần biết") |
| `Chưa thay dữ liệu nào, nhưng máy chưa có tệp cơ sở dữ liệu nên phần mềm không chạy được.` rồi `KHÔNG chạy cài đặt...`, `Cách xử lý: chạy lại lệnh ...`, `Vẫn không được thì ...` | Chạy lại lệnh phục hồi, chọn lại bản sao lưu (Phần 5.3). Vẫn không được thì gọi người hỗ trợ |
| `LỖI: /opt/nq04/du-lieu/.phuc-hoi-chua-thay đang có sẵn mà không phải tệp thường nên chưa phục hồi được. Chưa đổi gì, chưa tắt phần mềm. Chụp màn hình này và gửi người hỗ trợ.` | Không tự xóa tệp đó. Chụp màn hình, gọi người hỗ trợ |
| `LỖI: Không ghi được vào /opt/nq04/du-lieu nên chưa phục hồi được. Chưa đổi gì, chưa tắt phần mềm. Chụp màn hình này và gửi người hỗ trợ.` | Chụp màn hình, gọi người hỗ trợ |
| `LỖI ở bước: Sao lưu dữ liệu. Cập nhật CHƯA xong.` rồi `Chưa thay mã, chưa đổi dữ liệu.` (lệnh cập nhật, sau bốn dòng của lượt phục hồi dở) | Thư mục mã không đổi. Làm theo mục "Khi có một lượt phục hồi đang dở" (Phần 5.3) |
| `Phục hồi bị cắt hoặc hỏng sau khi đã bắt đầu thay dữ liệu nên phần mềm ĐANG TẮT. Đừng bật.` | Không bật bằng tay. Chạy lại lệnh phục hồi (Phần 5.3). Xong mà máy báo đang tắt thì bật bằng `sudo systemctl start nq04`. Vẫn không được thì gọi người hỗ trợ |
| `Có một lượt phục hồi đang dở: chưa có tệp cơ sở dữ liệu, nhưng thư mục dữ liệu còn tệp của lượt phục hồi đó.` | Không cài đặt lại, không xóa tệp nào. Chạy lại lệnh phục hồi, chọn lại bản sao lưu (Phần 5.3). Vẫn không được thì chụp màn hình, gọi người hỗ trợ |
| `sudo systemctl start nq04` bị từ chối sau nhiều lần khởi động hỏng liên tiếp | Tệp dịch vụ đặt tối đa 10 lần khởi động trong 300 giây. Gỡ: `sudo systemctl reset-failed nq04`, rồi bật lại, hoặc chờ 5 phút. Chưa đo trên máy có systemd thật, theo tài liệu systemd |
| `CHÚ Ý: chưa đọc được trạng thái tường lửa của máy nên chưa mở cổng nào. Tự kiểm cổng 80 và 443 đã mở chưa.` | Kiểm cổng 80 và 443 đã mở chưa, như Nơi thứ nhất ở Bước 3 |
| `Thao tác quá nhanh. Chờ khoảng N phút rồi thử lại.` | Chờ đúng số phút màn hình báo, rồi thử lại |
| Trình duyệt không mở được tên miền | Kiểm `nslookup`, kiểm cổng 80 và 443 ở cả hai nơi (Bước 3) |
| Trình duyệt báo không an toàn hoặc không có ổ khóa | Chờ vài phút rồi thử lại; nếu vẫn lỗi, báo đội kỹ thuật |

---

*Hướng dẫn này chưa được thử trên máy thật từ đầu đến cuối. Các bước chưa thử đã đánh dấu trong văn bản.*
