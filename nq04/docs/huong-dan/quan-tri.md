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

Để cấp lại mật khẩu cho nhiều tài khoản cùng lúc, đánh dấu các dòng cần làm, rồi bấm nút "Cấp lại mật khẩu cho ... tài khoản đã chọn". Mật khẩu cũ của các tài khoản đó mất hiệu lực ngay. Danh sách mật khẩu tạm chỉ tải được một lần, nên ghi lại hoặc tải về ngay.

### Cấp tài khoản cho Ban

Bấm "Cấp tài khoản của Ban" để mở phần điền thông tin. Điền các ô sau:

- "Tên đăng nhập": viết liền, không dấu.
- "Họ tên".
- "Quyền": chọn Thẩm định, Lãnh đạo hoặc Quản trị.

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
- "Sửa hạn nộp": đổi ngày hạn của kỳ đang có. Hộp hỏi có tên kỳ trong tiêu đề.
- "Mở kỳ": đơn vị bắt đầu nhập và gửi báo cáo của kỳ đó.
- "Khóa kỳ": kỳ đã khóa thì không ai sửa, gửi hay xác nhận được gì thuộc kỳ đó.
- "Mở lại kỳ": chỉ dùng cho kỳ đã khóa. Phải ghi "Lý do mở lại (bắt buộc)".

Trước khi bấm xác nhận trong mỗi hộp, đọc tên kỳ ở tiêu đề hộp. Tiêu đề có dạng "Khóa kỳ" kèm tên kỳ, ví dụ tên một quý hoặc "Số liệu nền đến 31/12/2026".

Dòng "Số liệu nền" (có nhãn "Số liệu nền" và đường kẻ riêng ở phía trên) là một kỳ, không phải một quý. Dòng này có nút "Khóa kỳ" riêng, đứng trước các dòng quý. Hộp khóa của kỳ này có thêm dòng cảnh báo: khóa kỳ này thì đơn vị không sửa được số liệu nền. Đừng bấm nhầm nút của dòng này khi định khóa một quý. Luôn đọc tên kỳ trong tiêu đề hộp trước khi bấm xác nhận.

Lưu ý khi mở kỳ. Nếu còn một quý trước chưa mở, máy hiện cảnh báo: quý đó chưa mở, và số tồn đầu quý sau sẽ lấy từ quý gần nhất đã mở. Có thể bấm "Hủy" để xem lại.

## Nhiệm vụ

Trang "Nhiệm vụ", trong mục "Quản trị", chia danh mục thành 14 nhóm. Mục "Danh mục nhiệm vụ" trên thanh mục là trang chỉ xem, không có nút thêm, sửa hay ẩn việc. Muốn thêm hay sửa việc thì vào "Quản trị", mục "Nhiệm vụ". Trang có câu: "Bấm vào một nhóm để xem việc, thêm việc, sửa hoặc ẩn việc của nhóm đó." Các nhóm đóng sẵn. Bấm vào tên nhóm để mở danh sách việc của nhóm đó. Chỉ khi nhóm đã mở mới thấy nút "Thêm việc vào nhóm ...".

Mỗi việc có mã, nội dung, thời hạn, và hai số đếm: số đơn vị có việc này, và số đơn vị đã khai.

### Thêm việc

1. Bấm vào tên nhóm, ví dụ "Việc chung".
2. Bấm nút "Thêm việc vào nhóm CHUNG" (tên nhóm đúng với nhóm đang mở).
3. Khi phần thêm việc mở ra, tiêu đề ghi mã việc mới, ví dụ "Thêm việc vào nhóm CHUNG (mã CHUNG-11)". Mã do máy tự cấp. Không cần gõ mã.

Điền các ô sau:

- "Nội dung việc" (đến 1.000 ký tự).
- "Tên rút gọn". Bắt buộc với việc chung, vì trang Tổng quan dùng tên này.
- "Thời hạn": ô này là ngày, gõ theo dạng dd/mm/yyyy. Việc lặp lại mỗi quý hoặc mỗi năm mà không có hạn thì để trống ô này. Không gõ chữ như "Hằng quý" vào ô này, máy sẽ báo lỗi.
- "Chu kỳ": "Không lặp lại", "Mỗi quý" hoặc "Mỗi năm". Phải có ít nhất một trong hai: thời hạn hoặc chu kỳ.
- "Kỳ bắt đầu" (khi việc lặp lại): chọn kỳ đầu tiên việc này áp dụng. Việc lặp lại chỉ tính từ kỳ được chọn, nên các quý trước không bị thiếu.
- "Cần nộp" (đến 300 ký tự).
- Hai hộp "Phải có bản PDF" và "Chỉ đánh dấu gửi theo đường văn bản mật". Không đánh dấu cả hai cùng lúc.

Bấm "Xem trước ảnh hưởng". Máy nêu việc sẽ hiện ở bao nhiêu đơn vị. Nếu thời hạn đã qua, máy nêu số đơn vị sẽ thấy việc quá hạn ngay, và phải gõ lại mã việc để xác nhận.

Bấm "Lưu".

Việc mới tự có ở mọi đơn vị thuộc nhóm, không cần làm gì thêm ở đơn vị.

### Sửa việc

Bấm "Sửa" trên dòng việc. Nội dung, tên rút gọn và "Cần nộp" sửa tự do. Khi đã có đơn vị khai việc này, sửa thời hạn, chu kỳ hoặc hai hộp thì trang nêu số đơn vị bị ảnh hưởng và phải gõ lại mã việc để xác nhận. Dữ liệu đơn vị đã khai không bị sửa theo.

Không đổi được mã của việc và không chuyển việc sang nhóm khác.

Tên mới của việc hiện ở mọi kỳ, kể cả trong tệp Excel và bản Word xuất lại của kỳ đã khóa. Số liệu không đổi, chỉ chữ đổi. Nên chỉ sửa tên để sửa lỗi chính tả hoặc làm rõ nghĩa. Không dùng để đổi thành một việc khác nghĩa: muốn đổi nghĩa thì ẩn việc cũ và thêm việc mới.

### Ẩn và hiện lại việc

Hệ thống không xóa việc. Bấm "Ẩn" để ẩn một việc. Hộp hỏi lại có ghi số đơn vị đã khai việc này. Nội dung đã khai được giữ nguyên.

Ẩn việc có hiệu lực từ quý đang diễn ra trở đi. Các quý đã kết thúc trước ngày ẩn vẫn giữ việc đó và số đã nhập.

Ví dụ: ẩn việc vào ngày 15/07/2027. Quý đang diễn ra là Quý III/2027, nên việc không còn ở Quý III và các quý sau. Quý II/2027 kết thúc ngày 30/06/2027, trước ngày ẩn, nên việc vẫn còn ở Quý II. Vì vậy, sau khi ẩn, mở Quý II vẫn thấy việc đó. Đây là điều đúng, không phải lỗi.

Muốn đưa việc lại, bấm "Hiện lại". Các quý nằm trong khoảng đã ẩn sẽ có việc đó ở tình trạng "chưa có số liệu".

## Biểu số liệu

Trang "Biểu số liệu" liệt kê các ô số liệu. Có một biểu "Số chung" và các biểu riêng: "Số riêng: Công an", "Số riêng: Viện Kiểm sát", "Số riêng: Tòa án". Mỗi ô có mã, tên, đơn vị tính, số đơn vị có số, và trạng thái "Đang dùng".

### Thêm ô số liệu

1. Bấm "Thêm ô số liệu".

Điền các ô sau:

- "Mã ô": một chữ cái hoặc hơn, rồi một đến hai chữ số. Máy gợi ý mã kế tiếp, ví dụ S13.
- "Tên ô", "Đơn vị tính", "Căn cứ" (đến 300 ký tự) và "Ai báo".
- "Kiểu đếm": "Đếm (số nguyên)" hoặc "Tiền (có hai chữ số lẻ)". Ô tiền có đơn vị tính là Triệu đồng và không đổi được.
- "Thuộc biểu": biểu chung hoặc một biểu riêng.
- "Kỳ bắt đầu": ô chỉ tính từ kỳ này trở đi. Máy đặt sẵn kỳ quý sớm nhất chưa có báo cáo nào đã gửi hoặc đã xác nhận. Muốn ô hiện từ một kỳ khác, chọn lại kỳ đó. Không chọn được kỳ đã khóa.

Bấm "Xem trước ảnh hưởng". Máy nêu số đơn vị phải nhập ô này. Nếu có đơn vị đã gửi báo cáo của kỳ đó, máy nêu thêm: ô mới ở các báo cáo đó là "chưa có số liệu". Muốn có số, Phòng 2 trả lại báo cáo để đơn vị bổ sung.

Bấm "Lưu". Máy báo đã thêm ô. Ô mới xếp cuối biểu của nó.

### Sửa ô

Bấm "Sửa" trên dòng ô. Tên, đơn vị tính, căn cứ và ai báo sửa tự do. Số liệu của các kỳ trước vẫn giữ nguyên.

Tên mới của ô hiện ở mọi kỳ, kể cả trong tệp Excel và bản Word xuất lại của kỳ đã khóa. Số liệu không đổi, chỉ chữ đổi. Nên chỉ sửa tên để sửa lỗi chính tả hoặc làm rõ nghĩa. Không dùng để đổi thành một ô khác nghĩa: muốn đổi nghĩa thì ẩn ô cũ và thêm ô mới.

Mã, kiểu và thuộc biểu chỉ sửa được khi ô chưa có số liệu nào, và ô đó không phải ô hệ thống.

### Ẩn ô

Bấm "Ẩn" để ẩn một ô, không xóa. Ô chỉ tính từ kỳ bắt đầu. Quy tắc quý đã kết thúc giữ nguyên như ở mục "Ẩn và hiện lại việc".

Tám ô hệ thống không ẩn được và không đổi kiểu: S03, S04, S05, S07, S08, S09, S10 và S11. Các ô này dùng trong công thức và quy tắc kiểm tra. Dưới mỗi ô như vậy, trang có dòng ghi lý do.

Khi một ô không sửa hoặc không ẩn được vì đã có số liệu, lý do cũng hiện ngay dưới các ô "Mã ô", "Kiểu đếm" hoặc "Thuộc biểu".

## Ngưỡng cảnh báo

Trang "Ngưỡng cảnh báo" có sáu ô, chia thành hai nhóm: "Số cao bất thường" và "Tăng giảm so với quý trước". Mỗi ô có khoảng cho phép và giá trị mặc định ngay dưới ô.

Đọc sáu ô theo lời thường như sau.

Nhóm "Số cao bất thường":

- "Gấp bao nhiêu lần mức giữa": số của một đơn vị gấp từ chừng này lần mức giữa của các đơn vị cùng loại trở lên thì bị đánh dấu. Mặc định 10. Ví dụ: mức giữa của các xã là 3, một xã báo 30. 30 gấp 10 lần mức giữa, bằng đúng mức 10 nên bị đánh dấu.
- "Chiếm bao nhiêu phần trăm tổng": số của đơn vị chiếm từ chừng này phần trăm tổng của các đơn vị cùng loại thì bị đánh dấu. Mặc định 50.
- "Ít nhất bao nhiêu đơn vị có số liệu": nếu có ít đơn vị có số liệu hơn mức này thì chưa xét cao bất thường. Mặc định 5.
- "Số từ bao nhiêu trở lên mới xét": số nhỏ hơn mức này không bị đánh dấu cao bất thường. Ô tiền tính bằng triệu đồng. Mặc định 10.

Nhóm "Tăng giảm so với quý trước":

- "Tăng giảm gấp bao nhiêu lần so với quý trước": số quý này gấp từ chừng này lần số quý trước trở lên, hoặc giảm còn từ một phần chừng này trở xuống (kể cả về 0), thì bị đánh dấu. Quý trước bằng 0 thì không xét. Mặc định 5. Ví dụ: quý trước là 4, quý này là 20. 20 gấp 5 lần 4, bằng đúng mức 5 nên bị đánh dấu.
- "Số từ bao nhiêu trở lên mới xét tăng giảm": nếu cả hai quý đều nhỏ hơn mức này thì không xét tăng giảm. Ô tiền tính bằng triệu đồng. Mặc định 10.

Mỗi ô chỉ nhận số nguyên trong khoảng cho phép. Bấm "Lưu ngưỡng" để lưu. Muốn đưa cả sáu ô về mặc định, bấm "Về mặc định" rồi bấm nút xác nhận trong hộp hỏi.

Cảnh báo được tính lại mỗi lần mở trang, nên đổi ngưỡng là thấy kết quả ngay ở trang Phòng 2.

Cảnh báo chỉ là gợi ý. Đổi ngưỡng không sửa số liệu của đơn vị.

## Hồ sơ đơn vị và sửa đơn vị

Mở "Hồ sơ đơn vị", bấm tên đơn vị, rồi bấm "Sửa đơn vị". Trang có các ô:

- "Tên đơn vị". Tên đăng nhập của tài khoản đơn vị không đổi theo tên mới.
- "Loại đơn vị": Xã, phường; Sở, ngành; hoặc Cơ quan có việc riêng.
- "Mục việc riêng": chỉ với cơ quan có việc riêng. Phải chọn ít nhất một mục.
- "Biểu số riêng": "Không có" hoặc một biểu riêng.

Bấm "Xem trước ảnh hưởng" để xem số việc sẽ thêm và số việc sẽ bớt. Rồi bấm "Lưu". Khi có việc đơn vị đã khai bị ảnh hưởng, hoặc khi đổi loại đơn vị mà báo cáo đã xác nhận, máy yêu cầu gõ lại tên đơn vị để xác nhận.

Đổi loại đơn vị: số của đơn vị ở mọi kỳ sẽ chuyển sang loại mới trong bảng tổng hợp. Tổng toàn tỉnh không đổi.

Khi đơn vị đã có báo cáo quý đã gửi hoặc đã được xác nhận, một số phần bị khóa. Lý do hiện ngay dưới từng phần:

- Dưới "Mục việc riêng" có mục đã có kết quả: báo cáo quý đã gửi hoặc đã xác nhận có kết quả việc của mục này nên không bỏ được.
- Dưới mục quyết định việc nhập số chung: đơn vị không đổi được mục này, vì nó quyết định đơn vị có phải nhập số chung hay không.

Mục IV.3 (Đảng ủy UBND tỉnh) là nhóm miễn việc chung: đơn vị có mục này không phải nhập số chung. Vì vậy, với đơn vị đã có báo cáo đã gửi hoặc đã xác nhận, không thêm và không bỏ được riêng mục IV.3. Muốn đổi, báo người hỗ trợ kỹ thuật.
- Dưới "Biểu số riêng": không đổi được biểu số riêng.
- Ô "Loại đơn vị" bị khóa khi đổi loại sẽ làm mất phần đã chốt. Lý do hiện ngay dưới ô: không đổi được loại đơn vị, vì đơn vị đã có báo cáo đã gửi hoặc đã xác nhận và đổi loại sẽ làm mất phần đã chốt.

Nếu cần đổi những phần này, báo người hỗ trợ kỹ thuật.

## Sao lưu

Trang "Sao lưu" cho bấm "Sao lưu ngay" và xem danh sách các bản sao lưu. Khi chưa có bản nào, đầu trang có dòng "Chưa có bản sao lưu nào. Vào Sao lưu để sao lưu ngay." Cách sao lưu, sao lưu tự động, phục hồi và các câu máy báo được ghi trong bản hướng dẫn "Sao lưu và phục hồi dữ liệu". Đọc bản đó trước khi phục hồi. Phục hồi không làm trên trang web, chỉ làm trên máy chủ.

## Nhật ký

Trang "Nhật ký" ghi các việc đã làm: đăng nhập, cấp và khóa tài khoản, nhập danh sách, kỳ báo cáo, việc và ô số liệu, ngưỡng, sửa đơn vị, sao lưu, phục hồi và các thao tác của đơn vị và Phòng 2.

Lọc theo khoảng ngày, theo hành động, hoặc theo tên đăng nhập. Bấm "Bỏ lọc" để xem lại tất cả.

Dòng sửa danh mục có nút "Xem thay đổi". Bấm để xem phần "Trước" (giá trị cũ) và phần "Sau" (giá trị mới).

Dòng xuất tệp ghi loại tệp, ví dụ "Loại tệp: Báo cáo quý (Word)", "Nhiệm vụ (Excel)" hoặc "Số liệu (Excel)". Cột "Đối tượng" ghi mã của việc hoặc ô, ví dụ "Việc CHUNG-11" hoặc "Ô S13", hoặc tên đơn vị.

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

## Khi thấy câu báo chờ

| Câu máy báo | Nghĩa là | Làm gì |
|---|---|---|
| `Thao tác quá nhanh. Chờ khoảng N phút rồi thử lại.` | Trong một lúc, hệ thống nhận quá nhiều thao tác từ máy này. | Chờ đúng số phút máy báo (N), rồi thử lại. |
| `Tài khoản này đang tải một tệp khác lên. Chờ xong rồi tải tiếp.` | Khi nhập danh sách đơn vị từ Excel, tệp trước của tài khoản này vẫn đang được tải. | Chờ tệp đó xong, rồi tải tiếp. |

Câu chờ hiện trong **khung vàng có nhãn "Chờ một lát"**. Đây **không phải lỗi của anh** và **không mất dữ liệu**. Chờ hết khoảng thời gian ghi trong câu, rồi bấm **Thử lại** hoặc làm lại thao tác. Khung màu đỏ là chuyện khác, ví dụ câu về tạm khóa khi nhập sai mật khẩu nhiều lần.

### Khi tải tệp Excel bị hủy giữa chừng

Đây là **lỗi**. Câu hiện trong **khung đỏ có nhãn "Lỗi"**, không phải câu chờ. Tệp **chưa được nhận**, nên danh sách chưa được nhập và không có gì phải hoàn tác. Máy có thể báo `Đường truyền ngừng quá 30 giây nên đã hủy lượt tải. Kiểm tra mạng rồi tải lại.`

Làm như sau: kiểm tra mạng, rồi tải lại tệp Excel đó.

## Mở lại kỳ đã khóa

Đơn vị cần sửa báo cáo của kỳ đã khóa thì báo Phòng 2. Phòng 2 báo Quản trị. Chỉ Quản trị mở lại được kỳ. Trình tự:

1. Mở "Kỳ báo cáo", tìm kỳ có trạng thái "Đã khóa".
2. Bấm "Mở lại kỳ", đọc tên kỳ trong tiêu đề hộp, ghi "Lý do mở lại (bắt buộc)", rồi xác nhận.
3. Báo Phòng 2 để đơn vị làm tiếp.
4. Khi xong, Phòng 2 báo Quản trị. Quản trị bấm "Khóa kỳ" lại, và đọc tên kỳ trong hộp trước khi xác nhận.
