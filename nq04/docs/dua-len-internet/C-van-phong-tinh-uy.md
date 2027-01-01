# Cách C: Đặt hệ thống trên hạ tầng Văn phòng Tỉnh ủy

**Viết ngày 30/12/2026.** Các câu trích màn hình, tên biến cấu hình và các mức mặc định trong trang này đã đối chiếu với mã đợt 7. **Chưa thử trên máy chủ thật của Văn phòng Tỉnh ủy, chưa có ý kiến của bộ phận công nghệ thông tin.**

> Giá, hạn mức miễn phí và giao diện trang của nhà cung cấp có thể đã đổi; xem lại trên trang của họ trước khi làm.

Tên miền: do bộ phận CNTT Văn phòng Tỉnh ủy cấp và quyết định. Trong hướng dẫn này, `nq04.vi-du.vn` chỉ là **tên ví dụ**; thay bằng tên miền thật của Ban.

---

## Phần 1. Dành cho lãnh đạo Ban

**Một trang, đọc để quyết định.**

**Việc cần xin:**

1. Một máy chủ (có thể là máy ảo) trong hạ tầng Văn phòng Tỉnh ủy, chạy Ubuntu 24.04. Nếu CNTT chọn hệ điều hành khác, đội kỹ thuật phải viết lại phần cài đặt.
2. Một tên miền con do CNTT cấp (tên ví dụ trong hướng dẫn: `nq04.vi-du.vn`).
3. Chứng chỉ HTTPS hợp lệ cho tên đó. CNTT cấp chứng chỉ, hoặc đặt sau một lớp chuyển tiếp đã có sẵn của CNTT.
4. **Ý kiến bằng văn bản của bộ phận CNTT** đồng ý đưa hệ thống lên mạng, và đồng ý đưa số liệu thật vào. Không có ý kiến này thì không nhập số liệu thật.

**Ai làm gì:**

| Ai | Làm gì |
|---|---|
| Ban (Phòng 2 đầu mối) | Trả lời các câu hỏi về nghiệp vụ; chỉ định người quản trị và người trực; quyết định dữ liệu nào được đưa vào |
| CNTT Văn phòng Tỉnh ủy | Cấp máy, tên miền, HTTPS; cấu hình tường lửa và lớp chuyển tiếp; sao lưu ra ngoài máy; giám sát |
| Đội kỹ thuật | Cung cấp gói phần mềm, tệp cài, hướng dẫn; hỗ trợ lần cài đầu; sửa lỗi |

**Điều kiện trước khi nhập số thật:** làm đủ các mục trong `truoc-khi-chay-chinh-thuc.md`.

**Thời gian:** chưa đoán được, tùy thủ tục nội bộ.

**Điều cần quyết định sớm:** ai là người trực khi hệ thống hỏng, và ai được phép sao lưu, cất giữ bản sao.

---

## Phần 2. Dành cho cán bộ CNTT

### 2.1. Yêu cầu máy chủ

| Mục | Yêu cầu |
|---|---|
| Hệ điều hành | Ubuntu 24.04 (kiến trúc `amd64` hoặc `arm64`). Máy khác: dừng, cần bàn lại |
| Bộ nhớ | Tối thiểu 2 GB RAM. Dưới 2 GB, tệp cài sẽ tạo vùng nhớ tráo 2 GB |
| Ổ đĩa | Đủ cho kho tệp PDF (giới hạn mặc định 40 GB, cấu hình ở `TEP_TONG_GB`), cơ sở dữ liệu, và bản sao lưu (nên có ổ riêng) |
| Phần mềm nền | Node.js 22; Caddy (hoặc lớp HTTPS tương đương) |
| Cổng | 443 cho HTTPS từ người dùng; 80 để chuyển hướng sang HTTPS (nếu có); cổng `3004` của phần mềm chỉ nghe nội bộ (`127.0.0.1`) |
| Tải về khi cài | Node.js từ nodejs.org; Caddy từ kho gói Ubuntu. **Nếu máy không ra được Internet, phải bàn trước** (xem 2.9) |

### 2.2. Sơ đồ

```
Người dùng (Internet hoặc mạng riêng)
        │ HTTPS, cổng 443
        ▼
Lớp HTTPS đứng trước  (Caddy hoặc lớp của CNTT)
        │ HTTP, nội bộ
        ▼
127.0.0.1:3004  →  phần mềm NQ 04 (Node.js 22)
        │
        ├── cơ sở dữ liệu SQLite  (du-lieu/)
        ├── kho tệp PDF           (du-lieu/tep, hoặc THU_MUC_TEP)
        └── thư mục sao lưu       (THU_MUC_SAO_LUU)
```

### 2.3. Yêu cầu với lớp HTTPS đứng trước

Lớp này phải:

1. **Giữ nguyên header `Host`** (tên miền người dùng gõ), để phần mềm kiểm tên miền được phép.
2. **Ghi đè** header `X-Forwarded-For` bằng địa chỉ mạng thật của người dùng. **Không được nối thêm** vào giá trị người dùng tự gửi lên, vì người ngoài có thể giả mạo.
3. Đặt `X-Forwarded-Proto: https`.
4. Chỉ có **một** lớp như vậy đứng trước phần mềm (đặt `TRUST_PROXY=1`). Nếu có nhiều lớp, phải bàn lại.
5. Cho thân yêu cầu tới **25 MB** (tải tệp PDF tối đa 20 MB, cộng phần dư).
6. Cho yêu cầu chờ tới **15 phút** (đường truyền chậm ở xã vẫn tải được tệp 20 MB).
7. **Không lưu đệm** (buffer) tệp tải lên.
8. Nén phản hồi được (zstd hoặc gzip).
9. Không ghi nhật ký truy cập có chứa cookie.
10. Từ chối mọi yêu cầu có `Host` không phải tên miền đã cấu hình.

Nếu CNTT đặt một lớp chuyển tiếp hoặc tường lửa ứng dụng (WAF) phía trước, **phải hỏi** nó có chuyển địa chỉ mạng thật của người dùng vào `X-Forwarded-For` không. Nếu không chuyển, giới hạn đăng nhập theo địa chỉ mạng sẽ gộp mọi người vào một (xem 2.8).

Nên gửi `X-Forwarded-For` để nhật ký và giới hạn theo địa chỉ mạng chạy đúng. Không gửi được thì đặt `API_GIOI_HAN_IP=0` và `LOGIN_SAI_GIOI_HAN_IP=0` (đánh đổi: hai giới hạn theo địa chỉ mạng đó bị tắt; giới hạn số lần gọi đăng nhập theo địa chỉ mạng, `LOGIN_RATE_LIMIT`, mặc định 300 lần mỗi 15 phút, vẫn còn và không đặt về 0 được; xem 2.8). Ở chế độ Internet, `TRUST_PROXY` không được để `0`, vì phần mềm từ chối chạy.

### 2.4. Biến cấu hình

Tên biến và mức mặc định đã đối chiếu với `src/models/env.ts` của đợt 7. Vẫn cần kiểm trên máy chủ thật.

| Biến | Giá trị khuyến nghị | Ý nghĩa |
|---|---|---|
| `CHAY_TREN_INTERNET` | `1` | Bật chế độ Internet. Khi bật, phần mềm từ chối chạy nếu thiếu cấu hình, và báo rõ thiếu gì |
| `ALLOWED_HOSTS` | `nq04.vi-du.vn` (tên ví dụ; thay bằng tên miền thật) | Bắt buộc khi bật. Chỉ ghi tên miền: không ghi `https://`, dấu `/`, cổng hay `:443`. Chế độ Internet không nhận địa chỉ IPv6 trong ngoặc vuông hay tên có dấu gạch dưới |
| `TRUST_PROXY` | `1` | Số lớp chuyển tiếp đứng trước. Ở chế độ Internet, để `0` thì phần mềm từ chối chạy |
| `COOKIE_SECURE` | `true` | Khi bật chế độ Internet, không được `false` |
| `HOST` | `127.0.0.1` | Không nghe từ ngoài. Khi bật chế độ Internet mặc định là `127.0.0.1` |
| `API_GIOI_HAN_IP` | `3000` (mặc định) | Số yêu cầu tối đa mỗi địa chỉ mạng trong 5 phút. Để rộng, vì nhiều đơn vị có thể dùng chung một địa chỉ. 0 là tắt |
| `API_GIOI_HAN_TAI_KHOAN` | `600` (mặc định) | Số yêu cầu tối đa mỗi tài khoản trong 5 phút. 0 là tắt |
| `LOGIN_SAI_GIOI_HAN_IP` | `100` (mặc định) | Số lần đăng nhập **sai** tối đa mỗi địa chỉ mạng trong 15 phút (lần đúng không tính). Mức 100 khoảng 20 tài khoản mỗi 15 phút. 0 là tắt |
| `LOGIN_RATE_LIMIT` | `300` (mặc định, từ 1 đến 100000) | Số lần gọi đăng nhập tối đa mỗi địa chỉ mạng trong 15 phút, tính cả lần đăng nhập đúng. Không đặt về 0 được (máy chủ không khởi động). Nâng được bằng dòng `LOGIN_RATE_LIMIT=<số>`; việc nâng là việc cần hỏi bộ phận công nghệ thông tin khi nhiều đơn vị đi chung một địa chỉ |
| `TEP_TAI_CUNG_LUC` | `20` (mặc định, từ 1 đến 200) | Số tệp PDF tải lên cùng lúc cả hệ thống. Mỗi tài khoản vẫn chỉ một lượt. Lúc cao điểm thư mục tạm có thể chiếm tới 20 × 20 MB = 400 MB đĩa; đặt 200 thì tới 4 GB |
| `THU_MUC_TEP` | `./du-lieu/tep` | Nơi lưu tệp PDF. Không đặt trong thư mục mã hoặc thư mục công khai |
| `THU_MUC_SAO_LUU` | đường dẫn ổ khác | Nơi lưu bản sao lưu. Không trùng hoặc nằm trong thư mục tệp PDF |
| `SAO_LUU_TU_DONG_GIO` | `1` | Giờ sao lưu tự động (giờ UTC+7 của phần mềm) |
| `SAO_LUU_GIU_SO_BAN` | `30` | Số bản cơ sở dữ liệu giữ lại |

Ghi chú:

- Giá trị `0` của giới hạn nghĩa là tắt giới hạn đó. **Không nên tắt ở bản chạy thật.**
- **Mức giới hạn có cần đổi không.** Một người làm việc bình thường không chạm 600 lượt mỗi 5 phút (`API_GIOI_HAN_TAI_KHOAN`, mặc định 600). Giới hạn theo địa chỉ mạng (`API_GIOI_HAN_IP`, mặc định 3000 mỗi 5 phút) cần để ý nếu nhiều đơn vị ra Internet chung một địa chỉ, nhất là những ngày gần hạn nộp. Khi đó người quản máy nâng mức này trong `.env`. Giới hạn số lần gọi đăng nhập theo địa chỉ mạng (`LOGIN_RATE_LIMIT`, mặc định 300 mỗi 15 phút, tính cả lần đúng) cũng cần để ý: khi nhiều đơn vị đi chung một địa chỉ, lần gọi đăng nhập thứ 301 trong 15 phút bị chặn với tất cả người đi chung địa chỉ đó, kể cả người gõ đúng mật khẩu. Mức này nâng được trong `.env`, không đặt về 0 được; việc nâng là việc cần hỏi bộ phận công nghệ thông tin. Trang Sao lưu đang chờ gọi khoảng 20 lượt mỗi phút, nằm trong giới hạn theo tài khoản. Con số này tính từ nhịp hỏi lại 3 giây đặt trong mã của trang Sao lưu (`src/pages/quan-tri/sao-luu.tsx`): trang chỉ hỏi lại khi phần mềm đang có một lượt sao lưu chạy (lượt tự động hoặc lượt bấm trên trang), còn phục hồi không tính. Chưa đo trên máy chủ thật.
- Sáu đường tổng hợp (tổng quan, số liệu, bảng đơn vị, thông tin một đơn vị, khu khó khăn và đề xuất, hồ sơ một đơn vị) có mức riêng là 120 lượt mỗi 5 phút cho mỗi tài khoản; mức này không đổi được trong `.env` và chỉ tắt khi đặt `API_GIOI_HAN_TAI_KHOAN=0`.
- **Tệp `.env` trên máy chủ thuộc `root`, nhóm `nq04`, quyền `640`.** Lý do: phần mềm chỉ đọc được, không sửa được tệp cấu hình. Mọi lần sửa phải dùng `sudo` (ví dụ `sudo nano /opt/nq04/.env`), rồi `sudo systemctl restart nq04`. (Chưa thử trên máy Ubuntu thật.)
- `NGAY_GIA_LAP` **không đặt** ở bản chính. Biến này chỉ dùng cho bản thử có dữ liệu mẫu.
- Phần mềm tính ngày theo UTC+7 cố định, không phụ thuộc giờ của máy. Máy chủ có đặt múi giờ UTC vẫn cho kết quả đúng: có test tự động chạy với nhiều múi giờ khác nhau (`tests/dot7-mui-gio.test.ts`), và mã phía máy chủ không gọi hàm nào đọc ngày giờ theo múi giờ của máy. Chưa đo trên máy chủ thật.

### 2.5. Sao lưu

- Phần mềm tự sao lưu mỗi ngày. Bản sao gồm cơ sở dữ liệu và kho tệp PDF. Bản sao **chứa toàn bộ số liệu và mật khẩu đã băm**.
- Nếu quá 2 ngày không có bản nào, trang Quản trị hiện cảnh báo.
- **Đề nghị:** CNTT chép thư mục sao lưu sang một máy khác hoặc ổ khác mỗi đêm, và giữ bản đó trong vùng có kiểm soát.
- Lệnh hằng ngày trên máy chủ, một cách gọi duy nhất: `sudo bash /opt/nq04/scripts/may-chu/lenh.sh <việc>`, với `<việc>` là `sao-luu`, `phuc-hoi` (gõ thêm được tên bản), `dat-lai-quan-tri`, `du-lieu-mau`. `phuc-hoi` tự tắt rồi bật lại phần mềm. Nếu hỏng sau khi đã bắt đầu thay dữ liệu, phần mềm để tắt và lệnh in câu yêu cầu gửi người hỗ trợ. (Chưa thử trên máy Ubuntu thật.)
- Thời gian tối đa một yêu cầu của máy chủ là 17 phút, để đường truyền chậm vẫn tải được tệp 20 MB; lượt tải không gửi thêm dữ liệu trong 30 giây thì bị ngắt.
- Cách phục hồi: theo `docs/huong-dan/sao-luu-phuc-hoi.md`. Phục hồi đòi dừng dịch vụ trước.

### 2.6. Nhật ký

- Nhật ký ghi các thao tác quan trọng: đăng nhập, cấp và khóa tài khoản, nhập số liệu, đổi cấu hình danh mục, sao lưu, phục hồi.
- Trang Quản trị → Nhật ký có cột **Địa chỉ mạng**. Cột này đúng khi lớp đứng trước chuyển địa chỉ thật của người dùng; nếu không, mọi người ghi cùng một địa chỉ. Nếu thấy một địa chỉ dò mật khẩu, CNTT có thể chặn địa chỉ đó ở tường lửa.
- Lượt đăng nhập bị chặn vì quá nhanh (429) không vào nhật ký.
- **Tên máy lạ qua Caddy:** yêu cầu mang tên máy lạ (không phải tên miền của hệ thống) không tới phần mềm. Đo trên máy thử với Caddy 2.6.2 và chứng chỉ nội bộ; với chứng chỉ thật thì chưa đo. Trình duyệt (đo với Chrome) gọi bằng tên lạ hoặc bằng địa chỉ IP: kết nối `https` hỏng ngay ở bước bắt tay TLS, không có trang nào, trình duyệt báo lỗi kết nối bảo mật; kết nối `http` nhận mã 308 chuyển sang `https` của chính tên đó rồi hỏng như trên. Riêng lệnh gọi nối đúng tên miền nhưng tự đặt header `Host` lạ thì nhận mã 200 và trang rỗng của chính Caddy. Tệp cấu hình mẫu không bật nhật ký truy cập của Caddy (để không ghi cookie ra tệp), nên bản cài mặc định không ghi dòng nhật ký nào cho các yêu cầu này. Nếu người quản máy tự bật nhật ký truy cập (chỉ thị `log` đặt trong khối tên miền): ca hỏng ở bước bắt tay TLS không có dòng nào, ca `http` được ghi với `status` 308, ca header `Host` lạ được ghi với `status` bằng 0 và `size` bằng 0.
- **Phần mềm không có chức năng xóa hoặc sửa nhật ký.** Người có quyền ghi tệp cơ sở dữ liệu trên máy vẫn có thể can thiệp. Máy chủ cần nằm nơi chỉ người có trách nhiệm tiếp cận được.

### 2.7. Cập nhật

- Khi hỏng trước khi đổi cơ sở dữ liệu, máy tự trả lại bản cũ và báo rõ đã trả hay chưa (`Chưa thay mã, chưa đổi dữ liệu.` hoặc `Đã trả lại bản cũ, chưa đổi cơ sở dữ liệu.`). Khi hỏng sau khi đã đổi cơ sở dữ liệu, máy không tự lùi và in khối `CÁCH LÙI VỀ BẢN CŨ`. Bản cũ được giữ ở `<thư mục>.truoc-<ngày-giờ>` theo giờ Việt Nam.
- Tệp `scripts/may-chu/cap-nhat-may-chu.sh` đã có trong bản sao mã đợt 7. Cách chạy: giải nén bản mới vào thư mục riêng (không chạy trong `/opt/nq04`), rồi chạy `sudo bash scripts/may-chu/cap-nhat-may-chu.sh` trong thư mục đó.
- Các bước: dựng bản mới ở `/opt/nq04.moi` trong khi phần mềm vẫn chạy; dừng dịch vụ; sao lưu; thay cả thư mục mã (dữ liệu `du-lieu`, `sao-luu`, `.env` được chuyển sang, không chép đè); giữ bản cũ ở `/opt/nq04.truoc-<ngày-giờ>` (tối đa 2 bản); cập nhật cơ sở dữ liệu; chạy lại dịch vụ và kiểm trang trạng thái.
- Thư mục bản hỏng `<thư mục>.hong-<ngày>-<giờ>` **không tự bị dọn**; người quản trị xóa khi bản đang chạy đã ổn. Bản cũ `<thư mục>.truoc-<ngày>-<giờ>` (giờ Việt Nam) chỉ giữ 2 bản gần nhất: sau mỗi lần cập nhật xong, bản cũ hơn tự được xóa, trừ khi trong đó còn `du-lieu` hoặc `.env`; khi đó máy in `CHÚ Ý: <thư mục> còn dữ liệu hoặc tệp cấu hình nên không xóa. Báo người hỗ trợ.`
- Nếu lỗi giữa chừng, tệp in khối lùi về bản cũ tương ứng với từng bước. Từ bước đổi cơ sở dữ liệu trở đi, **không tự lùi**, phải phục hồi từ bản sao lưu.
- **Chưa thử trên máy Ubuntu thật.** Tệp cài và tệp cập nhật đã kiểm trên máy thử, theo kết quả kiểm toán nội bộ của nhóm làm phần mềm (đợt 7): chạy bằng quyền root trong một vùng tách riêng, với lệnh giả thay cho `systemctl`, `journalctl`, `apt-get`, `ufw`, `iptables`. Vì vậy chưa chạy thật: `apt-get install`; `systemd` (bật, tắt, tự khởi động lại, giới hạn số lần khởi động, các khóa bảo vệ trong tệp dịch vụ; mới qua `systemd-analyze verify`); `journalctl`; `ufw`; `iptables`; máy arm64; đăng nhập SSH thật. Chưa chạy `shellcheck` cho ba tệp lệnh.

### 2.8. Tóm tắt bảo mật và các đánh đổi đang giữ

| Vấn đề | Cách xử lý | Đánh đổi |
|---|---|---|
| Dò mật khẩu | Sai 5 lần khóa tài khoản 15 phút (giữ quy tắc cũ). Thêm giới hạn 100 lần sai mỗi địa chỉ mạng mỗi 15 phút (mặc định); thêm giới hạn 300 lần gọi đăng nhập mỗi địa chỉ mạng mỗi 15 phút (`LOGIN_RATE_LIMIT`, mặc định; không đặt về 0 được) | Thông báo tạm khóa cho biết tên đăng nhập có tồn tại. Tên đăng nhập suy ra được từ tên đơn vị, nên không lộ thêm gì |
| Dội yêu cầu | Giới hạn theo địa chỉ mạng và theo tài khoản | Không chặn được tấn công dội lớn; cần lớp chắn của nhà mạng hoặc CNTT |
| Mã xác nhận hình ảnh | Không có | Không có dịch vụ ngoài; tự làm thì không an toàn hơn |
| Tệp PDF độc hại | Chỉ nhận PDF (kiểm chữ ký tệp), tối đa 20 MB, không hiện công khai, tải về luôn ở dạng tệp đính kèm | **Phần mềm không quét vi-rút.** CNTT nên đặt phần mềm diệt vi-rút quét thư mục tệp PDF |
| Máy tìm kiếm | Header `X-Robots-Tag: noindex`, trang `/robots.txt` chặn, thẻ `meta` noindex trong trang | Chỉ là khuyến nghị; máy tìm kiếm có thể không tuân theo |
| Trang công khai | Chỉ `/api/he-thong/trang-thai` và trang đăng nhập | Trang trạng thái chỉ trả thông tin trang đăng nhập cần |
| Lộ thông tin khi lỗi | Phản hồi lỗi không lộ đường dẫn máy chủ, phiên bản | Đã đo trên máy thử (kiểm toán nội bộ): lỗi 400, 401, 403 và 413 chỉ có mã và câu tiếng Việt; máy chủ hỏng khi khởi động in câu, không in vết ngăn xếp |
| Tải tệp đồng thời | Mỗi tài khoản một lượt tải cùng lúc; cả hệ thống tối đa `TEP_TAI_CUNG_LUC` lượt (mặc định 20). Không gửi thêm dữ liệu 30 giây thì ngắt | Lượt thứ hai của cùng tài khoản nhận 429 |

### 2.9. Khi máy chủ không ra được Internet

Đây là **việc phải bàn, chưa làm**. Tệp cài hiện cần:

- tải Node.js từ nodejs.org (có thể cho phép qua proxy của CNTT);
- tải Caddy từ kho gói Ubuntu;
- tải thư viện từ kho npm (chạy `npm ci`).

Nếu máy không ra được các địa chỉ này, cần một kho gói nội bộ hoặc một gói cài không cần mạng. **Gói cài không cần mạng chưa được làm.** Báo đội kỹ thuật trước khi cài.

### 2.10. Những điều chưa kiểm được

- Máy chủ thật, tên miền thật và chứng chỉ thật.
- Mạng và lớp chuyển tiếp của Văn phòng Tỉnh ủy.
- Tốc độ đường truyền ở xã: chưa kiểm ở đâu cả, cả trên máy thử lẫn máy thật.
- Tấn công dội yêu cầu cỡ lớn: chưa kiểm ở đâu cả, cả trên máy thử lẫn máy thật.
- Nhiều đơn vị đi chung một địa chỉ mạng: đã có test tự động trên máy thử, 192 đơn vị chung một địa chỉ, lần lượt từng đơn vị làm đủ mười lượt gọi khi làm báo cáo quý, tất cả trong một khoảng 5 phút; không lượt nào bị 429. Phép thử này kiểm mức giới hạn theo địa chỉ mạng, gọi thẳng phần mềm, không qua lớp HTTPS. Nhiều người gọi đúng cùng một lúc, và người dùng thật qua Internet: chưa đo.
- Dung lượng danh sách mục của một đơn vị ở mức trần, sau khi nén: đã đo trên máy thử qua Caddy. Với dữ liệu thử dễ nén: 8.088.447 byte, sau gzip 106.443 byte, sau zstd 55.705 byte. Với nội dung ngẫu nhiên, khó nén: 9.023.556 byte còn khoảng 2,0 MB. Chưa đo với dữ liệu thật, chưa đo trên máy chủ thật.
- **Câu về cổng viết cho máy Windows (chưa sửa).** Khi cổng của phần mềm bị chương trình khác chiếm, lệnh phục hồi in `Cổng ... đang có chương trình chạy, có thể là hệ thống này. Đóng cửa sổ chay.bat rồi chạy lại.` Trên máy chủ hiểu là: dừng chương trình đang chiếm cổng, rồi chạy lại lệnh. Kiểm toán đo trên máy thử; chưa thử trên máy Ubuntu thật.

### 2.11. Câu hỏi cần CNTT trả lời

Xem danh sách đầy đủ trong `cau-hoi-gui-bo-phan-cntt.md`.

### 2.12. Dữ liệu mẫu và kiểm sau khi đưa lên

- **Bản chính không chạy lệnh nạp dữ liệu mẫu** (`du-lieu-mau`) và **không đặt `NGAY_GIA_LAP`**. Nếu trang nào còn hiện dòng "Số liệu minh họa.", đó chưa phải bản chính.
- Lệnh `du-lieu-mau` chỉ được chạy ở bản thử. Mã có một câu từ chối khi máy đã có đơn vị thật: `Hệ thống đã có đơn vị thật. Không nạp dữ liệu mẫu vào bản chính. Chỉ nạp ở bản thử.` Câu này không cứu được máy mới cài còn trống: vì vậy chỉ chạy lệnh đó ở bản thử, không chạy trên máy chính.
- **Kiểm xuất tệp:** đăng nhập bằng tài khoản Thẩm định (Phòng 2) hoặc Lãnh đạo, xuất một tệp Excel và một tệp Word. Mở được là đạt. Chưa thử trên máy thật.

### 2.13. Nếu gặp lỗi khi cài

- Lệnh cài đã chạy một phần, và đã có bản phần mềm ở `/opt/nq04`: máy in `Đã có bản phần mềm ở /opt/nq04: giữ nguyên mã, chỉ làm lại phần cấu hình.` Đó không phải lỗi. Muốn đổi bản thì chạy `cap-nhat-may-chu.sh` trong thư mục bản mới, không chạy lại lệnh cài.
- Lỗi về tệp cấu hình, máy chỉ đúng dòng:
  - `LỖI: Dòng <n> (ALLOWED_HOSTS) trong tệp /opt/nq04/.env chưa đúng: chỉ ghi tên miền, nhiều tên thì cách nhau dấu phẩy, không ghi gì thêm trên dòng đó. Sửa tệp rồi chạy lại.`
  - `LỖI: Dòng <n> (PORT) trong tệp /opt/nq04/.env chưa đúng: chỉ ghi số cổng từ 1 đến 65535. Sửa tệp rồi chạy lại.`
  - Sửa bằng `sudo nano /opt/nq04/.env` (tệp thuộc `root`), rồi chạy lại lệnh cài.
- `LỖI: Đang có một lệnh cài đặt, cập nhật hoặc lệnh hằng ngày khác chạy trên máy này. Chờ lệnh đó xong rồi chạy lại. Lượt này chưa đổi gì.` Ba lệnh (cài, cập nhật, lệnh hằng ngày) không chạy chồng nhau. Chờ lệnh kia xong, không mở cửa sổ thứ hai.
- `LỖI: Đã có thư mục <...>. Chưa đổi gì. Chờ một phút rồi chạy lại.` Đợi một phút, chạy lại.
- `Tệp Caddyfile đang có khác bản sắp ghi. Đã giữ bản đang có thành <đường dẫn>.truoc-<ngày-giờ>`: không phải lỗi. Chạy lại bộ cài không làm mất tệp Caddyfile đã sửa tay; bản đang có nằm cạnh, tên có giờ Việt Nam. Mỗi lần chạy lại bộ cài mà `Caddyfile` khác thì có thêm một tệp `Caddyfile.truoc-<ngày giờ>`. Các tệp này không tự dọn; người quản trị xóa bản cũ khi không còn cần.
- `Lần cập nhật trước bị ngắt giữa chừng: dữ liệu đang nằm một phần ở /opt/nq04.moi. Đừng xóa thư mục nào. Chụp màn hình này và gửi người hỗ trợ.` Dừng: không chạy lại lệnh cài, không xóa thư mục nào, gọi người hỗ trợ. Đoạn cho người hỗ trợ kỹ thuật nằm ở Phần 4 của `A-may-chu-thue-mien-phi.md`.
- Đứt phiên SSH giữa lúc cập nhật: đăng nhập lại, xem `sudo systemctl is-active nq04`. Lệnh cập nhật bỏ qua đứt phiên cho tới khi xong. **Đừng bấm Ctrl+C lúc này**: Ctrl+C cắt bước cập nhật cơ sở dữ liệu, khi đó máy in `CHƯA xong` và khối CÁCH LÙI; làm theo đúng khối máy in ra. Nếu phần mềm đang tắt và không có câu báo nào trên màn hình, chạy lại đúng lệnh cập nhật. (Kiểm toán đo trên máy thử; chưa thử trên máy Ubuntu thật.)
- `Không đặt được tên cho thư mục bản hỏng nên không in cách lùi. Bản cũ còn nguyên ở <thư mục bản cũ>. Báo người hỗ trợ.` Không tự làm tay; báo người hỗ trợ.
- Khi đang phục hồi: Ctrl+C lúc **chưa thay gì** (chỗ chọn bản hoặc chỗ gõ `PHUC HOI`) là hủy, lệnh bật lại phần mềm, dữ liệu nguyên. Ctrl+C lúc **đang thay dữ liệu** không cắt được: máy in `Đang phục hồi, không dừng được. Chờ cho xong.`, rồi phục hồi xong và bật lại. Đứt phiên SSH: lệnh vẫn chạy tới xong.
- Lệnh dừng mạnh (TERM) đúng lúc đang thay dữ liệu: máy in `Lệnh phục hồi vẫn đang chạy. Chờ nó xong, đừng tắt máy ...` và chờ tiến trình phục hồi chạy tới xong. Sau đó lệnh vẫn in nhánh `Phục hồi bị cắt hoặc hỏng sau khi đã bắt đầu thay dữ liệu nên phần mềm ĐANG TẮT. Đừng bật.` và thoát với mã 143. Không bật bằng tay; chạy lại lệnh phục hồi theo gạch dưới.
- Phục hồi bị cắt hoặc hỏng sau khi đã bắt đầu thay dữ liệu: máy in `Phục hồi bị cắt hoặc hỏng sau khi đã bắt đầu thay dữ liệu nên phần mềm ĐANG TẮT. Đừng bật.`, rồi `KHÔNG chạy cài đặt...`, `Cách xử lý: chạy lại lệnh  sudo bash /opt/nq04/scripts/may-chu/lenh.sh phuc-hoi  rồi chọn lại bản sao lưu. Máy báo phần mềm đang tắt thì bật bằng: sudo systemctl start nq04` và `Vẫn không được thì chụp màn hình này và gửi người hỗ trợ.` Không bật bằng tay; làm theo thứ tự dưới đây.
- **Phục hồi đã xong nhưng phần mềm không lên**: máy in `Phục hồi đã xong nhưng phần mềm CHƯA chạy lại.`, rồi `Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50`, `KHÔNG chạy cài đặt và KHÔNG cần phục hồi lại.` và `Chụp màn hình này và kết quả của lệnh xem lý do, rồi gửi người hỗ trợ.` Gõ lệnh xem lý do và gửi kết quả. Không chạy phục hồi lại. Kiểm toán đo được một nguyên nhân: cổng của phần mềm bị chương trình khác chiếm (xem mục 2.10).
- **Chưa thay dữ liệu nào nhưng phần mềm không lên** (đã hủy, hoặc gõ sai cụm từ; dữ liệu còn nguyên): máy in `Chưa thay dữ liệu nào nhưng phần mềm CHƯA chạy lại.`, rồi ba dòng như trường hợp trên. Làm như trường hợp trên: không phục hồi lại. Máy không in dòng cách xử lý, để không đè dữ liệu đang tốt bằng bản cũ hơn.
- **Chưa thay dữ liệu nào và máy chưa có tệp cơ sở dữ liệu** (lượt trước bị cắt, lượt này lại thôi giữa chừng): máy in `Chưa thay dữ liệu nào, nhưng máy chưa có tệp cơ sở dữ liệu nên phần mềm không chạy được.`, rồi `KHÔNG chạy cài đặt...`, `Cách xử lý: chạy lại lệnh...` và `Vẫn không được thì chụp màn hình này và gửi người hỗ trợ.` Chạy lại lệnh phục hồi. Cụm này in cả khi phần mềm đang tắt từ trước, thay cho câu "Bật bằng".
- **Đường dẫn dấu hoặc thư mục dữ liệu không dùng được** (trước khi tắt phần mềm): máy in `LỖI: /opt/nq04/du-lieu/.phuc-hoi-chua-thay đang có sẵn mà không phải tệp thường nên chưa phục hồi được. Chưa đổi gì, chưa tắt phần mềm. Chụp màn hình này và gửi người hỗ trợ.` hoặc `LỖI: Không ghi được vào /opt/nq04/du-lieu nên chưa phục hồi được. Chưa đổi gì, chưa tắt phần mềm. Chụp màn hình này và gửi người hỗ trợ.` Không tự xóa tệp nào; gọi người hỗ trợ.
- **Có một lượt phục hồi đang dở**: máy in `Có một lượt phục hồi đang dở: chưa có tệp cơ sở dữ liệu, nhưng thư mục dữ liệu còn tệp của lượt phục hồi đó.`, `ĐỪNG cài đặt lại (sẽ ra hệ thống trống) và đừng xóa tệp nào. Dữ liệu cũ vẫn ở thư mục du-lieu, tên có đuôi truoc-phuc-hoi-<giờ>.`, `Cách xử lý: chạy lại lệnh phục hồi rồi chọn lại bản sao lưu. Windows: phuc-hoi.bat. Máy chủ: sudo bash /opt/nq04/scripts/may-chu/lenh.sh phuc-hoi (xong mà máy báo phần mềm đang tắt thì: sudo systemctl start nq04).` và `Vẫn không được thì chụp màn hình này và gửi người hỗ trợ.` Lệnh cài, lệnh sao lưu (`sao-luu`), khi khởi động và các lệnh cài đặt phụ đều từ chối và in các câu này. Lệnh cập nhật từ chối ở bước sao lưu, trước khi đổi mã: in các câu này, rồi `LỖI ở bước: Sao lưu dữ liệu. Cập nhật CHƯA xong.` và `Chưa thay mã, chưa đổi dữ liệu.`. Thư mục mã không đổi, không in khối CÁCH LÙI. Nếu dòng sau là `Phần mềm đang tắt từ trước lượt cập nhật này. Bật bằng: sudo systemctl start nq04`, đừng bật theo dòng đó lúc này: bật cũng không lên. Làm theo bốn dòng phía trên, tức là chạy lại lệnh phục hồi. Thứ tự làm: (1) không cài đặt lại, không xóa tệp nào; (2) chạy lại lệnh phục hồi, chọn lại đúng bản sao lưu, gõ cụm từ; (3) trên máy chủ, nếu máy báo phần mềm đang tắt thì bật bằng `sudo systemctl start nq04`; (4) vẫn không được thì chụp màn hình và gọi người hỗ trợ.
- Dịch vụ trên máy chủ đặt tối đa 10 lần khởi động trong 300 giây. Nếu `sudo systemctl start nq04` bị từ chối sau nhiều lần hỏng liên tiếp, gỡ bằng `sudo systemctl reset-failed nq04` rồi bật lại, hoặc chờ 5 phút (theo tài liệu systemd; chưa đo trên máy Ubuntu thật).
- `CHÚ Ý: chưa đọc được trạng thái tường lửa của máy nên chưa mở cổng nào. Tự kiểm cổng 80 và 443 đã mở chưa.` Khi đó mở cổng 80 và 443 ở cả hai nơi (trang quản lý của nhà cung cấp và tường lửa trong máy) và kiểm lại.
- Lỗi khác: máy in `LỖI ở bước: <tên bước>. Cài đặt CHƯA xong.` Chụp màn hình, gửi người hỗ trợ.

(Các câu trên lấy từ tệp cài trong kho; chưa thử trên máy Ubuntu thật.)

---

*Hướng dẫn này chưa được thử trên máy chủ thật của Văn phòng Tỉnh ủy, và chưa có ý kiến của bộ phận công nghệ thông tin.*
