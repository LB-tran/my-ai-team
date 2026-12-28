#!/usr/bin/env bash
# Dựng bản thử hệ thống bằng Docker Compose (ARCHITECTURE.md mục 14, quyết định 38).
#
# Cách chạy (từ bất kỳ thư mục nào):
#   bash scripts/thu-nghiem-docker.sh
#
# An toàn khi chạy lại nhiều lần:
#   - Không bao giờ ghi đè .env đã có; không xóa volume dữ liệu.
#   - Không in chuỗi kết nối CSDL; không bật chế độ gỡ lỗi của shell.
#
# Biến tùy chọn:
#   APP_PORT                      cổng trên máy chủ (mặc định 3000)
#   THU_NGHIEM_HEALTH_TIMEOUT     số giây chờ /api/healthz (mặc định 180)

set -euo pipefail
export LC_ALL=C

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd -- "${SCRIPT_DIR}/.." && pwd)"
cd -- "$ROOT_DIR"

ENV_FILE="${ROOT_DIR}/.env"
HEALTH_TIMEOUT="${THU_NGHIEM_HEALTH_TIMEOUT:-180}"
ADMIN_USERNAME="quantri"
PG_VOLUME="${COMPOSE_PROJECT_NAME:-bnc}_db_data"

# Bộ ký tự cho mật khẩu quản trị và mật khẩu tài khoản mẫu.
# Bỏ các ký tự dễ nhầm (0, O, 1, l, I). Ký tự đặc biệt chỉ lấy tập an toàn với .env của Compose/dotenv
# (không có $ # ' " \ khoảng trắng ! =).
CHU_HOA='ABCDEFGHJKLMNPQRSTUVWXYZ'
CHU_THUONG='abcdefghijkmnopqrstuvwxyz'
CHU_SO='23456789'
DAC_BIET='%&*+-?@_'
TAT_CA="${CHU_HOA}${CHU_THUONG}${CHU_SO}${DAC_BIET}"

# Trạng thái dùng chung giữa các hàm.
RB=()
RB_POS=0
RIDX=0
PICK=""
TEN_DANG_NHAP=()
CONG=""
CHE_DO=""
DIA_CHI_TRUY_CAP=""
APP_ORIGIN_MOI=""
TRUST_PROXY_MOI=""
COOKIE_SECURE_MOI=""
CO_CURL=0
NEW_ENV=0
ADMIN_PW=""
DEMO_PW=""
PW_CSDL=""
MAT_KHAU_SINH=""
GHI_CHU_ORIGIN=""

say() { printf '%s\n' "$*"; }

die() {
  printf 'LỖI: %s\n' "$*" >&2
  exit 1
}

# ---------------------------------------------------------------- Ngẫu nhiên (CSPRNG của hệ điều hành)

# Đọc 4096 byte từ /dev/urandom. head ghi xong rồi od đọc hết nên không có SIGPIPE.
refill_random_bytes() {
  local tho=""
  tho="$(head -c 4096 /dev/urandom | od -An -v -tu1 | tr '\n' ' ')" || true
  read -r -a RB <<< "$tho" || true
  RB_POS=0
  if (( ${#RB[@]} == 0 )); then
    die "Không đọc được nguồn ngẫu nhiên /dev/urandom."
  fi
}

# Số nguyên đều trong [0, n) bằng cách loại mẫu số dư (không lệch phân phối). Kết quả: RIDX.
rand_index() {
  local n=$1 limit b
  limit=$(( 256 - 256 % n ))
  while :; do
    if (( RB_POS >= ${#RB[@]} )); then
      refill_random_bytes
    fi
    b=${RB[RB_POS]}
    RB_POS=$(( RB_POS + 1 ))
    if (( b < limit )); then
      RIDX=$(( b % n ))
      return 0
    fi
  done
}

# Chọn một ký tự đều từ bộ ký tự cho trước. Kết quả: PICK.
rand_char() {
  local bo=$1
  rand_index "${#bo}"
  PICK="${bo:RIDX:1}"
}

# ---------------------------------------------------------------- Mật khẩu

# Tên đăng nhập của mọi tài khoản mẫu và quản trị. Mật khẩu không được chứa tên nào trong số này.
load_usernames() {
  local units="${ROOT_DIR}/mocks/units.json" code
  [[ -f "$units" ]] || die "Thiếu mocks/units.json (cần để biết tên tài khoản mẫu)."
  TEN_DANG_NHAP=("$ADMIN_USERNAME" chuyenvien lanhdao)
  while IFS= read -r code; do
    TEN_DANG_NHAP+=("${code,,}")
  done < <(grep -o '"code"[[:space:]]*:[[:space:]]*"[^"]*"' "$units" | sed 's/.*"\([^"]*\)"$/\1/' || true)
  (( ${#TEN_DANG_NHAP[@]} > 3 )) || die "Không đọc được mã đơn vị trong mocks/units.json."
}

# Kiểm tra theo chính sách mục 8.1 (src/auth/password.ts) và không chứa tên đăng nhập nào.
# Trả 0 nếu đạt.
dat_chinh_sach() {
  local pw=$1 lower rest u
  (( ${#pw} >= 12 && ${#pw} <= 128 )) || return 1
  [[ "$pw" == *[A-Z]* && "$pw" == *[a-z]* && "$pw" == *[0-9]* ]] || return 1
  rest="${pw//[A-Za-z0-9]/}"
  (( ${#rest} > 0 )) || return 1
  lower="${pw,,}"
  for u in "${TEN_DANG_NHAP[@]}"; do
    if [[ "$lower" == *"$u"* ]]; then
      return 1
    fi
  done
  return 0
}

# Sinh mật khẩu đủ 4 loại ký tự (được bảo đảm bằng cách đặt trước một ký tự mỗi loại), xáo trộn,
# ký tự đầu không phải ký tự đặc biệt, rồi kiểm tra lại. Kết quả: MAT_KHAU_SINH.
tao_mat_khau() {
  local len=$1 i j tmp
  local -a ky
  while :; do
    ky=()
    rand_char "$CHU_HOA";    ky+=("$PICK")
    rand_char "$CHU_THUONG"; ky+=("$PICK")
    rand_char "$CHU_SO";     ky+=("$PICK")
    rand_char "$DAC_BIET";   ky+=("$PICK")
    for (( i = 4; i < len; i++ )); do
      rand_char "$TAT_CA"
      ky+=("$PICK")
    done
    for (( i = len - 1; i > 0; i-- )); do
      rand_index $(( i + 1 ))
      j=$RIDX
      tmp=${ky[i]}
      ky[i]=${ky[j]}
      ky[j]=$tmp
    done
    if [[ "$DAC_BIET" == *"${ky[0]}"* ]]; then
      continue
    fi
    MAT_KHAU_SINH=""
    for tmp in "${ky[@]}"; do
      MAT_KHAU_SINH+="$tmp"
    done
    if dat_chinh_sach "$MAT_KHAU_SINH"; then
      return 0
    fi
  done
}

# Mật khẩu PostgreSQL: 40 chữ và số (không cần nháy trong chuỗi kết nối). Kết quả: PW_CSDL.
tao_mat_khau_csdl() {
  local raw
  raw="$(head -c 4096 /dev/urandom | tr -dc 'A-Za-z0-9')"
  PW_CSDL="${raw:0:40}"
  (( ${#PW_CSDL} == 40 )) || die "Không sinh được mật khẩu CSDL."
}

# ---------------------------------------------------------------- Tiện ích .env và môi trường

# Đọc một biến từ .env (không source tệp). In giá trị hoặc chuỗi rỗng.
env_get() {
  local key=$1
  [[ -f "$ENV_FILE" ]] || return 0
  grep -E "^${key}=" "$ENV_FILE" | tail -n 1 | cut -d= -f2- | tr -d '\r' || true
}

xac_dinh_cong() {
  CONG="${APP_PORT:-}"
  if [[ -z "$CONG" ]]; then
    CONG="$(env_get APP_PORT)"
  fi
  CONG="${CONG:-3000}"
  kiem_cong "$CONG" || die "APP_PORT không hợp lệ: cần số từ 1 đến 65535, không có số 0 đầu. Giá trị không được in lại."
}

# Chọn cấu hình theo môi trường: Codespaces (nếu có CODESPACE_NAME và miền chuyển tiếp) hoặc localhost.
# Codespaces: APP_ORIGIN là danh sách ba origin (ARCHITECTURE.md mục 14, quyết định 43). Phần tử đầu là địa chỉ chính.
xac_dinh_moi_truong() {
  if [[ -n "${CODESPACE_NAME:-}" && -n "${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-}" ]]; then
    CHE_DO="codespaces"
    DIA_CHI_TRUY_CAP="https://${CODESPACE_NAME}-${CONG}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"
    APP_ORIGIN_MOI="${DIA_CHI_TRUY_CAP},https://localhost:${CONG},http://localhost:${CONG}"
    GHI_CHU_ORIGIN="# Chỉ cho bản thử Codespaces: ba origin, phân tách bằng dấu phẩy. Địa chỉ https chuyển tiếp đứng đầu là địa chỉ chính.
# Hai địa chỉ localhost phòng khi lớp chuyển tiếp của Codespaces viết lại header Origin thành localhost.
# Triển khai thật chỉ dùng đúng MỘT origin. Xem docs/THU_NGHIEM_CODESPACES.md, mục 11."
    TRUST_PROXY_MOI=1
    COOKIE_SECURE_MOI=true
  else
    CHE_DO="localhost"
    DIA_CHI_TRUY_CAP="http://localhost:${CONG}"
    APP_ORIGIN_MOI="$DIA_CHI_TRUY_CAP"
    GHI_CHU_ORIGIN="# Một origin: địa chỉ truy cập trực tiếp trên chính máy này."
    TRUST_PROXY_MOI=0
    COOKIE_SECURE_MOI=false
  fi
}

# So APP_ORIGIN trong .env đã có với địa chỉ hiện tại. Chỉ thông báo, KHÔNG sửa .env.
# Chỉ so phần tử đầu của danh sách với địa chỉ chính; nếu lệch thì in dòng mẫu để người dùng chép.
kiem_tra_origin_cu() {
  local danh_sach phan_tu_dau dau_phay
  danh_sach="$(env_get APP_ORIGIN)"
  [[ -n "$danh_sach" ]] || return 0
  phan_tu_dau="${danh_sach%%,*}"
  if [[ "$phan_tu_dau" != "$DIA_CHI_TRUY_CAP" ]]; then
    say "  CẢNH BÁO: APP_ORIGIN trong .env không khớp địa chỉ hiện tại."
    say "    Trong .env:         ${danh_sach}"
    say "    Địa chỉ hiện tại:   ${DIA_CHI_TRUY_CAP}"
    say "  Sửa CẢ DÒNG APP_ORIGIN trong .env thành đúng dòng sau (chép nguyên dòng):"
    say "    APP_ORIGIN=${APP_ORIGIN_MOI}"
    say "  rồi chạy: docker compose up -d (xem docs/THU_NGHIEM_CODESPACES.md, mục Lỗi thường gặp)."
    return 0
  fi
  if [[ "$CHE_DO" == "codespaces" ]]; then
    dau_phay="${danh_sach//[^,]/}"
    if (( ${#dau_phay} + 1 < 3 )); then
      say "  LƯU Ý: bản thử Codespaces cần ba origin trong APP_ORIGIN, .env này mới có $(( ${#dau_phay} + 1 ))."
      say "  Nếu đăng nhập báo lỗi 403, sửa CẢ DÒNG APP_ORIGIN trong .env thành (chép nguyên dòng):"
      say "    APP_ORIGIN=${APP_ORIGIN_MOI}"
      say "  rồi chạy: docker compose up -d. Script không tự sửa .env."
    fi
  fi
}

# Kiểm tra cổng: chỉ so khoảng SAU khi đã khớp mẫu, để chuỗi lạ không đi vào biểu thức số học.
kiem_cong() {
  local v=$1 re='^[1-9][0-9]{0,4}$'
  [[ "$v" =~ $re ]] || return 1
  (( v <= 65535 ))
}

# Đặt quyền .env về 600 (chỉ quyền, không đổi nội dung). Dùng cho cả tệp mới và tệp có sẵn.
dat_quyen_600() {
  chmod 600 "$ENV_FILE"
}

# Kiểm tra biến đầu vào TRƯỚC mọi bước khác (ARCHITECTURE.md mục 14, quyết định 45c).
# Giá trị sai thì dừng và nêu TÊN biến; không in lại giá trị; không đưa giá trị chưa kiểm
# vào biểu thức số học hay vào .env.
kiem_tra_bien_dau_vao() {
  local re_timeout='^[1-9][0-9]{0,3}$'
  local re_ten='^[a-z0-9][a-z0-9-]{0,99}$'
  local re_mien='^[a-z0-9]([a-z0-9.-]{0,251}[a-z0-9])?$'
  local re_project='^[a-z0-9][a-z0-9_-]{0,62}$'

  if [[ -n "${THU_NGHIEM_HEALTH_TIMEOUT:-}" ]] && ! [[ "$THU_NGHIEM_HEALTH_TIMEOUT" =~ $re_timeout ]]; then
    die "THU_NGHIEM_HEALTH_TIMEOUT không hợp lệ: cần số nguyên dương, tối đa 4 chữ số (ví dụ 180). Giá trị không được in lại."
  fi
  if [[ -n "${APP_PORT:-}" ]] && ! kiem_cong "$APP_PORT"; then
    die "APP_PORT không hợp lệ: cần số từ 1 đến 65535, không có số 0 đầu. Giá trị không được in lại."
  fi
  if [[ -n "${COMPOSE_PROJECT_NAME:-}" ]] && ! [[ "$COMPOSE_PROJECT_NAME" =~ $re_project ]]; then
    die "COMPOSE_PROJECT_NAME không hợp lệ: chữ thường, số, dấu gạch dưới hoặc gạch ngang; bắt đầu bằng chữ hoặc số. Giá trị không được in lại."
  fi
  if [[ -n "${CODESPACE_NAME:-}" && -n "${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-}" ]]; then
    if ! [[ "$CODESPACE_NAME" =~ $re_ten ]]; then
      die "CODESPACE_NAME không hợp lệ: chữ thường, số, dấu gạch ngang; bắt đầu bằng chữ hoặc số; tối đa 100 ký tự. Giá trị không được in lại."
    fi
    if ! [[ "$GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN" =~ $re_mien ]]; then
      die "GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN không hợp lệ: chữ thường, số, dấu chấm, dấu gạch ngang; bắt đầu và kết thúc bằng chữ hoặc số; tối đa 253 ký tự. Giá trị không được in lại."
    fi
  fi
}

# ---------------------------------------------------------------- Các bước

buoc_kiem_tra_docker() {
  say "[1/5] Kiểm tra Docker..."
  if ! command -v docker >/dev/null 2>&1; then
    die "Chưa tìm thấy lệnh 'docker'. Trong Codespaces, Docker có sẵn: hãy kiểm tra bạn đang mở đúng Codespace. Trên máy Linux, cài Docker Engine theo https://docs.docker.com/engine/install/ rồi chạy lại."
  fi
  if ! docker compose version >/dev/null 2>&1; then
    die "Có lệnh 'docker' nhưng thiếu 'docker compose' (plugin Compose v2). Cài theo https://docs.docker.com/compose/install/ rồi chạy lại."
  fi
  if ! docker info >/dev/null 2>&1; then
    die "Docker đã cài nhưng dịch vụ Docker chưa trả lời. Trên máy Linux thử: sudo systemctl start docker (hoặc thêm người dùng vào nhóm docker rồi đăng nhập lại). Trong Codespaces, thử đóng và mở lại Terminal."
  fi
  say "  Docker và Docker Compose hoạt động."
}

buoc_chuan_bi_env() {
  say "[2/5] Chuẩn bị tệp .env..."
  xac_dinh_cong
  xac_dinh_moi_truong

  if [[ -e "$ENV_FILE" ]]; then
    NEW_ENV=0
    say "  Đã có .env: giữ nguyên, không ghi đè."
    kiem_tra_origin_cu
    # Quyền rộng hơn 600 thì siết lại về 600 (không đổi nội dung). Liên kết tượng trưng không bị đụng tới.
    if [[ ! -L "$ENV_FILE" && -n "$(find "$ENV_FILE" -maxdepth 0 -perm /077 2>/dev/null)" ]]; then
      dat_quyen_600
      say "  Đã đặt quyền .env về 600 (nội dung không đổi)."
    fi
    return 0
  fi

  # Mật khẩu CSDL mới không khớp với volume cũ (PostgreSQL chỉ áp mật khẩu khi tạo volume).
  if docker volume inspect "$PG_VOLUME" >/dev/null 2>&1; then
    die "Chưa có .env nhưng còn dữ liệu thử cũ (volume ${PG_VOLUME}) có mật khẩu CSDL khác. Khi thiếu .env, lệnh docker compose down -v trong thư mục kho mã không chạy được. Hãy chạy lệnh này từ thư mục khác để XÓA SẠCH dữ liệu thử (không hoàn tác): (cd / && docker compose -p ${COMPOSE_PROJECT_NAME:-bnc} down -v) rồi chạy lại: bash scripts/thu-nghiem-docker.sh"
  fi

  load_usernames
  tao_mat_khau_csdl
  tao_mat_khau 16
  ADMIN_PW="$MAT_KHAU_SINH"
  tao_mat_khau 16
  DEMO_PW="$MAT_KHAU_SINH"

  # noclobber (set -C) để không ghi đè nếu tệp vừa xuất hiện; umask 077 để tệp tạo ra đã có quyền 600.
  ( umask 077; set -C; cat > "$ENV_FILE" <<EOF
# Tệp do scripts/thu-nghiem-docker.sh sinh ra, CHỈ DÙNG CHO BẢN THỬ.
# Không dùng lại tệp này cho hệ thống thật. Không commit tệp này vào git.
# Chế độ lúc sinh: ${CHE_DO}

# ----- Ứng dụng -----
NODE_ENV=production
PORT=3000
${GHI_CHU_ORIGIN}
APP_ORIGIN=${APP_ORIGIN_MOI}
TRUST_PROXY=${TRUST_PROXY_MOI}
COOKIE_SECURE=${COOKIE_SECURE_MOI}
SESSION_IDLE_MINUTES=30
SESSION_ABSOLUTE_HOURS=8
LOGIN_MAX_FAILURES=5
LOGIN_LOCK_MINUTES=15
LOG_LEVEL=info

# ----- Docker Compose -----
POSTGRES_DB=bnc
POSTGRES_USER=bnc
POSTGRES_PASSWORD=${PW_CSDL}
APP_BIND_ADDRESS=127.0.0.1
APP_PORT=${CONG}

# ----- Nạp dữ liệu ban đầu (chỉ dùng cho bản thử) -----
SEED_ADMIN_USERNAME=${ADMIN_USERNAME}
SEED_ADMIN_PASSWORD=${ADMIN_PW}
SEED_DEMO_DATA=true
SEED_DEMO_PASSWORD=${DEMO_PW}
SEED_DEMO_ALLOW_PRODUCTION=true
EOF
  ) || die "Không ghi được tệp .env."
  dat_quyen_600
  NEW_ENV=1
  say "  Đã tạo .env mới (quyền 600), mật khẩu ngẫu nhiên, chế độ: ${CHE_DO}."
}

buoc_build_va_chay() {
  say "[3/5] Build image và khởi động dịch vụ (lần đầu mất vài phút)..."
  if ! docker compose up -d --build; then
    say "Build hoặc khởi động thất bại. Xem lỗi phía trên."
    say "Để gửi cho nhóm phát triển, chạy: docker compose logs --tail=200 migrate app"
    exit 1
  fi
}

cho_ung_dung_san_sang() {
  say "[4/5] Chờ ứng dụng sẵn sàng (tối đa ${HEALTH_TIMEOUT} giây)..."
  local url="http://127.0.0.1:${CONG}/api/healthz"
  local het_gio=$(( SECONDS + HEALTH_TIMEOUT ))
  local cid trang_thai
  while (( SECONDS < het_gio )); do
    if (( CO_CURL )); then
      if curl -fs -o /dev/null --max-time 5 "$url"; then
        say "  Ứng dụng đã trả lời."
        return 0
      fi
    else
      cid="$(docker compose ps -q app 2>/dev/null || true)"
      if [[ -n "$cid" ]]; then
        trang_thai="$(docker inspect --format '{{.State.Health.Status}}' "$cid" 2>/dev/null || true)"
        if [[ "$trang_thai" == "healthy" ]]; then
          say "  Ứng dụng đã sẵn sàng (theo trạng thái health của container)."
          return 0
        fi
      fi
    fi
    sleep 3
  done
  say "Ứng dụng chưa trả lời sau ${HEALTH_TIMEOUT} giây. Xem nhật ký bằng lệnh:"
  say "  docker compose logs --tail=100 migrate app"
  exit 1
}

buoc_nap_du_lieu() {
  say "[5/5] Nạp dữ liệu ban đầu (chạy lại vẫn an toàn)..."
  if ! docker compose run --rm migrate npm run db:seed; then
    die "Nạp dữ liệu ban đầu thất bại. Xem lỗi phía trên, hoặc chạy: docker compose logs --tail=100 migrate app"
  fi
}

in_tom_tat() {
  say ""
  say "=== BẢN THỬ ĐÃ SẴN SÀNG ==="
  if [[ "$CHE_DO" == "codespaces" ]]; then
    say "Địa chỉ truy cập: ${DIA_CHI_TRUY_CAP}"
    say "  Trong Codespaces, cũng có thể mở tab Ports (Cổng), dòng cổng ${CONG}, rồi bấm địa chỉ chuyển tiếp."
    say "  Nếu đăng nhập báo lỗi 403: xem docs/THU_NGHIEM_CODESPACES.md, mục 9."
  else
    say "Địa chỉ truy cập: ${DIA_CHI_TRUY_CAP}"
  fi
  say "Tài khoản quản trị: ${ADMIN_USERNAME} (bắt buộc đổi mật khẩu ở lần đăng nhập đầu)."
  say "Tài khoản mẫu: chuyenvien (chuyên viên), lanhdao (lãnh đạo), và một tài khoản cho mỗi đơn vị"
  say "  (tên đăng nhập là mã đơn vị viết thường, ví dụ so_y_te). Danh sách đơn vị: mocks/units.json."
  if (( NEW_ENV )) && [[ -t 1 ]]; then
    say "Mật khẩu quản trị (CHỈ HIỆN MỘT LẦN, hãy ghi lại ngay): ${ADMIN_PW}"
    say "Mật khẩu tài khoản mẫu (dùng chung): ${DEMO_PW}"
  else
    say "Mật khẩu: xem trong .env (biến SEED_ADMIN_PASSWORD và SEED_DEMO_PASSWORD). Không chia sẻ tệp này."
  fi
  say ""
  say "Dừng ứng dụng, GIỮ dữ liệu:        docker compose down"
  say "Xóa sạch dữ liệu thử (không hoàn tác): docker compose down -v"
  say "Xem nhật ký:                         docker compose logs --tail=100 migrate app"
  say "Chỉ dùng dữ liệu mẫu. Không dùng .env của bản thử cho hệ thống thật."
}

main() {
  kiem_tra_bien_dau_vao
  say "=== Thử nghiệm hệ thống bằng Docker Compose ==="
  if command -v curl >/dev/null 2>&1; then
    CO_CURL=1
  fi
  buoc_kiem_tra_docker
  buoc_chuan_bi_env
  buoc_build_va_chay
  cho_ung_dung_san_sang
  buoc_nap_du_lieu
  in_tom_tat
}

if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  main "$@"
fi
