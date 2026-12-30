# Hướng dẫn sử dụng cho Quản trị

Tài liệu này dành cho cán bộ Quản trị hệ thống. Quản trị lo tài khoản, kỳ báo cáo, danh mục việc, các ô số liệu, ngưỡng cảnh báo, hồ sơ đơn vị và nhật ký. Quản trị không xem được tổng quan và số liệu của đơn vị, và không sửa, xác nhận hay trả lại báo cáo. Các việc đó thuộc Phòng 2.

Các chữ trong ngoặc kép là chữ hiện trên màn hình. Gõ đúng như vậy.

## Đăng nhập và giữ tài khoản quản trị

Đăng nhập bằng tài khoản quản trị do người cài đặt tạo. Thanh mục có các mục: "Quản trị" (gồm "Tài khoản", "Nhập danh sách từ Excel", "Kỳ báo cáo", "Nhiệm vụ", "Biểu số liệu", "Ngưỡng cảnh báo", "Sao lưu", "Nhật ký", "Dữ liệu mẫu"), "Hồ sơ đơn vị", "Danh mục nhiệm vụ" và "Hướng dẫn".

Giữ mật khẩu quản trị cẩn thận. Không ghi mật khẩu lên giấy dán ở máy, không gửi qua tin nhắn. Khi đổi mật khẩu, mở phần tài khoản của bạn (ngay dưới tên bạn) rồi bấm "Đổi mật khẩu".

Nếu quên mật khẩu quản trị, không có nút tự lấy lại. Người có quyền vào máy chủ bấm đúp **dat-lai-quan-tri.bat** và làm theo dòng chữ trên cửa sổ. Sau khi đặt lại, mọi phiên đăng nhập của quản trị bị đăng xuất. Máy báo: "Đã đặt lại mật khẩu quantri. Các phiên đang đăng nhập của quantri đã bị đăng xuất."

## Tài khoản

Trang "Tài khoản" liệt kê tài khoản của các đơn vị và của Ban. Ô tìm và các bộ lọc giúp tìm theo tên đăng nhập, tên đơn vị, họ tên, quyền, loại đơn vị và trạng thái.

Mỗi dòng có các nút:

- "Khóa": tài khoản không đăng nhập được cho tới khi quản trị mở khóa. Người đang đăng nhập bị đăng xuất.
- "Mở khóa": cho đăng nhập lại bằng mật khẩu đang có.
- "Đặt lại mật khẩu": mật khẩu cũ mất hiệu lực ngay. Máy hiện một mật khẩu tạm.

Các thao tác này đều hỏi lại trước khi làm.

Để cấp lại mật khẩu cho nhiều tài khoản cùng lúc, tick các dòng cần làm, rồi bấm nút "Cấp lại mật khẩu cho ... tài khoản đã chọn". Mật khẩu cũ của các tài khoản đó mất hiệu lực ngay. Danh sách mật khẩu tạm chỉ tải được một lần, nên ghi lại hoặc tải về ngay.

### Cấp tài khoản cho Ban

Bấm "Cấp tài khoản của Ban" để mở form. Điền:

1. "Tên đăng nhập": viết liền, không dấu.
2. "Họ tên".
3. "Quyền": chọn Thẩm định, Lãnh đạo hoặc Quản trị.

Bấm "Cấp tài khoản". Máy hiện mật khẩu tạm của tài khoản mới. Đây là mật khẩu chỉ hiện một lần. Ghi lại ngay, rồi bấm "Đã ghi lại, ẩn mật khẩu". Khi rời trang, không xem lại được. Người được cấp đổi mật khẩu ngay lần đăng nhập đầu tiên.

### Cấp tài khoản cho đơn vị

Tài khoản của đơn vị không tạo bằng tay mà tạo từ tệp Excel. Xem mục "Nhập danh sách từ Excel" bên dưới.

## Nhập danh sách từ Excel

Dùng để tạo tài khoản và hồ sơ cho nhiều đơn vị cùng lúc. Trang có ba bước.

1. "Chọn tệp Excel": chọn tệp .xlsx, không quá 2 MB. Tệp đọc sáu cột theo đúng tên ở dòng đầu: Tên đơn vị, Loại đơn vị, Tên đăng nhập, Mục việc riêng, Biểu số riêng, Cấp tài khoản. Không ghi mật khẩu vào tệp này.
2. "Xem trước": máy kiểm tệp và báo từng dòng lỗi, nếu có. Sửa tệp rồi chọn lại cho đến khi không còn dòng lỗi.
3. "Nhận danh sách": tạo tài khoản và hồ sơ. Bấm "Tải danh sách giao tài khoản" để tải danh sách mật khẩu tạm. Danh sách này chỉ tải được một lần, nên tải về ngay và đưa cho người phụ trách từng đơn vị.

Khi hệ thống còn dữ liệu mẫu, trang hiện lời nhắc: "Hệ thống đang có dữ liệu mẫu. Bản chính thì xóa dữ liệu mẫu trước khi nhập đơn vị thật." Với bản chính, xóa dữ liệu mẫu trước khi nhập (xem mục "Dữ liệu mẫu").

## Kỳ báo cáo

Trang "Kỳ báo cáo" liệt kê các kỳ: "Số liệu nền đến 31/12/..." và các quý. Mỗi kỳ có hạn nộp và trạng thái: "Chưa mở", "Đang mở" hoặc "Đã khóa".

Các thao tác:

- "Tạo kỳ quý": chọn năm, quý và hạn nộp.
- "Sửa hạn nộp": đổi ngày hạn của kỳ đang có.
- "Mở kỳ": đơn vị bắt đầu nhập và gửi báo cáo của kỳ đó.
- "Khóa kỳ": kỳ đã khóa thì không ai sửa, gửi hay xác nhận được gì thuộc kỳ đó.
- "Mở lại kỳ": chỉ dùng cho kỳ đã khóa. Phải ghi "Lý do mở lại (bắt buộc)".

Lưu ý khi mở kỳ. Nếu còn một quý trước chưa mở, máy hiện cảnh báo: quý đó chưa mở, và số tồn đầu quý sau sẽ lấy từ quý gần nhất đã mở. Có thể bấm "Hủy" để xem lại.

Dòng "Số liệu nền đến 31/12" cũng là một kỳ, có nút "Khóa kỳ" riêng. Đừng bấm nhầm nút của dòng này khi định khóa một quý.

## Nhiệm vụ

Trang "Nhiệm vụ" (mục "Danh mục nhiệm vụ" cũng mở trang này) chia danh mục thành 14 nhóm. Các nhóm đóng sẵn. Bấm vào tên nhóm để mở danh sách việc của nhóm đó. Chỉ khi nhóm đã mở mới thấy nút "Thêm việc vào nhóm ...".

Mỗi việc có mã, nội dung, thời hạn, và hai số đếm: số đơn vị có việc này, và số đơn vị đã khai.

### Thêm việc

1. Bấm vào tên nhóm, ví dụ "Việc chung".
2. Bấm "Thêm việc vào nhóm ..." (có mã nhóm trong ngoặc, ví dụ CHUNG-11).

Điền form như sau:

- "Nội dung việc" (đến 1.000 ký tự).
- "Tên rút gọn". Bắt buộc với việc chung, vì trang Tổng quan dùng tên này.
- "Thời hạn": ô này là ngày, gõ theo dạng dd/mm/yyyy. Việc lặp lại mỗi quý hoặc mỗi năm mà không có hạn thì để trống ô này. Không gõ chữ như "Hằng quý" vào ô này, máy sẽ báo lỗi.
- "Chu kỳ": "Không lặp lại", "Mỗi quý" hoặc "Mỗi năm". Phải có ít nhất một trong hai: thời hạn hoặc chu kỳ.
- "Kỳ bắt đầu" (khi việc lặp lại): chọn kỳ đầu tiên việc này áp dụng. Việc lặp lại chỉ tính từ kỳ được chọn, nên các quý trước không bị thiếu.
- "Cần nộp" (đến 300 ký tự).
- Hai hộp "Phải có bản PDF" và "Chỉ đánh dấu gửi theo đường văn bản mật". Không tick cả hai cùng lúc.
Bấm "Xem trước ảnh hưởng". Máy nêu việc sẽ hiện ở bao nhiêu đơn vị. Nếu thời hạn đã qua, máy nêu số đơn vị sẽ thấy việc quá hạn ngay, và phải gõ lại mã xác nhận.

Bấm "Lưu".

Việc mới tự có ở mọi đơn vị thuộc nhóm, không cần làm gì thêm ở đơn vị.

### Sửa việc

Bấm "Sửa" trên dòng việc. Nội dung, tên rút gọn và "Cần nộp" sửa tự do. Khi đã có đơn vị khai việc này, sửa thời hạn, chu kỳ hoặc hai hộp thì trang nêu số đơn vị bị ảnh hưởng và phải gõ lại mã xác nhận. Dữ liệu đơn vị đã khai không bị sửa theo.

Không đổi được mã của việc và không chuyển việc sang nhóm khác.

### Ẩn và hiện lại việc

Hệ thống không xóa việc. Bấm "Ẩn" để ẩn một việc. Hộp hỏi lại có ghi số đơn vị đã khai việc này. Nội dung đã khai được giữ nguyên.

Việc đã ẩn không còn tính từ quý đang diễn ra. Các quý đã kết thúc trước ngày ẩn vẫn giữ nguyên việc và số đã nhập. Việc đã ẩn không cần xóa, và có thể bấm "Hiện lại" để đưa lại. Việc hiện lại thì các quý nằm trong khoảng đã ẩn sẽ có việc đó ở tình trạng "chưa có số liệu".

## Biểu số liệu

Trang "Biểu số liệu" liệt kê các ô số liệu. Có một biểu "Số chung" và các biểu riêng: "Số riêng: Công an", "Số riêng: Viện Kiểm sát", "Số riêng: Tòa án". Mỗi ô có mã, tên, đơn vị tính, số đơn vị có số, và trạng thái "Đang dùng".

### Thêm ô số liệu

1. Bấm "Thêm ô số liệu".

Điền form như sau:

- "Mã ô": một chữ cái hoặc hơn, rồi một đến hai chữ số. Máy gợi ý mã kế tiếp, ví dụ S13.
- "Tên ô", "Đơn vị tính", "Căn cứ" (đến 300 ký tự) và "Ai báo".
- "Kiểu đếm": "Đếm (số nguyên)" hoặc "Tiền (có hai chữ số lẻ)". Ô tiền có đơn vị tính là Triệu đồng và không đổi được.
- "Thuộc biểu": biểu chung hoặc một biểu riêng.
- "Kỳ bắt đầu": ô chỉ tính từ kỳ này trở đi. Máy đặt sẵn Quý III/2027. Muốn ô hiện ngay từ Quý II/2027, phải chọn Quý II/2027. Ô chỉ hiện từ kỳ bắt đầu, không hiện ở các quý trước.
Bấm "Xem trước ảnh hưởng". Máy nêu số đơn vị phải nhập ô này. Nếu có đơn vị đã gửi báo cáo của kỳ đó, máy nêu thêm: ô mới ở các báo cáo đó là "chưa có số liệu". Muốn có số, Phòng 2 trả lại báo cáo để đơn vị bổ sung.

Bấm "Lưu". Máy báo đã thêm ô.

### Sửa ô

Bấm "Sửa" trên dòng ô. Có thể đổi tên và các chữ mô tả mà không mất số liệu đã có. Với ô hệ thống, không đổi được mã, kiểu và biểu.

### Ẩn ô

Bấm "Ẩn" để ẩn một ô, không xóa. Ô mới chỉ tính từ kỳ bắt đầu. Các ô hệ thống (ví dụ S03 đến S11 của biểu số chung) không ẩn được. Trang ghi rõ: ô này dùng trong công thức và quy tắc kiểm tra nên không ẩn được và không đổi được mã, kiểu, biểu.

## Ngưỡng cảnh báo

Trang "Ngưỡng cảnh báo" có sáu ô, chia thành hai nhóm: nhóm "Số cao bất thường" và nhóm "Tăng giảm so với quý trước". Mỗi ô có khoảng cho phép và giá trị mặc định ngay dưới ô.

Đọc sáu ô theo lời thường như sau.

- "Gấp bao nhiêu lần mức giữa": nếu số của một đơn vị lớn hơn chừng này lần mức giữa của các đơn vị cùng loại, số đó bị đánh dấu cao bất thường. Mặc định 10.
- "Chiếm bao nhiêu phần trăm tổng": một đơn vị chiếm từ mức này trong tổng số thì được xét. Mặc định 50.
- "Ít nhất bao nhiêu đơn vị có số liệu": nếu có ít đơn vị hơn số này có số, máy chưa xét. Mặc định 5.
- "Số từ bao nhiêu trở lên mới xét": số nhỏ hơn mức này không bị đánh dấu cao bất thường. Mặc định 10.
- "Tăng giảm gấp bao nhiêu lần so với quý trước": thay đổi từ mức này trở lên thì bị đánh dấu. Mặc định 5.
- "Số từ bao nhiêu trở lên mới xét tăng giảm": số nhỏ hơn mức này không xét tăng giảm. Mặc định 10.

Mỗi ô chỉ nhận số nguyên trong khoảng cho phép. Bấm "Lưu ngưỡng" để lưu. Muốn đưa cả sáu ô về mặc định, bấm "Về mặc định" rồi xác nhận trong hộp hỏi.

Cảnh báo được tính lại mỗi lần mở trang, nên đổi ngưỡng là thấy kết quả ngay ở trang Phòng 2. Để thử, có thể đổi một ngưỡng rồi xem số dòng bị đánh dấu thay đổi, sau đó lưu lại đúng mặc định.

Cảnh báo chỉ là gợi ý. Đổi ngưỡng không sửa số liệu của đơn vị.

## Hồ sơ đơn vị và sửa đơn vị

Mở "Hồ sơ đơn vị", bấm tên đơn vị, rồi bấm "Sửa đơn vị". Form có:

- "Tên đơn vị". Tên đăng nhập của tài khoản đơn vị không đổi theo tên mới.
- "Loại đơn vị": Xã, phường; Sở, ngành; hoặc Cơ quan có việc riêng.
- "Mục việc riêng": chỉ với cơ quan có việc riêng. Phải chọn ít nhất một mục.
- "Biểu số riêng": "Không có" hoặc một biểu riêng.

Bấm "Xem trước ảnh hưởng" để xem số việc sẽ thêm và số việc sẽ bớt. Rồi bấm "Lưu". Khi việc đổi làm ảnh hưởng nhiều, máy yêu cầu gõ lại mã xác nhận.

Đổi loại đơn vị: số của đơn vị ở mọi kỳ sẽ chuyển sang loại mới trong bảng tổng hợp. Tổng toàn tỉnh không đổi.

Không sửa được những phần sau khi đơn vị đã có báo cáo quý đã gửi hoặc đã được xác nhận:

- Biểu số riêng, và việc đơn vị có phải nhập số chung hay không. Trang ghi rõ điều này và chỉ để lại lựa chọn đang lưu.
- Bỏ một mục việc riêng, hoặc đổi loại đơn vị, khi báo cáo đã gửi hoặc đã xác nhận có kết quả của nhóm việc đó. Trang nêu tên mục không bỏ được.

Nếu cần đổi những phần này, báo người hỗ trợ kỹ thuật.

## Sao lưu

Trang "Sao lưu" cho bấm "Sao lưu ngay" và xem danh sách các bản sao lưu. Cách sao lưu, sao lưu tự động, phục hồi và các câu máy báo được ghi trong bản hướng dẫn "Sao lưu và phục hồi dữ liệu". Đọc bản đó trước khi phục hồi. Phục hồi không làm trên trang web, chỉ làm trên máy chủ.

## Nhật ký

Trang "Nhật ký" ghi các việc đã làm: đăng nhập, cấp và khóa tài khoản, nhập danh sách, kỳ báo cáo, việc và ô số liệu, ngưỡng, sửa đơn vị, sao lưu, phục hồi và các thao tác của đơn vị và Phòng 2.

Lọc theo khoảng ngày, theo hành động, hoặc theo tên đăng nhập. Bấm "Bỏ lọc" để xem lại tất cả.

Dòng sửa danh mục có nút "Xem thay đổi". Bấm để xem phần "Trước" (giá trị cũ) và phần "Sau" (giá trị mới).

Không ai xóa được nhật ký, kể cả quản trị.

## Dữ liệu mẫu

Trang "Dữ liệu mẫu" cho biết số đơn vị mẫu và số tài khoản mẫu đang có. Trang nhắc: xóa dữ liệu mẫu trước khi đưa hệ thống vào dùng thật.

Bấm "Xóa toàn bộ dữ liệu mẫu", gõ đúng cụm từ "XOA DU LIEU MAU" để mở nút xác nhận, rồi bấm "Xóa dữ liệu mẫu". Việc này không hoàn lại được. Dữ liệu thật và nhật ký được giữ nguyên.

Làm việc này trước khi nhập đơn vị thật. Không làm khi đang có số liệu thật.

## Khi có người khác đang sửa cùng việc

Hệ thống chống sửa đè. Nếu có người vừa sửa cùng mục, máy không lưu và báo cho biết. Làm như sau: tải lại trang, xem lại thay đổi của người kia, rồi làm lại thao tác nếu vẫn cần.

## Quản trị không làm được

- Không xem được tổng quan và số liệu của đơn vị. Đó là việc của Phòng 2 và Lãnh đạo.
- Không sửa số liệu của đơn vị, không xác nhận, không trả lại, không hủy xác nhận báo cáo.
- Không xếp hạng đơn vị.

Khi cần một thao tác trên báo cáo của đơn vị, báo Phòng 2.

## Mở lại kỳ đã khóa

Đơn vị cần sửa báo cáo của kỳ đã khóa thì báo Phòng 2. Phòng 2 báo Quản trị. Chỉ Quản trị mở lại được kỳ. Trình tự:

1. Mở "Kỳ báo cáo", tìm kỳ có trạng thái "Đã khóa".
2. Bấm "Mở lại kỳ", ghi "Lý do mở lại (bắt buộc)", rồi xác nhận.
3. Báo Phòng 2 để đơn vị làm tiếp.
4. Khi xong, Phòng 2 báo Quản trị. Quản trị bấm "Khóa kỳ" lại.
