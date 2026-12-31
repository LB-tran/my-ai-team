# Sao lưu và phục hồi dữ liệu

Tài liệu này dành cho Quản trị và người giữ máy chủ. Sao lưu là chụp lại toàn bộ số liệu và kho tệp PDF để có bản quay lại khi máy hỏng, khi xóa hay sửa nhầm, hoặc khi cập nhật phần mềm có sự cố. Phục hồi là đưa dữ liệu về đúng bản đã chụp. Hãy đọc hết mục "Phục hồi từng bước" trước khi làm.

Các chữ trong ngoặc kép là chữ hiện trên màn hình hoặc trong cửa sổ lệnh. Gõ đúng như vậy.

## Sao lưu gồm những gì

Mỗi lần sao lưu có hai phần.

- Bản chụp cơ sở dữ liệu: toàn bộ số liệu, đơn vị, tài khoản, báo cáo quý, danh mục nhiệm vụ. Mỗi bản là một tệp có tên dạng nq04-năm tháng ngày giờ, kèm một tệp ghi thông tin của bản đó.
- Kho tệp PDF: bản sao của các tệp đính kèm. Lần sau chỉ chép thêm tệp mới, không ghi đè tệp cũ.

Sao lưu không gồm tệp `.env` và không gồm chương trình. Tệp `.env` phải chép riêng.

> Bản sao lưu chứa toàn bộ số liệu và mã băm mật khẩu. Cất nơi an toàn. Không gửi qua thư điện tử và không để ở thư mục chia sẻ.

## Sao lưu tự động

Hệ thống tự sao lưu mỗi ngày lúc 1 giờ sáng. Tự sao lưu chạy khi hệ thống đang mở (cửa sổ chay.bat đang chạy). Nếu máy bật sau giờ hẹn mà hôm đó chưa có bản nào, hệ thống tự chụp bù sau khoảng 5 phút.

- Mỗi lần giữ lại 30 bản cơ sở dữ liệu gần nhất. Bản cũ hơn bị xóa. Tệp PDF không bị xóa theo số bản.
- Nếu một lượt lỗi, hệ thống thử lại sau 30 phút, tối đa 3 lần trong một ngày.
- Nếu quá 2 ngày không có bản nào, trang Quản trị hiện dải cảnh báo chưa sao lưu. Khi chưa từng có bản nào, dải đầu trang ghi "Chưa có bản sao lưu nào. Vào Sao lưu để sao lưu ngay."

Muốn tắt tự sao lưu, mở tệp `.env` bằng Notepad, tìm dòng `SAO_LUU_TU_DONG_GIO`, và để trống sau dấu bằng, như sau:

`SAO_LUU_TU_DONG_GIO=`

Lưu tệp, rồi đóng và mở lại chay.bat. Đặt biến trống bằng cửa sổ lệnh của Windows không có tác dụng.

## Xem và sao lưu ngay trên trang Quản trị

Đăng nhập bằng tài khoản quản trị, rồi bấm mục **Sao lưu** trên thanh mục.

Trang có các phần sau.

- "Bản gần nhất": ngày giờ của bản mới nhất.
- Nút "Sao lưu ngay".
- Bảng "Các bản sao lưu", có các cột "Giờ", "Cỡ", "Kết quả" (ghi "Xong" hoặc "Lỗi") và "Tệp PDF thiếu" (ghi "Không" nếu đủ).

Bấm "Sao lưu ngay" để chụp một bản mới. Trong lúc chạy, trang hiện "Đang sao lưu. Có thể mất vài phút." Kho tệp PDF lớn thì mất vài phút là bình thường. Có thể đợi trên trang, hoặc quay lại sau vài phút rồi xem bảng. Lượt sao lưu vẫn chạy trên máy chủ khi bạn đóng trang.

- Khi xong: "Đã sao lưu xong. Bản mới nằm đầu bảng."
- Khi chưa tạo được: "Chưa tạo được bản mới. Thử lại sau ít phút."
- Khi lượt trước lỗi: "Lượt sao lưu lúc ... không thành công." kèm lý do.

Mỗi giờ chỉ cho tối đa 6 lượt sao lưu. Nếu bấm "Sao lưu ngay" quá 6 lần trong một giờ, hệ thống từ chối với dòng "Đã sao lưu quá 6 lượt trong một giờ. Chờ rồi thử lại." Chờ một lúc rồi bấm lại.

Trang Sao lưu không tải, không xóa và không phục hồi bản sao lưu. Việc phục hồi chỉ làm trên máy chủ, theo mục "Phục hồi từng bước" bên dưới.

## Chạy sao lưu bằng tay trên máy chủ

Trên máy chủ, bấm đúp **sao-luu.bat** trong thư mục cài đặt. Có thể làm khi hệ thống đang chạy. Cửa sổ hiện:

> SAO LUU DU LIEU. He thong dang chay van sao luu duoc.

Khi xong, máy báo:

> ĐÃ SAO LƯU XONG.
> Thời điểm: dd/mm/yyyy hh:mm
> Tên bản: nq04-yyyymmdd-hhmmss.db
> Cỡ dữ liệu: 440 KB
> Tệp PDF mới chép thêm: 0
> Nơi lưu: thư mục đã đặt ở dòng THU_MUC_SAO_LUU trong tệp .env.

Nếu thư mục sao lưu chưa đặt trong `.env`, dòng "Nơi lưu" ghi thư mục sao-luu trong thư mục phần mềm.

Các câu cảnh báo có thể gặp khi sao lưu:

| Câu máy báo | Nghĩa | Làm gì |
|---|---|---|
| CHÚ Ý: N tệp PDF không có bản sao đúng | Một số tệp trong kho không có bản sao đúng. Số liệu vẫn được sao lưu đủ. | Báo người hỗ trợ để kiểm tra các tệp này. |
| CHÚ Ý: N tệp PDF trong kho đang dùng bị hỏng, bản sao lưu vẫn còn bản tốt | Có tệp hỏng trong kho đang dùng. | Báo người hỗ trợ ngay. |
| Không ghi được nhật ký cho lượt này. Bản sao lưu vẫn dùng được. | Chỉ ghi nhật ký bị lỗi. | Bản sao lưu vẫn dùng được. Báo người hỗ trợ nếu lặp lại. |
| CHUA SAO LUU DUOC. Doc thong bao phia tren. | Lượt sao lưu thất bại. Cửa sổ có lý do ngay trên dòng này. | Đọc lý do, xử lý, rồi chạy lại sao-luu.bat. |
| LOI: Khong vao duoc thu muc chua tep nay. | Thư mục chứa tệp đang ở chỗ không vào được, thường là ổ mạng. | Chép thư mục nq04 về ổ đĩa của máy, ví dụ C:\nq04, rồi chạy lại. |

## Nơi cất bản sao lưu

Nên đặt thư mục sao lưu ở ổ đĩa khác hoặc ổ ngoài. Nếu để chung ổ với chương trình và số liệu, khi ổ đó hỏng thì mất cả bản sao lưu.

Mặc định thư mục là `sao-luu`, nằm trong thư mục cài đặt. Muốn đổi, mở tệp `.env` và sửa dòng `THU_MUC_SAO_LUU`, ví dụ:

`THU_MUC_SAO_LUU=D:\nq04-sao-luu`

Lưu tệp, rồi đóng và mở lại chay.bat.

Thư mục sao lưu không được:

- trùng với thư mục cài đặt (nq04), hoặc nằm trong một trong các thư mục: app, dist, docs, mocks, node_modules, prisma, public, scripts, src, tests;
- trùng, nằm trong hoặc chứa thư mục tệp PDF (`THU_MUC_TEP`).

Phần mềm kiểm đường dẫn thật, kể cả đường tắt. Đặt sai thì lệnh báo lỗi và không sao lưu.

Bản sao lưu chứa toàn bộ số liệu, và mật khẩu ở dạng đã băm. Vì vậy giữ thư mục sao lưu và mọi bản chép ra ổ rời như giữ tài liệu nội bộ của cơ quan:

- chỉ người có trách nhiệm được mở;
- ổ rời cất trong tủ có khóa;
- không gửi bản sao lưu qua thư điện tử hay dịch vụ lưu trữ trên mạng;
- không cắm ổ rời vào máy lạ.

Trong thư mục sao lưu có thêm thư mục `tam` và tệp `khoa-luot.db`. Đây là của hệ thống, không xóa, không sửa.

## Khi nào cần phục hồi

Chỉ phục hồi khi:

- máy hoặc ổ cứng chứa dữ liệu bị hỏng;
- có người xóa hoặc sửa nhầm một khối lượng số liệu lớn, và Ban yêu cầu quay lại;
- cập nhật phần mềm có sự cố và người hỗ trợ hướng dẫn quay lại bản trước cập nhật.

Phục hồi đưa dữ liệu về đúng thời điểm của bản đã chọn. Mọi số liệu nhập sau thời điểm đó sẽ không còn trong hệ thống. Trước khi làm, hỏi Lãnh đạo Ban hoặc người phụ trách để chắc chắn đúng bản cần dùng.

## Phục hồi từng bước

Làm đúng thứ tự.

1. Báo mọi người đang dùng hệ thống ngừng nhập liệu. Phục hồi xong, mọi người phải đăng nhập lại.
2. Đóng cửa sổ **chay.bat** và đợi cho cửa sổ đóng hẳn. Nếu sau đó vẫn thấy câu "Hệ thống đang chạy nên chưa phục hồi được", khởi động lại máy tính rồi làm lại từ bước này.
3. Bấm đúp **phuc-hoi.bat**. Máy liệt kê các bản sao lưu, mới nhất đứng đầu:

> Các bản sao lưu đang có (mới nhất đứng đầu):
> 1. 30/12/2026 20:31      436 KB   Trước khi cập nhật phần mềm

4. Gõ số thứ tự của bản cần phục hồi rồi bấm Enter. Muốn thôi, để trống rồi bấm Enter.
5. Máy kiểm tra bản đã chọn và in hai cột: "BẢN SẮP PHỤC HỒI" và "DỮ LIỆU HIỆN CÓ". Đọc kỹ các dòng "Thời điểm", "Đơn vị", "Tài khoản", "Báo cáo quý" và "Tệp PDF". Nếu thấy bản sắp phục hồi ít hơn hẳn dữ liệu hiện có, dừng lại và hỏi người phụ trách.
6. Máy hiện dòng "CHÚ Ý: mọi số liệu nhập sau thời điểm của bản sao lưu sẽ không còn trong hệ thống." Gõ đúng **PHUC HOI** (chữ in hoa), rồi bấm Enter. Gõ khác, máy báo "Không gõ đúng PHUC HOI. Không thay đổi gì." và không làm gì cả.
7. Chờ. Máy hiện "Đang phục hồi. Đừng đóng cửa sổ này ..." Không tắt máy, không đóng cửa sổ.
8. Khi xong, máy báo:

> ĐÃ PHỤC HỒI bản chụp lúc dd/mm/yyyy hh:mm (nq04-yyyymmdd-hhmmss.db).
> Tệp PDF chép lại vào kho: N
> Tệp PDF còn thiếu: N
> Dữ liệu cũ vẫn được giữ trong thư mục dữ liệu, dưới tên mới:
> Mọi người phải đăng nhập lại.

9. Nếu có dòng "Tệp PDF còn thiếu" khác 0, máy ghi số của các tệp thiếu. Chép lại số đó và báo người hỗ trợ.
10. Bấm đúp **chay.bat** để mở lại hệ thống. Mọi người đăng nhập lại.

Nếu bản được chọn là bản của phần mềm cũ hơn, máy báo "Bản này thuộc phần mềm cũ hơn: cấu trúc dữ liệu sẽ được cập nhật ngay sau khi phục hồi." Máy tự cập nhật cấu trúc và báo "Đã cập nhật cấu trúc dữ liệu cho bản phần mềm đang cài." Không cần làm gì thêm.

## Sau khi phục hồi, kiểm tra gì

Mở hệ thống bằng chay.bat rồi kiểm tra như sau.

- Đăng nhập bằng tài khoản quản trị. Mở trang Sao lưu, bảng vẫn có các bản cũ và bản vừa dùng để phục hồi.
- Đăng nhập bằng một tài khoản Phòng 2. Mở Tổng quan. Đếm số đơn vị đã xác nhận, đối chiếu với số đã ghi lúc sao lưu.
- Mở thử một báo cáo quý và một tệp PDF đính kèm. Tệp phải mở được.
- Nếu có số liệu nhập sau thời điểm của bản đã phục hồi, số đó đã mất. Ghi lại để báo Ban.
- Tài khoản và mật khẩu cũng về như lúc sao lưu. Ai đổi mật khẩu sau thời điểm đó thì dùng lại mật khẩu cũ. Tài khoản cấp sau thời điểm đó không còn. Tài khoản bị khóa sau thời điểm đó thì mở lại.

## Dữ liệu cũ nằm ở đâu, khi nào xóa

Trước khi phục hồi, máy không xóa dữ liệu hiện có. Máy đổi tên tệp cơ sở dữ liệu cũ trong thư mục dữ liệu thành dạng `nq04.db.truoc-phuc-hoi-năm-tháng-ngày-giờ`. Nếu lúc đó có các tệp cùng tên thêm đuôi `-wal` và `-shm`, các tệp này cũng được đổi tên như vậy.

Muốn dùng lại dữ liệu cũ, đổi tên lại cả nhóm: tệp chính và, nếu có, các tệp cùng tên thêm đuôi `-wal` và `-shm`. Nếu chỉ đổi tên tệp chính khi còn tệp `-wal` có thay đổi gần nhất, có thể thiếu các thay đổi đó mà máy không báo lỗi nào. Việc này nên nhờ người hỗ trợ kỹ thuật làm.

Không xóa dữ liệu cũ khi chưa kiểm tra xong và chưa hỏi người hỗ trợ.

## Khi mất điện hoặc máy tắt đúng lúc phục hồi

Có thể tạm thời không còn tệp `nq04.db`. Đây không phải mất dữ liệu.

- Chạy lại **phuc-hoi.bat**, chọn lại đúng bản đó, gõ PHUC HOI. Phục hồi sẽ làm lại từ đầu.
- Không chạy **cai-dat.bat** lúc đó, vì nó tạo dữ liệu trống.
- Không chạy phuc-hoi.bat cùng lúc với cai-dat.bat hay lệnh khác.

## Các câu máy báo khi phục hồi

| Câu máy báo | Nghĩa | Làm gì |
|---|---|---|
| Đã thôi. Không thay đổi gì. | Bạn để trống rồi bấm Enter. | Không cần làm gì. |
| Không có số này trong danh sách. Không thay đổi gì. | Số gõ vào không có trong danh sách. | Gõ lại đúng số. |
| Không gõ đúng PHUC HOI. Không thay đổi gì. | Cụm từ xác nhận sai. | Chạy lại và gõ đúng PHUC HOI. |
| Đã hủy. Không thay đổi gì. | Bạn đã hủy. | Không cần làm gì. |
| Chưa có bản sao lưu nào trong thư mục sao lưu. Không thay đổi gì. | Thư mục sao lưu trống, hoặc đặt sai đường dẫn. | Kiểm tra dòng THU_MUC_SAO_LUU trong `.env`. |
| Đang có một lượt sao lưu hoặc phục hồi khác chạy. Chờ xong rồi thử lại. | Một lượt khác đang chạy, trên trang hoặc trên máy chủ. | Chờ vài phút rồi bấm lại. |
| Hệ thống đang chạy nên chưa phục hồi được. Đóng cửa sổ chay.bat rồi chạy lại. | Hệ thống vẫn đang mở. | Đóng chay.bat. Nếu vẫn thấy câu này, khởi động lại máy rồi làm lại. |
| Cổng ... đang có chương trình chạy, có thể là hệ thống này. Đóng cửa sổ chay.bat rồi chạy lại. | Có chương trình khác đang dùng cổng của hệ thống. | Đóng chay.bat. Nếu không phải hệ thống của mình, báo người hỗ trợ. |
| Tên bản sao lưu chưa đúng. Chỉ nhận tên có trong danh sách. | Tên gõ vào không có trong danh sách bản sao lưu. | Chạy lại phuc-hoi.bat, chọn bản theo số thứ tự. |
| Đang phục hồi, không dừng được. Chờ cho xong. | Đã bấm Ctrl+C lúc đang thay dữ liệu, máy không cắt được. | Chờ cho xong. Không tắt máy. Phục hồi xong thì mở lại chay.bat. |
| Có một lượt phục hồi đang dở: chưa có tệp cơ sở dữ liệu, nhưng thư mục dữ liệu còn tệp của lượt phục hồi đó. Bốn dòng đầy đủ: dòng trên là chữ của ô này; ba dòng sau màn hình in nguyên văn: “ĐỪNG cài đặt lại (sẽ ra hệ thống trống) và đừng xóa tệp nào. Dữ liệu cũ vẫn ở thư mục du-lieu, tên có đuôi truoc-phuc-hoi-`<`giờ`>`.”, “Cách xử lý: chạy lại lệnh phục hồi rồi chọn lại bản sao lưu. Windows: phuc-hoi.bat. Máy chủ: sudo bash /opt/nq04/scripts/may-chu/lenh.sh phuc-hoi (xong mà máy báo phần mềm đang tắt thì: sudo systemctl start nq04).” và “Vẫn không được thì chụp màn hình này và gửi người hỗ trợ.” | Một lượt phục hồi bị dở. Dữ liệu cũ vẫn có trong thư mục `du-lieu`, tên có đuôi truoc-phuc-hoi-`<`giờ`>`. | Không chạy `cai-dat.bat`, không xóa tệp nào. Chạy lại `phuc-hoi.bat`, chọn lại bản sao lưu và gõ `PHUC HOI`. Vẫn không được thì gọi người hỗ trợ. |
| ĐÃ THAY DỮ LIỆU bằng bản sao lưu NHƯNG CHƯA CẬP NHẬT ĐƯỢC cấu trúc. | Dữ liệu đã đổi nhưng chưa cập nhật được cấu trúc. | Không mở hệ thống. Chụp màn hình gửi người hỗ trợ. |
| PHỤC HỒI KHÔNG THÀNH CÔNG. | Phục hồi thất bại. | Chụp màn hình gửi người hỗ trợ. |

Khi có câu thứ hai hoặc thứ ba trong bảng, đừng tự làm thêm. Chỉ chụp màn hình và báo người hỗ trợ.

## Chuyển sang máy khác

Dùng khi máy chủ phải đổi máy.

1. Trên máy mới, cài phần mềm đúng như hướng dẫn cài đặt, đến hết bước chạy cai-dat.bat.
2. Chép thư mục sao lưu từ máy cũ sang máy mới, giữ nguyên cấu trúc thư mục.
3. Chép tệp `.env` từ máy cũ sang máy mới. Sửa các dòng đường dẫn (`THU_MUC_TEP`, `THU_MUC_SAO_LUU`) cho đúng với máy mới nếu khác.
4. Đóng chay.bat nếu đang mở, rồi bấm đúp **phuc-hoi.bat**. Chọn bản mới nhất và làm như mục "Phục hồi từng bước".
5. Mở chay.bat và kiểm tra như mục "Sau khi phục hồi, kiểm tra gì".

## Thư mục sao lưu đầy

Nếu ổ đĩa chứa thư mục sao lưu sắp đầy, báo người hỗ trợ. Không tự xóa tệp trong thư mục sao lưu, vì đó là các bản để quay lại.

## Cần giúp thì báo ai

Báo người hỗ trợ kỹ thuật khi:

- máy báo "CHÚ Ý" về tệp PDF hỏng hoặc thiếu;
- máy báo "PHỤC HỒI KHÔNG THÀNH CÔNG" hoặc "ĐÃ THAY DỮ LIỆU ... NHƯNG CHƯA CẬP NHẬT ĐƯỢC cấu trúc";
- không chắc nên chọn bản nào;
- cần chuyển hệ thống sang phần mềm cũ hơn.

Khi báo, chụp màn hình cửa sổ lệnh và ghi giờ xảy ra sự việc.
