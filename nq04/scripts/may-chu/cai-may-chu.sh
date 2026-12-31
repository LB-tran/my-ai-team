#!/usr/bin/env bash
# Cài hệ thống lên máy chủ Ubuntu 24.04 (ARCHITECTURE.md mục 22.4). Chạy: sudo bash scripts/may-chu/cai-may-chu.sh
# Chạy lại nhiều lần không hỏng. cap-nhat-may-chu.sh dùng chung các hàm ở đây.
# Chế độ thử (chỉ để kiểm trong máy thử): THU=1 GOC=<thư mục> — mọi đường dẫn đặt dưới GOC, việc đụng vào máy chỉ in ra.
#
# QUY TẮC: root không tin bất cứ thứ gì người dùng nq04 ghi được (du-lieu, thư mục sao lưu, thư mục nhà, chữ nq04 in
# ra, và .env của bản cài cũ). Giá trị đọc từ tệp phải kiểm lại, không đưa vào sed, eval hay chuỗi lệnh.

set -Eeuo pipefail
umask 022

THU="${THU:-0}"
GOC="${GOC:-}"
CONG="${CONG:-3004}"
NGUOI="nq04"
TEN_DICH_VU="nq04.service"
NODE_TAI="https://nodejs.org/dist/latest-v22.x"
NGUON="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd -P)"
BUOC="kiểm tra máy"
# Một tên miền; cùng phép kiểm cho tên gõ lúc cài lẫn tên đọc lại từ .env.
MAU_TEN_MIEN='^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$'

DICH="$GOC/opt/nq04"
NHA="$GOC/var/lib/nq04"

# Mã của phần mềm. Chỉ những mục này được thay; du-lieu, sao-luu, .env và thứ khác trong thư mục cài không bị đụng tới.
MUC_MA=(app docs mocks node_modules prisma scripts src tests
  ARCHITECTURE.md AUDIT.md GIAO-DIEN.md README.md package.json package-lock.json prisma.config.ts tsconfig.json
  .env.example .gitattributes .gitignore .npmrc
  cai-dat.bat chay.bat dat-lai-quan-tri.bat nap-du-lieu-mau.bat phuc-hoi.bat sao-luu.bat tu-khoi-dong.bat go-tu-khoi-dong.bat
  dist) # dist đứng cuối: cai_ma_moi đưa nó vào chỗ sau cùng.

bao() { printf '%s\n' "$*"; }
buoc() { BUOC="$1"; printf '\n== %s ==\n' "$1"; }
dung() { printf 'LỖI: %s\n' "$*" >&2; exit 1; }

# Việc đụng vào máy: chế độ thử chỉ in ra.
may() {
  if [[ "$THU" == 1 ]]; then bao "[CHẾ ĐỘ THỬ] bỏ qua: $*" || true; else "$@" 9>&-; fi
}

# Chạy bằng người dùng nq04, trong thư mục cài, với môi trường SẠCH: cấu hình chỉ lấy từ .env, không lấy biến đang có
# trong phiên của root (DATABASE_URL, NODE_OPTIONS...). Tách khỏi bàn phím của root (bàn phím giả riêng, hoặc phiên
# riêng) để tiến trình của nq04 không chèn được phím vào cửa sổ đang đăng nhập root. Không đưa tệp khóa cho nq04.
nhu_nq04() {
  local sach=(env -i HOME="$NHA" PATH="$PATH" LANG=C.UTF-8 TERM="${TERM:-dumb}" CHECKPOINT_DISABLE=1 TSX_DISABLE_CACHE=1)
  if [[ "$THU" == 1 ]]; then
    (cd "$DICH" && "${sach[@]}" "$@" 9>&-)
    return
  fi
  local boc=(setsid --wait runuser -u "$NGUOI" --)
  if [[ -t 0 ]]; then boc=(runuser --pty -u "$NGUOI" --); fi
  (cd "$DICH" && "${boc[@]}" "${sach[@]}" "$@" 9>&-)
}

# Mỗi lúc chỉ một lệnh cài, cập nhật hoặc lệnh hằng ngày. Tệp khóa nằm trong /run, chỉ root tạo và sửa được. Khóa tự
# mở khi tệp lệnh kết thúc, kể cả khi bị ngắt.
khoa_lenh() {
  mkdir -p "$GOC/run"
  exec 9>>"$GOC/run/nq04-lenh.lock"
  chmod 600 "$GOC/run/nq04-lenh.lock" # người khác không mở được để giữ khóa
  flock -n 9 || dung "Đang có một lệnh cài đặt, cập nhật hoặc lệnh hằng ngày khác chạy trên máy này. Chờ lệnh đó xong rồi chạy lại. Lượt này chưa đổi gì."
}

# Giờ Việt Nam dùng trong tên tệp và thư mục giữ bản cũ.
gio_ten() { TZ=ICT-7 date +%Y%m%d-%H%M%S; }

# Đúng khi $1 là số cổng. Kiểm dạng chữ số TRƯỚC khi so số: bash tính cả biểu thức nằm trong phép so số.
cong_dung() { [[ "$1" =~ ^[1-9][0-9]{0,4}$ ]] && (($1 <= 65535)); }

# Chỉ xóa đúng các thư mục tạm của việc cài và cập nhật.
xoa_thu_muc() {
  local p="${1:?}"
  case "$p" in
    "${DICH:?}.moi" | "$DICH".truoc-[0-9]*) ;;
    *) dung "Không xóa thư mục lạ: $p" ;;
  esac
  [[ "$p" != */../* && "$p" != */.. ]] || dung "Không xóa thư mục lạ: $p"
  rm -rf -- "$p"
}

kiem_may() {
  case "$THU" in
    0) [[ -z "$GOC" ]] || dung "GOC chỉ dùng cho chế độ thử. Bỏ GOC rồi chạy lại." ;;
    1) [[ "$GOC" == /?* ]] || dung "Chế độ thử cần GOC là một đường dẫn đầy đủ, ví dụ GOC=/tmp/thu." ;;
    *) dung "THU chỉ nhận 0 hoặc 1." ;;
  esac
  cong_dung "$CONG" || dung "CONG phải là số cổng từ 1 đến 65535."
  local he ban
  he="$(. /etc/os-release && printf '%s' "${ID:-}")"
  ban="$(. /etc/os-release && printf '%s' "${VERSION_ID:-}")"
  [[ "$he" == ubuntu && "$ban" == 24.04 ]] || dung "Tệp cài này chỉ dùng cho Ubuntu 24.04. Máy này là: ${he:-không rõ} ${ban}."
  case "$(dpkg --print-architecture)" in
    amd64) KIEN_TRUC=x64 ;;
    arm64) KIEN_TRUC=arm64 ;;
    *) dung "Tệp cài này chỉ dùng cho máy amd64 hoặc arm64. Máy này là: $(dpkg --print-architecture)." ;;
  esac
  [[ "$THU" == 1 || "$(id -u)" == 0 ]] || dung "Cần chạy bằng sudo: sudo bash $0"
  [[ -f "$NGUON/package.json" && -f "$NGUON/package-lock.json" && -d "$NGUON/src" ]] \
    || dung "Không thấy mã phần mềm ở $NGUON. Giải nén cả gói rồi chạy tệp cài nằm trong đó."
}

vung_nho_trao() {
  local ram
  ram="$(awk '/^MemTotal:/ {print $2}' /proc/meminfo)"
  if ((ram >= 2000000)); then bao "Máy đủ bộ nhớ, không cần vùng nhớ tráo."; return; fi
  if [[ -n "$(swapon --noheadings 2>/dev/null)" ]]; then bao "Máy đã có vùng nhớ tráo, giữ nguyên."; return; fi
  bao "Máy có dưới 2 GB bộ nhớ: tạo vùng nhớ tráo 2 GB."
  [[ -f /swapfile ]] || may fallocate -l 2G /swapfile
  may chmod 600 /swapfile
  may mkswap /swapfile
  may swapon /swapfile
  if ! grep -q '^/swapfile[[:space:]]' /etc/fstab; then
    may sh -c 'echo "/swapfile none swap sw 0 0" >> /etc/fstab'
  fi
}

# Đúng khi $1 là Node 22 từ bản 22.16 và có npm nằm cạnh.
node_dung() {
  [[ -x "$1" && -x "$(dirname "$1")/npm" ]] \
    && env -u NODE_OPTIONS "$1" -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a===22&&b>=16?0:1)"
}

cai_node() {
  local co
  for co in "$GOC/usr/local/bin/node" "$GOC/usr/bin/node"; do
    if node_dung "$co"; then
      NODE="$co"
      bao "Đã có Node.js $("$NODE" -v), dùng luôn."
      export PATH="$(dirname "$NODE"):$PATH"
      return
    fi
  done
  local tam dong ten thu_muc
  tam="$(mktemp -d)"
  bao "Đang tải Node.js 22 từ nodejs.org ..."
  curl -fsSL --retry 3 "$NODE_TAI/SHASUMS256.txt" -o "$tam/SHASUMS256.txt"
  dong="$(grep -E "  node-v22\.[0-9]+\.[0-9]+-linux-$KIEN_TRUC\.tar\.xz\$" "$tam/SHASUMS256.txt")" \
    || dung "Danh sách mã băm của nodejs.org không có bản cho máy này."
  ten="${dong##* }"
  curl -fsSL --retry 3 "$NODE_TAI/$ten" -o "$tam/$ten"
  (cd "$tam" && printf '%s\n' "$dong" | sha256sum -c --status -) \
    || dung "Tệp Node.js tải về không khớp mã băm. Không cài. Chạy lại; vẫn vậy thì báo người hỗ trợ."
  mkdir -p "$GOC/usr/local/lib/nodejs" "$GOC/usr/local/bin"
  tar -xJf "$tam/$ten" -C "$GOC/usr/local/lib/nodejs" --no-same-owner
  thu_muc="../lib/nodejs/${ten%.tar.xz}/bin"
  local lenh
  for lenh in node npm npx; do ln -sfn "$thu_muc/$lenh" "$GOC/usr/local/bin/$lenh"; done
  if [[ "$tam" == /*/tmp.* && -d "$tam" ]]; then rm -rf -- "${tam:?}"; fi
  NODE="$GOC/usr/local/bin/node"
  node_dung "$NODE" || dung "Cài Node.js xong nhưng không chạy được."
  export PATH="$(dirname "$NODE"):$PATH"
  bao "Đã cài Node.js $("$NODE" -v) và kiểm mã băm."
}

tao_nguoi_dung() {
  if id "$NGUOI" >/dev/null 2>&1; then bao "Người dùng $NGUOI đã có."; return; fi
  may useradd --system --create-home --home-dir /var/lib/nq04 --shell /usr/sbin/nologin "$NGUOI"
}

dich_vu_dang_chay() { [[ "$THU" != 1 ]] && systemctl is-active --quiet "$TEN_DICH_VU"; }

dung_dich_vu() {
  if [[ "$THU" == 1 ]]; then bao "[CHẾ ĐỘ THỬ] bỏ qua: systemctl stop $TEN_DICH_VU"; return 0; fi
  if dich_vu_dang_chay; then systemctl stop "$TEN_DICH_VU"; fi
}

# Chép mã của bản đang chạy tệp này vào thư mục $1.
chep_ma() {
  local m co=()
  mkdir -p "$1"
  for m in "${MUC_MA[@]}"; do
    [[ "$m" != node_modules && "$m" != dist && "$m" != .npmrc && -e "$NGUON/$m" ]] && co+=("$m")
  done
  tar -C "$NGUON" --exclude=prisma/generated -cf - -- "${co[@]}" | tar -C "$1" -xf - --no-same-owner
}

# Lệnh dựng chạy bằng root trong môi trường sạch: chỉ mang theo đường dẫn, thư mục nhà và cấu hình mạng của root.
# DATABASE_URL trỏ vào bộ nhớ để bước dựng không tạo thư mục dữ liệu nào.
moi_truong_sach() {
  local bien nha=/root
  if [[ "$THU" == 1 ]]; then nha="$HOME"; fi
  local giu=(PATH="$PATH" HOME="$nha" CHECKPOINT_DISABLE=1 DATABASE_URL=file::memory:)
  for bien in HTTP_PROXY HTTPS_PROXY NO_PROXY http_proxy https_proxy no_proxy NODE_EXTRA_CA_CERTS SSL_CERT_FILE LANG; do
    if [[ -n "${!bien:-}" ]]; then giu+=("$bien=${!bien}"); fi
  done
  env -i "${giu[@]}" "$@" 9>&-
}

# Cài thư viện và dựng trong thư mục $1. Thư mục này thuộc root và không có .env.
dung_phan_mem() {
  bao "Đang cài thư viện (có thể mất vài phút) ..."
  (cd "$1" && moi_truong_sach npm ci --include=dev --no-audit --no-fund)
  bao "Đang dựng giao diện và máy chủ ..."
  (cd "$1" && moi_truong_sach npm run build)
  # Mã thuộc root, người chạy phần mềm chỉ đọc.
  local m
  for m in "${MUC_MA[@]}"; do
    if [[ -e "$1/$m" ]]; then chmod -R u+rwX,go+rX,go-w "$1/$m"; fi
  done
  chmod 755 "$1"
}

# Đúng khi thư mục cài đã có bản phần mềm dựng xong.
da_co_ban() { [[ -f "$DICH/dist/server/index.js" && -d "$DICH/node_modules" ]]; }

# Lần cài đầu: dựng ở thư mục bên cạnh, xong hẳn mới đưa vào chỗ. dist đưa vào sau cùng: có dist là đủ cả.
cai_ma_moi() {
  local m moi="$DICH.moi"
  xoa_thu_muc "$moi"
  chep_ma "$moi"
  dung_phan_mem "$moi"
  mkdir -p "$DICH"
  chmod 755 "$DICH"
  for m in "${MUC_MA[@]}"; do
    if [[ -e "$moi/$m" ]]; then
      rm -rf -- "${DICH:?}/${m:?}"
      mv -- "$moi/$m" "$DICH/$m"
    fi
  done
  xoa_thu_muc "$moi"
}

# Nơi duy nhất người dùng nq04 được ghi.
thu_muc_du_lieu() {
  local t
  for t in du-lieu sao-luu; do
    mkdir -p "$DICH/$t"
    chmod 700 "$DICH/$t"
    # Chỉ đổi chủ chính thư mục, không đi vào trong: nq04 ghi được bên trong nên root không động tới.
    may chown -h "$NGUOI:$NGUOI" "$DICH/$t"
  done
  printf 'update-notifier=false\n' >"$DICH/.npmrc"
  chmod 644 "$DICH/.npmrc"
}

# Tìm dòng cuối cùng gán biến $1 trong .env: GIA_TRI (đã bỏ khoảng trắng, cặp dấu nháy) và SO_DONG (0 là không có).
doc_env() {
  local dong so=0
  GIA_TRI=""
  SO_DONG=0
  while IFS= read -r dong || [[ -n "$dong" ]]; do
    so=$((so + 1))
    dong="${dong%$'\r'}"
    if [[ "$dong" == "$1="* ]]; then
      GIA_TRI="${dong#*=}"
      SO_DONG=$so
    fi
  done <"$DICH/.env"
  GIA_TRI="${GIA_TRI#"${GIA_TRI%%[![:space:]]*}"}"
  GIA_TRI="${GIA_TRI%"${GIA_TRI##*[![:space:]]}"}"
  if [[ "$GIA_TRI" == \"*\" || "$GIA_TRI" == \'*\' ]]; then GIA_TRI="${GIA_TRI:1:${#GIA_TRI}-2}"; fi
}

# Đặt TEN_MIEN (tên đầu tiên) và CONG từ .env đang có; giá trị nào sai thì dừng, không in lại giá trị đó.
doc_cau_hinh() {
  local ten cac_ten
  doc_env ALLOWED_HOSTS
  [[ -n "$GIA_TRI" ]] || dung "Tệp $DICH/.env đã có nhưng thiếu ALLOWED_HOSTS. Sửa tệp đó rồi chạy lại."
  local sai="Dòng $SO_DONG (ALLOWED_HOSTS) trong tệp $DICH/.env chưa đúng: chỉ ghi tên miền, nhiều tên thì cách nhau dấu phẩy, không ghi gì thêm trên dòng đó. Sửa tệp rồi chạy lại."
  [[ "$GIA_TRI" != ,* && "$GIA_TRI" != *, ]] || dung "$sai"
  IFS=, read -r -a cac_ten <<<"$GIA_TRI"
  TEN_MIEN=""
  for ten in "${cac_ten[@]}"; do
    ten="${ten#"${ten%%[![:space:]]*}"}"
    ten="${ten%"${ten##*[![:space:]]}"}"
    ten="${ten,,}"
    [[ "$ten" =~ $MAU_TEN_MIEN ]] || dung "$sai"
    TEN_MIEN="${TEN_MIEN:-$ten}"
  done
  doc_env PORT
  CONG="${GIA_TRI:-3004}"
  cong_dung "$CONG" || dung "Dòng $SO_DONG (PORT) trong tệp $DICH/.env chưa đúng: chỉ ghi số cổng từ 1 đến 65535. Sửa tệp rồi chạy lại."
}

# .env thuộc root, nhóm nq04 chỉ đọc. Ghi thành tệp mới rồi thay, để tiến trình nq04 đang giữ tệp cũ không sửa được.
quyen_env() {
  local moi="$DICH/.env.moi"
  rm -f -- "${moi:?}"
  (umask 077 && cat -- "$DICH/.env" >"$moi")
  chmod 640 "$moi"
  may chown "root:$NGUOI" "$moi"
  mv -f -- "$moi" "$DICH/.env"
}

hoi_ten_mien() {
  local nhap
  while true; do
    printf 'Tên miền trỏ về máy chủ này (ví dụ nq04.vi-du.vn): '
    read -r nhap || dung "Không đọc được tên miền."
    nhap="${nhap,,}"
    nhap="${nhap#http://}"
    nhap="${nhap#https://}"
    nhap="${nhap%/}"
    if [[ "$nhap" =~ $MAU_TEN_MIEN ]]; then
      TEN_MIEN="$nhap"
      return
    fi
    bao "Tên miền chưa đúng. Chỉ gõ tên, không có khoảng trắng, dấu tiếng Việt hay đường dẫn phía sau."
  done
}

ghi_env() {
  if [[ -f "$DICH/.env" ]]; then
    doc_cau_hinh
    bao "Đã có tệp cấu hình, giữ nguyên (tên miền: $TEN_MIEN)."
  else
    hoi_ten_mien
    (umask 077 && printf '%s\n' \
      '# Do cai-may-chu.sh tạo. Ý nghĩa từng dòng: xem tệp .env.example.' \
      'CHAY_TREN_INTERNET=1' \
      "ALLOWED_HOSTS=$TEN_MIEN" \
      'TRUST_PROXY=1' \
      'HOST=127.0.0.1' \
      "PORT=$CONG" >"$DICH/.env")
    bao "Đã ghi tệp cấu hình $DICH/.env"
  fi
  quyen_env
}

cai_dich_vu() {
  local tep="$GOC/etc/systemd/system/$TEN_DICH_VU" nod="${NODE#"$GOC"}" noi_dung
  mkdir -p "$(dirname "$tep")"
  noi_dung="$(<"$DICH/scripts/may-chu/nq04.service")"
  printf '%s\n' "${noi_dung/"ExecStart=/usr/local/bin/node "/"ExecStart=$nod "}" >"$tep"
  chmod 644 "$tep"
  may systemctl daemon-reload
  may systemctl enable "$TEN_DICH_VU"
}

cai_caddy() {
  local tep="$GOC/etc/caddy/Caddyfile" moi
  may env DEBIAN_FRONTEND=noninteractive apt-get install -y caddy
  mkdir -p "$(dirname "$tep")"
  moi="$(<"$DICH/scripts/may-chu/Caddyfile.mau")"
  moi="${moi//@TEN_MIEN@/"$TEN_MIEN"}"
  moi="${moi//@CONG@/"$CONG"}"
  # Mỗi lần nội dung khác đi thì giữ bản đang có (có thể đã sửa tay) dưới một tên mới.
  if [[ -f "$tep" && "$(cat "$tep")" != "$moi" ]]; then
    local cu so=1
    cu="$tep.truoc-$(gio_ten)"
    while [[ -e "$cu$([[ $so == 1 ]] || printf -- '-%s' "$so")" ]]; do so=$((so + 1)); done
    if ((so > 1)); then cu="$cu-$so"; fi
    cp -p "$tep" "$cu"
    bao "Tệp Caddyfile đang có khác bản sắp ghi. Đã giữ bản đang có thành $cu"
  fi
  printf '%s\n' "$moi" >"$tep"
  chmod 644 "$tep"
  may systemctl enable caddy
  may systemctl restart caddy
}

mo_cong() {
  if [[ "$THU" == 1 ]]; then bao "[CHẾ ĐỘ THỬ] bỏ qua: mở cổng 80 và 443 ở tường lửa (ufw hoặc iptables)."; return; fi
  local cong da_them=0 ufw_in="" ip_in="" chua_doc=0
  # Đọc hết vào biến rồi mới so. Không nối ống vào grep -q: grep thoát ở dòng khớp đầu, lệnh bên trái chết vì ống đóng
  # và dưới pipefail cả ống thành hỏng.
  if command -v ufw >/dev/null 2>&1; then ufw_in="$(ufw status)" || { ufw_in=""; chua_doc=1; }; fi
  if command -v iptables >/dev/null 2>&1; then ip_in="$(iptables -S INPUT)" || { ip_in=""; chua_doc=1; }; fi
  if grep -q '^Status: active' <<<"$ufw_in"; then
    ufw allow 80/tcp
    ufw allow 443/tcp
  elif grep -Eq '^-P INPUT DROP|-j (REJECT|DROP)' <<<"$ip_in"; then
    for cong in 80 443; do
      iptables -C INPUT -p tcp --dport "$cong" -j ACCEPT 2>/dev/null || { iptables -I INPUT 1 -p tcp --dport "$cong" -j ACCEPT; da_them=1; }
    done
    if ((da_them)); then
      if command -v netfilter-persistent >/dev/null 2>&1; then netfilter-persistent save
      else bao "CHÚ Ý: máy không có netfilter-persistent, luật mở cổng sẽ mất khi khởi động lại máy. Báo người hỗ trợ."; fi
    fi
  elif ((chua_doc)); then
    bao "CHÚ Ý: chưa đọc được trạng thái tường lửa của máy nên chưa mở cổng nào. Tự kiểm cổng 80 và 443 đã mở chưa."
  else
    bao "Tường lửa của máy không chặn, không cần mở cổng."
  fi
  bao "Nhớ mở cổng 80 và 443 ở cả trang quản lý của nhà cung cấp máy chủ."
}

# Chờ phần mềm trả lời, tối đa 60 giây.
cho_chay() {
  if [[ "$THU" == 1 ]]; then bao "[CHẾ ĐỘ THỬ] bỏ qua: gọi trang trạng thái."; return 0; fi
  local lan
  for ((lan = 0; lan < 60; lan++)); do
    if curl -fsS -m 5 -o /dev/null -H "Host: $TEN_MIEN" "http://127.0.0.1:$CONG/api/he-thong/trang-thai" 2>/dev/null; then return 0; fi
    sleep 1
  done
  return 1
}

CAU_KHONG_CHAY="Phần mềm chưa chạy. Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50"

bao_hong_cai() {
  # Lỗi trong dấu ngoặc con sẽ được báo một lần ở tiến trình chính.
  ((BASH_SUBSHELL == 0)) || exit 1
  printf '\nLỖI ở bước: %s. Cài đặt CHƯA xong.\n' "$BUOC" >&2
  bao "Chụp lại màn hình này và gửi người hỗ trợ. Xử lý xong thì chạy lại đúng lệnh cũ." >&2
}

cai_dat_chinh() {
  trap bao_hong_cai ERR
  kiem_may
  khoa_lenh
  [[ ! -e "$DICH.moi/du-lieu" && ! -e "$DICH.moi/.env" ]] \
    || dung "Lần cập nhật trước bị ngắt giữa chừng: dữ liệu đang nằm một phần ở $DICH.moi. Đừng xóa thư mục nào. Chụp màn hình này và gửi người hỗ trợ."
  # Kiểm cấu hình cũ trước khi làm bất cứ việc gì.
  if [[ -f "$DICH/.env" ]]; then doc_cau_hinh; fi
  bao "CÀI HỆ THỐNG THEO DÕI NQ 04 VÀ CTr 27 LÊN MÁY CHỦ"
  [[ "$THU" == 1 ]] && bao "CHẾ ĐỘ THỬ: mọi thứ đặt dưới $GOC, không đụng vào máy."

  buoc "Chuẩn bị máy"
  vung_nho_trao
  may apt-get update
  may env DEBIAN_FRONTEND=noninteractive apt-get install -y curl ca-certificates xz-utils

  buoc "Cài Node.js 22"
  cai_node

  buoc "Tạo người dùng chạy phần mềm"
  tao_nguoi_dung

  buoc "Dựng phần mềm vào $DICH"
  if da_co_ban; then
    bao "Đã có bản phần mềm ở $DICH: giữ nguyên mã, chỉ làm lại phần cấu hình."
    bao "Muốn đổi sang bản mới thì chạy cap-nhat-may-chu.sh trong thư mục bản mới."
  else
    cai_ma_moi
  fi

  buoc "Thư mục dữ liệu và cấu hình"
  thu_muc_du_lieu
  ghi_env

  buoc "Cơ sở dữ liệu và tài khoản quản trị"
  nhu_nq04 npm run --silent cai-dat

  buoc "Cài dịch vụ tự chạy"
  cai_dich_vu
  may systemctl restart "$TEN_DICH_VU"
  cho_chay || dung "$CAU_KHONG_CHAY"

  buoc "Cài Caddy (lớp HTTPS)"
  cai_caddy

  buoc "Tường lửa"
  mo_cong

  printf '\nCÀI ĐẶT XONG.\n'
  bao "Mở https://$TEN_MIEN trên trình duyệt và đăng nhập tài khoản quantri."
  bao "Lần đầu có thể phải chờ vài phút để máy chủ lấy chứng chỉ. Không mở được: kiểm tên miền đã trỏ đúng về máy này và cổng 80, 443 đã mở."
}

if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then cai_dat_chinh; fi
