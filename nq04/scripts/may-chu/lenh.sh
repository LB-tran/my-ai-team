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
# Dấu "chưa thay dữ liệu": tạo trước khi chạy, scripts/phuc-hoi.ts xóa ngay trước khi thay. Mã thoát không đủ để biết
# (Ctrl+C, TERM có thể diệt lệnh giữa lúc đang thay mà vẫn ra 130, 143). Dấu chỉ quyết định có bật lại hay không.
DAU=du-lieu/.phuc-hoi-chua-thay
# Kiểm trước khi tắt phần mềm: chỗ của dấu mà là thư mục hay liên kết thì lệnh phục hồi không xóa được dấu.
if [[ -e "$DICH/$DAU" || -L "$DICH/$DAU" ]] && [[ ! -f "$DICH/$DAU" || -L "$DICH/$DAU" ]]; then
  dung "$DICH/$DAU đang có sẵn mà không phải tệp thường nên chưa phục hồi được. Chưa đổi gì, chưa tắt phần mềm. Chụp màn hình này và gửi người hỗ trợ."
fi
nhu_nq04 touch -- "$DAU" \
  || dung "Không ghi được vào $DICH/du-lieu nên chưa phục hồi được. Chưa đổi gì, chưa tắt phần mềm. Chụp màn hình này và gửi người hỗ trợ."

dang_chay=0
if dich_vu_dang_chay; then dang_chay=1; fi
# Từ đây phần mềm có thể đang tắt vì lệnh này, nên tệp lệnh không được chết giữa chừng. Đứt phiên (HUP): bỏ qua, lệnh
# phục hồi thấy hết đầu vào thì tự thôi và trả mã thật. Ctrl+C, TERM: chờ lệnh phục hồi kết thúc rồi xử theo mã.
trap '' HUP PIPE
trap : INT TERM
if ((dang_chay)); then bao "Tạm tắt phần mềm để phục hồi ..." || true; fi
dung_dich_vu
set +e # cửa sổ có thể đã đóng: in không được vẫn phải bật lại phần mềm

# Gọi node thẳng, không qua npm và lệnh tsx: tsx chuyển tiếp tín hiệu rồi diệt tiến trình con đang bận. bash bọc ngoài
# bỏ qua Ctrl+C và TERM để lấy đúng mã thoát của node; runuser có diệt thì diệt lớp bọc này, node vẫn chạy cho xong.
ma=0
nhu_nq04 bash -c 'trap : INT TERM QUIT; node --import tsx scripts/phuc-hoi.ts "$@"; exit $?' phuc-hoi "$BAN" || ma=$?

# Chưa nói gì và chưa nhả khóa khi lệnh phục hồi còn chạy.
con_phuc_hoi() { [[ "$THU" != 1 ]] && pgrep -u "$NGUOI" -f 'scripts/phuc-hoi\.ts' >/dev/null 2>&1; }
if con_phuc_hoi; then
  bao "Lệnh phục hồi vẫn đang chạy. Chờ nó xong, đừng tắt máy ..."
  while con_phuc_hoi; do sleep 1; done
fi

chua_thay=0
if nhu_nq04 test -f "$DAU"; then chua_thay=1; fi
nhu_nq04 rm -f -- "$DAU"

CAU_TEP_CU="KHÔNG chạy cài đặt. Dữ liệu cũ, nếu đã đổi tên, nằm trong $DICH/du-lieu, tên có đuôi truoc-phuc-hoi-<giờ>."
# Chạy lại phục hồi gỡ được lượt bị cắt ở mọi bước; lệnh chạy được cả khi chưa có tệp cơ sở dữ liệu.
CAU_XU_LY="Cách xử lý: chạy lại lệnh  sudo bash $DICH/scripts/may-chu/lenh.sh phuc-hoi  rồi chọn lại bản sao lưu. Máy báo phần mềm đang tắt thì bật bằng: sudo systemctl start nq04"
CAU_HO_TRO="Vẫn không được thì chụp màn hình này và gửi người hỗ trợ."
# Chưa phục hồi xong mà chưa có tệp cơ sở dữ liệu (lượt trước bị cắt, lượt này thôi giữa chừng): bật cũng không lên,
# chỉ phục hồi mới gỡ được. Tính trước khi mã thoát bị đổi bên dưới.
thieu_csdl=0
if ((ma != 0)) && [[ ! -e "$DICH/du-lieu/nq04.db" ]]; then thieu_csdl=1; fi
in_thieu_csdl() {
  bao "Chưa thay dữ liệu nào, nhưng máy chưa có tệp cơ sở dữ liệu nên phần mềm không chạy được." >&2
  bao "$CAU_TEP_CU" >&2
  bao "$CAU_XU_LY" >&2
  bao "$CAU_HO_TRO" >&2
}
if ((ma == 0 || chua_thay)); then
  if ((dang_chay)); then
    if may systemctl start "$TEN_DICH_VU" && cho_chay; then
      bao "Đã bật lại phần mềm."
    else
      # Chỉ nói điều máy biết: mã 0 là đã phục hồi xong; còn dấu là chưa thay gì. Lý do không chạy nằm ở nhật ký.
      if ((thieu_csdl)); then
        in_thieu_csdl
      else
        if ((ma == 0)); then bao "Phục hồi đã xong nhưng phần mềm CHƯA chạy lại." >&2
        else bao "Chưa thay dữ liệu nào nhưng phần mềm CHƯA chạy lại." >&2; fi
        bao "Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50" >&2
        bao "KHÔNG chạy cài đặt và KHÔNG cần phục hồi lại." >&2
        bao "Chụp màn hình này và kết quả của lệnh xem lý do, rồi gửi người hỗ trợ." >&2
      fi
      if ((ma == 0)); then ma=1; fi
    fi
  elif ((thieu_csdl)); then
    in_thieu_csdl
  else
    bao "Phần mềm đang tắt từ trước nên vẫn để tắt. Bật bằng: sudo systemctl start nq04"
  fi
else
  bao "Phục hồi bị cắt hoặc hỏng sau khi đã bắt đầu thay dữ liệu nên phần mềm ĐANG TẮT. Đừng bật." >&2
  bao "$CAU_TEP_CU" >&2
  bao "$CAU_XU_LY" >&2
  bao "$CAU_HO_TRO" >&2
fi
exit "$ma"
