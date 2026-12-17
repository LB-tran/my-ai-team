# Dữ liệu mẫu (`/mocks`)

Thư mục này chứa **dữ liệu mẫu** để chạy thử hệ thống báo cáo và tổng hợp số liệu nội chính. Script nạp dữ liệu ban đầu (`prisma/seed.ts`) đọc các tệp này và thêm/cập nhật theo trường `code` (idempotent).

**Lưu ý quan trọng:** đây là DỮ LIỆU MẪU ĐỂ CHẠY THỬ. Danh sách đơn vị, lĩnh vực, chỉ tiêu và biểu mẫu cần Ban Nội chính rà soát, điều chỉnh trong phần Quản trị (danh mục, đơn vị, biểu mẫu) trước khi dùng chính thức. Không coi nội dung trong thư mục này là quy định chính thức.

## Các tệp

| Tệp | Số phần tử | Nội dung |
|---|---|---|
| `unit-types.json` | 4 | Loại (khối) đơn vị: khối nội chính cấp tỉnh, đảng ủy trực thuộc Tỉnh ủy, sở/ban/ngành, đảng ủy xã/phường. |
| `units.json` | 29 | Đơn vị báo cáo, gắn với loại đơn vị qua `unitTypeCode`. |
| `fields.json` | 7 | Lĩnh vực nội chính (ANTT, PCTN, CCTP, TCD_KNTC, TTKT, THA, VU_AN_BCD). |
| `indicators.json` | 49 | Chỉ tiêu thuộc từng lĩnh vực. Chỉ tiêu "trong đó" trỏ tới chỉ tiêu cha cùng lĩnh vực qua `parentCode` (tối đa 2 cấp). |
| `templates.json` | 2 | Biểu mẫu: `BM_THANG` (báo cáo tháng, 30 chỉ tiêu, giao cho khối nội chính và đảng ủy xã/phường) và `BM_QUY` (báo cáo quý, toàn bộ chỉ tiêu, giao cho cả 4 loại đơn vị). |

## Quy ước

- Mọi tệp là mảng JSON ở gốc, mã hóa UTF-8.
- `code` chỉ gồm chữ HOA không dấu, số và gạch dưới, tối đa 32 ký tự, duy nhất trong từng tệp.
- Các trường tham chiếu (`unitTypeCode`, `fieldCode`, `parentCode`, `indicators[].code`, `unitTypeCodes`, `unitCodes`) phải trỏ tới mã có trong các tệp tương ứng.
- Chỉ tiêu cha và chỉ tiêu con luôn cùng `fieldCode`. Biểu mẫu chứa chỉ tiêu con thì cũng chứa chỉ tiêu cha.
- Quy tắc `childRule` ở chỉ tiêu cha: `EACH_LE_PARENT` (mỗi con không vượt cha), `SUM_EQ_PARENT` (tổng các con bằng cha), `NONE` (không ràng buộc).
- `cumulative`: `true` nếu là số phát sinh trong kỳ, được cộng dồn qua các kỳ (lũy kế). `false` nếu là số tồn / số tại thời điểm (ví dụ số vụ đang theo dõi, số người phải kê khai, số việc phải thi hành), không cộng dồn qua các kỳ.
- `valueType`: `INTEGER` cho số vụ, người, đơn, lượt, cuộc, việc; `DECIMAL` (2 chữ số thập phân) cho số tiền tính bằng triệu đồng.
