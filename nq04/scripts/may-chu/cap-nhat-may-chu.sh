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
CU="$DICH.truoc-$(gio_ten)"
SO_BAN_CU=2
# Cờ từng bước lượt NÀY đã làm: khi hỏng chỉ hoàn tác đúng những bước đó.
DA_DUNG=0    # đã tắt phần mềm đang chạy
TEN_CHUYEN=() # các mục dữ liệu đã (đang) chuyển sang $MOI
DA_DOI_CU=0  # đã đổi $DICH thành $CU
DA_DOI_MOI=0 # đã đổi $MOI thành $DICH
DA_CSDL=0    # đã bắt đầu cập nhật cơ sở dữ liệu: không tự lùi
# Bản sao lưu làm ở bước "Sao lưu dữ liệu": giờ và tên, để in trong cách lùi.
LUC_BAN=""
TEN_BAN=""

la_ma() {
  local m
  for m in "${MUC_MA[@]}"; do [[ "$m" == "$1" ]] && return 0; done
  return 1
}

# Chuyển mọi thứ không phải mã từ thư mục đang chạy sang bản mới, ghi lại tên từng mục.
chuyen_du_lieu() {
  local p ten
  for p in "$DICH"/* "$DICH"/.[!.]*; do
    [[ -e "$p" || -L "$p" ]] || continue
    ten="${p##*/}"
    la_ma "$ten" && continue
    rm -rf -- "${MOI:?}/${ten:?}"
    TEN_CHUYEN+=("$ten")
    mv -T -- "$p" "$MOI/$ten"
  done
}

# Hoàn tác theo thứ tự ngược, chỉ những bước lượt này đã làm. Không xóa gì trong lúc trả lại.
tra_lai() {
  local ten
  if ((DA_DOI_MOI)); then mv -T -- "$DICH" "$MOI" || return 1; fi
  if ((DA_DOI_CU)); then
    [[ ! -e "$DICH" && ! -L "$DICH" ]] || return 1
    mv -T -- "$CU" "$DICH" || return 1
  fi
  for ten in "${TEN_CHUYEN[@]}"; do
    if [[ -e "$MOI/$ten" || -L "$MOI/$ten" ]]; then
      [[ ! -e "$DICH/$ten" && ! -L "$DICH/$ten" ]] || return 1
      mv -T -- "$MOI/$ten" "$DICH/$ten" || return 1
    fi
  done
}

# Nói đúng trạng thái sau khi hỏng mà chưa đổi cơ sở dữ liệu: chỉ bật lại phần mềm nếu chính lượt này đã tắt, và chỉ
# báo "đã chạy lại" sau khi phần mềm trả lời.
chay_lai_ban_cu() {
  if ((DA_DUNG == 0)); then
    if dich_vu_dang_chay; then bao "Phần mềm vẫn đang chạy bản cũ." >&2
    else bao "Phần mềm đang tắt từ trước lượt cập nhật này. Bật bằng: sudo systemctl start nq04" >&2; fi
  elif may systemctl start "$TEN_DICH_VU" && cho_chay; then
    bao "Đã cho phần mềm chạy lại bản cũ." >&2
  else
    bao "Đã bật lại nhưng phần mềm CHƯA chạy. Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50" >&2
  fi
}

cach_lui() {
  # Mỗi lần in một tên mới cho thư mục bản hỏng: tên đã có thì mv sẽ chuyển vào TRONG nó.
  local goc_ten so=1 hong
  goc_ten="$DICH.hong-$(gio_ten)"
  hong="$goc_ten"
  while [[ -e "$hong" || -L "$hong" ]]; do so=$((so + 1)); hong="$goc_ten-$so"; done
  if [[ ! "${hong#"$DICH.hong-"}" =~ ^[0-9]{8}-[0-9]{6}(-[0-9]+)?$ ]]; then
    bao "Không đặt được tên cho thư mục bản hỏng nên không in cách lùi. Bản cũ còn nguyên ở $CU. Báo người hỗ trợ."
    return
  fi
  bao "CÁCH LÙI VỀ BẢN CŨ (chạy lần lượt từng dòng):"
  bao "  sudo systemctl stop nq04"
  bao "  sudo mv -T $DICH $hong"
  bao "  sudo mv -T $CU $DICH"
  bao "  sudo mv $hong/du-lieu $hong/sao-luu $hong/.env $DICH/"
  bao "Nếu cơ sở dữ liệu đã đổi, phục hồi đúng bản sao lưu lệnh cập nhật vừa làm (lúc ${LUC_BAN:-không rõ}):"
  bao "  sudo bash $DICH/scripts/may-chu/lenh.sh phuc-hoi $TEN_BAN"
  bao "  sudo systemctl start nq04"
}

khi_hong() {
  # Lỗi trong dấu ngoặc con: để tiến trình chính xử lý một lần.
  ((BASH_SUBSHELL == 0)) || exit 1
  trap - ERR EXIT
  trap '' INT TERM HUP PIPE # đang trả lại thì không cho ngắt
  set +e
  printf '\nLỖI ở bước: %s. Cập nhật CHƯA xong.\n' "$BUOC" >&2
  if ((DA_CSDL)); then
    bao "Mã bản mới đã ở $DICH, cơ sở dữ liệu có thể đã đổi nên KHÔNG tự lùi. Bản cũ còn nguyên ở $CU." >&2
    if dich_vu_dang_chay; then bao "Phần mềm đang bật nhưng chưa chắc dùng được." >&2
    else bao "Phần mềm đang TẮT." >&2; fi
    cach_lui >&2
  elif tra_lai; then
    if ((${#TEN_CHUYEN[@]} + DA_DOI_CU == 0)); then bao "Chưa thay mã, chưa đổi dữ liệu." >&2
    else bao "Đã trả lại bản cũ, chưa đổi cơ sở dữ liệu." >&2; fi
    # Dữ liệu đã về hết thì bỏ bản đang dựng dở.
    if [[ ! -e "$MOI/du-lieu" && ! -e "$MOI/.env" ]]; then xoa_thu_muc "$MOI"; fi
    chay_lai_ban_cu
  else
    bao "KHÔNG tự trả lại được. Phần mềm đang DỪNG. Đừng xóa thư mục nào trong: $DICH, $MOI, $CU" >&2
  fi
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
# Mọi điều kiện được kiểm ở đây, trước khi dựng, tắt phần mềm hay đổi bất cứ thư mục nào.
khoa_lenh
if [[ -e "$MOI/du-lieu" || -e "$MOI/.env" ]]; then
  dung "Lần cập nhật trước bị ngắt giữa chừng: dữ liệu đang nằm một phần ở $MOI. Đừng xóa thư mục nào. Chụp màn hình này và gửi người hỗ trợ."
fi
[[ -f "$DICH/.env" && -f "$DICH/package.json" ]] || dung "Chưa thấy bản đã cài ở $DICH. Cài lần đầu bằng cai-may-chu.sh."
[[ "$NGUON" != "$DICH" && "$NGUON" != "$MOI" ]] \
  || dung "Đang chạy từ chính thư mục cài. Giải nén bản mới vào thư mục khác rồi chạy tệp này trong đó."
[[ ! -e "$CU" && ! -L "$CU" ]] || dung "Đã có thư mục $CU. Chưa đổi gì. Chờ một phút rồi chạy lại."

bao "CẬP NHẬT HỆ THỐNG THEO DÕI NQ 04 VÀ CTr 27"
doc_cau_hinh
buoc "Kiểm Node.js"
cai_node

trap khi_hong ERR EXIT

buoc "Dựng bản mới ở $MOI (phần mềm vẫn đang chạy)"
xoa_thu_muc "$MOI"
chep_ma "$MOI"
dung_phan_mem "$MOI"

buoc "Dừng phần mềm"
if dich_vu_dang_chay; then DA_DUNG=1; fi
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
# Vài lệnh đổi tên rất nhanh: không nhận tín hiệu ngắt giữa lệnh và cờ của nó.
trap '' INT TERM HUP
chuyen_du_lieu
mv -T -- "$DICH" "$CU"
DA_DOI_CU=1
mv -T -- "$MOI" "$DICH"
DA_DOI_MOI=1
trap - INT TERM HUP
thu_muc_du_lieu
quyen_env

buoc "Cập nhật cơ sở dữ liệu"
# Từ đây không tự lùi được. Đứt phiên bị bỏ qua: làm cho xong rồi bật phần mềm. Ctrl+C và TERM chỉ tệp này bỏ qua,
# lệnh cập nhật cơ sở dữ liệu vẫn dừng được (bước bị kẹt còn thoát ra): khi đó đi nhánh "CHƯA xong" kèm CÁCH LÙI.
trap '' HUP INT TERM PIPE
DA_CSDL=1
nhu_nq04 npm run --silent db:migrate

buoc "Chạy lại phần mềm" || true # cửa sổ có thể đã đóng: in không được vẫn phải bật lại
cai_dich_vu
may systemctl restart "$TEN_DICH_VU"
cho_chay || dung "$CAU_KHONG_CHAY"

trap - ERR EXIT
set +e # phần mềm đã chạy: cửa sổ đã đóng làm in không được thì vẫn là thành công
don_ban_cu
printf '\nCẬP NHẬT XONG. Phần mềm đã chạy lại.\n'
bao "Bản cũ giữ ở $CU (chỉ giữ $SO_BAN_CU bản gần nhất). Tệp Caddyfile giữ nguyên như cũ."
exit 0
