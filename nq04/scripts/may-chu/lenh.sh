#!/usr/bin/env bash
# Lệnh hằng ngày trên máy chủ: sudo bash /opt/nq04/scripts/may-chu/lenh.sh <việc>
# Tự lo người chạy (nq04), thư mục, biến môi trường; riêng phuc-hoi tự tắt rồi bật lại phần mềm.
#
# QUY TẮC: root không tin bất cứ thứ gì người dùng nq04 ghi được (du-lieu, thư mục sao lưu, thư mục nhà, chữ nq04 in
# ra, và .env của bản cài cũ). Giá trị đọc từ tệp phải kiểm lại, không đưa vào sed, eval hay chuỗi lệnh.
set -Eeuo pipefail
# shellcheck source=scripts/may-chu/cai-may-chu.sh
source "$(dirname -- "${BASH_SOURCE[0]}")/cai-may-chu.sh"

cach_dung() {
  bao "Cách dùng: sudo bash $DICH/scripts/may-chu/lenh.sh <việc>"
  bao "  sao-luu            chụp một bản sao lưu ngay"
  bao "  phuc-hoi           thay dữ liệu bằng một bản sao lưu"
  bao "  dat-lai-quan-tri   đặt lại mật khẩu tài khoản quantri"
  bao "  du-lieu-mau        nạp dữ liệu mẫu (chỉ dùng cho bản thử)"
}

VIEC="${1:-}"
BAN="${2:-}"
case "$VIEC" in
  sao-luu | phuc-hoi | dat-lai-quan-tri | du-lieu-mau) ;;
  *) cach_dung; exit 1 ;;
esac
[[ $# -le 1 || ($# -eq 2 && "$VIEC" == phuc-hoi && "$BAN" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$) ]] \
  || { cach_dung; dung "Sau tên việc không gõ thêm gì (riêng phuc-hoi được gõ thêm tên bản sao lưu)."; }

kiem_may
khoa_lenh
[[ -f "$DICH/.env" && -f "$DICH/package.json" ]] || dung "Chưa thấy bản đã cài ở $DICH. Cài trước bằng cai-may-chu.sh."
for co in "$GOC/usr/local/bin/node" "$GOC/usr/bin/node"; do
  if node_dung "$co"; then
    PATH="$(dirname "$co"):$PATH"
    export PATH
    break
  fi
done

if [[ "$VIEC" != phuc-hoi ]]; then
  nhu_nq04 npm run --silent "$VIEC"
  if [[ "$VIEC" == du-lieu-mau ]]; then
    bao ""
    bao "Trên máy chủ: nếu phía trên bảo thêm dòng NGAY_GIA_LAP thì sửa tệp bằng lệnh: sudo nano $DICH/.env , rồi chạy: sudo systemctl restart nq04"
  fi
  exit 0
fi

doc_cau_hinh
dang_chay=0
if dich_vu_dang_chay; then dang_chay=1; fi
# Từ đây phần mềm có thể đang tắt vì lệnh này, nên tệp lệnh không được chết giữa chừng. Đứt phiên (HUP): bỏ qua, lệnh
# phục hồi thấy hết đầu vào thì tự thôi và trả mã thật. Ctrl+C, TERM: chờ lệnh phục hồi kết thúc rồi xử theo mã.
trap '' HUP PIPE
trap : INT TERM
if ((dang_chay)); then bao "Tạm tắt phần mềm để phục hồi ..." || true; fi
dung_dich_vu
set +e # cửa sổ có thể đã đóng: in không được vẫn phải bật lại phần mềm

# Mã thoát của phuc-hoi: 0 xong; 1 hoặc 130 chưa thay gì; mã khác là hỏng sau khi đã bắt đầu thay dữ liệu.
# Riêng 129, 143 (bị HUP, TERM) không cho biết đã thay hay chưa: chỉ coi là chưa khi dấu "chưa thay" còn đó
# (scripts/phuc-hoi.ts tạo lúc bắt đầu, xóa ngay trước khi thay). Dấu chỉ quyết định có bật lại phần mềm hay không.
DAU=du-lieu/.phuc-hoi-chua-thay
nhu_nq04 rm -f -- "$DAU"
ma=0
nhu_nq04 npm run --silent phuc-hoi -- "$BAN" || ma=$?
xet="$ma"
if [[ "$ma" == 129 || "$ma" == 143 ]] && nhu_nq04 test -f "$DAU"; then xet=1; fi

case "$xet" in
  0 | 1 | 130)
    if ((dang_chay)); then
      if may systemctl start "$TEN_DICH_VU" && cho_chay; then
        bao "Đã bật lại phần mềm."
      else
        bao "Đã bật lại nhưng phần mềm CHƯA chạy. Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50" >&2
        if ((ma == 0)); then ma=1; fi
      fi
    else
      bao "Phần mềm đang tắt từ trước nên vẫn để tắt. Bật bằng: sudo systemctl start nq04"
    fi
    ;;
  *)
    bao "Phục hồi hỏng giữa chừng nên phần mềm ĐANG TẮT. Đừng bật. Chụp màn hình này và gửi người hỗ trợ." >&2
    ;;
esac
exit "$ma"
