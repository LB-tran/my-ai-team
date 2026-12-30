#!/usr/bin/env bash
# Cài hệ thống lên máy chủ Ubuntu 24.04 (ARCHITECTURE.md mục 22.4). Chạy: sudo bash scripts/may-chu/cai-may-chu.sh
# Chạy lại nhiều lần không hỏng. cap-nhat-may-chu.sh dùng chung các hàm ở đây.
# Chế độ thử (chỉ để kiểm trong máy thử): THU=1 GOC=<thư mục> — mọi đường dẫn đặt dưới GOC, việc đụng vào máy chỉ in ra.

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

DICH="$GOC/opt/nq04"
NHA="$GOC/var/lib/nq04"

# Mã của phần mềm. Chỉ những mục này được thay; du-lieu, sao-luu, .env và thứ khác trong thư mục cài không bị đụng tới.
MUC_MA=(app dist docs mocks node_modules prisma scripts src tests
  ARCHITECTURE.md AUDIT.md GIAO-DIEN.md README.md package.json package-lock.json prisma.config.ts tsconfig.json
  .env.example .gitattributes .gitignore
  cai-dat.bat chay.bat dat-lai-quan-tri.bat nap-du-lieu-mau.bat phuc-hoi.bat sao-luu.bat tu-khoi-dong.bat go-tu-khoi-dong.bat)

bao() { printf '%s\n' "$*"; }
buoc() { BUOC="$1"; printf '\n== %s ==\n' "$1"; }
dung() { printf 'LỖI: %s\n' "$*" >&2; exit 1; }

# Việc đụng vào máy: chế độ thử chỉ in ra.
may() {
  if [[ "$THU" == 1 ]]; then bao "[CHẾ ĐỘ THỬ] bỏ qua: $*"; else "$@"; fi
}

# Chạy bằng người dùng nq04, trong thư mục cài.
nhu_nq04() {
  if [[ "$THU" == 1 ]]; then
    (cd "$DICH" && "$@")
  else
    (cd "$DICH" && runuser -u "$NGUOI" -- env HOME="$NHA" PATH="$PATH" CHECKPOINT_DISABLE=1 "$@")
  fi
}

kiem_may() {
  case "$THU" in
    0) [[ -z "$GOC" ]] || dung "GOC chỉ dùng cho chế độ thử. Bỏ GOC rồi chạy lại." ;;
    1) [[ "$GOC" == /?* ]] || dung "Chế độ thử cần GOC là một đường dẫn đầy đủ, ví dụ GOC=/tmp/thu." ;;
    *) dung "THU chỉ nhận 0 hoặc 1." ;;
  esac
  [[ "$CONG" =~ ^[1-9][0-9]{0,4}$ && "$CONG" -le 65535 ]] || dung "CONG phải là số cổng từ 1 đến 65535."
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
    && "$1" -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a===22&&b>=16?0:1)"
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
  rm -rf -- "$tam"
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
  if [[ "$THU" == 1 ]]; then bao "[CHẾ ĐỘ THỬ] bỏ qua: systemctl stop $TEN_DICH_VU"; return; fi
  if dich_vu_dang_chay; then systemctl stop "$TEN_DICH_VU"; fi
}

# Chuyển mã đang cài sang thư mục $1 (để quay lại được khi bản mới dựng hỏng).
cat_ma_cu() {
  local m
  mkdir -p "$1"
  for m in "${MUC_MA[@]}"; do
    if [[ -e "$DICH/$m" ]]; then mv -- "$DICH/$m" "$1/$m"; fi
  done
}

tra_ma_cu() {
  local m
  for m in "${MUC_MA[@]}"; do
    if [[ -e "$1/$m" ]]; then
      rm -rf -- "${DICH:?}/$m"
      mv -- "$1/$m" "$DICH/$m"
    fi
  done
  rmdir "$1" 2>/dev/null || true
}

# Chép mã của bản đang chạy tệp này vào thư mục $1.
chep_ma() {
  local m co=()
  mkdir -p "$1"
  for m in "${MUC_MA[@]}"; do
    [[ "$m" != node_modules && "$m" != dist && -e "$NGUON/$m" ]] && co+=("$m")
  done
  tar -C "$NGUON" --exclude=prisma/generated -cf - -- "${co[@]}" | tar -C "$1" -xf - --no-same-owner
}

# Cài thư viện và dựng trong thư mục $1.
dung_phan_mem() {
  bao "Đang cài thư viện (có thể mất vài phút) ..."
  (cd "$1" && npm ci --include=dev --no-audit --no-fund)
  bao "Đang dựng giao diện và máy chủ ..."
  (cd "$1" && CHECKPOINT_DISABLE=1 npm run build)
  # Mã thuộc root, người chạy phần mềm chỉ đọc.
  local m
  for m in "${MUC_MA[@]}"; do
    if [[ -e "$1/$m" ]]; then chmod -R u+rwX,go+rX,go-w "$1/$m"; fi
  done
  chmod 755 "$1"
}

# Nơi duy nhất người dùng nq04 được ghi.
thu_muc_du_lieu() {
  local t
  for t in du-lieu sao-luu; do
    mkdir -p "$DICH/$t"
    chmod 700 "$DICH/$t"
    may chown -R "$NGUOI:$NGUOI" "$DICH/$t"
  done
  printf 'update-notifier=false\n' >"$DICH/.npmrc"
  chmod 644 "$DICH/.npmrc"
}

# Giá trị của một biến trong .env đang có.
doc_env() { sed -n "s/^$1=//p" "$DICH/.env" | tail -n 1 | tr -d '\r"'"'"; }

hoi_ten_mien() {
  local nhap
  while true; do
    printf 'Tên miền trỏ về máy chủ này (ví dụ nq04.vi-du.vn): '
    read -r nhap || dung "Không đọc được tên miền."
    nhap="${nhap,,}"
    nhap="${nhap#http://}"
    nhap="${nhap#https://}"
    nhap="${nhap%/}"
    if [[ "$nhap" =~ ^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$ ]]; then
      TEN_MIEN="$nhap"
      return
    fi
    bao "Tên miền chưa đúng. Chỉ gõ tên, không có khoảng trắng, dấu tiếng Việt hay đường dẫn phía sau."
  done
}

ghi_env() {
  if [[ -f "$DICH/.env" ]]; then
    TEN_MIEN="$(doc_env ALLOWED_HOSTS)"
    TEN_MIEN="${TEN_MIEN%%,*}"
    CONG="$(doc_env PORT)"
    CONG="${CONG:-3004}"
    [[ -n "$TEN_MIEN" ]] || dung "Tệp $DICH/.env đã có nhưng thiếu ALLOWED_HOSTS. Sửa tệp đó rồi chạy lại."
    bao "Đã có tệp cấu hình, giữ nguyên (tên miền: $TEN_MIEN)."
  else
    hoi_ten_mien
    (
      umask 077
      cat >"$DICH/.env" <<HET
# Do cai-may-chu.sh tạo. Ý nghĩa từng dòng: xem tệp .env.example.
CHAY_TREN_INTERNET=1
ALLOWED_HOSTS=$TEN_MIEN
TRUST_PROXY=1
HOST=127.0.0.1
PORT=$CONG
HET
    )
    bao "Đã ghi tệp cấu hình $DICH/.env"
  fi
  chmod 600 "$DICH/.env"
  may chown "$NGUOI:$NGUOI" "$DICH/.env"
}

cai_dich_vu() {
  local tep="$GOC/etc/systemd/system/$TEN_DICH_VU"
  mkdir -p "$(dirname "$tep")"
  sed "s|^ExecStart=/usr/local/bin/node |ExecStart=${NODE#"$GOC"} |" "$DICH/scripts/may-chu/nq04.service" >"$tep"
  chmod 644 "$tep"
  may systemctl daemon-reload
  may systemctl enable "$TEN_DICH_VU"
}

cai_caddy() {
  local tep="$GOC/etc/caddy/Caddyfile" moi
  may env DEBIAN_FRONTEND=noninteractive apt-get install -y caddy
  mkdir -p "$(dirname "$tep")"
  moi="$(sed -e "s|@TEN_MIEN@|$TEN_MIEN|g" -e "s|@CONG@|$CONG|g" "$DICH/scripts/may-chu/Caddyfile.mau")"
  if [[ -f "$tep" && ! -f "$tep.truoc-nq04" && "$(cat "$tep")" != "$moi" ]]; then
    cp -p "$tep" "$tep.truoc-nq04"
    bao "Đã giữ tệp Caddyfile cũ thành $tep.truoc-nq04"
  fi
  printf '%s\n' "$moi" >"$tep"
  chmod 644 "$tep"
  may systemctl enable caddy
  may systemctl restart caddy
}

mo_cong() {
  if [[ "$THU" == 1 ]]; then bao "[CHẾ ĐỘ THỬ] bỏ qua: mở cổng 80 và 443 ở tường lửa (ufw hoặc iptables)."; return; fi
  local cong da_them=0
  if command -v ufw >/dev/null 2>&1 && ufw status | grep -q '^Status: active'; then
    ufw allow 80/tcp
    ufw allow 443/tcp
  elif command -v iptables >/dev/null 2>&1 && iptables -S INPUT | grep -Eq '^-P INPUT DROP|-j (REJECT|DROP)'; then
    for cong in 80 443; do
      iptables -C INPUT -p tcp --dport "$cong" -j ACCEPT 2>/dev/null || { iptables -I INPUT 1 -p tcp --dport "$cong" -j ACCEPT; da_them=1; }
    done
    if ((da_them)); then
      if command -v netfilter-persistent >/dev/null 2>&1; then netfilter-persistent save
      else bao "CHÚ Ý: máy không có netfilter-persistent, luật mở cổng sẽ mất khi khởi động lại máy. Báo người hỗ trợ."; fi
    fi
  else
    bao "Tường lửa của máy không chặn, không cần mở cổng."
  fi
  bao "Nhớ mở cổng 80 và 443 ở cả trang quản lý của nhà cung cấp máy chủ."
}

# Chờ phần mềm trả lời, tối đa 60 giây.
cho_chay() {
  if [[ "$THU" == 1 ]]; then bao "[CHẾ ĐỘ THỬ] bỏ qua: gọi trang trạng thái."; return; fi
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
  [[ ! -e "$DICH.moi/du-lieu" && ! -e "$DICH.moi/.env" ]] \
    || dung "Lần cập nhật trước bị ngắt giữa chừng: dữ liệu đang nằm một phần ở $DICH.moi. Đừng xóa thư mục nào. Chụp màn hình này và gửi người hỗ trợ."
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

  buoc "Chép mã phần mềm vào $DICH"
  dung_dich_vu
  if [[ "$NGUON" == "$DICH" ]]; then
    bao "Đang chạy từ chính thư mục cài, không chép."
  else
    local cu="$DICH.truoc"
    rm -rf -- "$cu"
    [[ -d "$DICH" ]] && cat_ma_cu "$cu"
    chep_ma "$DICH"
    rm -rf -- "$cu"
  fi

  buoc "Cài thư viện và dựng phần mềm"
  dung_phan_mem "$DICH"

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
