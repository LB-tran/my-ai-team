# Câu hỏi mang đi hỏi bộ phận CNTT Văn phòng Tỉnh ủy

**Viết ngày 30/12/2026.** Bản nháp. Mang danh sách này đi hỏi bộ phận CNTT. Ghi câu trả lời vào cột bên cạnh hoặc vào sổ riêng.

> Giá, hạn mức miễn phí và giao diện trang của nhà cung cấp có thể đã đổi; xem lại trên trang của họ trước khi làm.

Mỗi câu có hai dòng: **Hỏi để làm gì** và **Nếu trả lời là … thì ta làm …**.

---

## A. Máy chủ

**1. Có cấp được một máy chủ (hoặc máy ảo) cho hệ thống không?**

- Hỏi để làm gì: biết có đặt được trên hạ tầng của Văn phòng hay không.
- Nếu trả lời là **có**: ta làm cách C, theo `C-van-phong-tinh-uy.md`, Phần 2.
- Nếu trả lời là **không**: chỉ thử cách A hoặc B với dữ liệu mẫu, chưa đưa số liệu thật.

**2. Máy chạy hệ điều hành gì, phiên bản nào?**

- Hỏi để làm gì: tệp cài hiện viết cho Ubuntu 24.04.
- Nếu trả lời là **Ubuntu 24.04**: tệp cài chạy được như thiết kế.
- Nếu trả lời là **Windows Server** hoặc **Ubuntu khác**: đội kỹ thuật phải viết lại phần cài đặt. Báo trước để lên lịch.

**3. Máy có ra được Internet không, qua đường nào (proxy, cổng)?**

- Hỏi để làm gì: lúc cài cần tải Node.js, Caddy và thư viện từ Internet.
- Nếu trả lời là **có, qua proxy**: hỏi địa chỉ proxy để đội kỹ thuật cấu hình.
- Nếu trả lời là **không**: phải có kho gói nội bộ hoặc gói cài không cần mạng. Gói cài không cần mạng **chưa làm**. Chưa cài được cho đến khi bàn xong.

---

## B. Tên miền và HTTPS

**4. Tên miền con Ban đề nghị: ……………………** (người gửi tự điền. Trong các bản hướng dẫn, `nq04.vi-du.vn` chỉ là tên ví dụ.) Tên này do ai cấp, và CNTT có quản lý được bản ghi DNS không?

- Hỏi để làm gì: hệ thống cần một tên thật trỏ về máy chủ.
- Nếu trả lời là **CNTT cấp và quản lý**: ta ghi tên đó vào `ALLOWED_HOSTS`.
- Nếu trả lời là **chưa có tên**: không bật chế độ Internet. Chờ có tên.

**5. Chứng chỉ HTTPS do ai cấp, ai gia hạn, và đặt ở đâu (trên máy chủ hay trên lớp chuyển tiếp của CNTT)?**

- Hỏi để làm gì: người dùng chỉ vào được qua HTTPS hợp lệ.
- Nếu trả lời là **chứng chỉ đặt trên lớp chuyển tiếp của CNTT**: Caddy không cần tự xin chứng chỉ. Đội kỹ thuật sửa cấu hình để chỉ chuyển tiếp HTTP.
- Nếu trả lời là **CNTT cấp chứng chỉ, đặt trên máy chủ**: đội kỹ thuật cài chứng chỉ đó vào Caddy.
- Nếu trả lời là **chưa có**: không đưa lên Internet.

---

## C. Lớp chuyển tiếp và tường lửa

**6. Có lớp chuyển tiếp (proxy), tường lửa ứng dụng (WAF) hay dịch vụ bảo vệ nào đứng trước máy chủ không?**

- Hỏi để làm gì: quyết định số lớp và cách cấu hình `TRUST_PROXY`.
- Nếu trả lời là **có**: hỏi tiếp câu 7.
- Nếu trả lời là **không**: đặt `TRUST_PROXY=1` cho Caddy của chính máy đó. Không cần lớp nào khác.

**7. Lớp đó có chuyển địa chỉ mạng thật của người dùng vào header `X-Forwarded-For` không, và có ghi đè giá trị người dùng gửi lên không?**

- Hỏi để làm gì: nếu không chuyển đúng, nhật ký ghi sai địa chỉ và giới hạn đăng nhập theo địa chỉ sẽ gộp mọi người vào một.
- Nếu trả lời là **có, và ghi đè**: ta bật chế độ Internet với `TRUST_PROXY=1`.
- Nếu trả lời là **không biết** hoặc **không chuyển**: không bật chế độ Internet. Tìm cách khác với CNTT trước.

**8. Lớp đó có cho thân yêu cầu tới 25 MB, và cho chờ tới 15 phút không? Có lưu đệm tệp tải lên không?**

- Hỏi để làm gì: tải tệp PDF 20 MB và đường truyền chậm ở xã phải chạy được.
- Nếu trả lời là **không đủ**: đổi cấu hình của lớp đó trước khi đưa lên, hoặc giảm giới hạn tệp và báo lãnh đạo Ban.

**9. Có tường lửa nào trên máy chủ đang chặn cổng 80 và 443 không? Có được mở cổng 443 từ Internet không?**

- Hỏi để làm gì: người dùng ngoài cơ quan chỉ vào được qua cổng này.
- Nếu trả lời là **không được mở cổng 443 từ Internet**: hệ thống chỉ chạy được trong mạng riêng. Chuyển sang cách bàn lại với CNTT.

---

## D. Truy cập từ xã

**10. Người ở xã vào hệ thống thường từ đâu: mạng Internet thường, mạng riêng của cơ quan (VPN), hay mạng nội bộ?**

- Hỏi để làm gì: xác định cách người ở xã vào được.
- Nếu trả lời là **phải qua VPN**: có thể không cần đưa ra Internet. Ta cân nhắc chạy trong mạng nội bộ có VPN (chưa soạn hướng dẫn cho cách này).
- Nếu trả lời là **Internet thường**: làm như các cách trên.

**11. Mạng ở xã có chặn tên miền, cổng hoặc kiểu kết nối nào không?**

- Hỏi để làm gì: tránh trường hợp hệ thống chạy nhưng xã không vào được.
- Nếu trả lời là **có chặn**: ghi lại cụ thể và báo ta để thử với một nhóm xã trước.

---

## E. Sao lưu, vận hành và trực

**12. Trung tâm có sao lưu máy chủ hằng ngày không, lưu bao lâu, lưu ở đâu?**

- Hỏi để làm gì: bản sao lưu của hệ thống cần một nơi thứ hai ngoài máy chủ.
- Nếu trả lời là **có, sao lưu cả thư mục**: đặt `THU_MUC_SAO_LUU` vào thư mục đó.
- Nếu trả lời là **không**: Ban tự sao lưu ra ổ ngoài theo `docs/huong-dan/sao-luu-phuc-hoi.md`, và ghi vào danh mục việc của Ban.

**13. Ai trực khi máy hỏng? Số điện thoại trực? Trực giờ nào?**

- Hỏi để làm gì: có người xử lý khi hệ thống ngừng.
- Nếu trả lời là **có người trực, có số**: ghi vào hướng dẫn và báo lãnh đạo Ban.
- Nếu trả lời là **không trực ngoài giờ**: ghi rõ trong hướng dẫn rằng hệ thống không có người xử lý ngoài giờ hành chính. Không hứa phục vụ ngoài giờ.

**14. Máy chủ có phần mềm diệt vi-rút không, và có quét được thư mục lưu tệp PDF không?**

- Hỏi để làm gì: phần mềm không tự quét tệp PDF. Người tải lên có thể đưa tệp độc hại vào.
- Nếu trả lời là **có quét**: ghi vào hướng dẫn, và đặt thư mục tệp PDF trong phạm vi quét.
- Nếu trả lời là **không**: Ban nhận rủi ro này, ghi vào danh mục rủi ro. Chỉ cho người đã được tập huấn tải tệp.

**15. Máy chủ có được chuyển nhật ký hệ thống về trung tâm giám sát không?**

- Hỏi để làm gì: giúp phát hiện dò mật khẩu hoặc truy cập lạ.
- Nếu trả lời là **có**: đội kỹ thuật cấu hình gửi nhật ký.
- Nếu trả lời là **không**: Ban tự xem nhật ký trong trang Quản trị và báo bất thường.

---

## F. Pháp lý và an toàn thông tin

**16. Quy định hiện hành có cho đặt số liệu của cơ quan Đảng trên máy chủ này không? Cần phê duyệt của ai?**

- Hỏi để làm gì: đây là điều kiện trước mọi việc khác.
- Nếu trả lời là **không được**: chỉ dùng dữ liệu mẫu. Không nhập số thật.
- Nếu trả lời là **được, sau khi phê duyệt**: ghi người phê duyệt và thời điểm vào danh mục trước khi chạy thật.

**17. Trước khi mở ra Internet, có cần kiểm tra an toàn thông tin không? Ai làm, mất bao lâu?**

- Hỏi để làm gì: lên kế hoạch thời gian.
- Nếu trả lời là **có**: đội kỹ thuật chuẩn bị bản mô tả hệ thống, danh sách cổng, danh sách tính năng bảo mật, để CNTT kiểm.
- Nếu trả lời là **không cần**: ghi rõ trong hồ sơ là không cần, và người phê duyệt là ai.

**18. Ý kiến của CNTT có bằng văn bản không?**

- Hỏi để làm gì: cần có văn bản làm căn cứ trước khi nhập số thật.
- Nếu trả lời là **có thể cấp văn bản**: lưu văn bản vào hồ sơ của Ban. Mục "Ý kiến CNTT" trong `truoc-khi-chay-chinh-thuc.md` mới được đánh dấu xong.
- Nếu trả lời là **chưa**: chỉ dùng dữ liệu mẫu.
