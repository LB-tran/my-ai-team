#!/usr/bin/env bash
# Cập nhật phần mềm trên máy chủ (ARCHITECTURE.md mục 22.4). Giải nén bản MỚI vào một thư mục riêng rồi chạy trong đó:
#   sudo bash scripts/may-chu/cap-nhat-may-chu.sh
# Không chép đè: bản mới được dựng ở thư mục riêng (/opt/nq04.moi) rồi đổi tên thay cả thư mục mã, để không sót tệp
# của bản khác (ví dụ migration). Dữ liệu (mọi thứ không phải mã: du-lieu, sao-luu, .env) được CHUYỂN sang, không chép.
# Bản cũ giữ ở /opt/nq04.truoc-<ngày giờ> để lùi; chỉ giữ 2 thư mục gần nhất.
#
# QUY TẮC: root không tin bất cứ thứ gì người dùng nq04 ghi được (du-lieu, thư mục sao lưu, thư mục nhà, chữ nq04 in
# ra, và .env của bản cài cũ). Giá trị đọc từ tệp phải kiểm lại, không đưa vào sed, eval hay chuỗi lệnh.
set -Eeuo pipefail
# shellcheck source=scripts/may-chu/cai-may-chu.sh
source "$(dirname -- "${BASH_SOURCE[0]}")/cai-may-chu.sh"

MOI="$DICH.moi"
CU="$DICH.truoc-$(date +%Y%m%d-%H%M%S)"
SO_BAN_CU=2
# 0: đang dựng bản mới, bản cũ vẫn chạy; 1: đã dừng dịch vụ, chưa đổi thư mục; 2: đang đổi thư mục;
# 3: đã đổi thư mục, cơ sở dữ liệu có thể đã đổi.
MUC=0
# Bản sao lưu làm ở bước "Sao lưu dữ liệu": giờ và tên, để in trong cách lùi.
LUC_BAN=""
TEN_BAN=""

la_ma() {
  local m
  for m in "${MUC_MA[@]}"; do [[ "$m" == "$1" ]] && return 0; done
  return 1
}

# Chuyển mọi thứ không phải mã từ thư mục $1 sang thư mục $2.
chuyen_du_lieu() {
  local p ten
  for p in "$1"/* "$1"/.[!.]*; do
    [[ -e "$p" || -L "$p" ]] || continue
    ten="${p##*/}"
    la_ma "$ten" && continue
    rm -rf -- "${2:?}/${ten:?}"
    mv -- "$p" "$2/$ten"
  done
}

# Trả hai thư mục về như trước khi đổi, dù đang dở ở bước nào.
tra_thu_muc() {
  if [[ -d "$CU" ]]; then
    # Đã đổi tên bản cũ. Nếu bản mới đã vào chỗ thì đưa nó về lại chỗ tạm.
    if [[ -d "$DICH" ]]; then mv -- "$DICH" "$MOI"; fi
    mv -- "$CU" "$DICH"
  fi
  if [[ -d "$MOI" ]]; then chuyen_du_lieu "$MOI" "$DICH"; fi
}

cach_lui() {
  bao "CÁCH LÙI VỀ BẢN CŨ (chạy lần lượt từng dòng):"
  bao "  sudo systemctl stop nq04"
  bao "  sudo mv $DICH $DICH.hong"
  bao "  sudo mv $CU $DICH"
  bao "  sudo mv $DICH.hong/du-lieu $DICH.hong/sao-luu $DICH.hong/.env $DICH/"
  bao "Nếu cơ sở dữ liệu đã đổi, phục hồi đúng bản sao lưu lệnh cập nhật vừa làm (lúc ${LUC_BAN:-không rõ}):"
  bao "  sudo bash $DICH/scripts/may-chu/lenh.sh phuc-hoi $TEN_BAN"
  bao "  sudo systemctl start nq04"
}

khi_hong() {
  # Lỗi trong dấu ngoặc con: để tiến trình chính xử lý một lần.
  ((BASH_SUBSHELL == 0)) || exit 1
  trap - ERR EXIT
  set +e
  printf '\nLỖI ở bước: %s. Cập nhật CHƯA xong.\n' "$BUOC" >&2
  case "$MUC" in
    0)
      xoa_thu_muc "$MOI"
      bao "Chưa đổi gì. Phần mềm vẫn chạy bản cũ." >&2
      ;;
    1)
      may systemctl start "$TEN_DICH_VU"
      bao "Chưa thay mã, chưa đổi dữ liệu. Đã cho phần mềm chạy lại bản cũ." >&2
      ;;
    2)
      if tra_thu_muc; then
        # Dữ liệu đã về hết thì bỏ bản đang dựng dở.
        if [[ ! -e "$MOI/du-lieu" && ! -e "$MOI/.env" ]]; then xoa_thu_muc "$MOI"; fi
        may systemctl start "$TEN_DICH_VU"
        bao "Đã trả lại bản cũ, chưa đổi cơ sở dữ liệu. Đã cho phần mềm chạy lại bản cũ." >&2
      else
        bao "KHÔNG tự trả lại được. Phần mềm đang DỪNG. Đừng xóa thư mục nào trong: $DICH, $MOI, $CU" >&2
      fi
      ;;
    *)
      bao "Mã bản mới đã ở $DICH, cơ sở dữ liệu có thể đã đổi nên KHÔNG tự lùi. Bản cũ còn nguyên ở $CU." >&2
      cach_lui >&2
      ;;
  esac
  bao "Chụp lại màn hình này và gửi người hỗ trợ." >&2
  exit 1
}

# Giữ SO_BAN_CU thư mục bản cũ mới nhất. Không bao giờ xóa thư mục còn dữ liệu.
don_ban_cu() {
  local ds=() d i
  for d in "$DICH".truoc-[0-9]*; do
    if [[ -d "$d" ]]; then ds+=("$d"); fi
  done
  for ((i = 0; i < ${#ds[@]} - SO_BAN_CU; i++)); do
    d="${ds[i]}"
    if [[ -e "$d/du-lieu" || -e "$d/.env" ]]; then
      bao "CHÚ Ý: $d còn dữ liệu hoặc tệp cấu hình nên không xóa. Báo người hỗ trợ."
    else
      xoa_thu_muc "$d"
    fi
  done
}

kiem_may
if [[ -e "$MOI/du-lieu" || -e "$MOI/.env" ]]; then
  dung "Lần cập nhật trước bị ngắt giữa chừng: dữ liệu đang nằm một phần ở $MOI. Đừng xóa thư mục nào. Chụp màn hình này và gửi người hỗ trợ."
fi
[[ -f "$DICH/.env" && -f "$DICH/package.json" ]] || dung "Chưa thấy bản đã cài ở $DICH. Cài lần đầu bằng cai-may-chu.sh."
[[ "$NGUON" != "$DICH" && "$NGUON" != "$MOI" ]] \
  || dung "Đang chạy từ chính thư mục cài. Giải nén bản mới vào thư mục khác rồi chạy tệp này trong đó."

bao "CẬP NHẬT HỆ THỐNG THEO DÕI NQ 04 VÀ CTr 27"
buoc "Kiểm Node.js"
cai_node
doc_cau_hinh

trap khi_hong ERR EXIT

buoc "Dựng bản mới ở $MOI (phần mềm vẫn đang chạy)"
xoa_thu_muc "$MOI"
chep_ma "$MOI"
dung_phan_mem "$MOI"

buoc "Dừng phần mềm"
MUC=1
dung_dich_vu

buoc "Sao lưu dữ liệu"
RA="$(mktemp)"
nhu_nq04 npm run --silent sao-luu | tee "$RA"
# Đây là chữ do tiến trình của nq04 in ra và sẽ nằm trong dòng lệnh người quản trị chép chạy: chỉ nhận đúng dạng.
while IFS= read -r dong || [[ -n "$dong" ]]; do
  dong="${dong%$'\r'}"
  if [[ "$dong" =~ ^\ *Thời\ điểm:\ ([0-9/:\ ]+)$ ]]; then LUC_BAN="${BASH_REMATCH[1]}"; fi
  if [[ "$dong" =~ ^\ *Tên\ bản:\ ([A-Za-z0-9][A-Za-z0-9._-]*)$ ]]; then TEN_BAN="${BASH_REMATCH[1]}"; fi
done <"$RA"
rm -f -- "${RA:?}"

buoc "Thay thư mục mã (giữ bản cũ ở $CU)"
MUC=2
[[ ! -e "$CU" ]] || dung "Đã có thư mục $CU. Chờ một phút rồi chạy lại."
chuyen_du_lieu "$DICH" "$MOI"
mv -- "$DICH" "$CU"
mv -- "$MOI" "$DICH"
quyen_env

buoc "Cập nhật cơ sở dữ liệu"
MUC=3
thu_muc_du_lieu
nhu_nq04 npm run --silent db:migrate

buoc "Chạy lại phần mềm"
cai_dich_vu
may systemctl restart "$TEN_DICH_VU"
cho_chay || dung "$CAU_KHONG_CHAY"

trap - ERR EXIT
don_ban_cu
printf '\nCẬP NHẬT XONG. Phần mềm đã chạy lại.\n'
bao "Bản cũ giữ ở $CU (chỉ giữ $SO_BAN_CU bản gần nhất). Tệp Caddyfile giữ nguyên như cũ."
