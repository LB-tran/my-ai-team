# BÁO CÁO KIỂM TOÁN BẢO MẬT & CHẤT LƯỢNG

- **Trạng thái:** `PASSED`
- **Lần kiểm toán:** 9 — kiểm toán lại sau khi các sub-agent sửa theo kết quả lần 8 (`ARCHITECTURE.md` mục 14, **quyết định 45**). **Kết quả đầy đủ của lần 9 nằm ở mục L9** (ngay dưới phần đầu này). Mục 0 là báo cáo của lần 8 (trạng thái lúc đó: `FAILED`), các mục 1, 2, 3, 5, 6 là báo cáo của lần 7 (`PASSED`); tất cả giữ làm lịch sử. Mục 4 (danh sách phát hiện) đã được cập nhật tình trạng xử lý cho SEC-008, INFO-22, INFO-23, INFO-24.
- **Ngày kiểm toán:** 2026-12-17
- **Người thực hiện:** sub-agent `security-qa`
- **Phạm vi:** thay đổi `0d23a81..3623465` trên nhánh `claude/epic-wozniak-lzdt8u` (ba commit `223ad62`, `537e317`, `3623465`; 6 tệp): `src/models/env.ts` (45(a)), `src/auth/middleware.ts` (45(b)), `scripts/thu-nghiem-docker.sh` (45(c), (e), (f)), `docs/THU_NGHIEM_CODESPACES.md` (45(d), (e), (f) và đoạn "Đánh đổi"), `README.md` (45(f)), `ARCHITECTURE.md` (hai dòng Leader ghi kết quả kiểm chứng sau khi sửa; lời văn quyết định 45 đã có từ `0d23a81`). Đặc tả: quyết định 45, cùng các quyết định 43, 44 mà nó sửa đổi.
- **Commit được kiểm toán:** mã, script và tài liệu ở **`3623465`** (HEAD và cây làm việc sạch khi nhận việc). `security-qa` không commit, không push. Trong lúc tôi đang viết báo cáo, nhánh có thêm commit lưu tiến độ **`3d057da`** ("WIP: security-qa đang cập nhật test…", **không do `security-qa` tạo**): `git diff 3623465..3d057da` chỉ gồm 5 tệp test của lần 9 (mục L9.4) và một bản `AUDIT.md` chưa hoàn chỉnh — không đụng `src/`, script, tài liệu hay cấu hình (đã kiểm: 0 dòng khác ngoài `tests/` và `AUDIT.md`). Vì vậy mọi kết luận về `3623465` áp dụng nguyên cho `3d057da`. **Cây làm việc khi kết thúc khác HEAD `3d057da` ở đúng hai tệp: `AUDIT.md` (bản hoàn chỉnh này) và `tests/security/origin-list.test.ts` (bản sửa lỗi sót tiến trình, mục L9.9) — cả hai CHƯA được commit.**
- **Lý do `PASSED`:** **không còn phát hiện SEC nào mở** — SEC-001 … SEC-008 đều ĐÃ SỬA và được kiểm chứng. SEC-008 đã sửa theo 45(a): tôi thử 100 giá trị `APP_ORIGIN` và không tìm được giá trị nào lách qua (mục L9.6); 7 test đỏ có chủ đích của lần 8 nay xanh. INFO-22, INFO-23, INFO-24 đã sửa; điểm "cần kiểm chứng" của lần 8 đã được xử lý (mục L9.1). Mọi lệnh đạt: `npm test` **41 tệp, 3592/3592 đạt ở cả bốn lần chạy toàn bộ** (hai lần liên tiếp, rồi thêm hai lần liên tiếp với bản test cuối cùng; không có đỏ giả), `npm run typecheck` sạch, `npm run build` thành công, `npm audit` và `npm audit --omit=dev` đều 0. **Không có phát hiện mới mang mã; không có phát hiện mức Nghiêm trọng/Cao/Trung bình/Thấp.** Còn 6 khuyến nghị nhỏ về script và câu chữ tài liệu, không chặn (mục L9.2). **Một sự cố do chính `security-qa` gây ra đã được phát hiện, xử lý và khai báo ở mục L9.9:** test của tôi viết ở lần 8 để sót hai tiến trình máy chủ thử (cổng 39476, 39477) chạy từ lần 8 tới lần 9; đã dừng hai tiến trình đó, sửa test và thêm phép kiểm chống tái diễn. **Điều `PASSED` này KHÔNG bao gồm** (mục L9.9): tôi không dùng Docker (phần Docker thật do Leader đo, ghi tách riêng); chưa ai thử trên Codespaces thật; Public Suffix List bản hiện hành và tài liệu của GitHub chưa đối chiếu được.
- **Lịch sử (phần đầu báo cáo của lần 8, giữ nguyên văn; trạng thái lúc đó là `FAILED`):**
  - **Lần kiểm toán (lần 8):** 8 — phần "thử nghiệm bằng Docker trên GitHub Codespaces" (`ARCHITECTURE.md` mục 14, quyết định 37–44). **Kết quả đầy đủ của lần 8 nằm ở mục 0**; các phát hiện mới (SEC-008, INFO-22, INFO-23, INFO-24) nằm ở đầu mục 4. Các mục 1, 2, 3, 5, 6 là báo cáo của lần 7 (trạng thái lúc đó: `PASSED`), giữ nguyên làm lịch sử.
  - **Phạm vi (lần 8):** thay đổi `d98d781..043efbe` trên nhánh `claude/epic-wozniak-lzdt8u`: `src/models/env.ts`, `src/auth/middleware.ts`, `src/api/server.ts`, `scripts/thu-nghiem-docker.sh` (mới), `docs/THU_NGHIEM_CODESPACES.md` (mới), `README.md`, `docs/TRIEN_KHAI.md`, `.env.example`, chú thích trong `Dockerfile`/`docker-compose.yml`. Đặc tả: quyết định 37–44.
  - **Commit được kiểm toán (lần 8):** mã, script và tài liệu ở **`03a4006`**. HEAD khi kết thúc đợt là `043efbe`; `git diff --stat 03a4006..043efbe` chỉ có `ARCHITECTURE.md` (Leader ghi kết quả kiểm chứng Docker vào quyết định 42 và làm rõ câu "đúng ba trường" của quyết định 44), không đổi mã, script hay tài liệu hướng dẫn. Cây làm việc khi kết thúc: chỉ có thay đổi ở `tests/` và `AUDIT.md`.
  - **Lý do `FAILED` ở lần 8 (không còn là trạng thái hiện hành):** còn **một phát hiện SEC mở — SEC-008 (mức Thấp, `backend`, `src/models/env.ts` dòng 23–30)**: phần tử `APP_ORIGIN` có ký tự đại diện `*` trong tên máy (ví dụ `https://*.example.gov.vn`) được CHẤP NHẬN lúc khởi động, trái quyết định 43 ("không ký tự đại diện … sai định dạng → từ chối khởi động") và trái chính thông báo lỗi của mã. Vì vậy `npm test` còn **7 test đỏ có chủ đích** (3431/3438 đạt). Mọi lệnh khác đạt: `npm run typecheck` sạch, `npm run build` thành công, `npm audit` và `npm audit --omit=dev` đều 0. **Không có phát hiện mức Nghiêm trọng/Cao/Trung bình.** SEC-008 không nới lỏng phép kiểm tra nguồn gốc (middleware so chuỗi chính xác nên `*` không bao giờ khớp tên miền thật — đã có test); hậu quả là cấu hình sai lọt qua lúc khởi động và chỉ lộ ra bằng lỗi 403 khi đăng nhập, đúng tình trạng mà quyết định 43 muốn loại bỏ. Ngoài ra có ba mục Thông tin mới không chặn nhưng đề nghị xử lý cùng đợt (INFO-22 script, INFO-23 tài liệu, INFO-24 đánh đổi của quyết định 43) và một điểm cần Leader kiểm chứng bằng Docker thật (mục 0.1).
- **Lịch sử (phần đầu báo cáo của lần 7, giữ nguyên văn):**
  - **Lần kiểm toán 7 và các lần trước:** 7, kèm **hai lượt chốt tài liệu** (lần 7: xác nhận việc bịt phần sót của INFO-20 theo phần bổ sung của quyết định 34, `ARCHITECTURE.md` mục 13.E, ở `3e11ebd`; lượt chốt thứ nhất: đối chiếu phần sửa tài liệu cho INFO-21 ở `d44c58e`; lượt chốt cuối: đối chiếu phần hoàn thiện mục 2.6 theo quyết định 36 ở `55f4426`; mã tính năng không đổi qua cả hai lượt chốt. Lần 1 kết thúc ở `1aa16d8` với 4 phát hiện Thấp và 14 test đỏ; lần 2 ở `f9036ea` (SEC-005); lần 3 ở `b26441d` (SEC-006); lần 4 ở `92a0ffb` (SEC-007, 18 test đỏ); lần 5 ở `a209340` — SEC-007 ĐÃ SỬA, phát hiện INFO-20, `PASSED`; lần 6 ở `be36e0b` — INFO-20 đã sửa cho đường dẫn thông thường nhưng còn một lối lách qua `/api/..`, `PASSED`)
  - **Ngày kiểm toán (lần 7):** 2026-12-16
  - **Phạm vi (lần 7):** hẹp — phần thay đổi `db24000..3e11ebd`: (a) đo lại bằng phép đo của riêng `security-qa` các đường đã rò ở lần 6 và tìm đường vòng khác tới `express.static`/`sendFile` mà không qua bộ hoãn (mã hóa phần trăm, hoa thường, `//`, `\`, `;`, `%00`, dấu chấm cuối, dạng tuyệt đối, `HEAD`, HTTP/1.0); (b) xác nhận hành vi `/api` thật và header/mã trạng thái của tệp tĩnh/SPA không đổi; (c) bổ sung các đường lách vào test hồi quy của quyết định 34; (d) chạy lại toàn bộ lệnh (2 lần chạy test toàn bộ); (e) lập danh sách đầy đủ các mục INFO để Leader dùng cho báo cáo tổng kết. **Hai lượt chốt (chỉ tài liệu):** đối chiếu phần thay đổi `0810b86..d44c58e` rồi `d7a8577..55f4426` (`docs/TRIEN_KHAI.md`, `README.md`, `.env.example`, `ARCHITECTURE.md`) với mã, `docker-compose.yml` và các quyết định 35 (phần bổ sung), 36; mỗi lượt chạy lại `npm test` một lần và `npm run typecheck`; không build lại, không đo lại hành vi máy chủ.
  - **Commit được kiểm toán (lần 7):** mã tính năng ở `3e11ebd` (nhánh `claude/epic-wozniak-lzdt8u`; lần 7); tài liệu ở **`55f4426`** (HEAD ở lượt chốt cuối; lượt chốt thứ nhất ở `d44c58e`). Từ `3e11ebd` đến `55f4426`, `src/`, `prisma/`, `docker-compose.yml`, `Dockerfile`, `package.json`, `package-lock.json` không đổi và `tests/` không đổi kể từ `0810b86` (kiểm lại bằng `git diff --stat` ở lượt chốt cuối). So với `db24000` (lần 6), `3e11ebd` chỉ đổi `src/api/app.ts` (hàm `isApiPath` dùng chung ở 3 chỗ; `express.static` được bọc: đường dẫn `/api` thì `next()`, còn lại mới gọi `serveStatic`) và `ARCHITECTURE.md` (bổ sung quyết định 34). So với `3e11ebd`, `tests/` chỉ khác đúng phần bổ sung của lần 7 (commit `0810b86`); tài liệu và `ARCHITECTURE.md` đổi ở `b153a59`, `d44c58e`, `f61df4d`, `55f4426`. Cây làm việc khi kết thúc lượt chốt cuối: chỉ có thay đổi ở chính `AUDIT.md`.
  - **Lý do `PASSED` ở lần 7 (không còn là trạng thái hiện hành):** không còn phát hiện SEC nào mở — SEC-001 … SEC-007 đều ĐÃ SỬA và được kiểm chứng. Toàn bộ **2037 test đạt** (2 lần chạy toàn bộ), `npm run typecheck` và `npm run build` sạch, `npm audit` và `npm audit --omit=dev` đều 0. **INFO-20 nay ĐÃ SỬA trọn vẹn theo quyết định 34**: lối lách tìm thấy ở lần 6 đã bị bịt (đo độc lập trong tiến trình và trên bản dựng: mọi đường dẫn bắt đầu bằng `/api` nhận `404` JSON `no-store`, không tệp nào được mở; mọi cách viết khác phân giải về tệp có thật đều đi qua bộ hoãn; 0 mô tả tệp bị giữ ở tất cả 43 + 38 biến thể đã thử) và tôi không tìm được đường vòng nào khác. Mục ghi nhận về tài liệu nêu ở lần 7, **INFO-21** (hướng dẫn cho cấu hình Docker có reverse proxy ở máy khác không còn câu yêu cầu giới hạn cổng 3000 cho IP của proxy), **ĐÃ SỬA**: phần chính ở `d44c58e` (yêu cầu tường lửa được khôi phục đầy đủ và nhất quán), phần tinh chỉnh ở `55f4426` theo quyết định 36 (ba điểm được sửa trong tài liệu, hai điểm được xử lý bằng ghi chú thận trọng). Đối chiếu ở lượt chốt cuối: tài liệu đáp ứng đủ quyết định 36, khớp `docker-compose.yml` và mã, **không có câu nào sai hoặc gây hại khi làm theo**, không có điều chưa kiểm chứng nào được viết như đã kiểm chứng; còn 4 khuyến nghị về độ đầy đủ/diễn đạt (mục 4), không chặn và không mang mã INFO. Ở lượt chốt cuối: `npm test` 2037/2037, `npm run typecheck` sạch, `npm audit` (cả hai chế độ) 0. Không có phát hiện mức Nghiêm trọng/Cao/Trung bình.

---

## L9. Kiểm toán lần 9 — kiểm toán lại sau khi sửa theo quyết định 45 (KẾT QUẢ HIỆN HÀNH)

Số liệu trong mục này do `security-qa` tự đo, trừ những chỗ ghi rõ "dữ kiện của Leader" (mục L9.9).

### L9.1. Tình trạng các mục của lần 8

| Mục của lần 8 | Tình trạng ở lần 9 | Sửa ở đâu | Cách tôi kiểm chứng |
|---|---|---|---|
| **SEC-008** (Thấp, `backend`) — `APP_ORIGIN` nhận phần tử có `*` | **ĐÃ SỬA** | `223ad62`, `src/models/env.ts:16-21` (`isValidHostname`) và `:34`; quyết định 45(a) | 100 giá trị thử bằng tiến trình con, không giá trị nào lách (mục L9.6). 7 test `[SEC-008]` xanh; thêm 66 test. Đối chứng âm: bộ test mới chạy trên mã cũ (`0d23a81`) đỏ 41/139. |
| **INFO-22** (`ops-docs`) — script dùng biến môi trường chưa kiểm tra | **ĐÃ SỬA** | `537e317`, `scripts/thu-nghiem-docker.sh:241-277` (`kiem_cong`, `kiem_tra_bien_dau_vao`), gọi ở `:435` trước mọi bước; `:188` cho `APP_PORT` đọc từ `.env`; quyết định 45(c) | Tái hiện lại toàn bộ ca của lần 8 (thực thi lệnh qua số học, bát phân, tràn số, chèn dòng vào `.env`): tất cả dừng mã 1 trước mọi bước (mục L9.7). Thêm 82 test. Đối chứng âm: bộ test mới chạy trên script cũ đỏ 88/125. |
| **INFO-23** (`ops-docs`) — tài liệu bảo thêm "đúng giá trị" lấy từ log | **ĐÃ SỬA** | `537e317`, `docs/THU_NGHIEM_CODESPACES.md:156-157` (mục 9, bước 5); quyết định 45(d) | Đọc đối chiếu: chỉ thêm khi là địa chỉ của chính bản thử hoặc `http(s)://localhost:<cổng>`; tên miền lạ thì không thêm; có nhắc đối chiếu thời điểm. Khớp hành vi mã (lý do `origin-not-allowed`/`cross-site`). |
| **INFO-24** (Leader / `core-lead` / `ops-docs`) — đánh đổi của quyết định 43 với trang cùng site | **ĐÃ SỬA** (cả mã và câu chữ) | Mã: `223ad62`, `src/auth/middleware.ts:124-138`; quyết định 45(b). Tài liệu: `docs/THU_NGHIEM_CODESPACES.md:120-125` và `:229` | Bảng chân trị mới (mục L9.5): hơn một origin → `same-site` luôn bị chặn; một origin không đổi ô nào. 1290 test ở hai tệp ma trận. Đối chứng âm: bộ test mới chạy trên mã cũ đỏ 11/918 ở cấu hình ba origin và **xanh 372/372 ở cấu hình một origin** (tức cùng bộ kỳ vọng đúng với cả mã cũ lẫn mã mới). |
| **Cần kiểm chứng** — `docker compose down -v` khi không có `.env` | **ĐÃ XỬ LÝ** | `537e317`, `scripts/thu-nghiem-docker.sh:315`; `docs/THU_NGHIEM_CODESPACES.md:204-208`; quyết định 45(e) | Phần của tôi: script (với `docker` giả) in đúng nguyên văn `(cd / && docker compose -p bnc down -v)`, tên project theo `COMPOSE_PROJECT_NAME` đã kiểm, và KHÔNG tự chạy lệnh `down` nào; tài liệu khớp script. **Phần Docker thật là dữ kiện của Leader** (mục L9.9): nghi vấn của lần 8 là đúng, lệnh mới chạy được. |
| Khuyến nghị nhỏ (1) — `README.md:155` "Phải là URL đầy đủ" | **ĐÃ SỬA** | `537e317`, `README.md:155`; 45(f) | Câu mới khớp `env.ts` (origin, không đường dẫn, không `/` cuối, có thể là danh sách). |
| Khuyến nghị nhỏ (2) — tài liệu ghi "không khoảng trắng" quanh dấu phẩy | Giữ nguyên (chấp nhận) | — | Tài liệu chặt hơn mã, vô hại; không cần sửa. |
| Khuyến nghị nhỏ (3) — `.env` có sẵn ở quyền rộng hơn 600 | **ĐÃ SỬA** | `537e317`, `scripts/thu-nghiem-docker.sh:306-309`; 45(c) | Quyền 644/640/604/660/666/755 → 600, đúng một dòng thông báo, nội dung nguyên từng byte, không in nội dung (mục L9.7). |
| Khuyến nghị nhỏ (4) — ShellCheck SC2207 | **ĐÃ SỬA** | `537e317`, `scripts/thu-nghiem-docker.sh:68-69`; 45(f) | ShellCheck 0.12.0: 0 cảnh báo; `bash -n` sạch; bộ đệm ngẫu nhiên vẫn nạp đúng 4096 giá trị trong 0..255. |
| Khuyến nghị nhỏ (5) — thông tin lấy từ tài liệu GitHub | **ĐÃ GHI RÕ** | `docs/THU_NGHIEM_CODESPACES.md:116`, `:214` | Tài liệu nay ghi "tra cứu ngày 17/12/2026; nhóm phát triển chưa tự kiểm chứng". Nội dung vẫn chưa ai đối chiếu được (mục L9.9). |

### L9.2. Khuyến nghị mới của lần 9 (không mang mã, **không chặn**, phụ trách `ops-docs`)

Không có phát hiện mới mang mã SEC hay INFO. Sáu điểm dưới đây không mở ra đường vượt quyền hay lộ bí mật nào: điểm 3, 4, 6 thất bại theo hướng an toàn; điểm 1 và 2 là bước gia cố (siết quyền `.env` có sẵn) bị bỏ qua mà không báo trong tình huống hiếm; điểm 5 là câu chữ. Ghi lại để xử lý khi tiện:

1. `scripts/thu-nghiem-docker.sh:306` — khi `.env` là liên kết tượng trưng trỏ tới một tệp quyền rộng (thử với 644), script không siết quyền (đúng chủ ý "không đụng liên kết") nhưng cũng không in lưu ý nào. Đề xuất: in một dòng lưu ý rằng `.env` là liên kết và quyền của tệp đích không được kiểm.
2. `scripts/thu-nghiem-docker.sh:306` — phép kiểm quyền dựa vào lệnh `find`; nếu máy không có `find` thì bước siết quyền bị bỏ qua im lặng (đo với `PATH` không có `find`: thoát 0, tệp vẫn 644). Máy Linux/Codespaces thông thường luôn có `find`. Đề xuất: kiểm `command -v find` cùng chỗ kiểm `docker`, hoặc gọi `chmod 600` cho mọi tệp thường không phải liên kết mà không cần `find`.
3. `scripts/thu-nghiem-docker.sh:248-250`, `:307` — khi `chmod` thất bại (giả lập tệp không thuộc người đang chạy bằng `chmod` giả, vì phiên kiểm toán chạy với quyền root), script dừng với mã khác 0 và không chạy `compose up` (đúng), nhưng chỉ có dòng lỗi thô của `chmod`, không có dòng `LỖI:` giải thích. Đề xuất: `dat_quyen_600 || die "Không đặt được quyền 600 cho .env …"`.
4. `scripts/thu-nghiem-docker.sh:255-277` — biểu thức kiểm `GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN` nhận nhãn rỗng (`a..b`) và `CODESPACE_NAME` dài tới 100 ký tự, trong khi `src/models/env.ts` (45(a)) từ chối nhãn rỗng và nhãn dài hơn 63 ký tự. Hệ quả đóng: `.env` được tạo, container `app` không khởi động, script báo lỗi ở bước chờ `/api/healthz`. Hai biến này do GitHub đặt nên khó gặp. Đúng nguyên văn 45(c); nếu muốn báo lỗi sớm thì siết biểu thức theo nhãn DNS.
5. `docs/THU_NGHIEM_CODESPACES.md:123` — câu "ứng dụng từ chối **mọi yêu cầu** mà trình duyệt đánh dấu là `same-site` hoặc `cross-site`" rộng hơn thực tế: phép kiểm này chỉ áp dụng cho đăng nhập và các thao tác thay đổi dữ liệu; yêu cầu đọc (`GET`) không qua phép kiểm này (dữ liệu đọc được bảo vệ bằng cookie phiên và việc ứng dụng không cấp CORS). Đề xuất: "mọi yêu cầu đăng nhập và thay đổi dữ liệu". Làm theo câu hiện tại không gây hại.
6. `scripts/thu-nghiem-docker.sh:326-358` (còn lại từ phần "ghi nhận kèm theo" của INFO-22 ở lần 8; quyết định 45 không đề cập) — nếu việc ghi `.env` hỏng giữa chừng thì tệp dở bị để lại. Đo bằng lệnh `cat` giả ghi 5 dòng rồi thất bại: lượt 1 dừng mã 1 với `LỖI: Không ghi được tệp .env.`, còn lại tệp 5 dòng (quyền 600, chưa có dòng mật khẩu nào); lượt 2 báo "Đã có .env: giữ nguyên" và đi tiếp tới `docker compose up` (với `docker` giả). Trên Docker thật, Compose nhiều khả năng từ chối vì thiếu biến bắt buộc `${…:?…}` của `docker-compose.yml` — suy ra từ tệp cấu hình, tôi không đo. Đề xuất: xóa tệp dở trong nhánh lỗi, hoặc ghi ra tệp tạm cùng thư mục rồi đổi tên.

### L9.3. Kết quả các lệnh (do `security-qa` tự chạy trên mã `3623465` cùng 5 tệp test của lần 9)

| Lệnh | Kết quả lần 9 | Lần 8 |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`, gồm cả `tests/`) | Sạch, 0 lỗi (chạy 2 lần: trước các lần chạy test, và sau khi sửa `origin-list.test.ts`). | Sạch |
| `npm run build` | Thành công (`dist/server/index.js` 287,3 kB). Không chiếm cổng nào. | Thành công |
| `npm test`, lần chạy 1 | **41 tệp, 3592 test: 3592 đạt, 0 trượt**; 190,89 s. | 3431/3438 (7 đỏ của SEC-008) |
| `npm test`, lần chạy 2 (liền sau lần 1, không đổi gì) | **41 tệp, 3592 test: 3592 đạt, 0 trượt**; 194,34 s. | |
| `npm test`, lần chạy 3 (sau khi sửa lỗi sót tiến trình trong `origin-list.test.ts`, mục L9.9 — **bản test cuối cùng**) | **41 tệp, 3592 test: 3592 đạt, 0 trượt**; 197,23 s. Sau khi chạy: không còn tiến trình máy chủ thử nào. | |
| `npm test`, lần chạy 4 (liền sau lần 3, không đổi gì) | **41 tệp, 3592 test: 3592 đạt, 0 trượt**; 202,28 s. Không có đỏ giả ở cả bốn lần; sau khi chạy không còn tiến trình máy chủ thử nào. | |
| `npm audit` | 0 lỗ hổng. | 0 |
| `npm audit --omit=dev` | 0 lỗ hổng. | 0 |

Mỗi lúc chỉ một tiến trình vitest. Không có `skip`/`todo`/`only` trong `tests/` (đã quét). Chạy riêng trước khi chạy toàn bộ: `origin-list` + `origin-single` 1290/1290, `app-origin-env` 139/139, `trial-script` 125/125; `origin-list` chạy riêng lại sau khi sửa: 918/918. Sau lần sửa `AUDIT.md` cuối cùng, `static-analysis` + `env-guard` (bộ rà bí mật, quét cả tài liệu) được chạy lại — kết quả ghi ở cuối mục L9.9. Ngoài ra: ShellCheck 0.12.0 và `bash -n` trên script đều sạch.

### L9.4. Test sửa và thêm ở lần 9 (3438 → 3592 test, +154; vẫn 41 tệp)

| Tệp | Số test | Thay đổi |
|---|---:|---|
| `tests/helpers/origin-matrix.ts` (dùng chung) | — | Bảng đối chứng `specOracle` viết lại theo quyết định 43 + 45(b): `same-site` chỉ được qua khi danh sách có đúng một origin và `Origin` thuộc danh sách. Bản chép logic cũ `legacyAllowed` giữ nguyên. |
| `tests/security/origin-list.test.ts` | 915 → 918 | Ba origin: số tổ hợp được qua 15 → **12**; khẳng định không ô `same-site` nào được qua; ba ca "same-site + Origin trong danh sách" đổi từ "được nhận" thành "BỊ CHẶN ở cả đăng nhập và route ghi" (403, không cookie, không thêm phiên, không ghi dữ liệu); thêm ba ca "cùng Origin với `same-origin` → vẫn được nhận"; thêm ca lý do log (`cross-site` khi Origin thuộc danh sách, `origin-not-allowed` khi Origin lạ dù `same-site`). Một ca của quyết định 44 đổi header phụ từ `same-site` sang `none` để vẫn đo đúng điều nó cần đo (sai CSRF token thì không ghi dòng chẩn đoán). **Nhóm E (máy chủ thật chạy bằng tiến trình con) được sửa lỗi sót tiến trình** (mục L9.9): tiến trình con chạy trong nhóm tiến trình riêng và cả nhóm bị dừng; dùng cổng rảnh do hệ điều hành cấp thay cho cổng cố định 39476/39477; bỏ nhánh chấp nhận "cổng bận"; thêm khẳng định máy chủ thật sự lắng nghe đúng cổng thử và cổng được nhả sau khi dừng. Số test không đổi. |
| `tests/security/origin-single.test.ts` | 369 → 372 | **Không đổi kỳ vọng cũ nào.** Thêm 3 ca: một origin, `same-site` + đúng Origin → 200/201 và không có dòng chẩn đoán; `same-site` không Origin → `cross-site`; Origin khác → `origin-not-allowed`. |
| `tests/security/app-origin-env.test.ts` | 73 → 139 | Nhóm `[SEC-008]` chuyển thành hồi quy (7 ca, nay xanh). Thêm: 8 giá trị hợp lệ theo 45(a) (IPv4, IPv6 chuẩn hóa, nhãn 63 ký tự, tên máy 253 ký tự, nhãn số, `xn--`…); bảng giá trị phải bị từ chối (gạch dưới, `{ten}`, nhãn rỗng, `-` đầu/cuối, dấu chấm đầu/cuối, nhãn 64, tên máy 254, 16 ký tự đặc biệt, mã hóa phần trăm, chữ toàn chiều rộng, dấu chấm Đông Á, IPv4 dạng lạ, IPv6 có zone/viết hoa/thiếu ngoặc, vị trí thứ 2–4); ranh giới 45(b) với danh sách 1/2/3/5 origin ở cả `verifyLoginRequest` và `csrfProtection`; hai ca tiến trình máy chủ thật thoát khác 0. |
| `tests/security/trial-script.test.ts` | 43 → 125 | Thêm `find` vào bộ công cụ nền; `.env` có sẵn quyền rộng → 600 (6 mức quyền), 600/400/700 không đụng, liên kết tượng trưng không đụng đích, `chmod` thất bại → dừng; lệnh khôi phục 45(e) (kể cả tên project khác); `APP_PORT` sai (19 giá trị) nay bị từ chối TRƯỚC mọi bước; nhóm 45(c): `THU_NGHIEM_HEALTH_TIMEOUT` (17 giá trị, gồm dạng thực thi lệnh qua số học), `CODESPACE_NAME` (11), miền chuyển tiếp (12), `COMPOSE_PROJECT_NAME` (11), giá trị biên hợp lệ, `APP_PORT` sai đọc từ `.env` có sẵn (7), rà tĩnh thứ tự gọi và thông điệp lỗi; 45(f): bộ đệm ngẫu nhiên. Mỗi ca từ chối kiểm: mã 1, không gọi `docker`, không tạo `.env`, thông báo nêu tên biến và không lặp lại giá trị, không có tệp do lệnh chèn tạo ra. |

Không test nào bị xóa hay nới lỏng ngoài các kỳ vọng buộc phải đổi theo 45(b) (liệt kê ở trên). Không có mật khẩu thật trong tệp test. Tệp thăm dò tạm `tests/security/zz-probe-r9.test.ts` và `zz-probe-r9-neg.test.ts` đã XÓA; bản sao đối chứng âm ở thư mục nháp đã xóa.

**Đối chứng âm (bộ test của lần 9 chạy trên mã/script của lần 8, trong bản sao tạm ngoài kho):** mã `0d23a81` → `origin-list` 11 đỏ/918, `app-origin-env` 41 đỏ/139, `origin-single` 372/372 xanh; script `0d23a81` → `trial-script` 88 đỏ/125. Tức test mới thật sự phân biệt được bản đã sửa với bản chưa sửa, và kỳ vọng cho cấu hình một origin đúng với cả hai bản.

### L9.5. Phép kiểm tra nguồn gốc sau quyết định 45(b): bảng chân trị

**Danh sách có HƠN MỘT origin (bản thử Codespaces; đo với ba origin, ranh giới đo thêm với 2 và 5):**

| `Origin` \ `Sec-Fetch-Site` | (không có) | `same-origin` | `none` | `same-site` | `cross-site` | Giá trị khác |
|---|---|---|---|---|---|---|
| (không có) | qua | qua | qua | chặn `cross-site` | chặn `cross-site` | chặn `cross-site` |
| Bằng đúng một phần tử của danh sách | qua | qua | qua | **chặn `cross-site`** (lần 8: qua) | chặn `cross-site` | chặn `cross-site` |
| Không thuộc danh sách | chặn `origin-not-allowed` | chặn | chặn | chặn `origin-not-allowed` | chặn | chặn |

**Danh sách có ĐÚNG MỘT origin (triển khai thật, dev):** y hệt bảng ở mục 0.4 — ô "`same-site` + đúng Origin" vẫn **qua**; 7 tổ hợp được qua.

- Ba origin: đúng **12** tổ hợp được qua (lần 8: 15). Ba ô đổi chính là ba ô "`same-site` + Origin thuộc danh sách". Kết quả trùng bảng đối chứng viết độc lập ở mọi tổ hợp, tại cả đăng nhập (`verifyLoginRequest`) và thao tác ghi đã đăng nhập (`csrfProtection`), đo qua HTTP thật và gọi thẳng middleware.
- **Một origin: không đổi ô nào** so với lần 8 và lần 7. Bằng chứng: (1) mọi tổ hợp vẫn trùng bản chép logic cũ `legacyAllowed`; (2) toàn bộ 372 test của `origin-single.test.ts` xanh trên cả mã cũ `0d23a81` lẫn mã mới.
- Điều kiện là số phần tử của `env.APP_ORIGINS` SAU khi loại trùng: `APP_ORIGIN` ghi lặp một origin vẫn là cấu hình một origin.
- Yêu cầu hợp lệ từ chính trang của ứng dụng mang `Sec-Fetch-Site: same-origin` nên không bị ảnh hưởng (ba ca "vẫn được nhận" ở cấu hình ba origin).
- Thứ tự xử lý, mã phản hồi (`403 CSRF_INVALID`, thân giống trường hợp sai token) và **log quyết định 44 không đổi**: vẫn đúng một dòng warn, đúng ba trường, cắt 200/40, không bí mật, đứng sau bộ giới hạn tần suất; chỉ có thêm trường hợp sinh lý do `cross-site`. Dòng cảnh báo nhiều origin lúc khởi động không đổi.
- Tác dụng với INFO-24: trang ở Codespace khác (cùng site `app.github.dev`) gửi yêu cầu ghi tới bản thử sẽ mang `Sec-Fetch-Site: same-site` và bị chặn ngay ở lớp nguồn gốc, kể cả khi lớp chuyển tiếp viết lại `Origin` thành giá trị thuộc danh sách. Trình duyệt không gửi `Sec-Fetch-Site` (trình duyệt rất cũ, công cụ dòng lệnh) vẫn do CSRF token theo phiên và yêu cầu `Content-Type: application/json` bảo vệ như trước.

### L9.6. `isValidHostname` (`src/models/env.ts`, 45(a)): 100 giá trị thử bằng tiến trình con

- **Được nhận (22, đều đúng đặc tả):** tên DNS viết thường (`a.example`, `localhost`, nhiều cấp, nhãn có `-` ở giữa kể cả `x--y`, nhãn bắt đầu bằng số, nhãn toàn số như `123.example`), `xn--…` (punycode), nhãn 63 ký tự, tên máy 253 ký tự, IPv4 (`1.2.3.4`, `127.0.0.1`, `0.0.0.0`, `255.255.255.255`), IPv6 trong ngoặc vuông ở dạng chuẩn hóa (`[::1]`, `[2001:db8::1]`, `[::ffff:102:304]`, `[::]`), có cổng tường minh khác mặc định.
- **Bị từ chối (76), thông báo nêu "phần tử thứ N" và không in lại giá trị:** `*` ở mọi vị trí; gạch dưới (`a_b`, `_dmarc`); `{ten}`; nhãn rỗng (`a..b`); nhãn bắt đầu/kết thúc bằng `-`; dấu chấm cuối (`a.example.`, `localhost.`) và dấu chấm đầu; nhãn 64 ký tự; tên máy 254 ký tự; chữ hoa; IDN chưa mã hóa; chữ toàn chiều rộng, chữ khoanh tròn, ký tự tổ hợp, soft hyphen, zero-width, dấu chấm Đông Á; mọi ký tự `! $ & ' ( ) + ; = ~ | " { } ^ < > [ ] \` và dấu nháy ngược; `%2e`, `%41`, `%00`; IPv4 dạng hex/viết tắt/số nguyên/bát phân/5 nhóm/vượt 255/có dấu chấm cuối; IPv6 có zone, viết hoa, dạng dài chưa rút gọn, dạng có IPv4 nhúng chưa chuẩn hóa, thiếu ngoặc, IPvFuture, `[]`, `[1.2.3.4]`, `[::g]`, `[::1].example`; dấu phẩy, hai cổng, `@`; phần tử sai ở vị trí thứ 2 được nêu đúng vị trí.
- Hai giá trị "được nhận" còn lại là tạo tác của cách thử, không phải lối lách: ký tự tab ở cuối bị `trim()` cắt (đã ghi ở lần 8, vô hại) và ký tự NUL làm hệ điều hành cắt biến môi trường trước khi tới ứng dụng; trong cả hai trường hợp origin được nạp là chuỗi sạch.
- Vì sao hai lớp kiểm bổ sung cho nhau: `item === new URL(item).origin` loại mọi dạng chưa chuẩn hóa (hoa thường, cổng mặc định, IPv4/IPv6 viết lạ, mã hóa phần trăm); `isValidHostname` loại các ký tự mà bộ phân tích URL vẫn coi là hợp lệ trong tên máy. Nhánh IPv6 chỉ nhận `[0-9a-f:.]` trong ngoặc; chuỗi trong ngoặc không phải IPv6 hợp lệ đã bị `new URL` từ chối từ trước.
- Middleware vẫn so chuỗi chính xác; test "phòng thủ theo chiều sâu" (phần tử có `*` nếu lọt cũng không khớp theo mẫu) vẫn xanh.

### L9.7. Script `scripts/thu-nghiem-docker.sh` (chạy bản sao ở thư mục nháp với `docker`/`curl` GIẢ)

Mọi lần chạy dùng `env -i` với `PATH` chỉ gồm thư mục công cụ giả và một thư mục chứa đúng các liên kết tới công cụ nền cần thiết (không có `docker` thật) — theo yêu cầu của Leader sau sự cố ở lần 8.

- **Kiểm biến trước mọi bước (45(c)):** `kiem_tra_bien_dau_vao` là lệnh đầu tiên của `main` (`:435`), trước cả việc tìm `docker`. Giá trị sai → mã 1, đúng một dòng `LỖI: <tên biến> không hợp lệ: … Giá trị không được in lại.`, không gọi lệnh `docker` nào, không tạo `.env`.
  - `THU_NGHIEM_HEALTH_TIMEOUT`: `RB[$(touch PWNED)]`, `a[$(touch PWNED)]`, `$(touch PWNED)`, `abc`, `SECONDS`, `RANDOM`, `1.5`, `08`, `0`, `-5`, `10000`, `0x10`, `1e3`, có khoảng trắng/xuống dòng/`;` → từ chối; **không tệp `PWNED` nào được tạo** (lần 8: lệnh chèn chạy được). `1`, `9999` hợp lệ.
  - `APP_PORT`: `08`, `0300`, `03000`, số 20 chữ số (tràn 64 bit), `65536`, `0`, `70000`, có khoảng trắng/xuống dòng, `+3000`, chữ số toàn chiều rộng, dạng chèn lệnh → từ chối trước mọi bước (lần 8: `08` vẫn được ghi vào `.env`). `1`, `65535` hợp lệ.
  - `CODESPACE_NAME`, `GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN`: xuống dòng (chèn dòng vào `.env`), dấu phẩy (thêm origin), chữ hoa, `*`, `$()`, nháy, khoảng trắng, `/`, `:`, gạch dưới, dấu chấm đầu/cuối, quá dài → từ chối, không tạo `.env` (lần 8: chèn được dòng tùy ý). Khi chỉ có một trong hai biến thì script chạy chế độ localhost và giá trị của biến kia không đi vào `.env` (có test).
  - `COMPOSE_PROJECT_NAME` (bổ sung của 45(c), vì giá trị được in thành lệnh khôi phục): chữ hoa, khoảng trắng, `;`, `)`, `$()`, nháy, `/`, `.`, gạch dưới đầu, quá 63 ký tự → từ chối.
- **`APP_PORT` đọc từ `.env` có sẵn** (không đặt biến môi trường): `08`, `0300`, `65536`, tràn số, hai giá trị, dạng chèn lệnh → dừng mã 1 ở bước 2 (sau hai lệnh chỉ đọc `docker compose version`, `docker info`), trước khi giá trị đi vào bất kỳ biểu thức số học nào; `.env` không đổi; không `compose up`. Giá trị hợp lệ có ký tự CR cuối dòng vẫn dùng được.
- **Không còn đường nào đưa giá trị chưa kiểm vào số học hay `.env`:** rà toàn bộ 20 ngữ cảnh số học của script — chỉ `HEALTH_TIMEOUT` (`:376`) và `CONG`/`v` (`:244`) bắt nguồn từ đầu vào và đều đã qua biểu thức kiểm; các giá trị ghi vào `.env` hoặc là hằng, hoặc do script sinh, hoặc ghép từ ba biến đã kiểm. Script đặt `LC_ALL=C` (`:16`) nên các lớp ký tự `[a-z]`, `[0-9]` không phụ thuộc ngôn ngữ của máy.
- **Siết quyền `.env` có sẵn:** 644/640/604/660/666/755 → 600 kèm đúng một dòng "Đã đặt quyền .env về 600 (nội dung không đổi)."; mã băm nội dung trước và sau trùng nhau; không giá trị nào trong tệp bị in. 600/400/700 không bị đụng. Liên kết tượng trưng tới tệp 644: đích giữ nguyên quyền và nội dung (khuyến nghị 1 ở mục L9.2). `chmod` thất bại: dừng mã khác 0, không `compose up` (khuyến nghị 3).
- **Mất `.env` nhưng còn volume cũ (45(e)):** dừng mã 1, không tạo `.env`, in nguyên văn `(cd / && docker compose -p bnc down -v) rồi chạy lại: bash scripts/thu-nghiem-docker.sh`; với `COMPOSE_PROJECT_NAME=thu_2-a` thì kiểm volume `thu_2-a_db_data` và in `-p thu_2-a`. Script không tự chạy `down`.
- **45(f):** `refill_random_bytes` nạp đúng 4096 giá trị, tất cả trong 0..255, hai lần nạp khác nhau. Các phép kiểm của lần 8 về lấy mẫu loại bỏ và chính sách mật khẩu vẫn xanh.
- Các tính chất đã đạt ở lần 8 (mục 0.7: tạo `.env` quyền 600 không ghi đè, không in bí mật khi không có terminal, tập lệnh `docker` được phép, lỗi build/healthz/seed) vẫn đạt — toàn bộ 43 test cũ của `trial-script.test.ts` còn nguyên và xanh, chỉ hai kỳ vọng đổi theo 45(c) (`.env` 644 nay về 600; `APP_PORT` sai nay bị từ chối sớm hơn).

### L9.8. Tài liệu (`docs/THU_NGHIEM_CODESPACES.md`, `README.md`) — đọc đối chiếu với mã và script ở `3623465`

- **Mục 8, đoạn "Đánh đổi" (`:120-125`):** nay nói đúng rằng với trang trên Codespace khác thì cookie `SameSite=Strict` và `Sec-Fetch-Site` không phải lớp bảo vệ đáng tin; nêu quy tắc 45(b); nêu lớp còn lại là CSRF token theo phiên và `Content-Type: application/json`; ghi rõ "chưa thử trên Codespaces thật". Khớp mã. Một điểm câu chữ: khuyến nghị 5 ở mục L9.2.
- **Mục 9, bước 5 (`:150-159`):** lệnh lọc log khớp thông điệp cố định của quyết định 44; ba trường khớp mã; điều kiện thêm origin đúng 45(d); nhánh `cross-site` đúng (với nhiều origin, lý do `cross-site` nay gồm cả yêu cầu `same-site`, và đúng là không sửa được bằng `APP_ORIGIN`).
- **"Còn dữ liệu thử cũ" (`:198-210`):** lệnh và lời giải thích khớp script và `docker-compose.yml` (`name: bnc`; biến bắt buộc `${…:?…}`); có cảnh báo lệnh xóa sạch dữ liệu thử, không hoàn tác được.
- **Mục 11 (`:229`):** câu "khi `APP_ORIGIN` có nhiều địa chỉ, yêu cầu `Sec-Fetch-Site: same-site` cũng bị chặn với mã 403" khớp kết quả đo của tôi (trong tiến trình); phần "đã chạy thật trên Docker" là dữ kiện của Leader. Danh sách điều chưa kiểm chứng trên Codespaces thật vẫn được giữ.
- **`README.md:155`:** mô tả `APP_ORIGIN` khớp `env.ts`.
- Không thấy câu nào sai so với mã/script hoặc gây hại khi làm theo; không có điều chưa kiểm chứng nào được viết như đã kiểm chứng. Bộ rà bí mật (`static-analysis`, `env-guard`) xanh trong cả hai lần chạy toàn bộ.

### L9.9. Giới hạn của lần 9 và dữ kiện của Leader

- **Sự cố do tôi gây ra, cần khai báo — test của lần 8 để sót hai tiến trình máy chủ thử.** Khi rà tiến trình trước lúc báo cáo, tôi thấy hai tiến trình `node … src/api/server.ts` mồ côi (tiến trình cha là 1), chạy từ 08:10:55 ngày 17/12/2026 (lần chạy đầu tiên của `tests/security/origin-list.test.ts` ở lần 8) và vẫn lắng nghe ở cổng **39476** và **39477** trên mọi giao diện mạng của máy kiểm toán. Chúng chạy với `NODE_ENV=test` và chuỗi kết nối GIẢ trỏ tới tên miền `.invalid` nên không nối được CSDL nào; không liên quan cổng 3000 hay stack Docker của Leader. **Câu "tiến trình con dùng cổng 39476–39478 và đã dừng" ở mục 0.9 của lần 8 vì vậy SAI với hai tiến trình này.**
  - *Nguyên nhân (lỗi trong test của tôi, không phải mã ứng dụng):* nhóm E của tệp test chạy `node_modules/.bin/tsx`, vốn là một tiến trình bọc sinh ra tiến trình node chạy máy chủ; test chỉ gửi SIGKILL cho tiến trình bọc, tín hiệu này không chuyển tiếp được nên tiến trình máy chủ sống tiếp. Các lần chạy sau gặp "cổng bận" (máy chủ mới tự thoát) và test của lần 8 chấp nhận nhánh đó, nên lỗi không lộ ra và số tiến trình sót dừng ở hai.
  - *Xử lý:* (1) dừng đúng hai tiến trình đó theo PID bằng SIGTERM, sau khi xác nhận qua biến môi trường của chúng rằng chúng do test này sinh ra (chuỗi kết nối giả riêng của test); cổng 39476/39477 đã đóng; (2) sửa test (mục L9.4): dừng cả nhóm tiến trình, dùng cổng rảnh, bỏ nhánh chấp nhận "cổng bận", thêm khẳng định cổng thử được nhả; (3) đối chứng âm: đưa lại cách dừng cũ vào một bản sao tạm của test → 2 test đỏ đúng ở khẳng định mới ("cổng thử … vẫn còn tiến trình lắng nghe"); hai tiến trình do phép đối chứng này sinh ra cũng đã được dừng theo PID; (4) sau hai lần chạy toàn bộ cuối cùng: không còn tiến trình `src/api/server.ts` nào. Các test sinh tiến trình con khác (`app-origin-env`, `env-guard`, `seed-guard`) dùng lối chạy đồng bộ với tiến trình tự thoát, không có cùng lỗi (cổng 39471, 39478 đóng).
  - *Việc Leader nên biết:* bản test của lần 8 (có trong các commit `0d23a81` … `3d057da`) sẽ để sót hai tiến trình như vậy ở lần chạy `npm test` đầu tiên trên bất kỳ máy nào khác; nếu đã chạy ở nơi khác, kiểm bằng `pgrep -af "src/api/server.ts"`. Bản sửa nằm ở cây làm việc (chưa commit).
- **Tôi không dùng Docker và không chiếm cổng 3000.** Mọi kết luận về script đến từ rà tĩnh và chạy với lệnh giả. Không lặp lại sự cố của lần 8: `PATH` của mọi lần chạy không chứa `docker` thật.
- **Dữ kiện của Leader (đo trên Docker thật, ghi để đối chiếu; tôi không tự kiểm chứng và không dựa vào để kết luận):** (1) `docker compose down -v` trong thư mục kho mã khi không có `.env` báo thiếu biến `POSTGRES_USER`, thoát 1, không xóa gì — xác nhận nghi vấn của lần 8; `(cd / && docker compose -p bnc down -v)` thoát 0, gỡ container, volume `bnc_db_data` và mạng; đi trọn quy trình mất `.env` → script dừng và in lệnh → chạy lệnh → chạy lại script thành công. (2) Ở `537e317` (mã `src/` giống HEAD), giả lập Codespaces ba origin: thêm `https://*.app.github.dev` vào `APP_ORIGIN` → container `app` không khởi động, log nêu "phần tử thứ 4", không in giá trị; `same-site` + Origin thuộc danh sách → 403 và log `reason: cross-site`; `same-origin` + Origin thuộc danh sách → qua lớp nguồn gốc; trình duyệt qua lớp chuyển tiếp giả lập với ba khả năng của `Origin`: 5/5 mỗi khả năng. (3) Biến sai (`THU_NGHIEM_HEALTH_TIMEOUT=abc`, `APP_PORT=08`, `CODESPACE_NAME` chữ hoa) → script dừng mã 1 trước mọi bước; `.env` 644 → 600, nội dung không đổi. Các dữ kiện này khớp kết quả tôi đo bằng lệnh giả và trong tiến trình.
- **Codespaces thật chưa ai kiểm chứng:** header `Origin`/`X-Forwarded-*` mà lớp chuyển tiếp thật gửi, việc trình duyệt thật gửi `Sec-Fetch-Site: same-origin` cho yêu cầu từ chính trang của bản thử qua lớp chuyển tiếp (theo đặc tả thì có; nếu thực tế khác, đăng nhập sẽ bị 403 với `reason: cross-site` — thất bại theo hướng an toàn và tài liệu mục 9 đã hướng dẫn gửi dòng log cho nhóm phát triển), hạn mức, chế độ hiển thị cổng.
- **Public Suffix List:** nhận định "`app.github.dev` không phải hậu tố công khai" vẫn dựa trên bản cục bộ đề ngày 2025-12-28; chưa đối chiếu bản hiện hành. Sau 45(b), kết luận an toàn không còn phụ thuộc vào nhận định này (nếu `app.github.dev` là hậu tố công khai thì trang ở Codespace khác thành `cross-site` và cũng bị chặn).
- **Tài liệu của GitHub** không truy cập được (cả tôi và Leader); tài liệu dự án đã ghi ngày tra cứu và "chưa tự kiểm chứng".
- **Trình duyệt thật:** tôi không chạy trình duyệt; hành vi `Sec-Fetch-Site`/`SameSite` theo đặc tả.
- **"Tệp không thuộc sở hữu":** phiên kiểm toán chạy với quyền root nên không tạo được tình huống `chmod` bị từ chối thật; tôi giả lập bằng một lệnh `chmod` giả luôn thất bại.
- **Tìm giá trị lách là phép thử theo danh sách** (100 giá trị `APP_ORIGIN`; 77 giá trị biến môi trường sai cho script trong test, cộng các lần thử tay ở thư mục nháp); không chứng minh được "không tồn tại". Kết luận chỉ áp dụng cho mã, script và tài liệu ở `3623465`.
- **Dữ liệu và tác động:** mọi test chạy trên `bnc_test`, dọn bằng cơ chế sẵn có; không `prisma migrate reset`/`db:reset`; không đụng `.env` thật (bản sao đối chứng âm chỉ đọc tệp này qua liên kết, đã gỡ); không dừng tiến trình nào không do tôi khởi chạy (chỉ dừng bốn tiến trình máy chủ thử do chính test của tôi sinh ra — xem gạch đầu dòng thứ nhất); không commit, không push, không đổi nhánh (commit `3d057da` xuất hiện trong lúc tôi làm việc không do tôi tạo — xem dòng "Commit được kiểm toán" ở phần đầu). Ngoài `tests/` và `AUDIT.md` chỉ có sản phẩm build không được theo dõi (`dist/`, `prisma/generated/`).
- **Phép kiểm cuối cùng sau khi hoàn tất tệp này:** `static-analysis.test.ts` + `env-guard.test.ts` (bộ rà bí mật quét cả `AUDIT.md` và các tệp test đã sửa) chạy lại trên đúng nội dung cuối cùng: 48/48 đạt.

---

## 0. Kiểm toán lần 8 — thử nghiệm Docker trên Codespaces (quyết định 37–44) — LỊCH SỬ; kết quả hiện hành ở mục L9

### 0.1. Việc cần làm (để Leader điều phối)

**Cập nhật lần 9: mọi dòng trong bảng dưới đây đã được xử lý — xem mục L9.1.** Bảng giữ nguyên văn của lần 8.

| Mã | Mức độ | Tệp:dòng | Phụ trách | Chặn `PASSED` | Việc cần làm (chi tiết ở mục 4) |
|---|---|---|---|---|---|
| **SEC-008** | Thấp | `src/models/env.ts:23-30` | `backend` | **CÓ** | Từ chối khởi động khi một phần tử `APP_ORIGIN` có `*` (tốt hơn: chỉ nhận tên máy gồm `a-z 0-9 . -`, hoặc địa chỉ IP). 7 test đỏ trong `tests/security/app-origin-env.test.ts` (nhóm `[SEC-008]`) sẽ xanh khi sửa. Nếu Leader muốn giữ hành vi hiện tại thì phải sửa lời văn quyết định 43 và thông báo lỗi, rồi báo lại để tôi đổi test. |
| INFO-22 | Thông tin (gia cố) | `scripts/thu-nghiem-docker.sh:23`, `:186`, `:194-197`, `:331` | `ops-docs` | Không | Kiểm tra `THU_NGHIEM_HEALTH_TIMEOUT`, `APP_PORT`, `CODESPACE_NAME`, `GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN` trước khi dùng. |
| INFO-23 | Thông tin (tài liệu) | `docs/THU_NGHIEM_CODESPACES.md:143-155` (mục 9, bước 5) | `ops-docs` | Không | Thêm điều kiện: chỉ thêm giá trị `origin` lấy từ log vào `APP_ORIGIN` khi đó là địa chỉ của chính mình hoặc dạng `localhost`. |
| INFO-24 | Thông tin (đánh đổi thiết kế) | `ARCHITECTURE.md` quyết định 43; `docs/THU_NGHIEM_CODESPACES.md:120`; `src/auth/middleware.ts:127-131` | Leader quyết định; `ops-docs` sửa câu chữ; `core-lead` nếu đổi mã | Không | Hai trong bốn "lớp bảo vệ còn lại" được nêu không có tác dụng với trang cùng site `*.app.github.dev`; đề nghị sửa câu chữ và cân nhắc bỏ ngoại lệ `same-site` khi danh sách có hơn một origin. |
| Cần kiểm chứng | — | `scripts/thu-nghiem-docker.sh:270`; `docs/THU_NGHIEM_CODESPACES.md:193-202` | Leader (Docker thật), sau đó `ops-docs` | Không | Lệnh `docker compose down -v` được khuyên dùng đúng trong tình huống KHÔNG có `.env`, trong khi `docker-compose.yml` dùng biến bắt buộc `${…:?…}` (dòng 16–19, 42, 74–75) nên nhiều khả năng Compose dừng với lỗi thiếu biến trước khi xóa được gì. Tôi không dùng Docker nên chưa đo. Nếu đúng, thay bằng lệnh chạy được khi không có `.env` (ví dụ `docker volume rm bnc_db_data` sau khi đã dừng container — cũng cần Leader thử). |

Khuyến nghị nhỏ, không mang mã, không chặn: (1) `README.md:155` còn ghi "Phải là URL đầy đủ" — nay phải là origin (không đường dẫn, không `/` cuối) hoặc danh sách origin; (2) `.env.example` và tài liệu ghi "không khoảng trắng" quanh dấu phẩy trong khi mã cho phép — chặt hơn mã, vô hại; (3) script không siết quyền và không cảnh báo khi `.env` có sẵn đang ở quyền rộng hơn 600 (đã thử với 644); (4) ShellCheck 0.12.0 báo đúng một cảnh báo SC2207 ở dòng 67 (an toàn vì đầu ra của `od` chỉ gồm chữ số); (5) câu "Theo tài liệu của GitHub, cổng công khai tự chuyển về riêng tư khi Codespace khởi động lại" (`docs/THU_NGHIEM_CODESPACES.md:116`) và các con số hạn mức ở mục 10 tôi không đối chiếu được — nên ghi rõ ngày tra cứu hoặc "chưa đối chiếu lại".

### 0.2. Kết quả các lệnh (do `security-qa` tự chạy)

| Lệnh | Kết quả lần 8 | Trước đợt này |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`, gồm cả `tests/`) | Sạch, 0 lỗi (chạy 2 lần: sau khi thêm test và sau khi sửa `spa-pipeline-fd.test.ts`). | Sạch |
| `npm run build` | Thành công; `dist/server/index.js` 293 870 byte; `dist/client/index.html` 749 byte. Không chiếm cổng nào. | Thành công |
| `npm test`, lần chạy 1 | 41 tệp, 3437 test: 3429 đạt, **8 trượt** = 7 test của SEC-008 + 1 **đỏ giả** ở `spa-pipeline-fd.test.ts` ca (F) (mục 0.8); 175,32 s. | 37 tệp, 2037/2037 (lần 7; Leader báo vẫn vậy ở `03a4006`) |
| `npm test`, lần chạy 2 (sau khi sửa phép đo ở mục 0.8) | **41 tệp, 3438 test: 3431 đạt, 7 trượt** — cả 7 thuộc nhóm `[SEC-008]`; 187,31 s. Không có `skip`/`todo`/`only`. | |
| `npm audit` | 0 lỗ hổng. | 0 |
| `npm audit --omit=dev` | 0 lỗ hổng. | 0 |

Mỗi lúc chỉ một tiến trình vitest. Ngoài hai lần chạy toàn bộ, từng tệp mới được chạy riêng: `origin-list` 915/915, `origin-single` 369/369, `app-origin-env` 66/73 (7 đỏ của SEC-008), `trial-script` 43/43, `spa-pipeline-fd` 7/7 (3 lần liên tiếp).

### 0.3. Test thêm và sửa ở lần 8 (+1401 test, +4 tệp test, +1 tệp dùng chung)

| Tệp | Số test | Nội dung |
|---|---:|---|
| `tests/helpers/origin-matrix.ts` (mới, dùng chung) | — | Bảng đối chứng viết từ lời văn quyết định 43 (`specOracle`), bản chép logic cũ ở `d98d781` (`legacyAllowed`), 11 kiểu origin "gần giống", 10 giá trị `Sec-Fetch-Site`, ứng dụng thử có bắt log. |
| `tests/security/origin-list.test.ts` (mới) | 915 | Cấu hình BA origin: ma trận Origin × Sec-Fetch-Site ở đăng nhập và ở một thao tác ghi đã đăng nhập; từng origin trong danh sách được nhận, 15 origin gần giống bị chặn; danh sách không thay được CSRF token/`Content-Type`, không cấp CORS; quyết định 44 (đúng một dòng, đúng ba trường, cắt 200/40, thoát JSON, không bí mật, không đổi phản hồi, bị chặn bởi giới hạn tần suất, không ghi khi mức log cao hơn warn); gọi thẳng middleware khi `req.log` vắng/hỏng; cảnh báo nhiều origin lúc khởi động (tiến trình con). |
| `tests/security/origin-single.test.ts` (mới) | 369 | Cấu hình MỘT origin: mọi tổ hợp cho kết quả trùng logic cũ (`===`); các origin của bản thử đều bị chặn. |
| `tests/security/app-origin-env.test.ts` (mới) | 73 (7 đỏ) | 14 giá trị hợp lệ, 44 giá trị sai phải từ chối khởi động với "phần tử thứ N" và không in lại giá trị (kể cả mảnh giá trị); quá 5 origin; `.env.example` là một origin; tiến trình máy chủ thật thoát khác 0. **Nhóm `[SEC-008]`: 7 giá trị có `*` — hiện ĐỎ.** |
| `tests/security/trial-script.test.ts` (mới) | 43 | Rà tĩnh script (7 test) và chạy thật trong thư mục tạm ngoài kho với `docker`/`curl` GIẢ (36 test): hai chế độ, quyền 600, không ghi đè, chạy lại, không in bí mật khi không có terminal, liên kết tượng trưng treo, `umask 000`, volume cũ, `APP_PORT` sai, lỗi build/healthz/seed, lấy mẫu loại bỏ, 300 mật khẩu đạt chính sách thật với 32 tên đăng nhập. `PATH` của tiến trình con chỉ có thư mục công cụ giả nên `docker` thật không thể bị gọi. |
| `tests/security/spa-pipeline-fd.test.ts` (sửa) | 6 → 7 | Sửa phép đo "số mô tả tệp về 0" và thêm ca (G) — mục 0.8. Không nới lỏng bất biến nào. |

Không test nào bị xóa; không có mật khẩu dev/test thật trong tệp test (mật khẩu trong `trial-script` do script sinh lúc chạy trong thư mục tạm). Tệp thăm dò tạm `zz-probe-r8.test.ts`, `zz-probe-r8b.test.ts`, `zz-probe-r8c.test.ts` đã XÓA.

### 0.4. Phép kiểm tra nguồn gốc: bảng chân trị (đo qua HTTP thật và gọi thẳng middleware)

| `Origin` \ `Sec-Fetch-Site` | (không có) | `same-origin` | `none` | `same-site` | `cross-site` | Giá trị khác (lạ, rỗng, viết hoa, lặp) |
|---|---|---|---|---|---|---|
| (không có) | qua | qua | qua | chặn `cross-site` | chặn `cross-site` | chặn `cross-site` |
| Bằng đúng một phần tử của danh sách | qua | qua | qua | qua | chặn `cross-site` | chặn `cross-site` |
| Không thuộc danh sách (gồm chuỗi rỗng, hai header gộp lại, 11 kiểu gần giống: hoa thường, `/` cuối, đường dẫn, tiền tố, hậu tố, userinfo, đổi scheme…) | chặn `origin-not-allowed` | chặn | chặn | chặn | chặn | chặn |

- Ba origin: đúng 15 tổ hợp được qua; một origin: đúng 7. Kết quả trùng bảng đối chứng viết độc lập từ lời văn quyết định 43 ở mọi tổ hợp, tại cả hai nơi dùng (đăng nhập; thao tác ghi đã đăng nhập).
- **Một origin: hành vi y hệt mã cũ** (`includes` trên danh sách một phần tử ≡ `===`), kiểm ở mọi tổ hợp. Khác biệt duy nhất so với trước nằm ở lúc khởi động: giá trị trước đây khởi động được nhưng không bao giờ khớp (`/` cuối, viết hoa, `:443`) nay bị từ chối khởi động; khoảng trắng hai đầu được cắt.
- Thứ tự xử lý không đổi: giới hạn tần suất chung của `/api` → (đăng nhập: giới hạn đăng nhập → `Content-Type` JSON → nguồn gốc) / (ghi: chưa đăng nhập → 401; nguồn gốc; CSRF token). Mọi trường hợp chặn vẫn là `403 CSRF_INVALID`, thân phản hồi giống hệt trường hợp sai token.
- Ký tự điều khiển, CR/LF trong header bị tầng HTTP của Node từ chối (`400`) trước khi tới ứng dụng; khoảng trắng đầu/cuối giá trị header bị Node cắt nên coi là bằng.

### 0.5. `APP_ORIGIN` trong `src/models/env.ts` (70 giá trị thử bằng tiến trình con; 65 giá trị đưa vào test: 14 hợp lệ, 44 sai, 7 có `*`)

- **Được nhận (đúng đặc tả):** một origin http/https; ba origin của bản thử; khoảng trắng quanh dấu phẩy; phần tử trùng (loại, giữ thứ tự); đúng 5; cổng tường minh khác mặc định; IPv4; `[::1]`; `http://localhost`.
- **Bị từ chối (đúng đặc tả), thông báo nêu "phần tử thứ N", không in lại giá trị:** `*`, `null`, tên máy/scheme viết hoa, cổng mặc định viết tường minh (`:443`, `:80`), cổng ngoài khoảng hoặc có số 0 đầu, `/` cuối, đường dẫn, truy vấn, `#`, userinfo, phần tử rỗng (đầu/giữa/cuối), chuỗi rỗng, IDN chưa mã hóa, IPv4 dạng hex/thập phân, scheme khác (`ftp`, `file`, `javascript`, `data`, `blob`, `ws`), thiếu `//`, backslash, không scheme, ký tự tab/xuống dòng/zero-width ở giữa, phân tách bằng `;` hoặc khoảng trắng, nháy bao quanh, `%` trong tên máy; hơn 5 origin (`tối đa 5 origin (đang có 6)`).
- **Được nhận nhưng TRÁI đặc tả → SEC-008:** `https://*`, `https://*.example.gov.vn`, `https://bnc.*.gov.vn`, `http://*:3000`, `https://*-3000.app.github.dev`… (WHATWG URL coi `*` và các ký tự `! $ & ' ( ) + ; = ~ _` là hợp lệ trong tên máy nên `item === new URL(item).origin` vẫn đúng).
- Ghi nhận không chặn: `https://{ten}-3000.app.github.dev` (giữ chỗ chưa thay), `https://a..b`, `https://-a.example` cũng được nhận cùng lý do; bản sửa đề xuất cho SEC-008 (giới hạn bộ ký tự của tên máy) xử lý luôn. Ký tự xuống dòng/NBSP/BOM ở hai đầu bị `trim()` cắt — vô hại.
- `env.APP_ORIGINS` là danh sách đã kiểm; `env.APP_ORIGIN` là phần tử đầu và không còn nơi nào trong `src/` dùng để so khớp.

### 0.6. Log chẩn đoán (quyết định 44) và cảnh báo nhiều origin

- Dòng thật: mức warn (40), thông điệp cố định, ba trường `origin`/`secFetchSite`/`reason` do middleware thêm, cùng ngữ cảnh sẵn có của bộ ghi log theo yêu cầu (`req.id`, `req.method`, `req.url` không kèm query, `req.remoteAddress`) — khớp phần làm rõ của quyết định 44 ở `043efbe`. Không có cookie, token, thân yêu cầu hay header nào khác (thử với mật khẩu, cookie phiên, CSRF token, `Authorization` giả trong yêu cầu).
- `origin` cắt còn 200 ký tự, `secFetchSite` 40; `null` khi không có header. Giá trị do client gửi nằm trong trường có cấu trúc, được thoát JSON (nháy, backslash, ký tự ngoài ASCII); không chèn được dòng log.
- Đúng MỘT dòng cho mỗi yêu cầu bị chặn; không ghi khi yêu cầu hợp lệ, khi sai CSRF token, sai `Content-Type`, chưa đăng nhập, hoặc method an toàn. Phản hồi không đổi.
- Ngập log: dòng này chỉ sinh sau bộ giới hạn tần suất (chung 600/phút/IP; đăng nhập 20 lần thất bại/15 phút/IP) — đo với giới hạn nhỏ: `403 × giới hạn` rồi `429`, số dòng bằng đúng số `403`. Mỗi yêu cầu vốn đã có một dòng "request completed" nên mức tăng tối đa là gấp đôi, có chặn trên.
- `req.log` vắng, hỏng hoặc ném lỗi: kết quả chặn/cho qua không đổi, không lỗi.
- `src/api/server.ts`: hơn một origin → đúng một dòng warn lúc khởi động, có trường `origins`; một origin → không có dòng nào (tiến trình con thật).

### 0.7. Script `scripts/thu-nghiem-docker.sh` và tài liệu

**Script** — rà tĩnh (`bash -n`, ShellCheck 0.12.0) và chạy trong bản sao ở thư mục nháp với `docker`/`curl` giả:

- Đạt: `set -euo pipefail`; không `eval`, không `set -x`, không nạp `.env` bằng `source`, không tải mã từ mạng; lệnh `docker` được chạy chỉ gồm `compose version`, `info`, `volume inspect`, `compose up -d --build`, `compose ps -q app`, `inspect --format`, `compose run --rm migrate npm run db:seed`; `down -v` chỉ nằm trong lời hướng dẫn in ra; không đổi chế độ hiển thị cổng; cổng luôn ở `127.0.0.1`.
- Tạo `.env`: `umask 077` + `set -C` trong cùng subshell → tệp có quyền 600 ngay khi tạo (kiểm với `umask 000` và `chmod` bị vô hiệu); không ghi đè (`.env` có sẵn giữ nguyên từng byte; `.env` là liên kết tượng trưng treo → thất bại đóng, đích không được tạo); còn volume cũ mà chưa có `.env` → dừng, không tạo gì, không xóa gì.
- Bí mật: không in mật khẩu hay chuỗi kết nối khi stdout không phải terminal; có terminal (pty) thì mật khẩu quản trị và mật khẩu mẫu in đúng một lần ở lượt tạo `.env`, lượt sau không in; mật khẩu CSDL không bao giờ in; không truyền bí mật qua tham số dòng lệnh.
- Ngẫu nhiên: nguồn duy nhất `/dev/urandom`; lấy mẫu loại bỏ đúng (kiểm bằng bộ đệm cố định và chi bình phương với n = 3, 7, 8, 16, 24, 25, 65, mỗi n 60 000 mẫu); Fisher–Yates; 3000 mật khẩu 16 ký tự → 0 vi phạm chính sách thật (`validatePasswordPolicy`) với cả 32 tên đăng nhập, không trùng, ký tự đầu không phải ký tự đặc biệt; mật khẩu CSDL 40 chữ-số.
- Chế độ Codespaces (giả lập biến môi trường): ba origin đúng thứ tự, `TRUST_PROXY=1`, `COOKIE_SECURE=true`; cấu hình sinh ra được `src/models/env.ts` chấp nhận ở cả hai chế độ. Chạy lại ở chế độ khác: chỉ cảnh báo, không sửa `.env`.
- Lỗi `docker info`/build/healthz hết giờ/seed: thoát mã khác 0 kèm hướng dẫn.
- Chưa đạt mong đợi (không chặn): INFO-22.

**Tài liệu** (`docs/THU_NGHIEM_CODESPACES.md`, `README.md`, `docs/TRIEN_KHAI.md`, `.env.example`) — đọc đối chiếu với mã và script:

- Khớp: năm bước của script, mật khẩu in một lần trên terminal, lệnh xem mật khẩu trong `.env`, tài khoản quản trị buộc đổi mật khẩu còn tài khoản mẫu thì không, chính sách mật khẩu, thông báo "phần tử thứ mấy" không in giá trị, cảnh báo "chỉ dùng cho bản thử", phần ghi rõ điều chưa chạy trên Codespaces thật. Không thấy bí mật thật hay chuỗi kết nối có mật khẩu cụ thể (bộ rà tĩnh xanh).
- Cần sửa câu chữ: INFO-23, INFO-24; cần kiểm chứng: lệnh `docker compose down -v` khi không có `.env` (mục 0.1).

### 0.8. Đỏ giả gặp trong đợt này và cách xử lý

Ở lần chạy toàn bộ thứ nhất, `tests/security/spa-pipeline-fd.test.ts` ca (F) (hồi quy của INFO-20, không thuộc phạm vi thay đổi) đỏ: "expected 1 to be 0" tại dòng đếm mô tả tệp sau khi kết nối đã đóng.

- **Nguyên nhân nằm ở phép đo của test, không phải rò mô tả tệp.** Ca test đỏ sau 2,0 giây trong khi phép chờ có thời hạn 4 giây — tức phép chờ đã trả về sớm vì đếm được 0, rồi lần đếm ngay sau thấy 1: một lần mở tệp đang dang dở trong luồng nền (thư viện `send` gọi `fs.stat` rồi mới mở tệp, bắt đầu trước khi kết nối đóng) hoàn tất đúng vào khe giữa hai lần đếm.
- **Kiểm chứng:** (1) đo 88 lượt kịch bản (F), trong đó 66 lượt dưới tải CPU nặng (12 tiến trình chiếm CPU trên máy 4 lõi): mô tả tệp luôn được trả trong ≤ 32 ms, không lượt nào còn sót; thêm 200 lượt lấy mẫu đồng bộ dày đặc ngay sau khi kết nối đóng: về 0 trong ≤ 4 ms, 0 lượt còn sót; (2) ca (G) mới làm chậm `fs.stat` 60 ms để tái hiện chủ động: tệp ĐƯỢC mở muộn sau khi kết nối đã đóng (đúng 6 lần mở cho 6 yêu cầu, với cả `express.static` và `sendFile`, cả đóng thường và RST) và mô tả tệp được đóng lại, không log mức error.
- **Sửa (trong `/tests`):** phép đo "về 0" nay yêu cầu trạng thái 0 giữ ổn định liên tục 120 ms trong thời hạn cũ. Mô tả tệp rò thật tồn tại mãi nên vẫn bị bắt; đối chứng âm của lần 7 (mục 1.2) vẫn áp dụng cho các bất biến A–F vì không điều kiện nào bị nới. Sau khi sửa: 3 lần chạy riêng 7/7 và lần chạy toàn bộ thứ hai không còn đỏ ở tệp này.
- Tôi không tái hiện lại được đúng lần đỏ ban đầu (hiếm, phụ thuộc thời điểm); kết luận "phép đo" dựa trên thời lượng của ca đỏ và hai phép kiểm chứng trên, không phải trên một lần tái hiện.

### 0.9. Giới hạn của lần 8

- **Không dùng Docker.** Mọi kết luận về script đến từ rà tĩnh và chạy với lệnh giả; các phần sau KHÔNG do tôi kiểm chứng: build image, `docker compose up`, healthcheck, seed trong container, hành vi của Compose với `.env` sinh ra. **Dữ kiện của Leader (ghi để đối chiếu, tôi không dựa vào):** Docker 29/Compose v5 build được hai image, `db` healthy → `migrate` thoát 0 → `app` healthy; container chạy user `node`, rootfs chỉ đọc, không capability; cổng chỉ ở `127.0.0.1:3000`; script thật chạy ở hai chế độ đều thoát 0; đăng nhập qua proxy TLS giả lập ở ba khả năng về `Origin` đều chạy; `Sec-Fetch-Site: cross-site` bị 403.
- **Sự cố do tôi gây ra, cần khai báo:** trong một phép thử "máy không có docker", tôi đặt `PATH` gồm `/bin`, mà trên máy này `/bin` trỏ tới `/usr/bin` — nơi có `docker` THẬT. Script (chạy trong bản sao ở thư mục nháp) vì thế đã gọi docker thật ba lệnh CHỈ ĐỌC: `docker compose version`, `docker info`, `docker volume inspect bnc_db_data`; thấy volume thật của Leader tồn tại nên dừng ở thông báo "còn dữ liệu thử cũ". Không tệp `.env` nào được tạo, không `up`/`down`/`run`, không thay đổi trạng thái Docker. Sau đó mọi phép thử chỉ dùng `PATH` gồm thư mục công cụ giả và một thư mục chỉ chứa liên kết tới các công cụ nền (không có docker); test trong kho cũng dựng `PATH` theo cách này.
- **Codespaces thật chưa ai kiểm chứng:** header `Origin`/`X-Forwarded-*` mà lớp chuyển tiếp gửi tới ứng dụng, việc tự phát hiện cổng, hạn mức. Phần phân tích ở INFO-24 dựa trên giả thuyết của chính quyết định 43 (lớp chuyển tiếp viết lại `Origin`).
- **Public Suffix List:** nhận định "`app.github.dev` không phải hậu tố công khai" dựa trên bản PSL có sẵn trong máy, đề ngày 2025-12-28 (có `github.io`, `githubusercontent.com`, `githubpreview.dev`; không có `github.dev`/`app.github.dev`). Tôi không tải được bản hiện hành (máy chủ không được phép qua proxy) nên chưa đối chiếu với bản mới nhất.
- **Tài liệu của GitHub** (cổng công khai tự về riêng tư, hạn mức miễn phí) không truy cập được từ đây.
- Tìm giá trị lách là phép thử theo danh sách (70 giá trị `APP_ORIGIN`, ma trận header ở mục 0.4); không chứng minh được "không tồn tại".
- Dữ liệu và tác động: mọi test chạy trên `bnc_test`, dọn bằng cơ chế sẵn có; không `prisma migrate reset`/`db:reset`; không đụng `.env` thật (test `trial-script` còn tự kiểm tệp này không đổi); không chiếm cổng 3000 (tiến trình con dùng cổng 39476–39478 và đã dừng **[ĐÍNH CHÍNH ở lần 9: hai tiến trình con ở cổng 39476 và 39477 thực ra KHÔNG dừng và còn chạy tới lần 9 — xem mục L9.9]**); không dừng tiến trình nào không do tôi khởi chạy; không commit, không push. Ngoài `tests/` và `AUDIT.md` chỉ có sản phẩm build không được theo dõi (`dist/`, `prisma/generated/`).

---

## 1. Tóm tắt kết quả (lần 7 — giữ làm lịch sử; kết quả hiện hành ở mục L9)

### 1.1. Kết quả các lệnh kiểm tra

| Lệnh | Kết quả lần 7 | Lần 6 | Lần 5 | Lần 4 |
|---|---|---|---|---|
| `npm test` (Vitest 5 + Supertest, CSDL `bnc_test`, chạy tuần tự) | 37 tệp, **2037 test: 2037 đạt, 0 trượt**; hai lần chạy toàn bộ liên tiếp cùng kết quả (157,00 s và 149,07 s). Không có `skip`/`todo`/`only`. | 37 tệp, 2035 đạt | 36 tệp, 2031 đạt | 35 tệp, 1976/1994 (18 đỏ của SEC-007) |
| `npm run typecheck` (`tsc --noEmit`, gồm cả `tests/`) | Sạch, 0 lỗi (chạy trước và sau khi sửa test). | Sạch | Sạch | Sạch |
| `npm run build` (`prisma generate` → `vite build` → `esbuild`) | Thành công; `dist/server/index.js` 284,7 kB; `dist/client/index.html` 749 byte; asset lớn nhất `AggregationPage-DdFISS-d.js` 445 793 byte. | Thành công; 284,6 kB | Thành công; 283,9 kB | Thành công |
| `npm audit` | 0 lỗ hổng. | 0 | 0 | 0 |
| `npm audit --omit=dev` | 0 lỗ hổng. | 0 | 0 | 0 |

Không gặp đỏ giả. `npm run build` chạy lúc 12:29 UTC sau khi `curl` xác nhận cổng 3000 không còn phản hồi (máy chủ hồi quy trình duyệt của Leader đã dừng). Phép đo thăm dò của lần 7 dùng tệp test tạm `tests/security/zz-probe-r7.test.ts` (đã XÓA) và hai lần chạy bản dựng trên cổng riêng; số liệu ở mục 4.

**Hai lượt chốt (chỉ tài liệu thay đổi):**

| Lệnh | Lượt chốt cuối (HEAD `55f4426`) | Lượt chốt thứ nhất (HEAD `d44c58e`) |
|---|---|---|
| `npm test` (một lần toàn bộ; bộ rà tĩnh quét cả tài liệu, `.env.example`) | 37 tệp, **2037/2037 đạt**, 142,90 s. | 37 tệp, 2037/2037 đạt, 154,99 s. |
| `npm run typecheck` | Sạch, 0 lỗi. | Sạch, 0 lỗi. |
| `npm audit`, `npm audit --omit=dev` | 0 lỗ hổng (cả hai). | 0 lỗ hổng (cả hai). |
| `npm run build` | Không chạy lại — mã không đổi kể từ `3e11ebd`; kết quả lần 7 vẫn áp dụng. | Không chạy lại. |

### 1.2. Số test theo nhóm

| # | Nhóm | Tệp test | Số test | Đạt | Trượt | Lần 6 |
|---|---|---|---:|---:|---:|---:|
| 1 | Unit hàm thuần (`src/core`, `src/auth/password`, làm sạch Excel/nhật ký, `escapeLike`, chống open redirect, `isClientAbort`) | `tests/unit/*.test.ts` (10 tệp) | 775 | 775 | 0 | 775 |
| 2 | Xác thực, phiên, khóa tài khoản | `auth-session` (59), `login-uniformity` (12), `change-password-lockout` (14), `unit-inactive` (11); `lockout-race` (4), `lockout-reservation` (36) | 136 | 136 | 0 | 136 |
| 3 | CSRF | `tests/security/csrf.test.ts` | 93 | 93 | 0 | 93 |
| 4 | Ma trận phân quyền (mọi endpoint mục 7.3 × 4 vai trò + chưa đăng nhập) | `authorization-matrix.test.ts` | 265 | 265 | 0 | 265 |
| 4b | Buộc đổi mật khẩu (mục 8.5) | `password-change-enforcement.test.ts` | 113 | 113 | 0 | 113 |
| 5 | IDOR & mass assignment | `idor-mass-assignment.test.ts` | 22 | 22 | 0 | 22 |
| 6 | Quy trình báo cáo, kỳ báo cáo, đồng thời | `report-workflow` (44), `period` (34) | 78 | 78 | 0 | 78 |
| 6b | Danh mục: chặn đổi kiểu giá trị, thông báo kiểm tra dữ liệu | `indicator-value-type` (10), `validation-messages` (9) | 19 | 19 | 0 | 19 |
| 7 | Tổng hợp số liệu (bộ dữ liệu tính tay) | `aggregation.test.ts` | 41 | 41 | 0 | 41 |
| 8 | Xuất Excel | `export.test.ts` | 14 | 14 | 0 | 14 |
| 9 | Đầu vào độc hại, tìm kiếm theo nghĩa đen | `malicious-input` (180), `literal-search` (8) | 188 | 188 | 0 | 188 |
| 10 | Header HTTP, lỗi, SPA tĩnh, ngắt kết nối, nối ống/mô tả tệp | `http-headers` (52), `internal-error` (34), `spa-abort-logging` (25), `server-error-not-swallowed` (30), **`spa-pipeline-fd` (6; lần 6 là 4)** | 147 | 147 | 0 | 145 |
| 11 | Nhật ký hệ thống & log HTTP | `audit-log.test.ts` | 90 | 90 | 0 | 90 |
| 12 | Seed và cấu hình môi trường ở production | `seed-guard` (8), `env-guard` (12) | 20 | 20 | 0 | 20 |
| — | Rà soát tĩnh tự động (SQL thô, sink XSS, bí mật, lịch sử git, Docker/Compose) | `static-analysis.test.ts` | 36 | 36 | 0 | 36 |
| | **Tổng** | 37 tệp (unit 10, integration 12, security 15) | **2037** | **2037** | **0** | 2035 |

Thay đổi trên test ở lần 7 (chỉ một tệp, không tệp mới): `tests/security/spa-pipeline-fd.test.ts` từ 4 lên 6 test.

- Thư mục tĩnh tạm của test có thêm một tệp LỚN (8 MB, có dấu nhận biết ở đầu) để phản hồi đầu hàng không thể gửi hết khi client không đọc — nhờ đó các phản hồi sau chắc chắn còn xếp hàng.
- (A) thêm kịch bản tệp lớn, giữ kết nối 250 ms rồi ngắt: khi kết nối còn mở, số mô tả tệp ≤ số kết nối (phản hồi xếp hàng không mở tệp); sau khi ngắt: 0.
- **(E) MỚI:** 17 đường dẫn bắt đầu bằng `/api` mà thư viện `send` sẽ phân giải về tệp có thật (`/api/../assets/…`, `%2F`, `%2e%2e`, hoa thường, `./`, `//`, `..;`, có query, dạng tuyệt đối, `/api/../index.html`, `/api/..`, `/api`…) × `GET`/`HEAD`: mã trạng thái bằng đúng mã của một đường `/api` không tồn tại (`404`), `Content-Type: application/json`, `Cache-Control: no-store`, không có `Accept-Ranges`, thân KHÔNG chứa nội dung tệp hay `index.html`; nối ống 4 kết nối × 10 không đọc → 0 mô tả tệp cả khi còn mở lẫn sau khi ngắt.
- **(F) MỚI:** 11 cách viết KHÔNG bắt đầu bằng `/api` theo `req.path` nhưng phân giải về tệp có thật hoặc về trang SPA (`/%61pi/../…`, `//api/../…`, `/x/../api/../…`, `/api./../…`, `/api%2f../…`, `/api;x/../…`, dạng tuyệt đối, `/%61pi/bao-cao`…): phải chịu bộ hoãn — khi còn mở chỉ phản hồi đầu hàng giữ tệp (≤ số kết nối), sau khi ngắt 0, và 18 yêu cầu nối ống bị máy chủ đóng kết nối; ngoài ra `/%61pi/healthz`, `//api/healthz`, `/api%2fhealthz`, `/%61pi/auth/me` nhận trang HTML của SPA chứ không phải phản hồi của API.
- **Đối chứng âm (chạy trong bản sao tạm ở thư mục nháp, đã xóa; không commit gì trong kho dự án):** cùng tệp test này trên mã của lần 5 (`263fb74`, chưa có bộ hoãn) → 4/6 test đỏ ((A) 180 mô tả tệp bị giữ; (B) 18 yêu cầu không bị đóng; (E) `200` thay vì `404`; (F) 40 mô tả tệp khi còn xếp hàng); trên mã của lần 6 (`db24000`) → đúng 1/6 đỏ ((E): `GET /api/../assets/lon.js` trả `200` thay vì `404`); trên `3e11ebd` → 6/6 xanh, chạy lặp 3 lần đều xanh (~21 s). Tức test bắt được cả lỗi gốc lẫn lối lách.
- Không test nào bị xóa hay nới lỏng; không `skip`/`only`/`todo`.

### 1.3. Test đang trượt

Không có.

### 1.4. Kết quả kiểm chứng các bản sửa

| Phát hiện | Tình trạng | Tóm tắt kiểm chứng độc lập (chi tiết ở mục 4) |
|---|---|---|
| SEC-001 | ĐÃ SỬA (lần 2) | Hồi quy vẫn xanh ở lần 7. |
| SEC-002 | ĐÃ SỬA (lần 2) | Hồi quy vẫn xanh ở lần 7. |
| SEC-003 | ĐÃ SỬA (lần 2) | Hồi quy vẫn xanh ở lần 7. |
| SEC-004 | ĐÃ SỬA (lần 2) | Giá trị trong lịch sử git vẫn hết hiệu lực; chốt chặn lịch sử giữ ở 2 giá trị đã biết (mục 5.1). |
| SEC-005 | ĐÃ SỬA (lần 3) | Hồi quy (40 test) vẫn xanh; lần 7 không đổi mã xác thực. |
| SEC-006 | ĐÃ SỬA (lần 4) | Đo lại trên bản dựng ở lần 7: 252 kết nối bị ngắt đủ kiểu + hơn 13 000 yêu cầu nối ống bị ngắt → 0 dòng log mức error, 0 byte stderr. |
| SEC-007 | ĐÃ SỬA (lần 5) | Hồi quy vẫn xanh. Đo lại trên bản dựng ở lần 7: mất kết nối THẬT tới PostgreSQL khi client còn kết nối → `500` + log mức error (`P1001`) 2/2. |
| **INFO-20** | **ĐÃ SỬA theo quyết định 34 (kiểm chứng lần 7)** | Lối lách `/api/..` của lần 6 đã bị bịt; không tìm được đường vòng khác; 0 mô tả tệp bị giữ ở mọi biến thể. |
| **INFO-21** | **ĐÃ SỬA** — phần chính ở `d44c58e`, phần tinh chỉnh ở `55f4426` (quyết định 36); kiểm chứng bằng đối chiếu ở hai lượt chốt | Yêu cầu chỉ cho IP của proxy tới cổng ứng dụng khi Docker công bố cổng ngoài loopback đã được khôi phục ở `docs/TRIEN_KHAI.md` (mục 2.1, 2.6, 4, 8, 9.2), `README.md`, `.env.example`. Mục 2.6 nay có đủ: quy tắc không tự lưu qua khởi động lại, giao diện cần lọc là giao diện mạng nội bộ, kiểm tra hai chiều, ghi chú giả định. Không thấy câu sai hay gây hại; còn 4 khuyến nghị về diễn đạt (mục 4). |

### 1.5. Kiểm chứng các quyết định trong `ARCHITECTURE.md`

**Mục 13.E — đã đọc nguyên văn phần bổ sung của quyết định 34 (commit `3d456e6`):**

| Quyết định | Nội dung (tóm) | Kết quả | Test / Bằng chứng |
|---|---|---|---|
| 34 | Chỉ mở tệp tĩnh/`index.html` khi phản hồi của chính yêu cầu đã tới lượt giữ kết nối. **Bất biến:** sau khi client ngắt, không mô tả tệp nào của thư mục tĩnh còn bị giữ, kể cả khi nối ống + không đọc + ngắt. Ràng buộc: không gắn listener lên socket; không log từ mức error; `/api` không đổi. Giới hạn hàng chờ 16 yêu cầu hoãn mỗi kết nối, vượt thì đóng kết nối. **Bổ sung sau lần 6:** đường dẫn bắt đầu bằng `/api` không bao giờ được phục vụ như tệp tĩnh, kể cả khi chứa `..` hay ký tự mã hóa; bộ hoãn, phần phục vụ tệp tĩnh và fallback SPA dùng chung một phép thử tiền tố. | **Đạt.** Cấu trúc mã: `isApiPath` là hàm duy nhất, gọi ở cả 3 middleware trên cùng `req.path`; `serveStatic` chỉ được gọi khi `!isApiPath(req.path)`; `send` nhận đúng `req.path` đó. Vậy mọi yêu cầu có thể mở tệp đều là GET/HEAD không thuộc `/api` và đã qua bộ hoãn; đường duy nhất mở tệp mà không hoãn là phản hồi đang giữ socket (khi ngắt thì nhận `close` và được dọn). Đo: mục 4. Ngưỡng 16, thứ tự phản hồi, log, stderr: không đổi so với lần 6. | `tests/security/spa-pipeline-fd.test.ts` (6); phép đo trong tiến trình (43 biến thể) và trên bản dựng (38 biến thể) |
| 35 | Tài liệu Cách B (không Docker): ứng dụng lắng nghe trên mọi giao diện; chặn cổng ứng dụng bằng tường lửa là bắt buộc; tùy chọn địa chỉ lắng nghe đưa vào lộ trình. **Bổ sung sau lần 7 (`b153a59`, đã đọc nguyên văn):** áp dụng cả cho Docker khi `APP_BIND_ADDRESS` không phải loopback — tài liệu phải yêu cầu tường lửa chỉ cho IP của reverse proxy, nêu cùng hai lý do, lưu ý cổng do Docker công bố thường không chịu quy tắc tường lửa thông thường của máy chủ, và ghi rõ phần này chưa chạy thử. | **Đạt.** Cách B: đo trên bản dựng ở lần 7 — `127.0.0.1` và địa chỉ IPv4 không phải loopback của máy đều trả `200` (nghe mọi giao diện IPv4); `::1` không thử được vì môi trường không có IPv6. Phần bổ sung cho Docker: tài liệu ở `d44c58e` có đủ bốn nội dung quyết định yêu cầu (đối chiếu ở lượt chốt thứ nhất, mục INFO-21). | Đối chiếu tĩnh `src/api/server.ts`, `docker-compose.yml`, tài liệu; đo G0 (lần 7) |
| 36 (`f61df4d`, đã đọc nguyên văn) | Hoàn thiện mục tường lửa Docker (`docs/TRIEN_KHAI.md` mục 2.6). **Sửa trong tài liệu:** (a) quy tắc ví dụ không tự lưu qua khởi động lại — phải có cách khôi phục hoặc dùng tường lửa ngoài máy chủ, và kiểm tra lại sau mỗi lần khởi động lại; (b) giao diện cần lọc là giao diện nhận kết nối tới địa chỉ ở `APP_BIND_ADDRESS`, quy tắc có chỉ định giao diện chỉ che đúng giao diện đó; (c) kiểm tra hai chiều, dòng mục 8 nói đúng điều này và trỏ tới mục 2.6. **Chỉ ghi chú thận trọng:** giả định Docker chạy quyền root với iptables mặc định; kiểm tra từ máy khác ngay cả khi để mặc định loopback; không đưa nhận định về phiên bản Docker cụ thể khi chưa đối chiếu được. | **Đạt.** Tài liệu ở `55f4426` có đủ (a), (b), (c) và hai ghi chú thận trọng; không có số phiên bản Docker hay mô tả lỗi của bản cũ; khớp `docker-compose.yml` (cổng công bố `APP_PORT` khác cổng 3000 trong container). Không thấy câu sai, mâu thuẫn, hay điều chưa kiểm chứng viết như đã kiểm chứng (mục INFO-21). | Đối chiếu tĩnh tài liệu với quyết định, `docker-compose.yml`, `src/api/app.ts` (lượt chốt cuối) |

**Các mục 13.D (lần 5), 13.C (lần 4), 13.B (lần 3), 13.A (lần 2):** giữ kết luận "Đạt" của các lần trước; test tương ứng vẫn xanh ở lần 7 (quyết định 32: `tests/unit/client-abort.test.ts` 37, `server-error-not-swallowed.test.ts` 30, `spa-abort-logging.test.ts` 25; quyết định 30/27/13.14: `http-headers.test.ts` 52, `internal-error.test.ts` 34; quyết định 26: `lockout-*`; quyết định 28: `env-guard.test.ts`).

### 1.6. Rà hồi quy phần mã thay đổi (diff `db24000..3e11ebd`)

| Câu hỏi rà soát | Kết luận | Bằng chứng |
|---|---|---|
| Các đường đã rò ở lần 6 còn rò không? | Không. `/api/../assets/<lớn>`, `/api/..%2Fassets/<lớn>`, `/api/x/../../assets/<lớn>`, `/API/…`, `/api/../index.html`: nay `404` `application/json` `no-store` (78 byte), không mở tệp nào; nối ống không đọc rồi ngắt → 0 mô tả tệp (lần 6: 90/100 bị giữ). | mục 4 |
| Còn đường vòng nào tới `express.static`/`sendFile` mà không qua bộ hoãn? | Không tìm thấy. Thử 21 cách viết bắt đầu bằng `/api` (mã hóa `%2f`/`%2F`/`%2e%2e`, hoa thường, `./`, `//`, `\`, `..;`, query, dạng tuyệt đối, `HEAD`, HTTP/1.0, `/api`, `/api/..`) → không cách nào được phục vụ như tệp. Thử 14 cách viết KHÔNG bắt đầu bằng `/api` nhưng phân giải về tệp thật (`/%61pi/..`, `//api/..`, `/x/../api/..`, `/./api/..`, `/api./..`, `/api%2f..`, `/api;x/..`, `/api%20/..`, `/apix/..`, `/%2fapi/..`, `/\api/..`, `/assets/../api/..`, dạng tuyệt đối, HTTP/1.0) → được phục vụ `200` nhưng đều QUA bộ hoãn: khi còn mở chỉ 1 mô tả tệp mỗi kết nối, sau khi ngắt 0, 18 yêu cầu nối ống bị đóng kết nối. `/api%00/..` và `/.%2e/api/..` → `404` văn bản, không mở tệp. | mục 4 |
| `/%61pi/../…`, `//api/../…` (phục vụ như tệp tĩnh thường) có phải là vấn đề? | Theo đánh giá của tôi: KHÔNG. (1) Chỉ trả các tệp CÔNG KHAI của thư mục tĩnh, vốn đã lấy được ở đường dẫn chuẩn; không vượt ra ngoài thư mục (`/.%2e/…` → `404`). (2) Có đi qua bộ hoãn nên không rò mô tả tệp và chịu ngưỡng 16. (3) API KHÔNG truy cập được qua các cách viết này: `/%61pi/healthz`, `/%61pi/auth/me`, `//api/healthz`, `/api%2fhealthz` trả trang HTML của SPA, không phải JSON của API — nên không có lối vòng qua xác thực, CSRF hay giới hạn tần suất. (4) Header lưu đệm lấy theo tệp được phân giải (asset: `immutable`; `index.html`: `no-cache`), nội dung giống hệt đường dẫn chuẩn nên không có nguy cơ đầu độc bộ đệm. Đây là hành vi chuẩn hóa đường dẫn thông thường của thư viện phục vụ tệp; không cần xử lý. | mục 4 |
| Hành vi `/api` thật có đổi không? | Không. Ma trận phân quyền 265/265; `/api/khong-co` → `404` JSON `no-store`; `/api/healthz` và `/API/healthz` → `200` JSON `no-store`; `/api/auth/me` chưa đăng nhập → `401` JSON `no-store`. Các yêu cầu `/api/..` nay đi qua chuỗi `/api` nên cũng chịu bộ giới hạn tần suất chung của `/api` (trước đây thoát vì được phục vụ như tệp tĩnh). | `authorization-matrix.test.ts`, `http-headers.test.ts`, `internal-error.test.ts`; bản dựng phần H |
| Header/mã trạng thái tệp tĩnh và SPA có đổi không? | Không. `/assets/<tệp>` `200` `public, max-age=31536000, immutable`; `/` và route SPA `200` `no-cache`; `/favicon.svg` `200` `public, max-age=3600`; `/assets/khong-co.js` `404` `text/plain`; `/apix` `200` SPA; `Range` `206`, `HEAD` không thân — như lần 6. | `http-headers.test.ts` (52); bản dựng phần H, G3 |
| Ngưỡng 16, thứ tự phản hồi, log, stderr | Không đổi: 17 yêu cầu nối ống nhận đủ 17; 18 và 30 → đóng kết nối sau 3 ms, 0 phản hồi; nối ống xen kẽ `/api` và tệp tĩnh 9/9 đúng thứ tự; keep-alive 12/12; 0 dòng log mức error, 0 byte stderr, 0 cảnh báo tiến trình. | `spa-pipeline-fd.test.ts` (B)(C)(D); bản dựng G1–G5 |
| Thay đổi `ARCHITECTURE.md` | Không có bí mật; phần bổ sung quyết định 34 khớp hành vi đã đo. | Rà tĩnh |

### 1.7. Những điểm đã xác nhận an toàn (tóm lược)

- Phân quyền, IDOR, CSRF, đăng nhập/khóa tài khoản, SQL injection, XSS, xuất Excel, đồng thời báo cáo/kỳ, bí mật: giữ kết luận của các lần trước (test tương ứng vẫn xanh; lần 7 không đổi mã các vùng này).
- Lỗi & log: lỗi lạ → `500` + log error; lỗi 4xx của framework → `400` chung; lỗi máy chủ mang mã kết nối khi client còn kết nối → `500` + log error; client hủy kết nối không sinh log error.
- Giải phóng tài nguyên (quyết định 34): sau khi client ngắt, không mô tả tệp nào của thư mục tĩnh còn bị giữ — với yêu cầu đơn, nối ống có đọc, nối ống không đọc rồi ngắt, qua `express.static` lẫn `sendFile`, và với mọi cách viết đường dẫn đã thử. Đường dẫn bắt đầu bằng `/api` không bao giờ mở tệp tĩnh.

---

## 2. Đối chiếu 15 điểm của `ARCHITECTURE.md` mục 8

Cả 15 điểm giữ kết luận "Đạt" như lần 6; lần 7 không đổi mã các vùng tương ứng.

| # | Yêu cầu | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Mật khẩu argon2id, chính sách, mật khẩu tạm CSPRNG | Đạt | `tests/unit/password.test.ts` (41). |
| 2 | Phiên: token 32 byte, lưu SHA-256, cờ cookie, hết hạn, thu hồi | Đạt | `auth-session`, `unit-inactive`. |
| 3 | CSRF theo phiên, so sánh thời gian hằng | Đạt | `csrf.test.ts` (93). |
| 4 | Chống dò mật khẩu: khóa, giới hạn theo IP, đồng nhất | Đạt | `lockout-*`, `login-uniformity`, `change-password-lockout`. Giới hạn theo IP phụ thuộc việc cổng ứng dụng không truy cập thẳng được (quyết định 35; INFO-21). |
| 5 | Buộc đổi mật khẩu | Đạt | `password-change-enforcement.test.ts` (113). |
| 6 | Phân quyền middleware + phạm vi đơn vị | Đạt | `authorization-matrix.test.ts` (265), `idor-mass-assignment` (22). |
| 7 | Dữ liệu vào: zod strict, 200 KB, Prisma tham số hóa | Đạt | `malicious-input.test.ts` (180), `static-analysis`. |
| 8 | Dữ liệu ra / XSS, CSP, không CDN | Đạt | `http-headers.test.ts`. Trình duyệt thật do Leader kiểm. |
| 9 | Header: HSTS (production), nosniff, Referrer-Policy, tắt X-Powered-By, no-store | Đạt | `http-headers.test.ts` (52). |
| 10 | Xuất tệp: chống formula injection, tên tệp do server | Đạt | `export.test.ts` (14), `tests/unit/sanitize.test.ts`. |
| 11 | Nhật ký đầy đủ, không ghi bí mật | Đạt | `audit-log.test.ts` (90). |
| 12 | Bí mật chỉ qua biến môi trường; `.env` bị loại trừ | Đạt | `static-analysis`, `seed-guard`, `env-guard`. |
| 13 | Lỗi: không lộ stack/thông điệp nội bộ; lỗi lạ → 500 | Đạt | `internal-error` (34), `server-error-not-swallowed` (30). |
| 14 | Đồng thời: khóa lạc quan + compare-and-set | Đạt | `report-workflow.test.ts`. |
| 15 | Phụ thuộc: không còn lỗ hổng high/critical | Đạt | `npm audit` và `--omit=dev`: 0. |

---

## 3. Đối chiếu OWASP Top 10 (2021)

| Mục | Kết quả | Nhận xét |
|---|---|---|
| A01 Broken Access Control | Đạt | Ma trận phân quyền, IDOR, CSRF, ép phạm vi đơn vị, buộc đổi mật khẩu. API không truy cập được qua các cách viết gần giống `/api` (`/%61pi/…`, `//api/…`). |
| A02 Cryptographic Failures | Đạt | argon2id; token phiên SHA-256; cookie `Secure` + HSTS ở production. TLS do reverse proxy; truy cập thẳng cổng ứng dụng bỏ qua HTTPS nên cổng phải được che (quyết định 35; INFO-21). |
| A03 Injection | Đạt | SQLi, XSS, formula injection, LIKE đều không khai thác được. |
| A04 Insecure Design | Đạt | Máy trạng thái báo cáo/kỳ chặt; khóa tài khoản nguyên tử. |
| A05 Security Misconfiguration | Đạt | Header, CSP, không CORS, lỗi chung; production từ chối giá trị giữ chỗ. Khuyến nghị còn lại: INFO-09 (ghim digest). Tài liệu tường lửa cho Docker có proxy ở máy khác (INFO-21) đã được bổ sung ở `d44c58e` và hoàn thiện ở `55f4426` (quyết định 36); còn 4 khuyến nghị về diễn đạt, không mang mã. |
| A06 Vulnerable and Outdated Components | Đạt | `npm audit` 0; lockfile có integrity, chỉ registry npm. |
| A07 Identification and Authentication Failures | Đạt | Phiên, đăng nhập đồng nhất, khóa đúng cả khi song song. |
| A08 Software and Data Integrity Failures | Đạt | `npm ci` trong Docker; không CDN; chỉ giải tuần tự JSON có zod. |
| A09 Security Logging and Monitoring Failures | Đạt | Lỗi hạ tầng khi client còn kết nối → log mức error + `500`; client hủy và việc đóng kết nối do vượt ngưỡng nối ống không sinh log error giả. |
| A10 Server-Side Request Forgery | Không áp dụng | Máy chủ không gửi yêu cầu ra ngoài theo đầu vào người dùng. |

---

## 4. Danh sách phát hiện

Phát hiện mới của lần 8 đứng đầu (SEC-008, INFO-22, INFO-23, INFO-24); các khối từ INFO-20 trở xuống là của những lần trước, giữ nguyên.

**Cập nhật lần 9:** cả bốn mục SEC-008, INFO-22, INFO-23, INFO-24 **ĐÃ SỬA** theo quyết định 45. Ở mỗi khối, dòng "Tình trạng xử lý" đã đổi và có thêm dòng "Kiểm chứng ở lần 9"; phần mô tả, tái hiện và đề xuất giữ nguyên văn của lần 8 làm lịch sử (số dòng trong đó là của commit `03a4006`). Lần 9 không có phát hiện mới mang mã; 6 khuyến nghị nhỏ nằm ở mục L9.2.

### SEC-008 — `APP_ORIGIN` chấp nhận phần tử có ký tự đại diện `*` thay vì từ chối khởi động

- **Mức độ:** Thấp (sai lệch so với đặc tả; cấu hình sai không bị phát hiện lúc khởi động; không nới lỏng phép kiểm tra nguồn gốc)
- **Tình trạng xử lý:** **ĐÃ SỬA** ở `223ad62` theo quyết định 45(a); kiểm chứng ở lần 9. (Phát hiện ở lần 8; lúc đó: MỞ, chặn `PASSED`.)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Vị trí:** `src/models/env.ts` dòng 23–30 (hàm biến đổi của `originList`): phần tử được coi là hợp lệ khi `new URL(item)` có giao thức http/https và `item === u.origin`.
- **Mô tả:** bộ phân tích URL chuẩn WHATWG coi `*` (và `! $ & ' ( ) + ; = ~ _ { }`) là ký tự hợp lệ của tên máy, nên `new URL('https://*.example.gov.vn').origin` trả lại đúng chuỗi đó và phần tử được nhận. Quyết định 43 viết: mỗi phần tử "**không** … ký tự đại diện" và "Sai định dạng → ứng dụng **từ chối khởi động**"; chính thông báo lỗi trong mã cũng ghi "không ký tự đại diện".
- **Tái hiện (đo bằng tiến trình con nạp `src/models/env.ts`):** `APP_ORIGIN` lần lượt bằng `https://*`, `https://*.example.gov.vn`, `https://bnc.*.gov.vn`, `https://bnc-*.example.gov.vn`, `http://*:3000`, `https://*-3000.app.github.dev,https://localhost:3000`, `https://bnc.example.gov.vn,https://*.example.gov.vn` → nạp thành công, `env.APP_ORIGINS` chứa nguyên chuỗi có `*`. (Riêng `*` đứng một mình bị từ chối đúng.)
- **Tác động:** middleware so sánh chuỗi chính xác (`env.APP_ORIGINS.includes(origin)`), nên phần tử có `*` chỉ khớp một header `Origin` chứa đúng ký tự `*` theo nghĩa đen — trình duyệt không gửi giá trị như vậy cho một trang thật, và không tên miền con nào được khớp theo mẫu (có test "phòng thủ theo chiều sâu" xanh). Vì vậy **không có đường vượt qua phép kiểm tra nguồn gốc**. Hậu quả thật: người vận hành tưởng đã cho phép một họ địa chỉ, ứng dụng khởi động bình thường và mọi lần đăng nhập bị `403` — đúng tình trạng "cấu hình sai mà chỉ lộ ra bằng lỗi 403 lúc đăng nhập" mà quyết định 43 nêu là phải loại bỏ; dòng cảnh báo nhiều origin lúc khởi động còn in mẫu đó như một origin hợp lệ. Rủi ro phụ: nếu sau này có ai đổi phép so khớp sang dạng mẫu thì cấu hình đang có `*` lập tức thành quá rộng.
- **Đề xuất sửa:** trong `originList`, ngoài điều kiện hiện có, từ chối phần tử chứa `*`; tốt hơn là chỉ nhận tên máy khớp `^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$` (thêm `_` nếu muốn) hoặc địa chỉ IP (IPv6 trong ngoặc vuông). Cách thứ hai xử lý luôn các giá trị vô nghĩa khác đang được nhận (`https://{ten}-3000.app.github.dev` — giữ chỗ chưa thay, `https://a..b`, `https://-a.example`). Giữ nguyên dạng thông báo ("phần tử thứ N", không in giá trị).
- **Tái hiện / chốt test:** `tests/security/app-origin-env.test.ts`, nhóm `[SEC-008]` — 7 test đang ĐỎ ("env.ts đã nạp thành công trong khi phải từ chối") và 1 test xanh chứng minh middleware không khớp theo mẫu.
- **Kiểm chứng ở lần 9:** bản sửa ở `src/models/env.ts:16-21` (`isValidHostname`) và `:34` chọn phương án thứ hai của đề xuất: tên máy phải là tên DNS viết thường (nhãn `a-z 0-9 -`, 1–63 ký tự, không bắt đầu/kết thúc bằng `-`, không nhãn rỗng, toàn tên tối đa 253) hoặc IPv6 trong ngoặc vuông. Cả 7 giá trị tái hiện ở trên nay bị từ chối khởi động với "phần tử thứ N", không in lại giá trị; `{ten}`, `a..b`, `-a.example` cũng bị từ chối. Tôi thử 100 giá trị và không tìm được giá trị lách (mục L9.6). Các giá trị hợp lệ của lần 8 (một origin, ba origin của bản thử, IPv4, `[::1]`, `localhost`) vẫn được nhận. Test: 7 ca cũ nay XANH (đổi tên nhóm thành hồi quy 45(a)), thêm bảng giá trị phải từ chối và 2 ca tiến trình máy chủ thật; tệp 139/139. Đối chứng âm trên mã `0d23a81`: 41 đỏ.

### INFO-22 — Script thử nghiệm dùng biến môi trường chưa kiểm tra (`THU_NGHIEM_HEALTH_TIMEOUT`, `APP_PORT`, `CODESPACE_NAME`, miền chuyển tiếp)

- **Mức độ:** Thông tin (gia cố; không vượt ranh giới quyền — người đặt được biến môi trường của shell vốn đã chạy được lệnh tùy ý với quyền người dùng đó)
- **Tình trạng xử lý:** **ĐÃ SỬA** ở `537e317` theo quyết định 45(c); kiểm chứng ở lần 9. (Lần 8: MỞ, không chặn.)
- **Sub-agent chịu trách nhiệm:** `ops-docs`
- **Vị trí và tái hiện (bản sao ở thư mục nháp, `docker` giả):**
  1. `scripts/thu-nghiem-docker.sh:23` và `:331` — `HEALTH_TIMEOUT` lấy thẳng từ `THU_NGHIEM_HEALTH_TIMEOUT` rồi đưa vào biểu thức số học `$(( SECONDS + HEALTH_TIMEOUT ))`. Giá trị dạng `RB[$(lệnh)]` làm bash **thực thi lệnh** (đã tái hiện: tạo được tệp); `abc` → "unbound variable"; `1.5`, `08` → lỗi số học. Các lỗi này chỉ lộ ra ở bước 4, sau khi đã build xong; `0` hoặc số âm → hết giờ ngay. Đề xuất: kiểm `^[0-9]+$` (và lớn hơn 0) ngay đầu script, sai thì dừng với thông báo.
  2. `:186` — `APP_PORT`: biểu thức `(( CONG < 1 || CONG > 65535 ))` hiểu số có số 0 đầu là bát phân. `08` → in lỗi số học nhưng script VẪN chạy tiếp và ghi `APP_PORT=08` vào `.env`; `0300`, `03000` lọt qua kiểm khoảng; số 20 chữ số như `18446744073709554616` tràn 64 bit và lọt. Hệ quả đóng (Compose hoặc bước sau từ chối), nhưng `.env` đã được tạo với giá trị sai và script không ghi đè lần sau. Giá trị có xuống dòng, khoảng trắng, `;`, dấu, hex, `3e3` bị từ chối đúng (có test). Đề xuất: `^[1-9][0-9]{0,4}$` rồi mới so khoảng.
  3. `:194-197` — `CODESPACE_NAME` và `GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN` được ghép thẳng vào dòng `APP_ORIGIN=` của `.env`. Giá trị có ký tự xuống dòng chèn được dòng tùy ý vào `.env` (đã tái hiện việc chèn các dòng `SEED_ADMIN_USERNAME=…`, `COMPOSE_FILE=…`, `LOG_LEVEL=trace`, `APP_BIND_ADDRESS=0.0.0.0`). Với khóa mà script cũng ghi ở phía dưới thì tệp có hai dòng trùng khóa — tôi không đo Compose lấy dòng nào (không dùng Docker); với khóa script không ghi (ví dụ `COMPOSE_FILE`) thì chỉ có dòng bị chèn. Dấu phẩy thêm được origin; chữ hoa hoặc `*` tạo ra origin sai (liên quan SEC-008). Nội dung không bị shell thực thi. Trong Codespaces thật hai biến này do GitHub đặt nên rủi ro thực tế thấp. Đề xuất: kiểm `^[a-z0-9][a-z0-9-]*$` cho tên và `^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$` cho miền; sai thì dừng, không tạo `.env`.
- **Ghi nhận kèm theo (không cần mã riêng):** `.env` có sẵn với quyền rộng hơn 600 không được siết lại và không có cảnh báo; nếu việc ghi `.env` hỏng giữa chừng (đĩa đầy) thì còn lại tệp dở mà lần chạy sau sẽ "giữ nguyên".
- **Test:** `tests/security/trial-script.test.ts` chốt các hành vi ĐÚNG hiện có (kể cả 12 giá trị `APP_PORT` sai bị từ chối). Tôi không thêm test đỏ cho mục Thông tin; khi `ops-docs` sửa, tôi sẽ bổ sung test cho các giá trị ở trên.
- **Kiểm chứng ở lần 9:** script nay kiểm `THU_NGHIEM_HEALTH_TIMEOUT`, `APP_PORT`, `COMPOSE_PROJECT_NAME`, `CODESPACE_NAME`, `GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN` bằng biểu thức chính quy ngay đầu `main` (`scripts/thu-nghiem-docker.sh:255-277`, gọi ở `:435`) và kiểm lại cổng đọc từ `.env` có sẵn (`:188`). Tái hiện lại cả ba điểm ở trên: (1) `RB[$(lệnh)]` và các dạng tương tự → dừng mã 1, lệnh chèn KHÔNG chạy; (2) `08`, `0300`, `03000`, số tràn 64 bit → dừng mã 1 trước mọi bước, không tạo `.env`; (3) tên/miền có xuống dòng, dấu phẩy, chữ hoa, `*` → dừng mã 1, không tạo `.env`. Thông báo nêu tên biến, không in lại giá trị. Phần "ghi nhận kèm theo": quyền `.env` rộng hơn 600 nay được siết về 600 (đã kiểm với 6 mức quyền); trường hợp ghi `.env` hỏng giữa chừng chưa được xử lý — khuyến nghị 6 ở mục L9.2, không chặn. Chi tiết ở mục L9.7. Test: `tests/security/trial-script.test.ts` 43 → 125, có 77 giá trị sai; đối chứng âm trên script cũ: 88 đỏ.

### INFO-23 — Tài liệu chẩn đoán lỗi 403 bảo thêm "đúng giá trị" lấy từ log vào `APP_ORIGIN` mà không kèm điều kiện

- **Mức độ:** Thông tin (tài liệu; chỉ bản thử)
- **Tình trạng xử lý:** **ĐÃ SỬA** ở `537e317` theo quyết định 45(d); kiểm chứng ở lần 9. (Lần 8: MỞ, không chặn.)
- **Sub-agent chịu trách nhiệm:** `ops-docs`
- **Vị trí:** `docs/THU_NGHIEM_CODESPACES.md` mục 9, bước 5 (dòng 143–155): "Nếu giá trị đó **chưa có** trong dòng `APP_ORIGIN=` của `.env`, thêm ĐÚNG giá trị đó vào cuối danh sách".
- **Mô tả:** trường `origin` trong dòng log là giá trị do client gửi. Khi cổng được đặt công khai, bất kỳ ai có đường link đều gửi được yêu cầu đăng nhập kèm `Origin` tùy ý và tạo ra dòng log như vậy; người dùng làm đúng theo hướng dẫn có thể thêm origin của một trang lạ vào danh sách cho phép. Các lớp khác (CSRF token theo phiên, `Content-Type` JSON, không cấp CORS) vẫn còn nên rủi ro thấp, nhưng hướng dẫn không nên dạy thao tác "thấy gì thêm nấy".
- **Đề xuất sửa:** thêm điều kiện ngay trong bước đó: chỉ thêm khi giá trị là địa chỉ của chính bản thử (`https://<tên Codespace>-<cổng>.<miền chuyển tiếp>`) hoặc có dạng `http(s)://localhost:<cổng>`; nếu là tên miền lạ thì KHÔNG thêm, gửi dòng log cho nhóm phát triển. Nên nhắc rằng dòng log chỉ đáng tin khi do chính lần thử đăng nhập của mình tạo ra (đối chiếu thời điểm).
- **Kiểm chứng ở lần 9:** `docs/THU_NGHIEM_CODESPACES.md:156-157` nay ghi: chỉ thêm khi giá trị là địa chỉ của chính bản thử hoặc có dạng `http://localhost:<cổng>`/`https://localhost:<cổng>`; địa chỉ khác (tên miền lạ) thì KHÔNG thêm, chỉ gửi dòng log cho nhóm phát triển; có câu nhắc dòng log có thể do người ngoài gửi tới cổng công khai và nên đối chiếu thời điểm. Đúng cả ba ý của đề xuất; khớp hành vi mã.

### INFO-24 — Đánh đổi của quyết định 43: với trang cùng site `*.app.github.dev`, `Sec-Fetch-Site` và `SameSite=Strict` không còn là lớp bảo vệ

- **Mức độ:** Thông tin (đánh đổi thiết kế của bản thử; phụ thuộc giả thuyết chưa kiểm chứng về Codespaces)
- **Tình trạng xử lý:** **ĐÃ SỬA** — Leader chọn cả ba đề xuất (a), (b), (c): mã ở `223ad62` (quyết định 45(b)), tài liệu ở `537e317` và `3623465`; kiểm chứng ở lần 9. (Lần 8: MỞ, không chặn, chờ quyết định.)
- **Phụ trách:** Leader (lời văn quyết định 43 và quyết định về mã); `ops-docs` (`docs/THU_NGHIEM_CODESPACES.md:120`); `core-lead` nếu chọn đổi `src/auth/middleware.ts:127-131`
- **Phân tích:**
  1. Theo bản Public Suffix List tôi có (2025-12-28), `app.github.dev` không phải hậu tố công khai. Khi đó mọi địa chỉ chuyển tiếp `https://<tên>-<cổng>.app.github.dev` là **cùng site** với nhau. Một trang do người khác đặt ở cổng công khai của Codespace của họ là "same-site" với bản thử: trình duyệt VẪN gửi cookie `SameSite=Strict` trong yêu cầu từ trang đó, và gửi `Sec-Fetch-Site: same-site` chứ không phải `cross-site`.
  2. Middleware cho `same-site` đi qua khi `Origin` thuộc danh sách. Bình thường `Origin` của trang lạ không thuộc danh sách nên vẫn bị chặn. Nhưng quyết định 43 thêm hai origin `localhost` chính vì giả thuyết lớp chuyển tiếp **viết lại `Origin` của mọi yêu cầu** thành `https://localhost:<cổng>`. Nếu giả thuyết đó đúng thì yêu cầu từ trang cùng site tới ứng dụng mang `Origin` thuộc danh sách + `Sec-Fetch-Site: same-site` → **qua phép kiểm tra nguồn gốc**.
  3. Còn hiệu lực trong tình huống đó: CSRF token theo phiên cho mọi thao tác ghi (header tùy biến → trình duyệt phải hỏi trước bằng preflight, ứng dụng không cấp CORS — có test) và yêu cầu `Content-Type: application/json` cho đăng nhập (cũng cần preflight). Vì vậy tôi không dựng được kịch bản khai thác; rủi ro thực tế thấp và chỉ ở bản thử dữ liệu mẫu.
  4. Câu ở `docs/THU_NGHIEM_CODESPACES.md:120` ("Các lớp bảo vệ khác vẫn hoạt động: … ứng dụng chặn yêu cầu từ site khác; cookie phiên có thuộc tính `SameSite=Strict` …") và phần tương ứng của quyết định 43 đúng với trang KHÁC site, nhưng không đúng với trang cùng site `*.app.github.dev` — đúng nhóm trang dễ gặp nhất trong Codespaces.
- **Đề xuất:** (a) `ops-docs` sửa câu chữ: nêu rõ với trang khác chạy trên Codespaces (cùng `app.github.dev`) thì chỉ còn CSRF token và `Content-Type` JSON bảo vệ; (b) Leader ghi điều này vào quyết định 43; (c) cân nhắc gia cố rẻ ở mã (`core-lead`): ngoại lệ `same-site` chỉ áp dụng khi danh sách có đúng MỘT origin (trường hợp dev với Vite proxy), còn khi có nhiều origin thì `same-site` bị chặn như `cross-site`. Yêu cầu hợp lệ từ chính trang của ứng dụng mang `Sec-Fetch-Site: same-origin` (trình duyệt tự tính, không phụ thuộc việc lớp chuyển tiếp viết lại `Origin`) nên không bị ảnh hưởng; nếu Leader chọn (c), tôi sẽ cập nhật bảng đối chứng và ma trận test.
- **Giới hạn của phân tích:** chưa đối chiếu PSL bản hiện hành; chưa ai đo header thật của lớp chuyển tiếp Codespaces; hành vi `Sec-Fetch-Site`/`SameSite` là theo đặc tả trình duyệt, tôi không chạy trình duyệt thật trong đợt này.
- **Kiểm chứng ở lần 9:** `src/auth/middleware.ts:124-138` — ngoại lệ `same-site` chỉ còn khi `env.APP_ORIGINS` có đúng một phần tử và `Origin` thuộc danh sách; với hơn một origin, `same-site` luôn bị chặn với lý do `cross-site` (Origin lạ vẫn cho `origin-not-allowed`). Đo ở cả đăng nhập và thao tác ghi, qua HTTP thật và gọi thẳng middleware, với danh sách 1/2/3/5 origin: ba origin còn 12 tổ hợp được qua (lần 8: 15); **một origin không đổi ô nào** (372 test của cấu hình một origin xanh trên cả mã cũ lẫn mã mới). Kịch bản ở điểm 2 của phân tích (trang cùng site + lớp chuyển tiếp viết lại `Origin`) nay bị chặn ngay ở lớp nguồn gốc. Tài liệu (`docs/THU_NGHIEM_CODESPACES.md:120-125`) đã viết lại đoạn "Đánh đổi" đúng ý (a); quyết định 45(b) ghi lại ý (b). Chi tiết ở mục L9.5 và L9.8. Giới hạn nêu trên vẫn còn (mục L9.9), nhưng kết luận an toàn không còn phụ thuộc vào nhận định về PSL.

### INFO-20 — Rò mô tả tệp khi client nối ống nhiều yêu cầu tĩnh rồi ngắt

- **Mức độ:** Thấp (khả dụng / phòng thủ theo chiều sâu)
- **Tình trạng xử lý:** **ĐÃ SỬA theo quyết định 34** (phát hiện ở lần 5; sửa phần chính ở `be36e0b`, kiểm chứng lần 6; lối lách qua `/api/..` do lần 6 tìm ra được bịt ở `3e11ebd`, kiểm chứng lần 7). Không còn phần sót nào đo được.
- **Sub-agent chịu trách nhiệm:** `backend`
- **Bản sửa lần này (diff `db24000..3e11ebd`, `src/api/app.ts`):** hàm `isApiPath(p)` (`/^\/api(?:\/|$)/i`) dùng chung ở bộ hoãn (dòng 50), ở lớp bọc `express.static` (dòng 76: `isApiPath(req.path) ? next() : serveStatic(req, res, next)`) và ở fallback SPA (dòng 79). Đường dẫn bắt đầu bằng `/api` không bao giờ tới `express.static` hay `sendFile`.
- **Kiểm chứng lần 7 — trong tiến trình (logger thật; thư mục tĩnh tạm có tệp 6 MB và `index.html` 3 MB để phản hồi xếp hàng chắc chắn còn giữ luồng đọc nếu không bị hoãn).** 43 biến thể; mỗi biến thể: 1 yêu cầu đơn, 6 kết nối × 10 nối ống không đọc giữ 300 ms rồi ngắt (xen đóng/RST), 6 kết nối × 10 nối ống ngắt ngay, 1 kết nối × 18 nối ống có đọc — khoảng 6 000 yêu cầu:
  - *21 cách viết bắt đầu bằng `/api`* (`/api/../assets/lon.js`, `/api/..%2fassets/…`, `/api/..%2Fassets%2F…`, `/api/x/../../…`, `/API/../…`, `/aPi/../…`, `/Api/%2e%2e/…`, `/api/%2E%2E%2F…`, `/api/./../…`, `/api//../…`, `/api/..\…`, `/api/..;/…`, có query, `/api/../index.html`, `/api/..`, `/api/../`, `/api/../bao-cao`, `/api`, dạng tuyệt đối `http://localhost/api/../…`, `HEAD`, HTTP/1.0 keep-alive): yêu cầu đơn → **`404` `application/json` `Cache-Control: no-store`, thân 78 byte là lỗi JSON, không có nội dung tệp**; nối ống: **0 tệp được mở trong 120 yêu cầu, 0 mô tả tệp khi còn mở và sau khi ngắt**. (Lần 6 với cùng cách đo: 90/100 mô tả tệp bị giữ.)
  - *14 cách viết KHÔNG bắt đầu bằng `/api` nhưng phân giải về tệp thật*: yêu cầu đơn → `200` kèm nội dung tệp và `immutable` (tệp công khai); nối ống: khi còn mở giữ đúng 6 mô tả tệp cho 6 kết nối (chỉ phản hồi đầu hàng), chỉ 12 tệp được mở trong 120 yêu cầu, **sau khi ngắt 0**; 18 yêu cầu nối ống → máy chủ đóng kết nối. Tức các yêu cầu này đi qua bộ hoãn.
  - *`/api%00/../…` và `/.%2e/api/../…`* → `404` `text/plain`, 0 tệp được mở.
  - *5 cách viết dẫn tới trang SPA qua `sendFile`* (`/%61pi/reports`, `//api/reports`, `/api%2freports`, `/apix`, `/%61pi/healthz`) → `200` `text/html` `no-cache`; nối ống: 6 mô tả tệp khi còn mở, 0 sau khi ngắt; 18 yêu cầu → đóng kết nối.
  - Tổng: 0 mô tả tệp còn giữ; **0 dòng log mức error, 0 byte stderr, 0 cảnh báo tiến trình**.
- **Kiểm chứng lần 7 — trên bản dựng** (`NODE_ENV=production`, cổng riêng 39484, `bnc_test` qua proxy TCP 39485; bản dựng do tôi tự build từ `3e11ebd`; đếm mô tả tệp của tiến trình máy chủ trỏ vào `dist/client`):
  - *Phần H — 38 biến thể*, mỗi biến thể 1 yêu cầu đơn + 10 kết nối × 10 nối ống ngắt ngay + 6 kết nối × 10 giữ 300 ms rồi ngắt (khoảng 6 100 yêu cầu): 18 cách viết bắt đầu bằng `/api` (gồm `/api/../favicon.svg`, `/api/../index.html`, `/api/..`, `/api`, `/api/khong-co`, dạng tuyệt đối, `HEAD`, HTTP/1.0) → `404` `application/json` `no-store`; 7 cách viết không bắt đầu bằng `/api` → `200` tệp công khai; `/api%00/…` → `404` `text/plain`; `/%61pi/healthz`, `/%61pi/auth/me`, `//api/healthz` → trang SPA; `/api/healthz`, `/API/healthz` → `200` JSON; `/api/auth/me` → `401` JSON. **Mô tả tệp sau mỗi biến thể: 0 ở cả 38; sau 5 s: 0**; 0 dòng log mức error, 0 byte stderr, 0 dòng stdout không phải JSON; `/api/healthz` vẫn `200` sau cùng.
  - *Hồi quy (G0–G5, G8):* ma trận 4 đích × 3 kiểu × 6 cách ngắt, 7 200 yêu cầu → 0 mô tả tệp; 17 nối ống nhận đủ 17, 18 và 30 → đóng sau 3 ms với 0 phản hồi; nối ống xen kẽ `/api` và tệp tĩnh 9/9 đúng thứ tự, đúng mã và header; keep-alive tuần tự 12/12; 252 kết nối bị ngắt đủ kiểu → 0 dòng log mức error; mất kết nối CSDL thật → `500` + log `P1001`.
- **Ghi nhận còn lại (không phải phần sót của quyết định 34, không cần xử lý thêm):**
  1. Kết nối CÒN MỞ mà client không đọc thì giữ một mô tả tệp cho phản hồi đang tới lượt (đo ở lần 6: 20 kết nối → 20 mô tả tệp, trả lại hết khi đóng). Đây là hành vi của mọi máy chủ HTTP khi client đọc chậm, không phải rò; ứng dụng không đặt giới hạn thời gian cho chiều gửi phản hồi. Reverse proxy (đệm phản hồi) và việc che cổng ứng dụng là lớp bảo vệ.
  2. Client hợp lệ nối ống quá 17 yêu cầu tệp tĩnh trên một kết nối sẽ bị đóng kết nối mà không nhận phản hồi — đánh đổi đã nêu trong quyết định 34 (trình duyệt và reverse proxy không nối ống).
  3. Việc đóng kết nối do vượt ngưỡng không để lại dòng log nào ngoài một dòng info "request aborted" của yêu cầu đầu — đúng yêu cầu "không log từ mức error", nhưng cũng có nghĩa người vận hành không thấy chỉ dấu riêng khi ngưỡng bị chạm.
- **Chưa kiểm được:** chưa đo qua reverse proxy thật; không đo lại bộ nhớ ở lần 7 (phần mã giới hạn hàng chờ không đổi, diff chỉ đổi phép thử tiền tố và lớp bọc `express.static`; kết quả lần 6 — heap sau khi ép thu gom phẳng ở khoảng 30–48 MB qua 60 kết nối × 2 000 yêu cầu dồn — vẫn áp dụng).
- **Tái hiện / chốt test:** `tests/security/spa-pipeline-fd.test.ts` (6 test ở lần 7; đối chứng âm ở mục 1.2). **Lần 8:** 7 test — phép đo "số mô tả tệp về 0" được sửa để không đỏ giả và thêm ca (G) (mở tệp muộn sau khi kết nối đã đóng vẫn được đóng lại); chi tiết ở mục 0.8. Tình trạng ĐÃ SỬA của INFO-20 không đổi.

### INFO-21 — Tài liệu: cấu hình Docker có reverse proxy ở máy khác không còn câu yêu cầu giới hạn cổng 3000 cho IP của proxy

- **Mức độ:** Thông tin (tài liệu vận hành)
- **Tình trạng xử lý:** **ĐÃ SỬA** — nêu ở lần 7; phần chính sửa ở `d44c58e` (phần bổ sung của quyết định 35 ở `b153a59`); 5 điểm tinh chỉnh nêu ở lượt chốt thứ nhất được xử lý ở `55f4426` theo quyết định 36 (`f61df4d`): ba điểm sửa trong tài liệu, hai điểm bằng ghi chú thận trọng. Kiểm chứng bằng đối chiếu ở hai lượt chốt. **Không còn câu nào cần sửa.** Còn 4 khuyến nghị chỉ về độ đầy đủ/diễn đạt (cuối khối này), không mang mã INFO, không chặn.
- **Sub-agent liên quan:** `ops-docs`
- **Kết quả đối chiếu ở lượt chốt cuối (`55f4426`; chỉ đọc, không sửa tài liệu):**
  - *Đáp ứng đủ quyết định 36* (bảng "Cách xử lý 5 điểm tinh chỉnh" bên dưới): ba điểm phải sửa và hai ghi chú thận trọng đều có trong tài liệu.
  - *Khớp `docker-compose.yml` và mã:* việc phân biệt cổng công bố `APP_PORT` (dùng cho `curl`, cho tường lửa ngoài máy chủ, cho reverse proxy cùng máy — mục 2.2 dòng 79, 2.6, 4 dòng 377, 8 dòng 510, 9.2 dòng 544) với cổng 3000 trong container (dùng cho `--dport` ở chuỗi `DOCKER-USER`) đúng với `"${APP_BIND_ADDRESS:-127.0.0.1}:${APP_PORT:-3000}:3000"`; thân phản hồi mong đợi `{"status":"ok"}` đúng với `src/api/app.ts` dòng 105–106.
  - ***Không thấy câu nào SAI hoặc gây hại khi làm theo***; không thấy mâu thuẫn giữa mục 2.1, 2.2, 2.6, 3.5.1, 4, 8, 9.2 của `docs/TRIEN_KHAI.md`, `README.md` và `.env.example`; không còn sót `EXTERNAL_IF` hay câu "không cần thêm tường lửa".
  - *Không có điều chưa kiểm chứng nào được viết như đã kiểm chứng:* hành vi sau khởi động lại được viết bằng "có thể mất"; mục 2.6 (dòng 130, 143, 168) và mục 9.2 (dòng 545) ghi rõ chưa chạy thử trên Docker thật và chưa kiểm chứng việc quy tắc còn hay mất sau khởi động lại; phương án tự khôi phục quy tắc được ghi là "không nêu công cụ cụ thể và chưa được thử". Không có số phiên bản Docker hay mô tả lỗi của bản cũ.
  - *Mức chắc chắn của phép đối chiếu:* như lượt chốt thứ nhất — bằng hiểu biết về Docker/netfilter, không chạy thử trên Docker, không tra cứu lại được tài liệu của Docker.
- **Cách xử lý 5 điểm tinh chỉnh nêu ở lượt chốt thứ nhất (quyết định 36; tài liệu ở `55f4426`):**

  | Điểm | Cách xử lý | Đối chiếu |
  |---|---|---|
  | 1. Quy tắc không tự lưu qua khởi động lại | ĐÃ SỬA | Mục 2.6 dòng 147–152: quy tắc chỉ tồn tại trong bộ nhớ; hệ quả "cổng mở lại mà không có dấu hiệu gì"; hai phương án (tự thiết kế cách khôi phục và đã kiểm tra, hoặc tường lửa ngoài máy chủ chặn cổng công bố `APP_PORT`); bắt buộc chạy lại bước kiểm tra sau mỗi lần khởi động lại máy hoặc Docker. Nhắc lại ở mục 8 (dòng 510), mục 9.2 (dòng 545), `README.md` (dòng 161), `.env.example` (dòng 64). |
  | 2. Giao diện cần lọc | ĐÃ SỬA | `INTERNAL_IF` thay `EXTERNAL_IF` (dòng 132, 138–139): giao diện nhận kết nối tới địa chỉ ở `APP_BIND_ADDRESS`, "không phải giao diện hướng Internet", "chỉ che đúng giao diện đó", kèm cách tìm bằng `ip -br addr`. |
  | 3. Câu "mặc định loopback nên không cần thêm tường lửa" | Ghi chú thận trọng (không khẳng định điều chưa đối chiếu) | Dòng 121: "thường không truy cập được từ mạng", vẫn nên kiểm tra từ máy khác, dùng bản Docker Engine còn được hỗ trợ. Nhận định của tôi về các bản Docker Engine cũ là theo trí nhớ, chưa đối chiếu — việc không đưa nó vào tài liệu là đúng. |
  | 4. Kiểm tra hai chiều; dòng mục 8 | ĐÃ SỬA | Mục 2.6 dòng 154–166: máy không phải proxy phải bị chặn, máy proxy phải nhận `{"status":"ok"}`, cả hai dùng `APP_PORT`. Mục 8 (dòng 510) nói đúng hai chiều và trỏ tới mục 2.6. |
  | 5. Giả định ngầm | Ghi chú thận trọng | Dòng 130: ví dụ giả định Docker chạy quyền root với cơ chế lọc iptables mặc định; cấu hình khác thì tự đối chiếu với tài liệu của Docker. Gợi ý `RETURN` thay `ACCEPT` không được dùng — không cần, `ACCEPT` đạt mục đích. |

- **Khuyến nghị còn lại (chỉ về độ đầy đủ/diễn đạt; không mang mã INFO; để đưa vào báo cáo tổng kết):**
  1. *Kiểm tra từ máy cùng phân đoạn mạng.* Phương án "tường lửa bên ngoài máy chủ" chỉ lọc lưu lượng đi qua thiết bị đó; máy cùng phân đoạn mạng với máy chủ ứng dụng thường kết nối thẳng mà không qua thiết bị. Bước kiểm tra 1 nên được làm từ một máy CÙNG phân đoạn mạng với máy chủ ứng dụng (trường hợp bất lợi nhất); tài liệu hiện ghi "một máy không phải reverse proxy trong mạng".
  2. *Trường hợp để mặc định loopback.* Đoạn mở đầu mục 2.6 trỏ tới "bước kiểm tra bên dưới", nhưng với mặc định loopback chỉ bước 1 áp dụng (bước 2 gọi `IP_MAY_CHU` từ máy proxy; khi proxy cùng máy thì phép thử đúng là `curl http://127.0.0.1:APP_PORT/api/healthz` ở mục 2.2). Dòng mục 8 sau khi viết lại không còn câu "kiểm tra từ máy khác" cho riêng trường hợp Docker để mặc định loopback; khuyến nghị này của quyết định 36 hiện chỉ nằm ở mục 2.6.
  3. *Máy chủ nhiều giao diện mạng.* Tài liệu nêu đúng giới hạn "quy tắc có `-i INTERNAL_IF` chỉ che đúng giao diện đó" nhưng chưa nói việc cần làm: lặp lại quy tắc cho từng giao diện mà máy không tin cậy đi tới được, hoặc chọn tường lửa ngoài máy chủ.
  4. *Cách dẫn nguồn.* Câu "Điều này theo tài liệu của Docker về DNAT và chuỗi `DOCKER-USER`" (dòng 143) được viết theo hiểu biết sẵn có; trong đợt này không ai, kể cả tôi, mở lại được tài liệu đó để đối chiếu. Theo tôi nội dung là đúng; nên ghi thêm "chưa đối chiếu lại" cho nhất quán với quyết định 36. Tôi đã không nêu điểm này ở lượt chốt thứ nhất.
- **Kết quả đối chiếu ở lượt chốt thứ nhất (`d44c58e`; số dòng theo commit đó):**
  - *Yêu cầu chính đã khôi phục, ở mọi nơi nhắc tới `APP_BIND_ADDRESS`:* `docs/TRIEN_KHAI.md` mục 2.1 (bảng biến, dòng 45), mục 2.6 mới (dòng 119–143), mục 4 (dòng 389), mục 8 (dòng 485), mục 9.2 (dòng 520); `README.md` dòng 161; `.env.example` dòng 64. Các chỗ này nhất quán với nhau; không thấy câu nào ở phần khác của tài liệu mâu thuẫn.
  - *Khớp với mã và `docker-compose.yml`:* cổng được công bố theo `"${APP_BIND_ADDRESS:-127.0.0.1}:${APP_PORT:-3000}:3000"` (dòng 86), cổng trong container cố định `PORT: 3000`, `TRUST_PROXY` mặc định `1`; hai lý do tài liệu nêu (truy cập thẳng bỏ qua HTTPS; tự đặt `X-Forwarded-For` khi `TRUST_PROXY` ≥ 1, khóa theo tài khoản vẫn có hiệu lực) đúng với mã (bộ giới hạn tần suất dùng khóa mặc định `req.ip`).
  - *Ví dụ `DOCKER-USER`:* thứ tự hai lệnh `-I` cho kết quả đúng như chú thích (quy tắc cho IP của proxy đứng trên quy tắc `DROP`). *Lưu ý `--dport`:* "là cổng của container, giữ nguyên `3000` kể cả khi đổi `APP_PORT`" khớp với cấu hình Compose và với thứ tự xử lý của netfilter (đổi địa chỉ đích ở `PREROUTING` diễn ra trước chuỗi `FORWARD`); phương án `-m conntrack --ctorigdstport <APP_PORT> --ctdir ORIGINAL` đúng cú pháp và đúng mục đích (`--ctdir ORIGINAL` cần có để không khớp gói trả lời). Bước kiểm tra bằng `curl` dùng cổng công bố (`APP_PORT`) chứ không phải cổng container — tài liệu ghi đúng chỗ khác nhau này. **Tôi không thấy điểm nào sai** trong ví dụ và hai lưu ý này.
  - *Không có điều chưa kiểm chứng nào được viết như đã kiểm chứng:* mục 2.6 ghi "chưa được chạy thử" ở ba chỗ, mục 9.2 liệt kê riêng.
  - *Mức chắc chắn của chính phép đối chiếu này:* phần về Docker (chuỗi `FORWARD`/`DOCKER-USER`, `--dport` sau DNAT) tôi đánh giá bằng hiểu biết về hành vi đã được Docker ghi trong tài liệu của họ, KHÔNG chạy thử được (không có Docker) và không tra cứu lại được (phiên làm việc không truy cập được `docs.docker.com`).
- **5 điểm tinh chỉnh như đã nêu ở lượt chốt thứ nhất (nguyên văn, viết cho tài liệu ở `d44c58e`; NAY ĐÃ XỬ LÝ — xem bảng ở trên):**
  1. *Quy tắc không tự lưu qua khởi động lại.* Mục 3.5.1 có ghi chú này cho ví dụ iptables ("quy tắc không tự lưu sau khi khởi động lại"); mục 2.6 thì không. Hai lệnh `iptables -I DOCKER-USER …` mất hiệu lực khi máy khởi động lại, và khi đó cổng ứng dụng lại mở cho cả mạng nội bộ mà không có dấu hiệu nào. Vì đây là lớp bắt buộc, nên thêm một câu (kèm lưu ý rằng việc lưu/khôi phục quy tắc trên máy có Docker cần làm cẩn thận vì Docker tự dựng lại các chuỗi của nó khi khởi động; tường lửa ngoài máy chủ không gặp vấn đề này).
  2. *Mô tả `EXTERNAL_IF`.* "Giao diện mạng nhìn ra ngoài" là cách gọi trong ví dụ của Docker; ở kịch bản này giao diện cần lọc là giao diện NHẬN kết nối tới `APP_BIND_ADDRESS` (mạng nội bộ). Trên máy chủ có nhiều giao diện, nếu người vận hành chọn giao diện hướng ra Internet thì quy tắc không khớp lưu lượng đến từ mạng nội bộ; và quy tắc có `-i` chỉ che đúng một giao diện. Bước kiểm tra `curl` từ một máy trong mạng nội bộ sẽ phát hiện trường hợp chọn nhầm.
  3. *Câu "mặc định loopback … nên không cần thêm tường lửa".* Đúng với Docker Engine hiện hành. Theo ghi chú phát hành Docker Engine 28.0 mà tôi nhớ (không tra cứu lại được, không kiểm chứng ở đây), các bản cũ hơn có lỗi cho phép máy cùng phân đoạn mạng kết nối tới cổng công bố trên địa chỉ loopback. Mục 1 của tài liệu không nêu phiên bản Docker Engine tối thiểu. Đề xuất: nêu phiên bản tối thiểu, hoặc viết câu này bớt khẳng định.
  4. *Bước kiểm tra chỉ có chiều "bị chặn".* Nên thêm phép thử chiều ngược lại (từ máy proxy vẫn kết nối được) để phân biệt với quy tắc chặn nhầm tất cả. Câu cuối của mục 8 vẫn ghi "Kiểm tra từ máy khác … rằng cổng 3000 không truy cập được (mục 3.5.1)"; với Docker có proxy ở máy khác thì nên là "máy không phải reverse proxy", cổng là `APP_PORT`, và trỏ thêm tới mục 2.6 (đề xuất (3) của lần 7 mới được đáp ứng ở mục 2.6, chưa ở mục 8).
  5. *Giả định ngầm.* Ví dụ áp dụng cho Docker chạy với quyền root và bộ lọc gói iptables mặc định. Với Docker rootless, khi tắt việc Docker quản lý iptables, hoặc với bộ lọc nftables (tùy chọn ở bản Docker mới — theo hiểu biết của tôi, chưa kiểm chứng), chuỗi `DOCKER-USER` không tồn tại hoặc không áp dụng; khi đó lệnh báo lỗi (thấy được) và cần tường lửa ngoài máy chủ. Ngoài ra, dùng `-j RETURN` thay cho `-j ACCEPT` ở quy tắc của proxy sẽ để các quy tắc của chính Docker tiếp tục áp dụng cho lưu lượng đó; `ACCEPT` vẫn đạt mục đích.
- **Vị trí ban đầu (lần 7):** `docs/TRIEN_KHAI.md` mục 4, đoạn cuối (dòng 363 ở `3e11ebd`) và mục 8 (dòng 459 ở `3e11ebd`); thay đổi gây thiếu hụt ở commit `f3d60bd`.
- **Mô tả (nguyên văn lần 7):** trước `f3d60bd`, đoạn này viết: nếu reverse proxy nằm trên máy khác thì đặt `APP_BIND_ADDRESS` thành địa chỉ IP nội bộ của máy chủ ứng dụng **"và chỉ mở cổng 3000 cho IP của proxy trên tường lửa"**. Sau khi viết lại, câu về tường lửa chỉ còn gắn với Cách B (systemd); với Docker chỉ còn hướng dẫn đặt `APP_BIND_ADDRESS` thành IP nội bộ. Làm đúng theo đoạn này thì cổng ứng dụng nghe trên IP nội bộ và mọi máy trong mạng nội bộ đều kết nối thẳng được, trừ khi người vận hành tự thêm quy tắc tường lửa. Hệ quả của truy cập thẳng đúng là hai điều quyết định 35 đã nêu cho Cách B: đi HTTP thường (bỏ qua HTTPS), và với `TRUST_PROXY=1` thì tự đặt được `X-Forwarded-For` để né giới hạn tần suất theo IP (bộ giới hạn dùng khóa mặc định `req.ip`; khóa theo tài khoản vẫn có hiệu lực). Ngoài ra các ví dụ ufw/iptables ở mục 3.5.1 được viết cho trường hợp không dùng Docker; theo hành vi đã biết của Docker, quy tắc ở chuỗi `INPUT` (kể cả của ufw) không lọc cổng do Docker publish, nên không dùng lại nguyên các ví dụ đó được — điểm này tôi không kiểm chứng được vì không có Docker.
- **Vì sao không chặn (nhận định ở lần 7):** mặc định của Compose vẫn là loopback; danh mục kiểm tra ở mục 8 vẫn yêu cầu "Tường lửa chỉ mở cổng HTTPS (443) cho người dùng" và "Kiểm tra từ máy khác … rằng cổng 3000 không truy cập được", nên làm theo TOÀN BỘ tài liệu thì cổng vẫn được che. Đây là thiếu hụt về độ rõ của một đoạn hướng dẫn, không phải lỗi trong mã; sau bản sửa INFO-20, truy cập thẳng không còn gây rò mô tả tệp.
- **Đính chính báo cáo lần 6:** báo cáo lần 6 ghi tài liệu "khớp hành vi mã; không thấy sai lệch" và lập luận về mức tiếp cận viết "với Docker, publish trên loopback". Nhận định thứ nhất đúng về phần mô tả hành vi mã (lắng nghe mọi giao diện, `APP_BIND_ADDRESS` chỉ của Compose, `TRUST_PROXY`/`X-Forwarded-For`) nhưng bỏ sót thiếu hụt nêu trên; nhận định thứ hai chỉ đúng với giá trị mặc định. Lẽ ra điểm này phải được nêu ở lần 6.
- **Đề xuất ở lần 7 và tình trạng:** (1) khôi phục câu yêu cầu chỉ cho IP của proxy tới cổng ứng dụng trong trường hợp Docker có proxy ở máy khác — ĐÃ LÀM; (2) ghi chú rằng với cổng do Docker publish cần đặt quy tắc ở chuỗi `DOCKER-USER` (hoặc tường lửa ngoài máy chủ), và đánh dấu "chưa chạy thử" như các ví dụ khác — ĐÃ LÀM; (3) sửa câu ở mục 8 cho rõ "không truy cập được từ máy không phải reverse proxy" — ĐÃ LÀM ở `55f4426` (điểm tinh chỉnh 4).

### SEC-007 — Bộ phân loại "client hủy kết nối" nuốt im lặng lỗi phía máy chủ mang mã lỗi kết nối

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (phát hiện lần 4; bản sửa `a209340` theo quyết định 32; kiểm chứng lần 5; hồi quy vẫn xanh ở lần 7)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Tóm tắt:** `isClientAbort` chỉ coi là client hủy khi mã lỗi thuộc danh sách tường minh VÀ socket của yêu cầu đã bị hủy thật; lỗi máy chủ mang mã kết nối khi client còn kết nối → `500` + log error ở mọi tầng. Chi tiết ở báo cáo lần 5. Test: `tests/unit/client-abort.test.ts` (37), `server-error-not-swallowed.test.ts` (30).

### SEC-006 — Client hủy kết nối khi tải trang SPA sinh log mức error giả

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (phát hiện lần 3; kiểm chứng lần 4; vẫn đúng ở lần 7)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Tóm tắt:** client hủy kết nối không còn sinh log mức error (quyết định 30). Test: `spa-abort-logging.test.ts` (25).

### SEC-005 — Ngưỡng khóa tài khoản bị vượt bằng loạt yêu cầu song song

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (phát hiện lần 2; kiểm chứng lần 3; hồi quy vẫn xanh ở lần 7)
- **Sub-agent chịu trách nhiệm:** `core-lead`
- **Tóm tắt:** giữ chỗ lượt thử nguyên tử trước khi xác minh (quyết định 26). Test: `lockout-race.test.ts` (4), `lockout-reservation.test.ts` (36).

### SEC-004 — Mật khẩu CSDL cục bộ nằm trong lịch sử git đã đẩy lên remote

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA bằng cách vô hiệu giá trị đã lộ (kiểm chứng lần 2; hồi quy vẫn xanh ở lần 7); lịch sử git chưa viết lại theo quyết định 13.25 (cần người dùng đồng ý vì phải force-push)
- **Sub-agent chịu trách nhiệm:** Leader
- **Tóm tắt:** giá trị trong lịch sử khác mật khẩu đang dùng và bị PostgreSQL từ chối (`28P01`). Test: nhóm `[SEC-004 — đã sửa, hồi quy 13.25]` trong `static-analysis.test.ts`.

### SEC-003 — Khóa tài khoản không chặn dò mật khẩu qua đổi mật khẩu

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng lần 2; hồi quy vẫn xanh ở lần 7)
- **Sub-agent chịu trách nhiệm:** `core-lead`
- **Tóm tắt:** `changePassword` kiểm khóa trước khi xác minh và thu hồi phiên khi bị khóa. Test: `change-password-lockout.test.ts` (14).

### SEC-002 — Lỗi 4xx của framework bị ánh xạ thành 500

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng lần 2; hồi quy vẫn xanh ở lần 7)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Tóm tắt:** lỗi 4xx của framework → `400` chung, không log error (quyết định 13.14). Test: `malicious-input.test.ts`, `internal-error.test.ts`.

### SEC-001 — Ký tự NUL trong chuỗi đầu vào gây lỗi 500

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng lần 2; hồi quy vẫn xanh ở lần 7)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Tóm tắt:** NUL ở `params`/`query`/`body` → `400 VALIDATION_ERROR` (quyết định 13.13). Test: `malicious-input.test.ts`.

### Danh sách đầy đủ các mục "Thông tin" (không chặn) — dùng cho báo cáo tổng kết

**Cập nhật lần 9 — không còn mục INFO nào mở.** INFO-22, INFO-23, INFO-24 ĐÃ SỬA theo quyết định 45; SEC-008 ĐÃ SỬA. Tổng hợp hiện hành cho INFO-01 … INFO-24: **đã sửa 16** (13 mục kể ở dòng thống kê của lần 7 bên dưới, cộng INFO-22, 23, 24); **đã chấp nhận bằng quyết định 10**; **còn lại dưới dạng khuyến nghị 1 mục mang mã** (INFO-09 phần ghim digest). Khuyến nghị không mang mã: 4 điểm của INFO-21 (bên dưới) và 6 điểm của lần 9 (mục L9.2). **Giới hạn lớn nhất cần nêu trong báo cáo tổng kết (lần 9):** bản thử chưa được chạy trên Codespaces thật; phần Docker thật do Leader đo (quyết định 42, 45), `security-qa` không tự kiểm chứng; ví dụ `DOCKER-USER`, HTTPS/reverse proxy thật và IPv6 vẫn chưa được thử (mục L9.9 và mục 6).

*Lịch sử — cập nhật của lần 8:* còn mở (3, không chặn): INFO-22, INFO-23, INFO-24 (chi tiết ở đầu mục 4; phát hiện chặn duy nhất là SEC-008). Dòng thống kê dưới đây là của lần 7, vẫn đúng cho INFO-01 … INFO-21.

**Còn mở, chờ quyết định (0, tính đến lần 7).** **Còn lại dưới dạng khuyến nghị (1 mục mang mã):** INFO-09 phần ghim digest (đã có quyết định giữ). **Đã chấp nhận bằng quyết định (10):** INFO-04, 08, 10, 12 (phần `PATCH`), 13, 14 (phần còn lại), 15, 17, 18, 19. **Đã sửa (13):** INFO-01, 02, 03, 05, 06, 07, 09 (phần tăng cường), 11, 12 (phần `valueType`), 14 (phần chính), 16, 20, 21 (phần chính và phần tinh chỉnh; hai trong năm điểm tinh chỉnh được xử lý bằng ghi chú thận trọng theo quyết định 36).

**Khuyến nghị không mang mã (chỉ về độ đầy đủ/diễn đạt của `docs/TRIEN_KHAI.md` mục 2.6 và 8; chi tiết ở khối INFO-21):** (1) làm bước kiểm tra "bị chặn" từ một máy cùng phân đoạn mạng với máy chủ ứng dụng, nhất là khi chọn tường lửa ngoài máy chủ; (2) nói rõ phép thử nào áp dụng khi để mặc định loopback và giữ câu kiểm tra từ máy khác cho trường hợp đó ở mục 8; (3) nói việc cần làm trên máy chủ có nhiều giao diện mạng; (4) ghi "chưa đối chiếu lại" cho câu dẫn nguồn tài liệu của Docker.

**Giới hạn còn lại lớn nhất, cần nêu trong báo cáo tổng kết:** toàn bộ phần Docker (image, Compose, tùy chọn tăng cường, ví dụ `DOCKER-USER` và hành vi sau khởi động lại) chưa chạy trên Docker thật; HTTPS/reverse proxy thật và IPv6 chưa được thử (mục 6).

| Mã | Phụ trách | Nội dung | Tình trạng (lần 7 và hai lượt chốt) |
|---|---|---|---|
| INFO-01 | `core-lead` | Bộ lọc khóa nhạy cảm của nhật ký loại luôn khóa đếm `revokedSessions`. | ĐÃ SỬA (13.22). |
| INFO-02 | `backend` | `%`, `_` trong từ khóa tìm kiếm bị hiểu như mẫu LIKE. | ĐÃ SỬA (13.20). |
| INFO-03 | `backend` | Trường sai kiểu nhận thông báo "bắt buộc". | ĐÃ SỬA. |
| INFO-04 | Leader | Người biết tên đăng nhập có thể cố ý khóa tài khoản người khác 15 phút. | CHẤP NHẬN (13.24); đã ghi trong tài liệu. |
| INFO-05 | `ops-docs` | Mặc định `TRUST_PROXY` khác nhau giữa Compose và `.env.example`. | ĐÃ SỬA (13.19). |
| INFO-06 | `backend`/`ops-docs` | Seed không từ chối dữ liệu mẫu ở production. | ĐÃ SỬA (13.18). |
| INFO-07 | `backend`/`core-lead` | Vô hiệu đơn vị không ảnh hưởng tài khoản/phiên của đơn vị. | ĐÃ SỬA (13.16). |
| INFO-08 | `core-lead` | Mật khẩu tạm không có thời hạn. | CHẤP NHẬN (13.24). |
| INFO-09 | `ops-docs` | Tăng cường container; image nền chưa ghim digest. | Phần tăng cường: ĐÃ SỬA. Ghim digest: CÒN LẠI (khuyến nghị; đã quyết định giữ, tài liệu có hướng dẫn). Chưa chạy trên Docker thật. |
| INFO-10 | Leader | `overrides` cho `effect`, `minimatch` trong `package.json`. | CHẤP NHẬN (13.24); `npm audit` vẫn 0. |
| INFO-11 | `backend` | `/API/...` không khớp route. | ĐÃ SỬA (13.23). |
| INFO-12 | `backend` | `PATCH` không đổi gì vẫn ghi nhật ký; đổi `valueType` khi đã có số liệu. | `valueType`: ĐÃ SỬA (13.17). `PATCH`: CHẤP NHẬN (13.17). |
| INFO-13 | `backend` | Cookie phiên chưa dùng tiền tố `__Host-`. | CHẤP NHẬN (13.24). |
| INFO-14 | `backend`/`core-lead` | Mật khẩu gõ nhầm vào ô tên đăng nhập có thể lưu ở nhật ký. | Phần chính: ĐÃ SỬA (13.21). Giới hạn còn lại (chuỗi có dạng tên đăng nhập): CHẤP NHẬN (29); đã ghi trong tài liệu. |
| INFO-15 | `backend` | Bộ đếm tần suất lưu trong bộ nhớ tiến trình (chỉ phù hợp một bản chạy). | CHẤP NHẬN (13.24); đã ghi trong tài liệu. |
| INFO-16 | `backend` | Phản hồi lỗi tệp tĩnh mang header lưu đệm; thiếu `index.html` → `400` không log. | ĐÃ SỬA (13.27). |
| INFO-17 | `core-lead` | Chênh lệch thời gian xử lý giữa các nhánh thất bại đăng nhập. | CHẤP NHẬN (29). |
| INFO-18 | `core-lead` | Trường hợp biên của giữ chỗ lượt thử với người dùng hợp lệ; nhật ký ghi `LOCKED` khi chưa thật khóa. | CHẤP NHẬN (31). |
| INFO-19 | `security-qa`/Leader | Lịch sử git có một giá trị GIẢ 1 ký tự ở vị trí mật khẩu trong dữ liệu test. | CHẤP NHẬN (33); do test kiểm soát, không viết lại lịch sử. |
| INFO-20 | `backend` | Rò mô tả tệp khi nối ống nhiều yêu cầu tĩnh không đọc rồi ngắt. | **ĐÃ SỬA (quyết định 34; kiểm chứng lần 6 và lần 7).** |
| INFO-21 | `ops-docs` | Hướng dẫn cho Docker có reverse proxy ở máy khác không còn câu yêu cầu giới hạn cổng 3000 cho IP của proxy. | **ĐÃ SỬA** — phần chính ở `d44c58e` (quyết định 35, phần bổ sung), phần tinh chỉnh ở `55f4426` (quyết định 36: ba điểm sửa trong tài liệu, hai điểm bằng ghi chú thận trọng); đối chiếu ở hai lượt chốt, không thấy câu sai hay gây hại. Còn 4 khuyến nghị về diễn đạt, không mang mã. Ví dụ `DOCKER-USER` chưa chạy trên Docker thật. |
| INFO-22 | `ops-docs` | Script thử nghiệm dùng `THU_NGHIEM_HEALTH_TIMEOUT`, `APP_PORT`, `CODESPACE_NAME`, miền chuyển tiếp mà chưa kiểm tra đủ (thực thi lệnh qua biểu thức số học, số bát phân/tràn số, chèn dòng vào `.env`). | **ĐÃ SỬA (lần 9; quyết định 45(c), `537e317`).** Lần 8: mở, không chặn. |
| INFO-23 | `ops-docs` | Tài liệu chẩn đoán 403 bảo thêm "đúng giá trị" `origin` lấy từ log vào `APP_ORIGIN` mà không kèm điều kiện. | **ĐÃ SỬA (lần 9; quyết định 45(d), `537e317`).** Lần 8: mở, không chặn. |
| INFO-24 | Leader / `ops-docs` / `core-lead` | Đánh đổi của quyết định 43: với trang cùng site `*.app.github.dev`, `Sec-Fetch-Site` và `SameSite=Strict` không còn là lớp bảo vệ nếu lớp chuyển tiếp viết lại `Origin`; câu chữ trong tài liệu và quyết định nói rộng hơn thực tế. | **ĐÃ SỬA (lần 9; quyết định 45(b): mã ở `223ad62`, tài liệu ở `537e317`/`3623465`).** Lần 8: mở, không chặn, chờ quyết định. |

Các đánh đổi đã có quyết định, không mang mã INFO: quyết định 32 (lỗi máy chủ mang mã trong danh sách trùng lúc client đã ngắt thì không có log error); quyết định 34 (client nối ống quá 17 yêu cầu tệp tĩnh bị đóng kết nối); quyết định 35 (chưa có tùy chọn địa chỉ lắng nghe — trong lộ trình); quyết định 36 (tài liệu không nêu công cụ cụ thể để khôi phục quy tắc `DOCKER-USER` sau khởi động lại — người vận hành tự thiết kế hoặc dùng tường lửa ngoài máy chủ; không đưa nhận định về phiên bản Docker cụ thể vào tài liệu khi chưa đối chiếu được); quyết định 13.25 (chưa viết lại lịch sử git của SEC-004).

---

## 5. Rà soát tĩnh (tóm lược theo hạng mục)

| Hạng mục | Kết quả |
|---|---|
| Bí mật trong kho mã | `.env` không được theo dõi, chưa từng có trong lịch sử. Quét mẫu khóa trên tệp đang theo dõi và tệp chưa theo dõi không bị loại trừ: sạch (thay đổi của lần 7 ở `spa-pipeline-fd.test.ts` không chứa chuỗi kết nối). Lịch sử: 2 giá trị không phải giữ chỗ (SEC-004 đã vô hiệu, giá trị giả INFO-19); chốt chặn số lượng vẫn 2. |
| SQL | 8 `$queryRaw` dạng tagged template; không `Unsafe`/`Prisma.raw`/nối chuỗi. Lần 7 không thêm SQL. |
| XSS / client | Không `dangerouslySetInnerHTML`/`innerHTML`/`eval`/`document.write`; không web storage. Lần 7 không đổi mã giao diện. |
| Xác thực | Không đổi ở lần 7. |
| Phân quyền theo route | Mọi route có guard quyền; `GET /api/healthz` là route công khai duy nhất. Lần 7 không thêm route. Phần phục vụ tệp tĩnh đứng trước bộ giới hạn tần suất của `/api` (tệp tĩnh không bị giới hạn tần suất); đường dẫn `/api/..` nay thuộc chuỗi `/api` nên chịu bộ giới hạn. |
| Phục vụ tệp tĩnh (quyết định 34) | `isApiPath` là hàm duy nhất, dùng ở cả 3 middleware của `mountSpa` trên cùng `req.path`; `express.static` chỉ được gọi khi không thuộc `/api`. Không còn nơi nào khác gọi `sendFile`/`express.static`. |
| Lỗi & log | Như lần 6. |
| Địa chỉ lắng nghe / tường lửa | `app.listen(env.PORT, …)` không kèm địa chỉ; `APP_BIND_ADDRESS` chỉ của Compose; tài liệu mô tả đúng hành vi này. Thiếu hụt về hướng dẫn cho Docker có proxy ở máy khác (INFO-21) đã được bổ sung ở `d44c58e`: yêu cầu tường lửa chỉ cho IP của proxy có ở mọi nơi tài liệu nhắc tới `APP_BIND_ADDRESS`; đối chiếu ở hai lượt chốt không thấy câu sai hay mâu thuẫn; mục 2.6 được hoàn thiện ở `55f4426` theo quyết định 36. |
| Tài liệu đổi ở hai lượt chốt | `docs/TRIEN_KHAI.md`, `README.md`, `.env.example`, `ARCHITECTURE.md`: không chứa bí mật hay chuỗi kết nối có mật khẩu cụ thể (bộ rà tĩnh và `env-guard` xanh trong lần chạy toàn bộ ở `d44c58e` và ở `55f4426`); địa chỉ trong ví dụ đều là giữ chỗ (`IP_PROXY`, `IP_MAY_CHU`, `INTERNAL_IF`). |
| Seed & vận hành, CSDL | Không đổi ở lần 7. Phần Docker là rà tĩnh có test, chưa chạy trên Docker thật. |
| Phụ thuộc | `npm audit` 0 (cả hai chế độ); lần 7 không đổi phụ thuộc. |
| Chất lượng | `npm run typecheck` và `npm run build` sạch. |

### 5.1. Bộ rà bí mật: quy tắc của phép kiểm lịch sử (giữ từ lần 4)

1. Dữ liệu test không viết liền chuỗi kết nối có mật khẩu cụ thể, kể cả giả (ghép lúc chạy từ hằng có tên).
2. Phạm vi rà gồm cả tệp chưa theo dõi không bị `.gitignore` loại trừ, và tính cả thay đổi chưa commit như lịch sử tương lai.
3. Mỗi giá trị không phải giữ chỗ từng ở vị trí mật khẩu phải khác mật khẩu đang dùng và không đăng nhập được CSDL (`28P01`); giá trị ngắn hơn 4 ký tự phải thuộc danh sách giá trị giả đã biết; chốt chặn số lượng giữ ở 2.

Lần 7 không thêm tệp mới; `static-analysis.test.ts` (36) và `env-guard.test.ts` (12) chạy trong cả hai lần chạy toàn bộ với thay đổi chưa commit của `spa-pipeline-fd.test.ts` và đều xanh.

---

## 6. Giới hạn của đợt kiểm toán

**Giới hạn của lần 9 (hiện hành) nằm ở mục L9.9.** **Giới hạn của lần 8 nằm ở mục 0.9** (không dùng Docker; sự cố gọi nhầm ba lệnh docker chỉ đọc; Codespaces thật, Public Suffix List bản hiện hành và tài liệu của GitHub chưa đối chiếu được). Các gạch đầu dòng dưới đây là của lần 7, giữ làm lịch sử; riêng câu "Docker daemon không khả dụng" nay không còn đúng với môi trường (Leader đã chạy Docker thật — quyết định 42), nhưng `security-qa` vẫn không dùng Docker.

- **Docker thật chưa được dựng:** Docker daemon không khả dụng; `Dockerfile`/`docker-compose.yml` chỉ rà tĩnh. Nhận xét ở INFO-21 về việc quy tắc tường lửa của máy chủ không lọc cổng do Docker publish dựa trên hành vi đã biết của Docker, chưa kiểm chứng ở đây.
- **Hai lượt chốt chỉ là đối chiếu tài liệu:** ví dụ `DOCKER-USER`, lưu ý `--dport`/`conntrack`, đoạn về khởi động lại và các điểm tinh chỉnh ở INFO-21 được đánh giá bằng hiểu biết về hành vi Docker/netfilter, không chạy thử (không có Docker) và không tra cứu lại được tài liệu của Docker (phiên làm việc không truy cập được `docs.docker.com`). Riêng điểm tinh chỉnh 3 (lỗi của các bản Docker Engine trước 28.0 với cổng công bố trên loopback) và phần về nftables ở điểm 5 là theo trí nhớ của tôi, chưa đối chiếu; theo quyết định 36 chúng không được đưa vào tài liệu dự án, và người vận hành nên tự đối chiếu với tài liệu của Docker. Việc quy tắc `DOCKER-USER` còn hay mất sau khi khởi động lại máy hoặc Docker cũng chưa ai kiểm chứng — tài liệu yêu cầu kiểm tra lại sau mỗi lần khởi động. Ở hai lượt chốt không build lại và không đo lại hành vi máy chủ vì mã không đổi kể từ `3e11ebd`.
- **Không kiểm thử qua HTTPS/reverse proxy thật:** phép thử trên bản dựng dùng HTTP thuần tới thẳng tiến trình Node. Cách reverse proxy chuẩn hóa hay chuyển tiếp các đường dẫn có `..`/`%2F` chưa được đo; kết luận của lần 7 không phụ thuộc vào proxy (đo thẳng vào ứng dụng).
- **IPv6:** môi trường kiểm toán không có IPv6 (`::1` trả `EAFNOSUPPORT`); không kiểm chứng được việc lắng nghe trên IPv6 và các ví dụ `ip6tables` của tài liệu.
- **Tìm đường vòng là phép thử theo danh sách:** 43 biến thể trong tiến trình và 38 trên bản dựng đều không lách được; cùng với lập luận theo cấu trúc mã (một phép thử tiền tố dùng chung, `send` nhận đúng `req.path` đã thử) tôi không thấy lối nào khác, nhưng phép thử không chứng minh được "không tồn tại".
- **Không đo lại ở lần 7:** bộ nhớ khi dồn yêu cầu nối ống, ma trận ngắt kết nối đầy đủ của lần 5 và ngưỡng cạn mô tả tệp thực tế — phần mã liên quan không đổi; kết quả lần 5/6 vẫn áp dụng. Tải đo ở mức vừa phải, không có phép thử cạn tài nguyên.
- **Phần do Leader thực hiện, `security-qa` không dựa vào:** số liệu Leader báo chỉ để đối chiếu (kết quả của tôi khớp: `404` JSON cho mọi đường `/api…`, `200` cho `/%61pi/..`, `//api/..`, `/x/../api/..`, 0 mô tả tệp, 17/17 và 0/18); số liệu trong báo cáo là của `security-qa` tự đo. Phép thử trình duyệt thật của Leader không được lặp lại.
- **Phần `security-qa` tự kiểm:** toàn bộ test trên `bnc_test` (2 lần chạy toàn bộ: 2037/2037); tệp đo tạm `tests/security/zz-probe-r7.test.ts` (đã xóa); hai lần chạy bản dựng trên cổng 39484/39485 với một tiến trình bọc chỉ thêm bộ xử lý tín hiệu đo bộ nhớ (không đổi hành vi ứng dụng) — các tiến trình do tôi khởi động đã tự dừng, đã kiểm lại không còn; đối chứng âm chạy trong một bản sao tạm của kho ở thư mục nháp (checkout `db24000` và `263fb74`, dùng chung `node_modules` và `.env` qua liên kết), đã xóa, không tạo commit nào.
- **Tránh cổng 3000/3001:** không khởi động gì ở các cổng này; `npm run build` chỉ chạy sau khi cổng 3000 không còn phản hồi.
- **Dữ liệu:** mọi test chạy trên `bnc_test`, dọn bằng `TRUNCATE … RESTART IDENTITY CASCADE`; không đụng `bnc_dev`; không `prisma migrate reset`/`db:reset`; không đặt `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION`.
- **Tác động ngoài `tests/` và `AUDIT.md`:** `npm run build` sinh lại sản phẩm không được theo dõi (`dist/`, `prisma/generated/`). Không tệp mã tính năng, cấu hình hay tài liệu nào bị sửa. `security-qa` không commit, không push; chỉ mục git trống.
- **Thiếu sót của chính các đợt kiểm toán (ghi để nhớ):** lần 3 không rà tệp chưa theo dõi (INFO-19); đề xuất sửa SEC-006 của lần 3 thiếu điều kiện "kết nối đã đóng" (góp phần dẫn tới SEC-007); lần 5 xếp INFO-20 dựa trên tiền đề "cổng ứng dụng chỉ mở trên loopback" — chỉ đúng với Docker mặc định; lần 6 bỏ sót thiếu hụt tài liệu nay ghi là INFO-21; lần 8 để sót hai tiến trình máy chủ thử do test của chính mình sinh ra và ghi sai là "đã dừng" (phát hiện và sửa ở lần 9, mục L9.9), và gọi nhầm ba lệnh docker chỉ đọc (mục 0.9). Rà soát và test không chứng minh được "không còn lỗi"; kết luận chỉ áp dụng cho mã ở commit `3e11ebd` và tài liệu ở commit `55f4426`.
