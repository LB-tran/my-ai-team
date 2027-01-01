# Nguồn và trạng thái kiểm chứng

**Viết ngày 30/12/2026, đối chiếu lại ngày 31/12/2026, sửa ngày 01/01/2027.** Bảng này ghi mọi điều các bản hướng dẫn nói về nhà cung cấp bên ngoài, kèm trang đã đọc, ngày đọc và kết quả đối chiếu.

> Giá, hạn mức miễn phí và giao diện trang của nhà cung cấp có thể đã đổi; xem lại trên trang của họ trước khi làm.

## Tình trạng đối chiếu (ngày 31/12/2026; có lần sửa ngày 01/01/2027)

- Đã đọc trực tiếp các trang chính thức sau (tải về thư mục tạm, đọc như dữ liệu, không làm theo chỉ dẫn nào trong trang):
  - Oracle: `https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm`, `https://docs.oracle.com/en-us/iaas/Content/FreeTier/resourceref.htm`, `https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier.htm`
  - Tailscale: `https://tailscale.com/docs/features/tailscale-funnel`, `https://tailscale.com/docs/reference/tailscale-cli/funnel`, `https://tailscale.com/docs/how-to/set-up-https-certificates`, `https://tailscale.com/docs/how-to/run-unattended`
  - DuckDNS: `https://www.duckdns.org/about.jsp`
  - Microsoft: `https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_install_firstuse`
- Đọc lại ngày 01/01/2027: `https://tailscale.com/docs/how-to/set-up-https-certificates` (trang về chứng chỉ HTTPS; các dòng mới của mục Tailscale Funnel ghi trang này).
- Đọc trực tiếp ngày 01/01/2027 (trang Microsoft, learn.microsoft.com): `about_Operators` và `about_Prompts` của PowerShell, phục vụ việc chọn Command Prompt trong hướng dẫn cách B.
- Mã nguồn công khai, chỉ đọc mã, chưa chạy: `https://raw.githubusercontent.com/tailscale/tailscale/main/ipn/ipnlocal/serve.go` (nhánh chính, tải ngày 01/01/2027, 75.448 byte). Xem dòng mới của mục Tailscale Funnel.
- Mã nguồn công khai, chỉ đọc mã, chưa chạy: `https://raw.githubusercontent.com/tailscale/tailscale/main/cmd/tailscale/cli/cert.go` (nhánh chính, tải ngày 01/01/2027, 7.209 byte).
- Mã nguồn công khai thư viện chuẩn Go, chỉ đọc mã, chưa chạy: `https://raw.githubusercontent.com/golang/go/master/src/net/http/httputil/reverseproxy.go` (nhánh chính, tải ngày 01/01/2027, 31.937 byte).
- `www.oracle.com` từ chối máy tự động (403 của chính trang đó), nên không đọc được. Các trang khác chưa mở và không dò thêm.
- Kết quả đối chiếu của từng dòng ghi ở cột "Kết quả":
  - **Khớp**: trang chính thức nói đúng điều đã viết.
  - **Đã sửa**: trang chính thức nói khác; ghi rõ trước và nay.
  - **Giữ dấu**: trang không nói, hoặc không đối chiếu được. Lý do ghi kèm.
- Mọi điều còn dấu "chưa xác minh" trong hướng dẫn đều có dòng ở bảng này.

Ngày đọc: 31/12/2026.

---

## Oracle Cloud (Cách A)

| Điều đã viết | Trang đã đọc | Ngày đọc | Kết quả |
|---|---|---|---|
| Kiểu máy `VM.Standard.E2.1.Micro` miễn phí, tối đa 2 máy, 1/8 OCPU, 1 GB bộ nhớ, có CPU AMD | `freetier_topic-Always_Free_Resources.htm` | 31/12/2026 | **Khớp.** Trang ghi tối đa hai máy, 1/8 OCPU với khả năng dùng thêm CPU, 1 GB, đường truyền internet tới 50 Mbps. Hướng dẫn không ghi con số băng thông. |
| Kiểu máy Arm `VM.Standard.A1.Flex`: hạn mức mỗi tháng | `freetier_topic-Always_Free_Resources.htm` | 31/12/2026 | **Đã sửa.** Trước ghi 3.000 giờ OCPU và 18.000 giờ GB (tóm tắt tìm kiếm). Nay trang ghi 1.500 giờ OCPU và 9.000 giờ GB mỗi tháng, tương đương 2 OCPU và 12 GB bộ nhớ. Hướng dẫn không dùng máy Arm, chỉ nhắc. |
| Có ảnh Ubuntu trong danh mục miễn phí | `freetier_topic-Always_Free_Resources.htm` | 31/12/2026 | Trang ghi "Ubuntu" trong danh sách ảnh miễn phí của cả hai kiểu máy, **không ghi phiên bản**. **Giữ dấu** cho phiên bản 24.04: trang không nêu phiên bản. |
| Để tạo tài khoản thường cần số điện thoại và thẻ tín dụng; thẻ không bị trừ tiền nếu không nâng cấp | `freetier.htm` (mục Start for Free) | 31/12/2026 | **Khớp.** Trang ghi "most users need a mobile phone number and a credit card" và "Your credit card will not be charged unless you upgrade your account". |
| Thẻ tiền tạm giữ (ủy quyền thẻ) khi xác minh | `freetier.htm` nhắc "credit card authorizations" nhưng không nói chi tiết | 31/12/2026 | **Giữ dấu.** Trang chỉ nhắc đến ủy quyền thẻ và dẫn sang trang nâng cấp; chi tiết không đối chiếu được. |
| Loại thẻ Visa hoặc Mastercard, "thẻ quốc tế" | Không có trong trang | 31/12/2026 | **Giữ dấu.** Trang không nêu loại thẻ. |
| Đăng ký báo lỗi sau khi nhập thẻ: thẻ tín dụng và thẻ ghi nợ dùng được như thẻ tín dụng; không nhận thẻ ghi nợ cần mã PIN, thẻ ảo, thẻ dùng một lần, thẻ trả trước; có thể có khoản tạm giữ để kiểm thẻ; mỗi người một tài khoản | Chưa đọc trang nào; nguồn là bản tóm tắt kết quả tìm kiếm, tra cứu ngày 01/01/2027 | 01/01/2027 | **Chưa xác minh.** Chưa ai đọc trực tiếp trang chính thức của Oracle. |
| Chọn vùng chính cẩn thận; máy miễn phí chỉ tạo trong vùng chính | `freetier.htm`, `freetier_topic-Always_Free_Resources.htm` | 31/12/2026 | **Khớp** phần "chọn cẩn thận" và "tạo trong vùng chính". |
| Nút đăng ký trên màn hình Oracle (tên nút; hướng dẫn ghi "Start for Free" là mục trên trang) | `freetier.htm` ghi mục "Start for Free" | 31/12/2026 | **Chưa xác minh** tên nút: trang chỉ có tiêu đề mục, không nêu tên nút trên màn hình. |
| Vùng chính không đổi được sau khi đăng ký | Không có trong trang | 31/12/2026 | **Giữ dấu.** Trang khuyên chọn cẩn thận nhưng không nói có đổi được hay không. |
| Máy có thể bị thu hồi khi nhàn rỗi: 7 ngày, CPU (phần trăm 95), mạng và bộ nhớ (máy Arm) đều dưới 20% | `freetier_topic-Always_Free_Resources.htm` | 31/12/2026 | **Đã sửa.** Trước ghi "xét 7 ngày, CPU phần trăm 95 dưới 20%" và có mâu thuẫn 10% (bài cộng đồng). Nay trang chính thức ghi 20% cho cả CPU, mạng và bộ nhớ (riêng bộ nhớ chỉ áp dụng máy Arm). Mâu thuẫn 10% không còn. |
| Cảnh báo trước khi dừng máy nhàn rỗi qua thư điện tử | Không có trong trang | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |
| Có cách chính thức để không bị thu hồi | Không có trong trang | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |
| Thiếu chỗ khi tạo máy: lỗi "out of host capacity" nghĩa là tạm thời thiếu kiểu máy miễn phí ở vùng chính; thử lại sau, hoặc thử availability domain khác | `freetier_topic-Always_Free_Resources.htm` | 31/12/2026 | **Đã sửa.** Trước ghi "thử lại sau hoặc đổi vùng". Nay trang ghi thử ở availability domain khác hoặc đợi. Vùng chính không đổi được vẫn là điều chưa đối chiếu. |
| Trang hiển thị nhãn "Always Free-eligible" trong bảng điều khiển | `freetier.htm`, `freetier_topic-Always_Free_Resources.htm` | 31/12/2026 | **Khớp.** Trang ghi các tài nguyên miễn phí hiển thị nhãn này trong console. |
| Tên nút và đường dẫn menu trong bảng điều khiển (Compute, Instances, Change image, Change shape, Add Ingress Rules, Security List, Stop, Terminate, Generate a key pair...) | Trang tài liệu không mô tả giao diện console; `www.oracle.com` từ chối máy tự động | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. Cần soát trên giao diện thật. |
| Gán địa chỉ IP công cộng (Assign a public IPv4 address) khi tạo máy | Trang nói không bắt buộc gán IP công cộng cho mọi máy; tên mục không có trong trang | 31/12/2026 | **Giữ dấu** cho tên mục. Việc có thể không gán IP công cộng là khớp. |
| Mở cổng 80 và 443 ở Security List của mạng ảo và tường lửa trong máy Ubuntu | Không có trong trang | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |
| Tên đăng nhập `ubuntu` là mặc định của ảnh Ubuntu trên Oracle | Không có trong trang | 31/12/2026 | **Chưa xác minh.** Trang không nêu tên đăng nhập mặc định. |
| Trạng thái máy chuyển sang "Running" sau vài phút khi tạo máy | Không có trong trang | 31/12/2026 | **Chưa xác minh.** Trang không nêu thời gian tạo máy. |
| Hỏi mật khẩu của tài khoản `ubuntu` khi chạy lệnh có `sudo` trên ảnh Oracle | Không có trong trang | 31/12/2026 | **Chưa xác minh.** Trang không mô tả việc hỏi mật khẩu sudo. |

## DuckDNS (Cách A)

| Điều đã viết | Trang đã đọc | Ngày đọc | Kết quả |
|---|---|---|---|
| DuckDNS là dịch vụ miễn phí, trỏ tên miền con của `duckdns.org` tới một IP tùy chọn | `https://www.duckdns.org/about.jsp` | 31/12/2026 | **Khớp.** Trang ghi "Duck DNS is a free service which will point a DNS (sub domains of duckdns.org) to an IP of your choice". |
| Vào trang duckdns.org | `about.jsp` | 31/12/2026 | **Khớp**: đây là địa chỉ trang chính thức của dịch vụ. |
| Đăng nhập bằng tài khoản bên thứ ba (không nêu tên cụ thể) | Trang giới thiệu không mô tả; các trang khác không dò | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |
| Ô "sub domain", ô "current ip" và nút "update ip" | Không có trong trang giới thiệu | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |
| Tự cập nhật IP khi máy đổi địa chỉ | Không có trong trang giới thiệu | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |
| Tên miền DuckDNS dùng được để Caddy xin chứng chỉ HTTPS | Không có trong trang giới thiệu | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |

## Tailscale Funnel (Cách B)

| Điều đã viết | Trang đã đọc | Ngày đọc | Kết quả |
|---|---|---|---|
| Funnel cần MagicDNS, HTTPS (chứng chỉ hợp lệ) và thuộc tính `funnel` trong chính sách | `tailscale-funnel` | 31/12/2026 | **Khớp.** Trang ghi đúng ba điều kiện này. |
| Bật HTTPS: dưới "HTTPS Certificates" chọn "Enable HTTPS"; bật MagicDNS nếu chưa bật | `set-up-https-certificates` | 31/12/2026 | **Khớp** tên tính năng và tên nút. Vị trí "mục DNS" trên giao diện không có trong trang: **giữ dấu** cho vị trí đó. |
| Thêm Funnel vào chính sách bằng "Add Funnel to policy" trong "Access controls" | `tailscale-funnel` | 31/12/2026 | **Khớp**: mục Funnel trong Access controls, nút "Add Funnel to policy". |
| Đoạn `nodeAttrs` với `target` là `autogroup:member` và `attr` là `funnel` | `tailscale-funnel` | 31/12/2026 | **Khớp.** |
| Tên máy và tên tailnet có thể lộ: chứng chỉ được ghi lên sổ công khai (Certificate Transparency), không bật nếu tên máy có thông tin nhạy cảm | `set-up-https-certificates` | 31/12/2026 | **Khớp.** Trang ghi tên máy và tên DNS của tailnet được công bố. |
| Địa chỉ dạng `tên-máy.tailNNNN.ts.net`; Funnel chỉ dùng được tên thuộc tên miền của tailnet | `tailscale-funnel`, `set-up-https-certificates` | 31/12/2026 | **Khớp** về dạng `.ts.net`. |
| Cổng Funnel: 443, 8443, 10000 | `tailscale-funnel` | 31/12/2026 | **Khớp.** Trước là nguồn thứ cấp; nay đã đọc trên trang chính thức. |
| Cú pháp `tailscale funnel [flags] <target>`, ví dụ `tailscale funnel 3000`; cờ `--bg` chạy nền | `funnel` (CLI) | 31/12/2026 | **Khớp.** Trước ghi "chưa xác minh là lệnh hiện hành". |
| Xem trạng thái: `tailscale funnel status` | `funnel` (CLI) | 31/12/2026 | **Khớp.** |
| Tắt: thêm `off` vào lệnh đã bật, giữ các cờ gốc (đích có thể bỏ); xóa toàn bộ: `tailscale funnel reset` | `funnel` (CLI) | 31/12/2026 | **Khớp.** Trước ghi "chưa xác minh cú pháp". |
| Sau khi khởi động lại: Funnel có `--bg` tự tiếp tục chia sẻ; không có `--bg` thì phải chạy lại tay | `funnel` (CLI), mục "Effects of rebooting" | 31/12/2026 | **Khớp.** Trước ghi "chưa xác minh là có được giữ không". |
| Tailscale trên Windows tự chạy khi đăng nhập | Không có trong các trang đã đọc | 31/12/2026 | **Chưa xác minh.** Trang không nêu hành vi khởi động của ứng dụng Windows. |
| Tên mục tắt chế độ ngủ của máy Windows (để máy không ngủ khi thử) | Không có trong các trang đã đọc (trang Microsoft chỉ về OpenSSH) | 31/12/2026 | **Chưa xác minh.** Không đối chiếu được. |
| Lần đầu bật Funnel: lệnh mở trang web hỏi xác nhận; xác nhận thì tự tạo chứng chỉ và thêm thuộc tính `funnel` | `tailscale-funnel` | 31/12/2026 | **Khớp.** Trước không có trong hướng dẫn; nay đã thêm vào Phần 4.3 của cách B. |
| Giới hạn băng thông | `tailscale-funnel` | 31/12/2026 | **Khớp** một phần: trang ghi "non-configurable bandwidth limits" và không nêu con số. Hướng dẫn không ghi con số nào. |
| Funnel có gửi kèm `X-Forwarded-For`, `X-Forwarded-Proto` cho phần mềm phía sau; địa chỉ người dùng thật có giữ không | `tailscale-funnel` | 31/12/2026 | **Giữ dấu.** Trang mô tả relay tạo TCP proxy, máy kết thúc TLS rồi chuyển yêu cầu đã giải mã tới dịch vụ cục bộ, và địa chỉ IP của máy không bị lộ. Trang **không nói về header** nào được thêm. Phải thử trước khi dùng. |
| Tên máy gửi vào phần mềm; `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host` do lớp chuyển tiếp đặt; địa chỉ nguồn của Funnel | `serve.go` (mã nguồn công khai, nhánh chính, 75.448 byte) và `reverseproxy.go` của thư viện chuẩn Go (31.937 byte); chỉ đọc mã | 01/01/2027 | **Đọc mã, chưa chạy.** Tên máy: `r.Out.Host = r.In.Host`, tức tên người dùng gõ, khớp `ALLOWED_HOSTS`. `X-Forwarded-Host` và `X-Forwarded-Proto` được đặt vô điều kiện. `X-Forwarded-For` được đặt bằng địa chỉ nguồn và ghi đè giá trị người gửi, nhưng lệnh đặt nằm trong nhánh có ngữ cảnh serve; đường tới được lớp chuyển tiếp luôn có ngữ cảnh đó. Thư viện chuẩn Go xóa `Forwarded`, `X-Forwarded-For`, `X-Forwarded-Host`, `X-Forwarded-Proto` của người gửi trước khi hàm viết lại chạy (`reverseproxy.go` dòng 523 đến 530). Người đọc chỉ xét nhánh chính của Go; không biết bản Go dùng để dựng Tailscale. Địa chỉ nguồn của Funnel lấy từ tiêu đề `Tailscale-Ingress-Src`; tệp không cho biết lớp Funnel điền tiêu đề đó thế nào. Bản cài trên Windows có thể khác nhánh chính. Vẫn phải thử ở Phần 7 bước 4 của cách B. |
| Mở trang DNS của trang quản lý, bật MagicDNS, bấm Enable HTTPS trong HTTPS Certificates | `set-up-https-certificates` (đọc lại) | 01/01/2027 | **Khớp.** Trang ghi đúng các bước này và gọi trang là "DNS page of the admin console". |
| Tên máy và tên mạng được công bố trên sổ công khai; có thể sửa tên máy trước khi lấy chứng chỉ; tên mạng không đổi được, trừ giữa tên mặc định và tên ngẫu nhiên | `set-up-https-certificates` (đọc lại) | 01/01/2027 | **Khớp.** Trang ghi "You can edit your machine name before obtaining a certificate" và không cho đổi tên mạng, trừ giữa tên mặc định và tên ngẫu nhiên. |
| Tên mạng (tailnet DNS name) có dạng `tailNNNN.ts.net` và `tailnet-NNNN.ts.net` hoặc tên ngẫu nhiên; vị trí hiện tên mạng trên trang quản lý | `set-up-https-certificates` (đọc lại) | 01/01/2027 | **Dạng tên khớp.** **Chưa xác minh** vị trí trên giao diện: trang không nêu. |
| Cách đổi tên máy trên giao diện | `set-up-https-certificates` (đọc lại) | 01/01/2027 | **Chưa xác minh.** Trang cho phép sửa tên máy trước khi lấy chứng chỉ, nhưng không nêu mục nào của giao diện. |
| Lệnh `tailscale cert` không kèm tên in dòng gợi ý: `For domain, use "<tên>".` khi tài khoản đã bật HTTPS và có đúng một tên; dòng khác khi chưa chạy, chưa bật HTTPS hoặc có nhiều tên | `cmd/tailscale/cli/cert.go` của `tailscale/tailscale` (nhánh chính, 7.209 byte; chỉ đọc mã) | 01/01/2027 | **Đọc mã, chưa chạy.** Hàm `runCert`, nhánh không có tham số, in dòng Usage rồi gợi ý theo trạng thái. Trên máy Windows chưa kiểm. |
| Gói miễn phí dùng được Funnel không | `tailscale-funnel`, dòng ghi "Tailscale Funnel is available for all plans." | 31/12/2026 | **Khớp.** Funnel dùng được cho mọi gói; giá và hạn mức của gói có thể đổi, xem lại trên trang. |
| Danh sách tài khoản dùng để đăng nhập Tailscale (thư điện tử, tài khoản khác) | Trang đăng ký không liệt kê | 31/12/2026 | **Chưa xác minh.** Trang không liệt kê các cách đăng nhập. |
| Nút "Save" khi lưu chính sách Funnel | Trang chính sách không có trong các trang đã đọc | 31/12/2026 | **Chưa xác minh.** Trang Funnel chỉ ghi bước thêm vào chính sách, không nêu tên nút lưu. |
| Tên tệp bộ cài Windows (đuôi `.exe`) tải từ trang Tailscale | Không có trong các trang đã đọc | 31/12/2026 | **Chưa xác minh.** Trang không nêu tên tệp bộ cài. |
| Chạy lệnh Funnel bằng Command Prompt trên Windows, không cần quyền quản trị | Trang CLI ghi việc chuyển tiếp cổng không cần root, và trên Linux và macOS phải dùng `sudo` khi cần. Không nêu cách làm trên Windows | 31/12/2026 | **Chưa xác minh** trên Windows. Trang không nêu Windows. |
| Lệnh của cách B gõ trong Command Prompt, không trong PowerShell: lệnh bắt đầu bằng đường dẫn trong dấu nháy kép; PowerShell không chạy đường dẫn như vậy nếu không có toán tử `&`; dòng nhắc của PowerShell có chữ `PS` ở đầu | `about_Operators` (mục Call operator &) và `about_Prompts`, learn.microsoft.com (đọc 01/01/2027) | 01/01/2027 | **Khớp trang; chưa chạy.** Trang về toán tử nói về tệp kịch bản; áp dụng cho tệp `.exe` là suy luận. Chưa thử trên Windows thật. Cách mở Command Prompt từng bước (nút Start, gõ `cmd`) chưa đọc trang chính thức. |
| Đường dẫn `C:\Program Files\Tailscale\tailscale.exe` | Trang CLI chỉ mô tả lệnh, không nêu đường dẫn Windows | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |

## Windows (Cách A và B)

| Điều đã viết | Trang đã đọc | Ngày đọc | Kết quả |
|---|---|---|---|
| Áp dụng cho Windows 10 và 11; OpenSSH Client là tính năng tùy chọn | `openssh_install_firstuse` | 31/12/2026 | **Khớp.** Trang ghi áp dụng cho Windows 10 và Windows 11. |
| Cài qua "Optional features", chọn "Add an optional feature", tìm OpenSSH Client, bấm Install | `openssh_install_firstuse` | 31/12/2026 | **Khớp.** |
| Lệnh `Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0` (PowerShell có quyền quản trị) | `openssh_install_firstuse` | 31/12/2026 | **Khớp** về lệnh. Chưa chạy trên máy Windows thật. |
| `ssh.exe` và `scp.exe` nằm trong `C:\Windows\System32\OpenSSH\` | `openssh_install_firstuse` không nêu đường dẫn | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |
| Lệnh `icacls` để sửa quyền tệp khóa | Không có trong trang | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |

## Caddy (dùng cho Cách A và cách C)

| Điều đã viết | Trang đã đọc | Ngày đọc | Kết quả |
|---|---|---|---|
| Caddy tự lấy chứng chỉ HTTPS (automatic HTTPS) | Trang chính thức của Caddy chưa mở | 31/12/2026 | **Giữ dấu.** Không đối chiếu được. |
| Gói `caddy` có trong kho Ubuntu 24.04, phiên bản 2.6.2 | Thiết kế đợt 7, mục 22.4 (đội kỹ thuật tự thử tải gói) | 31/12/2026 | **Giữ dấu** theo thiết kế. Trang chính thức của Caddy chưa đối chiếu. |
| Caddy 2.6.2 ghi đúng địa chỉ nguồn trong nhật ký; `X-Forwarded-For` do người ngoài gửi bị bỏ qua | Thử trong máy thử của đợt 7 (backend), không phải trang chính thức | 30/12/2026 | Đã thử trong máy thử với Caddy 2.6.2. Trên máy chủ thật vẫn kiểm lại bằng điện thoại (cột Địa chỉ mạng). |

---

## Những điều cần soát trước khi phát hành

1. Dòng "Giữ dấu" của Oracle (giao diện console, ảnh Ubuntu 24.04, loại thẻ, vùng chính có đổi được không) cần soát trên giao diện thật khi có quyền truy cập.
2. Với Funnel: thử thật để biết header và địa chỉ mạng gửi đến phần mềm, trước khi viết "Địa chỉ mạng được ghi đúng" ở cách B.
3. Với Caddy: kiểm trang chính thức khi mở được.
4. Ghi ngày mở trang và tên người kiểm vào cột "Ngày đọc" khi đổi trạng thái.
