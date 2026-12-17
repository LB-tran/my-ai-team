# Chạy thử hệ thống bằng Docker trên GitHub Codespaces

Tài liệu này hướng dẫn bạn chạy thử toàn bộ hệ thống báo cáo bằng Docker trên máy chủ ảo của GitHub (gọi là **Codespace**), trước khi triển khai thật. Bạn không cần cài gì lên máy cá nhân; chỉ cần trình duyệt và một tài khoản GitHub.

> **Chỉ dùng dữ liệu mẫu.** Đây là bản thử. Không nhập số liệu thật, không dùng tài khoản hay mật khẩu của bản thử cho hệ thống thật.

> Script và gói Docker đã được chạy thật trong môi trường phát triển, ở cả chế độ localhost và chế độ giả lập Codespaces. Chưa chạy trên Codespaces thật; xem mục 11.

## 0. Trước khi bắt đầu

- Có tài khoản GitHub và quyền truy cập kho mã của dự án.
- Dùng trình duyệt máy tính (Chrome, Edge, Firefox, Safari đều được).
- Thời gian lần chạy đầu tiên là ước lượng: trong môi trường phát triển, build image lần đầu mất khoảng 2 phút. Máy Codespaces 2 lõi có thể lâu hơn, nên chuẩn bị thêm thời gian và đừng tắt Terminal khi đang chạy.

## 1. Tạo Codespace

1. Mở trang kho mã của dự án trên GitHub.
2. Bấm nút **Code** (màu xanh).
3. Chuyển sang tab **Codespaces**.
4. Bấm **Create codespace on main** (tạo trên nhánh `main`).
   - Nếu muốn dùng nhánh khác, hãy chọn nhánh trong ô **Branch** của hộp thoại trước khi tạo.
5. Đợi trình soạn thảo hiện ra trong trình duyệt (thường mất một đến hai phút).

## 2. Mở Terminal và chạy script

1. Trong cửa sổ Codespace, mở **Terminal** (menu **Terminal** > **New Terminal**, hoặc phím tắt `` Ctrl+` ``).
2. Gõ đúng lệnh sau rồi nhấn Enter:

   ```bash
   bash scripts/thu-nghiem-docker.sh
   ```

3. Script tự chạy qua năm bước, mỗi bước có số thứ tự:
   - `[1/5]` kiểm tra Docker;
   - `[2/5]` tạo tệp cấu hình `.env` với mật khẩu ngẫu nhiên;
   - `[3/5]` dựng image và khởi động dịch vụ. **Lần đầu mất vài phút**, bạn sẽ thấy nhiều dòng chữ chạy liên tục. Đây là bình thường;
   - `[4/5]` chờ ứng dụng sẵn sàng;
   - `[5/5]` nạp dữ liệu mẫu ban đầu.
4. Khi thấy dòng **BẢN THỬ ĐÃ SẴN SÀNG** là xong.

**Lần chạy đầu tiên** script hiện tên đăng nhập và mật khẩu quản trị, cùng mật khẩu tài khoản mẫu, **một lần duy nhất** trên Terminal. Hãy ghi lại ngay, chỉ ghi ở nơi riêng tư. Các lần chạy sau không hiện lại mật khẩu; xem bằng lệnh ở mục 4. (Nếu không thấy mật khẩu trên Terminal, dùng lệnh ở mục 4 để xem trong `.env`.)

Nếu bạn chạy lại script (ví dụ sau khi đóng Terminal), script vẫn an toàn: nó **giữ nguyên `.env` cũ** và không xóa dữ liệu thử.

## 3. Mở ứng dụng

1. Mở tab **Ports** (Cổng) ở khung dưới của Codespace, cạnh tab Terminal.
2. Tìm dòng có số cổng **3000**. Nếu không thấy, xem mục [Không thấy cổng 3000](#không-thấy-cổng-3000) ở mục 9.
3. Bấm biểu tượng quả địa cầu ở dòng đó, hoặc bấm vào cột **Forwarded Address** (địa chỉ chuyển tiếp).
4. Trình duyệt mở trang đăng nhập. Địa chỉ có dạng:

   ```text
   https://<tên-codespace>-3000.<miền-chuyển-tiếp>
   ```

   Địa chỉ này là phần đầu của `APP_ORIGIN` trong tệp `.env`.

**Vì sao `APP_ORIGIN` có ba địa chỉ?** Ứng dụng kiểm tra nguồn gốc của mỗi yêu cầu đăng nhập và thao tác ghi dữ liệu. Một số báo cáo công khai cho biết lớp chuyển tiếp của Codespaces có thể đổi địa chỉ trong yêu cầu thành `localhost`, khi đó ứng dụng không nhận ra địa chỉ thật và từ chối đăng nhập. GitHub không có tài liệu chính thức về việc này, nên bản thử chấp nhận cả ba khả năng: địa chỉ `https` chuyển tiếp (đứng đầu, là địa chỉ bạn mở), `https://localhost:<cổng>` và `http://localhost:<cổng>`. Triển khai thật chỉ dùng một địa chỉ.

## 4. Đăng nhập lần đầu

Có hai loại tài khoản:

| Tài khoản | Tên đăng nhập | Mật khẩu | Ghi chú |
|---|---|---|---|
| Quản trị viên | `quantri` | Biến `SEED_ADMIN_PASSWORD` trong `.env` | **Bắt buộc đổi mật khẩu** ở lần đầu |
| Tài khoản mẫu | `chuyenvien`, `lanhdao`, và tên đăng nhập của từng đơn vị (mã đơn vị viết thường, ví dụ `so_y_te`) | Biến `SEED_DEMO_PASSWORD` trong `.env` (dùng chung) | Không bắt buộc đổi mật khẩu |

Khi cần xem lại mật khẩu (script không hiện lại sau lần chạy đầu), chạy lệnh sau; lệnh chỉ in đúng hai dòng cần thiết:

```bash
grep -E '^SEED_(ADMIN|DEMO)_PASSWORD=' .env
```

Lần đầu đăng nhập bằng `quantri`, hệ thống yêu cầu đặt mật khẩu mới. Mật khẩu mới phải có từ 12 ký tự trở lên, gồm chữ hoa, chữ thường, chữ số, ký tự đặc biệt và không chứa tên đăng nhập.

Bạn cũng có thể mở tệp `.env` trong trình soạn thảo để xem. Tệp này chỉ nằm trong Codespace của bạn; không sao chép nội dung của nó vào email, tin nhắn hay kho mã.

## 5. Gợi ý các việc nên thử

Đăng nhập lần lượt bằng từng vai trò để xem quy trình. Chi tiết từng chức năng ở [docs/HUONG_DAN_SU_DUNG.md](HUONG_DAN_SU_DUNG.md).

- **Cán bộ đơn vị** (đăng nhập bằng `so_y_te` hoặc một mã đơn vị khác): xem việc cần làm, nhập số liệu, lưu nháp, gửi báo cáo (mục 2 của hướng dẫn sử dụng).
- **Chuyên viên tổng hợp** (`chuyenvien`): xem tiến độ, duyệt hoặc trả lại báo cáo, tổng hợp số liệu (mục 3).
- **Lãnh đạo Ban** (`lanhdao`): xem số liệu tổng hợp và báo cáo (mục 4).
- **Quản trị viên** (`quantri`): xem danh mục đơn vị, tài khoản và nhật ký hệ thống (mục 5).

Thử theo một vòng đầy đủ: đơn vị nhập và gửi báo cáo, chuyên viên duyệt, lãnh đạo xem tổng hợp.

## 6. Dừng ứng dụng

Trong Terminal, chạy:

```bash
docker compose down
```

Lệnh này **dừng ứng dụng nhưng giữ lại dữ liệu thử**. Lần sau chạy lại `bash scripts/thu-nghiem-docker.sh` là có thể dùng tiếp.

## 7. Dừng và xóa Codespace để không hao hạn mức

Codespace tiếp tục tiêu thụ hạn mức khi đang chạy. Codespace đã dừng vẫn tính tiền lưu trữ. Khi xong việc:

1. Mở trang [github.com/codespaces](https://github.com/codespaces).
2. Bấm dấu ba chấm (**...**) cạnh Codespace này.
3. Chọn **Stop codespace** để dừng (giữ lại để dùng sau), hoặc **Delete** để xóa hẳn (giải phóng lưu trữ).

Nếu không dùng trong một thời gian, Codespace tự dừng theo cài đặt mặc định của GitHub. Khi đã xóa Codespace, toàn bộ dữ liệu thử và tệp `.env` trong đó cũng mất theo.

## 8. Chế độ hiển thị cổng

Trong tab **Ports**, cột **Visibility** cho biết ai truy cập được cổng 3000:

- **Private** (riêng tư, mặc định): chỉ tài khoản GitHub của người tạo Codespace mới mở được. **Nên giữ mặc định này.**
- **Public** (công khai): bất kỳ ai có đường link đều mở được trang đăng nhập. Chỉ đổi sang công khai khi thật sự cần cho người khác xem, và đổi lại riêng tư khi xong. Ngay cả khi công khai, bản thử vẫn bắt buộc đăng nhập; nhưng không nên để trang đăng nhập của bản thử mở công khai lâu.
- Theo tài liệu của GitHub (tra cứu ngày 17/12/2026; nhóm phát triển chưa tự kiểm chứng), cổng công khai tự chuyển về riêng tư khi Codespace khởi động lại.

Quy tắc an toàn: **không nhập số liệu thật** vào bản thử, và không dùng `.env` của bản thử cho hệ thống thật.

**Đánh đổi của bản thử (chấp nhận vì chỉ dùng dữ liệu mẫu). Hãy đọc kỹ phần này.**

- Mọi Codespace đều dùng chung tên miền `app.github.dev`. Trình duyệt coi các trang trên cùng tên miền là *cùng site*. Vì vậy với một trang khác đang chạy trên Codespace khác, cookie `SameSite=Strict` và thông tin `Sec-Fetch-Site` **không** phải là lớp bảo vệ đáng tin. Đừng dựa vào hai lớp này trong bản thử.
- Khi `APP_ORIGIN` có nhiều địa chỉ như ở bản thử, ứng dụng từ chối mọi yêu cầu mà trình duyệt đánh dấu là `same-site` hoặc `cross-site`. Yêu cầu từ chính trang của ứng dụng được đánh dấu `same-origin` nên không bị ảnh hưởng. Quy tắc này đã có trong ứng dụng và đã được thử trên Docker trong môi trường phát triển; chưa thử trên Codespaces thật.
- Lớp bảo vệ còn lại thật sự là mã CSRF theo phiên cho mọi thao tác ghi, và việc đăng nhập chỉ nhận `Content-Type: application/json`. Hai lớp này đã thử trong môi trường phát triển; chưa thử trên Codespaces thật.
- Vì vậy: không nhập số liệu thật, giữ cổng ở chế độ **Private**, và chỉ dùng bản thử để làm quen và thử nghiệm. Triển khai thật chỉ dùng đúng một origin.

## 9. Lỗi thường gặp

### Đăng nhập báo lỗi 403

Nguyên nhân thường gặp: `APP_ORIGIN` trong `.env` không có địa chỉ mà trình duyệt đang dùng. Dòng đúng luôn có ba địa chỉ (xem mục 3).

1. Nếu chạy lại script có dòng **CẢNH BÁO**, chép nguyên dòng `APP_ORIGIN=...` mà script in ra. Đó là dòng đúng cho địa chỉ hiện tại.
2. Nếu không có cảnh báo, mở `.env` bằng trình soạn thảo trong Codespace (hoặc chạy `nano .env`). Thay cả dòng `APP_ORIGIN=` bằng dòng mẫu sau, trong đó `<tên-codespace>` và `<miền>` lấy từ địa chỉ trên trình duyệt, và `3000` là cổng bạn đang dùng:

   ```text
   APP_ORIGIN=https://<tên-codespace>-3000.<miền>,https://localhost:3000,http://localhost:3000
   ```

   Không thêm dấu `/` cuối, không thêm khoảng trắng.
3. Lưu tệp, rồi trong Terminal chạy:

   ```bash
   docker compose up -d
   ```

4. Tải lại trang đăng nhập.
5. Nếu vẫn báo 403, chẩn đoán bằng nhật ký của ứng dụng:

   ```bash
   docker compose logs --tail=200 app | grep 'kiểm tra nguồn gốc'
   ```

   Mỗi dòng tìm được ghi một yêu cầu bị từ chối, kèm các trường `origin` (địa chỉ mà ứng dụng nhận được), `secFetchSite` và `reason`. Xem trường `"origin"`:

   - Nếu giá trị đó **chưa có** trong dòng `APP_ORIGIN=` của `.env`, chỉ thêm khi giá trị đó là **địa chỉ của chính bản thử** (địa chỉ bạn đang mở trên trình duyệt) hoặc có dạng `http://localhost:<cổng>` hoặc `https://localhost:<cổng>`. Thêm vào cuối danh sách, cách các địa chỉ khác bằng dấu phẩy, không khoảng trắng (tối đa 5 địa chỉ). Sau đó chạy `docker compose up -d` và tải lại trang. Đồng thời báo giá trị đó cho nhóm phát triển để cập nhật tài liệu.
   - Nếu `origin` là một địa chỉ khác (tên miền lạ, không thuộc hai loại trên), **không thêm**. Dòng log như vậy cũng có thể do người ngoài gửi tới cổng công khai, nên chỉ gửi dòng log cho nhóm phát triển. Nên đối chiếu thời điểm dòng log với lúc bạn vừa thử đăng nhập: dòng log đáng tin khi do chính lần thử của bạn tạo ra.
   - Nếu trường `"reason"` là `cross-site`, nguyên nhân không nằm ở `APP_ORIGIN`. Gửi dòng log đó cho nhóm phát triển.
   - Nếu lệnh không in dòng nào, yêu cầu có thể chưa tới ứng dụng. Chạy `docker compose logs --tail=50 app` và gửi kết quả cho nhóm phát triển.

   Khi gửi log, chỉ gửi các dòng có chữ `kiểm tra nguồn gốc`. Không gửi kèm nội dung tệp `.env`.

6. Nếu sau khi sửa `.env` mà ứng dụng không khởi động lại được (trang không mở), chạy `docker compose logs --tail=20 app`. Nếu `APP_ORIGIN` sai định dạng, thông báo sẽ nêu phần tử thứ mấy trong danh sách bị sai (giá trị không được in lại). Sửa đúng phần tử đó trong `.env`, rồi chạy lại `docker compose up -d`.

### Không thấy cổng 3000

1. Mở tab **Ports** và bấm **Add Port** (thêm cổng).
2. Gõ `3000` rồi nhấn Enter.
3. Bấm biểu tượng quả địa cầu ở dòng vừa thêm.

### Script báo lỗi ở bước build hoặc khởi động

Chạy lệnh sau và chép toàn bộ kết quả:

```bash
docker compose logs --tail=200 migrate app
```

Gửi đoạn log này cho nhóm phát triển. Không gửi kèm nội dung tệp `.env`.

### Script báo "chưa trả lời sau 180 giây"

Thường là ứng dụng chưa khởi động xong hoặc gặp lỗi. Xem nhật ký:

```bash
docker compose logs --tail=100 migrate app
```

Nếu thấy lỗi, gửi cho nhóm phát triển như trên. Có thể chạy lại script sau vài phút.

### Codespace được tạo lại nên địa chỉ đổi

Địa chỉ có chứa tên Codespace. Nếu bạn xóa rồi tạo lại Codespace, địa chỉ mới sẽ khác và `APP_ORIGIN` trong `.env` cũ không còn đúng. Khi đó Codespace mới là máy mới và thường không có `.env` cũ, nên chỉ cần chạy lại script từ đầu.

Nếu chỉ thay đổi tên do thao tác khác, làm như mục "Đăng nhập báo lỗi 403" ở trên: cập nhật `APP_ORIGIN` theo địa chỉ mới rồi chạy `docker compose up -d`.

Khi chạy lại script, nếu `APP_ORIGIN` trong `.env` không khớp địa chỉ hiện tại, script sẽ hiện **CẢNH BÁO** kèm dòng `APP_ORIGIN=...` đúng cho địa chỉ hiện tại. Chép cả dòng đó vào `.env`, rồi chạy `docker compose up -d`. Script không tự sửa `.env`.

### Script báo "còn dữ liệu thử cũ" và không chạy tiếp

Có nghĩa là đã có dữ liệu thử từ lần trước nhưng `.env` đã bị xóa. Mật khẩu trong dữ liệu cũ không khớp với `.env` mới. Nếu chấp nhận xóa dữ liệu thử cũ:

```bash
(cd / && docker compose -p bnc down -v)
bash scripts/thu-nghiem-docker.sh
```

Lệnh có `(cd / && ...)` và `-p bnc` vì khi không còn `.env`, lệnh `docker compose down -v` chạy trong thư mục dự án sẽ báo thiếu biến và không xóa gì. Chạy từ thư mục `/` với đúng tên dự án thì Compose không cần `.env`. Nếu script in ra tên dự án khác, dùng đúng tên đó.

Lệnh này **xóa sạch dữ liệu thử**, không hoàn tác được. Đừng chạy lệnh này nếu còn dữ liệu cần giữ.

## 10. Hạn mức miễn phí

Theo tài liệu của GitHub (tra cứu ngày 17/12/2026; nhóm phát triển chưa tự kiểm chứng):

- Tài khoản cá nhân miễn phí có **120 giờ-lõi** và **15 GB-tháng** lưu trữ mỗi tháng.
- Máy 2 lõi chạy liên tục khoảng **60 giờ** là hết hạn mức.
- Codespace đã dừng vẫn tính lưu trữ.

Nguồn:

- https://docs.github.com/en/billing/concepts/product-billing/github-codespaces
- https://docs.github.com/en/codespaces/developing-in-a-codespace/forwarding-ports-in-your-codespace

Các con số có thể thay đổi. Xem trang của GitHub để biết số liệu hiện hành.

## 11. Chưa kiểm chứng

Script và gói Docker đã được chạy thật trong môi trường phát triển (Docker 29, Compose v5, ngày 17/12/2026), ở chế độ localhost và ở chế độ giả lập Codespaces. Ở chế độ giả lập, đăng nhập đã được thử qua một lớp chuyển tiếp HTTPS giả lập với ba khả năng của header `Origin`: cả ba đều đăng nhập được, cookie phiên và thao tác ghi có CSRF hoạt động, và yêu cầu `Sec-Fetch-Site: cross-site` bị chặn với mã 403. Khi `APP_ORIGIN` có nhiều địa chỉ, yêu cầu `Sec-Fetch-Site: same-site` cũng bị chặn với mã 403.

Tuy vậy, các nội dung sau **chưa được kiểm chứng** trên Codespaces thật, vì lớp chuyển tiếp thật của Codespaces chưa được thử. Cần thử lại và cập nhật tài liệu khi có kết quả:

- **Giá trị header `Origin` mà lớp chuyển tiếp THẬT của Codespaces gửi tới ứng dụng.** Lớp giả lập chỉ mô phỏng ba khả năng. Theo các báo cáo công khai, lớp thật có thể viết lại thành `localhost:<cổng>` (một báo cáo ghi `https://localhost:3000`). GitHub không có tài liệu chính thức về việc này. Nguồn tra cứu:
  - https://github.com/vercel/next.js/issues/58019
  - https://discuss.rubyonrails.org/t/project-doesnt-run-in-github-codespaces/84046
  - https://community.n8n.io/t/origin-header-mismatch-in-github-codespaces-docker-in-docker-with-up-to-now-n8n-latest-version-1-104-2/161212
- Các header `X-Forwarded-*` mà lớp chuyển tiếp gửi tới ứng dụng, và việc phát hiện cổng 3000 tự động.
- Hạn mức miễn phí thực tế của tài khoản, có thể khác con số ở mục 10.
- Chạy script trên Codespaces thật (khi có biến `CODESPACE_NAME` và miền chuyển tiếp). Ở chế độ giả lập Codespaces, script đã chạy thật trên Docker trong môi trường phát triển, nhưng chưa chạy trên Codespaces thật.

Nếu gặp hành vi khác với mô tả ở trên, hãy ghi lại và báo cho nhóm phát triển.

## Tài liệu liên quan

- [docs/HUONG_DAN_SU_DUNG.md](HUONG_DAN_SU_DUNG.md): cách dùng từng chức năng theo vai trò.
- [docs/TRIEN_KHAI.md](TRIEN_KHAI.md): triển khai thật bằng Docker Compose, reverse proxy và vận hành.
