# Hướng dẫn triển khai và vận hành

Tài liệu này dành cho quản trị hạ tầng. Có hai cách triển khai:

- **Cách A (khuyến nghị): Docker Compose.** Gồm ba service: `db` (PostgreSQL 16), `migrate` (áp dụng migration rồi thoát) và `app` (máy chủ ứng dụng).
- **Cách B: không dùng Docker.** Chạy bằng Node.js 22 và PostgreSQL 16 trên máy chủ, quản lý bằng systemd.

Cả hai cách đều đặt máy chủ ứng dụng sau một **reverse proxy HTTPS** trên mạng nội bộ. Mục 4 mô tả reverse proxy.

> **Trạng thái kiểm chứng.** Các kết quả dưới đây đến từ **mô phỏng ngoài Docker** (không phải chạy container thật): `prisma generate` không cần `DATABASE_URL`; migrate, seed, ứng dụng và xuất Excel chạy bằng user thường không có quyền ghi vào cây mã; bố cục runtime khởi động đúng với `NODE_ENV=production`. **Đã chạy thật trong môi trường phát triển** (Docker 29, Compose v5, ngày 17/12/2026): build hai image từ `Dockerfile`, `docker compose up` (db, migrate, app), healthcheck, hiệu lực của `read_only`, `tmpfs` cho `/tmp`, `cap_drop`, `no-new-privileges`, user `node`, cổng chỉ publish trên `127.0.0.1`, và lệnh seed bằng `docker compose run`. **Chưa kiểm chứng:** trên máy chủ thật, HTTPS và reverse proxy thật, tường lửa, thử tải. Chi tiết ở mục 9. Trước khi đưa vào vận hành, phải chạy thử toàn bộ quy trình ở mục 2 trên một máy chủ giống môi trường thật.

## 1. Yêu cầu

| Thành phần | Cách A (Docker) | Cách B (không Docker) |
|---|---|---|
| Hệ điều hành | Linux có Docker Engine và Docker Compose v2 | Linux có systemd |
| Node.js | Không cần (nằm trong image `node:22-bookworm-slim`) | Node.js 22 trở lên |
| PostgreSQL | Không cần (container `postgres:16-alpine`) | PostgreSQL 16 |
| Mạng | Máy chủ cần tải image và gói npm lần đầu | Máy chủ cần tải gói npm lần đầu |
| Reverse proxy HTTPS | Bắt buộc | Bắt buộc |

Máy chủ cần đồng bộ giờ (NTP). Hạn nộp, thời điểm gửi và thời điểm duyệt đều dựa vào đồng hồ của máy chủ.

## 2. Cách A: triển khai bằng Docker Compose

> Muốn chạy thử trước khi triển khai thật (miễn phí, không cần máy chủ), xem [THU_NGHIEM_CODESPACES.md](THU_NGHIEM_CODESPACES.md). Bản thử dùng `scripts/thu-nghiem-docker.sh` và dữ liệu mẫu, không thay thế các bước dưới đây cho hệ thống thật.

### 2.1. Chuẩn bị tệp `.env`

Tệp `.env` nằm ở thư mục gốc dự án, cùng cấp với `docker-compose.yml`. Compose đọc tệp này để thay thế biến.

```bash
cp .env.example .env
chmod 600 .env
```

Điền các giá trị sau trong `.env`:

| Biến | Giá trị cho máy chủ thật |
|---|---|
| `NODE_ENV` | `production` |
| `POSTGRES_DB`, `POSTGRES_USER` | Tên CSDL và người dùng, ví dụ `bnc` |
| `POSTGRES_PASSWORD` | Mật khẩu mạnh, sinh ngẫu nhiên, **không** dùng giá trị mẫu `DOI_MAT_KHAU` |
| `APP_ORIGIN` | Địa chỉ HTTPS thật của trang web, ví dụ `https://bnc.example.gov.vn`. Triển khai thật dùng đúng một origin; danh sách nhiều origin chỉ dành cho bản thử Codespaces. |
| `TRUST_PROXY` | `1` nếu có đúng một reverse proxy phía trước |
| `COOKIE_SECURE` | `true` |
| `APP_BIND_ADDRESS` | `127.0.0.1` (mặc định), chỉ áp dụng cho Docker Compose: cổng publish chỉ nhận kết nối từ reverse proxy trên cùng máy. Nếu đổi sang IP nội bộ để proxy ở máy khác kết nối, **bắt buộc** chặn cổng bằng `DOCKER-USER` (mục 2.6). Không áp dụng khi chạy không dùng Docker |
| `APP_PORT` | `3000` (mặc định) |
| `SEED_ADMIN_USERNAME`, `SEED_ADMIN_PASSWORD` | Tài khoản quản trị đầu tiên (chỉ cần cho lần seed đầu) |
| `SEED_DEMO_DATA` | `false` |
| `SEED_DEMO_ALLOW_PRODUCTION` | `false` (không bao giờ đặt `true` trên hệ thống thật) |
| `SEED_DEMO_PASSWORD` | Để trống |

Lưu ý:

- Đặt `POSTGRES_PASSWORD` thật **trước** lần `docker compose up` đầu tiên. Ứng dụng không khởi động khi `NODE_ENV=production` mà `DATABASE_URL` còn chứa `DOI_MAT_KHAU`. PostgreSQL chỉ áp mật khẩu khi khởi tạo volume `db_data`, nên sửa `.env` sau đó không đổi mật khẩu trong CSDL. Xem mục 5.1 nếu gặp lỗi này.
- `POSTGRES_PASSWORD` nên chỉ gồm chữ, số, `-` và `_`. Compose ghép mật khẩu vào chuỗi kết nối `DATABASE_URL` mà không mã hóa URL, nên ký tự như `@ : / # ?` sẽ làm hỏng chuỗi kết nối.
- Với mật khẩu quản trị có ký tự `#`, đặt trong nháy đơn trong `.env`, ví dụ `SEED_ADMIN_PASSWORD='...'`.
- Không commit `.env` lên kho mã nguồn. Sao lưu `.env` ở nơi an toàn riêng, vì nó chứa bí mật.

Nếu thiếu biến bắt buộc, Compose dừng và báo rõ tên biến còn thiếu (ví dụ `thiếu biến POSTGRES_PASSWORD`).

### 2.2. Build và khởi động

```bash
docker compose up -d --build
```

Thứ tự khởi động:

1. `db` khởi động và được xác nhận sẵn sàng bằng `pg_isready`.
2. `migrate` build từ target `migrate`, chạy `npx prisma migrate deploy` và thoát. Nếu migrate lỗi, `app` không khởi động.
3. `app` build từ target `runtime`, khởi động `node dist/server/index.js` và chạy ở cổng 3000 của container, được publish ra `${APP_BIND_ADDRESS}:${APP_PORT}`.

Kiểm tra:

```bash
docker compose ps
docker compose logs migrate        # phải kết thúc bằng migration thành công
docker compose logs -f app         # thấy "API đang lắng nghe"
curl -fsS http://127.0.0.1:3000/api/healthz   # phải trả về {"status":"ok"}; 3000 là APP_PORT mặc định, đổi nếu đã đặt APP_PORT khác
```

`db` không publish cổng ra ngoài máy chủ. Chỉ các service trong mạng Compose kết nối được tới PostgreSQL.

### 2.3. Nạp dữ liệu ban đầu (seed) lần đầu

Chạy sau khi `migrate` đã thành công:

```bash
docker compose run --rm migrate npm run db:seed
```

Lệnh này đọc các biến `SEED_*` từ `.env` (service `migrate` đã nhận các biến này). Không cần đưa mật khẩu vào dòng lệnh.

Kết quả mong đợi trong log:

- Nếu chưa có quản trị viên: `Đã tạo tài khoản ADMIN "<tên>"` (kèm ghi chú bắt buộc đổi mật khẩu).
- Nếu đã có quản trị viên: `Đã có tài khoản ADMIN — bỏ qua bước tạo quản trị viên.`
- Nếu `SEED_DEMO_DATA` không bật: `SEED_DEMO_DATA không bật — bỏ qua dữ liệu mẫu.`

Seed có thể chạy lại mà không tạo trùng. Trên máy chủ thật, **không bật** `SEED_DEMO_DATA`. Khi `NODE_ENV=production`, seed từ chối `SEED_DEMO_DATA=true` trừ khi `SEED_DEMO_ALLOW_PRODUCTION=true`; cờ này chỉ dành cho bản trình diễn. Xem mục 6.

Sau khi seed xong, đăng nhập bằng tài khoản quản trị và đổi mật khẩu ngay theo yêu cầu của hệ thống.

### 2.4. Cập nhật phiên bản

```bash
git pull
docker compose up -d --build
```

Khi cập nhật, `migrate` tự chạy migration mới trước khi `app` khởi động lại. **Sao lưu CSDL trước khi cập nhật** (mục 7). Lệnh seed có thể chạy lại an toàn (mục 2.3) nếu bản cập nhật cần nạp lại danh mục.

### 2.5. Dừng và gỡ

- `docker compose stop`: dừng các container, giữ dữ liệu.
- `docker compose down`: gỡ container và mạng, **giữ** volume `db_data` (dữ liệu vẫn còn).
- `docker compose down -v`: gỡ cả volume `db_data`. **Xóa toàn bộ dữ liệu CSDL, không khôi phục được nếu không có bản sao lưu.** Chỉ chạy khi chắc chắn.

### 2.6. Tường lửa cho cổng ứng dụng khi dùng Docker (bắt buộc nếu proxy ở máy khác)

Mặc định `APP_BIND_ADDRESS=127.0.0.1` chỉ công bố cổng trên loopback, nên cổng ứng dụng thường không truy cập được từ mạng. Vẫn nên kiểm tra điều này từ một máy khác (bước kiểm tra bên dưới) thay vì chỉ tin vào cấu hình mặc định. Dùng bản Docker Engine còn được nhà cung cấp hỗ trợ.

Khi reverse proxy nằm **trên máy khác**, đặt `APP_BIND_ADDRESS` thành IP nội bộ của máy chủ ứng dụng và **bắt buộc** chỉ cho IP của reverse proxy kết nối tới cổng ứng dụng. Lý do:

- Truy cập thẳng vào cổng ứng dụng **bỏ qua HTTPS** của reverse proxy.
- Khi `TRUST_PROXY` ≥ 1, client truy cập thẳng có thể tự đặt header `X-Forwarded-For` để né giới hạn tần suất theo IP. Khóa theo tài khoản vẫn có hiệu lực.

**Lưu ý riêng cho Docker.** Cổng do Docker công bố được chuyển qua chuỗi `FORWARD` (DNAT), không đi qua chuỗi `INPUT` mà các ví dụ ufw và iptables ở mục 3.5.1 sử dụng. Vì vậy quy tắc trong mục 3.5.1 **không** chặn được cổng của container. Cần đặt quy tắc ở chuỗi `DOCKER-USER` (Docker đọc chuỗi này trước các quy tắc của chính nó) hoặc dùng tường lửa bên ngoài máy chủ.

Ví dụ dưới đây dựa trên hành vi đã biết của Docker, **chưa được chạy thử** trên máy chủ thật; quy tắc `DOCKER-USER` chưa được áp dụng trong môi trường phát triển. Ví dụ giả định Docker chạy với quyền root và cơ chế lọc iptables mặc định. Với cấu hình khác, chuỗi `DOCKER-USER` có thể không tồn tại hoặc không áp dụng, cần tự đối chiếu với tài liệu của Docker.

- `INTERNAL_IF` là giao diện **nhận** kết nối tới địa chỉ đặt trong `APP_BIND_ADDRESS` (mạng nội bộ), không phải giao diện hướng Internet. Quy tắc có `-i INTERNAL_IF` chỉ che đúng giao diện đó. Tìm tên giao diện bằng `ip -br addr` (giao diện đang mang IP của `APP_BIND_ADDRESS`).
- `IP_PROXY` là IP thật của reverse proxy.
- Giả định cổng trong container là 3000.

```bash
# Chèn DROP trước, rồi chèn ACCEPT lên đầu: thứ tự cuối cùng là ACCEPT rồi DROP
sudo iptables -I DOCKER-USER -i INTERNAL_IF -p tcp --dport 3000 -j DROP
sudo iptables -I DOCKER-USER -i INTERNAL_IF -p tcp --dport 3000 -s IP_PROXY -j ACCEPT
sudo iptables -L DOCKER-USER -n -v --line-numbers   # kiểm tra thứ tự và bộ đếm
```

Lưu ý về `--dport`: trong chuỗi `DOCKER-USER`, gói tin đã được đổi địa chỉ đích (DNAT) nên `--dport` là cổng của container, luôn là `3000` với cấu hình compose của dự án (`${APP_PORT:-3000}:3000`). **Giữ nguyên `3000` kể cả khi đã đổi `APP_PORT`.** Nếu muốn khớp theo cổng công bố trên máy chủ, dùng `-m conntrack --ctorigdstport <APP_PORT> --ctdir ORIGINAL` thay cho `--dport`. Điều này theo tài liệu của Docker về DNAT và chuỗi `DOCKER-USER`, và chưa được chạy thử trong môi trường này. Bước kiểm tra bằng `curl` từ máy khác (bên dưới) là cách xác nhận quy tắc có hiệu lực.

Nếu máy chủ có IPv6 và Docker công bố cổng qua IPv6, lặp lại với `ip6tables` và địa chỉ IPv6 của proxy.

**Quy tắc không tự lưu qua khởi động lại.** Hai lệnh `iptables -I DOCKER-USER …` chỉ tồn tại trong bộ nhớ. Khi máy khởi động lại, hoặc khi Docker khởi động lại và dựng lại các chuỗi của nó, quy tắc có thể mất. Khi đó cổng ứng dụng lại mở cho mạng nội bộ **mà không có dấu hiệu gì** trên ứng dụng. Người vận hành phải chọn một trong hai cách:

- Có cách khôi phục quy tắc sau khi khởi động, do người vận hành thiết kế và đã kiểm tra. Việc lưu và khôi phục quy tắc trên máy có Docker cần cẩn thận, vì Docker có thể dựng lại các chuỗi của nó khi khởi động. Tài liệu này không nêu công cụ cụ thể và chưa được thử.
- Hoặc dùng tường lửa bên ngoài máy chủ (thiết bị mạng hoặc tường lửa của hạ tầng) để chặn cổng công bố `APP_PORT` (mặc định 3000) trên IP của máy chủ, chỉ cho IP của reverse proxy kết nối. Đây là cổng công bố trên máy chủ, khác với cổng 3000 bên trong container (xem lưu ý `--dport` ở trên).

**Phải chạy lại bước kiểm tra bên dưới sau mỗi lần khởi động lại máy hoặc Docker.**

Kiểm tra **hai chiều**, cả hai dùng cổng công bố `APP_PORT` (mặc định 3000). Nếu đã đổi `APP_PORT`, thay `3000` trong lệnh `curl` bằng giá trị đó:

1. Từ **một máy không phải reverse proxy** trong mạng: phải hết thời gian chờ hoặc bị từ chối, không được trả về nội dung.

   ```bash
   curl -m 5 -v http://IP_MAY_CHU:3000/api/healthz
   ```

2. Từ **máy reverse proxy**: phải trả về `{"status":"ok"}`.

   ```bash
   curl -m 5 -v http://IP_MAY_CHU:3000/api/healthz
   ```

> **Chưa kiểm chứng.** Quy tắc DOCKER-USER trên chưa được chạy thử trên Docker thật, và chưa kiểm chứng việc quy tắc có còn sau khi khởi động lại. Kiểm tra bằng hai bước trên và bộ đếm của chuỗi trước khi dựa vào chúng.

## 3. Cách B: triển khai không dùng Docker

Các bước dưới đây giả định:

- Mã nguồn đặt tại `/opt/bnc`.
- Người chạy dịch vụ là `bnc` (tài khoản hệ thống, không đăng nhập được).
- CSDL PostgreSQL 16 chạy trên cùng máy chủ, chỉ lắng nghe `127.0.0.1`.

### 3.1. Chuẩn bị CSDL

```sql
CREATE USER bnc WITH PASSWORD 'MAT_KHAU_MANH';
CREATE DATABASE bnc OWNER bnc;
```

Giữ `listen_addresses = 'localhost'` trong `postgresql.conf` nếu ứng dụng và CSDL cùng máy.

### 3.2. Cài đặt và build

Chạy với quyền quản trị, rồi chuyển quyền sở hữu cho `bnc`:

```bash
useradd --system --home /opt/bnc --shell /usr/sbin/nologin bnc
cd /opt/bnc
# Đưa mã nguồn vào /opt/bnc (git clone hoặc sao chép), sau đó:
npm ci                 # cài đầy đủ, cần cho build và migrate
npm run build          # prisma generate, build giao diện và máy chủ
npm run db:migrate     # áp dụng migration (cần devDependencies: prisma CLI)
npm ci --omit=dev     # chỉ giữ phụ thuộc chạy thật
chown -R bnc:bnc /opt/bnc
```

Thứ tự này quan trọng: migration cần Prisma CLI là devDependency, nên phải chạy trước khi bỏ devDependencies.

### 3.3. Tệp cấu hình

Tạo `/etc/bnc/bnc.env` (quyền `root:root`, `600`). Mẫu lấy từ `.env.example`, với các giá trị máy chủ thật:

```
NODE_ENV=production
PORT=3000
DATABASE_URL="postgresql://bnc:MAT_KHAU_MANH@127.0.0.1:5432/bnc"
APP_ORIGIN="https://bnc.example.gov.vn"
TRUST_PROXY=1
COOKIE_SECURE=true
SESSION_IDLE_MINUTES=30
SESSION_ABSOLUTE_HOURS=8
LOGIN_MAX_FAILURES=5
LOGIN_LOCK_MINUTES=15
LOG_LEVEL=info
SEED_DEMO_DATA=false
SEED_DEMO_ALLOW_PRODUCTION=false
```

systemd đọc `EnvironmentFile` khi khởi động với quyền root, nên tệp `root:root` quyền `600` là đủ. Dịch vụ chạy bằng `bnc` không cần quyền đọc tệp này.

### 3.4. Nạp dữ liệu ban đầu

Tạo một tệp tạm chỉ root đọc, chứa biến seed. Không ghi mật khẩu vào dòng lệnh hay lịch sử shell:

```bash
sudo install -m 600 /dev/null /root/bnc-seed.env
sudo nano /root/bnc-seed.env   # hoặc trình soạn thảo khác
```

Trong tệp, ghi (thay bằng giá trị thật, mật khẩu đặt trong nháy đơn nếu có ký tự đặc biệt):

```
SEED_ADMIN_USERNAME=quantri
SEED_ADMIN_PASSWORD='MAT_KHAU_QUAN_TRI_THAT'
```

Chạy seed với biến của `/etc/bnc/bnc.env` và tệp tạm, rồi xóa tệp tạm:

```bash
sudo bash -c 'set -a; . /etc/bnc/bnc.env; . /root/bnc-seed.env; set +a; cd /opt/bnc && npm run db:seed'
sudo shred -u /root/bnc-seed.env
```

Kết quả và ý nghĩa giống mục 2.3. Sau khi seed xong, tệp tạm đã bị xóa; mật khẩu chỉ còn trong CSDL dưới dạng băm argon2id.

### 3.5. Dịch vụ systemd

Tệp `/etc/systemd/system/bnc.service`:

```ini
[Unit]
Description=Hệ thống báo cáo và tổng hợp số liệu nội chính
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
User=bnc
Group=bnc
WorkingDirectory=/opt/bnc
EnvironmentFile=/etc/bnc/bnc.env
ExecStart=/usr/bin/node dist/server/index.js
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

Điều chỉnh `ExecStart` theo đường dẫn Node.js thật (`command -v node`). Sau đó:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now bnc
systemctl status bnc
curl -fsS http://127.0.0.1:3000/api/healthz
```

Máy chủ phải có `dist/client` (sinh bởi `npm run build`) vì máy chủ phục vụ giao diện từ thư mục làm việc `/opt/bnc`.

### 3.5.1. Chặn cổng ứng dụng bằng tường lửa (bắt buộc khi không dùng Docker)

> **Cảnh báo.** Khi chạy bằng systemd, tiến trình Node lắng nghe trên **mọi giao diện mạng** của máy chủ, ở cổng `PORT` (mặc định 3000). Ứng dụng hiện **không có biến cấu hình địa chỉ lắng nghe**. Vì vậy **bắt buộc** chặn cổng này bằng tường lửa của máy chủ, chỉ cho reverse proxy kết nối (nếu proxy cùng máy thì chỉ cần loopback).

Lý do:

- Truy cập thẳng vào cổng 3000 **bỏ qua HTTPS** của reverse proxy, nên dữ liệu đi qua HTTP thường.
- Khi `TRUST_PROXY` ≥ 1, client truy cập thẳng có thể tự đặt header `X-Forwarded-For` để né giới hạn tần suất theo IP. Khóa theo tài khoản vẫn có hiệu lực.

Ví dụ với **ufw** (Ubuntu). Giữ quyền SSH trước khi bật tường lửa:

```bash
sudo ufw allow OpenSSH          # giữ truy cập SSH trước khi bật tường lửa
sudo ufw allow 443/tcp          # HTTPS cho người dùng
sudo ufw deny 3000/tcp          # chặn truy cập thẳng vào ứng dụng
sudo ufw enable
```

Nếu reverse proxy nằm trên máy khác, thêm quy tắc cho IP của proxy vào **đầu** danh sách. ufw áp dụng quy tắc theo thứ tự, nên `allow` thêm vào sau `deny` sẽ không có tác dụng. Thay `IP_PROXY` bằng địa chỉ thật:

```bash
sudo ufw insert 1 allow from IP_PROXY to any port 3000 proto tcp
sudo ufw status numbered   # kiểm tra thứ tự quy tắc
```

**IPv6.** Tiến trình Node cũng nghe trên IPv6 khi máy chủ có IPv6. ufw áp dụng quy tắc cho IPv6 chỉ khi `IPV6=yes` trong `/etc/default/ufw`. Kiểm tra giá trị này bằng `grep ^IPV6 /etc/default/ufw`. Nếu là `no`, đặt thành `yes` rồi chạy lại `sudo ufw reload` trước khi tin vào các quy tắc trên.

Ví dụ với **iptables** và **ip6tables** (quy tắc không tự lưu sau khi khởi động lại; cách lưu tùy bản phân phối). Quy tắc được đọc theo thứ tự: nếu đã có quy tắc `ACCEPT` tổng quát trước đó, các quy tắc này sẽ không có tác dụng.

**Lưu ý IPv4 và IPv6.** `iptables` chỉ áp dụng cho IPv4. Tiến trình Node cũng nghe trên IPv6 khi máy chủ có IPv6, nên nếu chỉ chạy lệnh `iptables` thì cổng 3000 vẫn truy cập được qua IPv6. Cần chạy cả `ip6tables`. Nếu máy chủ không có IPv6, khối `ip6tables` không gây hại và có thể bỏ qua.

Chặn IPv4 (luôn cần):

```bash
sudo iptables -A INPUT -i lo -p tcp --dport 3000 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 3000 -j DROP
```

Chặn IPv6 (luôn cần khi máy chủ có IPv6):

```bash
sudo ip6tables -A INPUT -i lo -p tcp --dport 3000 -j ACCEPT
sudo ip6tables -A INPUT -p tcp --dport 3000 -j DROP
```

**Chỉ khi reverse proxy nằm trên máy khác**, mới chạy hai lệnh sau. Dùng `-I INPUT 1` để chèn lên đầu danh sách, nên không phụ thuộc thứ tự với quy tắc `DROP`. Thay `IP_PROXY` và `IP_PROXY_IPV6` bằng địa chỉ thật của proxy. Nếu proxy chỉ có IPv4 thì bỏ dòng `ip6tables`:

```bash
sudo iptables -I INPUT 1 -p tcp --dport 3000 -s IP_PROXY -j ACCEPT
sudo ip6tables -I INPUT 1 -p tcp --dport 3000 -s IP_PROXY_IPV6 -j ACCEPT
```

Kiểm tra thứ tự quy tắc bằng `sudo iptables -L INPUT -n --line-numbers` và `sudo ip6tables -L INPUT -n --line-numbers`.

> **Chưa kiểm chứng.** Các ví dụ tường lửa trên **chưa được chạy thử** trong môi trường phát triển. Kiểm tra lại trên máy chủ thật trước khi dựa vào chúng.

Kiểm tra từ **một máy khác trong mạng** (không phải máy chủ ứng dụng). Kết quả phải là hết thời gian chờ hoặc bị từ chối, không được trả về nội dung:

```bash
curl -m 5 -v http://IP_MAY_CHU:3000/api/healthz
```

Nếu máy chủ có IPv6, thử thêm qua địa chỉ IPv6 (đặt trong dấu ngoặc vuông). Kết quả phải giống phép thử IPv4:

```bash
curl -m 5 -v "http://[IP_MAY_CHU_IPV6]:3000/api/healthz"
```

Và từ chính máy chủ, `curl -fsS http://127.0.0.1:3000/api/healthz` vẫn phải trả về `{"status":"ok"}`.

### 3.6. Cập nhật phiên bản (không Docker)

```bash
cd /opt/bnc
# Cập nhật mã nguồn
npm ci
npm run build
npm run db:migrate
npm ci --omit=dev
sudo systemctl restart bnc
```

Sao lưu CSDL trước khi chạy `db:migrate`.

## 4. Reverse proxy HTTPS

Ứng dụng không tự phục vụ HTTPS. Đặt một reverse proxy (ví dụ nginx) phía trước để:

- Kết thúc TLS, bắt buộc HTTPS.
- Chuyển tiếp yêu cầu tới `127.0.0.1:3000` (Cách B, systemd). Với Docker (Cách A), chuyển tiếp tới `127.0.0.1:APP_PORT` (mặc định 3000), vì đó là cổng công bố trên máy chủ.
- Thêm header `X-Forwarded-For` và `X-Forwarded-Proto`.

Ví dụ nginx (chỉ là khung, cần thay tên miền và đường dẫn chứng chỉ thật):

```nginx
server {
    listen 80;
    server_name bnc.example.gov.vn;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name bnc.example.gov.vn;

    ssl_certificate     /etc/ssl/bnc/fullchain.pem;
    ssl_certificate_key /etc/ssl/bnc/privkey.pem;

    client_max_body_size 1m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Cấu hình phải khớp với ứng dụng:

- `TRUST_PROXY=1`: máy chủ tin một lớp proxy, lấy IP client từ `X-Forwarded-For`. Nếu có nhiều lớp proxy, đặt đúng số lớp. Đặt sai có thể làm giới hạn đăng nhập theo IP không đúng. Compose và `.env.example` mặc định `1`. Chỉ đặt `0` khi client truy cập thẳng vào ứng dụng (không khuyến nghị); khi đó mọi người dùng sau cùng một proxy sẽ chung một IP với bộ đếm tần suất.
- `APP_ORIGIN` là đúng địa chỉ HTTPS người dùng gõ vào trình duyệt. Sai giá trị này khiến đăng nhập và các thao tác ghi bị chặn với lỗi CSRF. Khi đăng nhập bị 403 vì nguồn gốc, tìm dòng log `Từ chối yêu cầu: không qua kiểm tra nguồn gốc` (ví dụ `docker compose logs app | grep 'kiểm tra nguồn gốc'`) để biết ứng dụng nhận `Origin` nào.
- `COOKIE_SECURE=true`: cookie phiên chỉ gửi qua HTTPS.
- Với `NODE_ENV=production`, máy chủ gửi header HSTS. Chỉ bật khi HTTPS đã hoạt động ổn định.

Nếu reverse proxy nằm trên máy khác: với **Docker**, đặt `APP_BIND_ADDRESS` thành địa chỉ IP nội bộ của máy chủ ứng dụng, và **bắt buộc** chỉ cho IP của reverse proxy kết nối tới cổng ứng dụng. Lý do như mục 3.5.1: truy cập thẳng bỏ qua HTTPS; với `TRUST_PROXY` ≥ 1, client truy cập thẳng tự đặt được `X-Forwarded-For` để né giới hạn tần suất theo IP (khóa theo tài khoản vẫn có hiệu lực). Với Docker, quy tắc đặt bằng ufw hay iptables `INPUT` không chặn được cổng của container, nên dùng chuỗi `DOCKER-USER` theo mục 2.6. Với **Cách B (systemd)**, ứng dụng nghe trên mọi giao diện, nên dùng quy tắc tường lửa ở mục 3.5.1.

## 5. Kiểm tra sức khỏe và nhật ký

**Kiểm tra sức khỏe.** Endpoint `GET /api/healthz` trả về `{"status":"ok"}` mà không cần đăng nhập. Image Docker có sẵn HEALTHCHECK gọi endpoint này. Có thể đưa endpoint vào hệ thống giám sát.

**Nhật ký ứng dụng.** Máy chủ ghi nhật ký JSON (pino) ra đầu ra chuẩn. Mức độ chi tiết theo `LOG_LEVEL`. Nhật ký không ghi mật khẩu, token hay cookie.

- Docker: `docker compose logs -f app`
- systemd: `journalctl -u bnc -f`

**Nhật ký nghiệp vụ** (đăng nhập, thay đổi dữ liệu, gửi/duyệt báo cáo, xuất Excel) nằm trong CSDL, xem trong giao diện tại **Quản trị > Nhật ký hệ thống**.

**Dọn phiên hết hạn.** Máy chủ tự dọn phiên hết hạn mỗi giờ. Không cần tác vụ định kỳ riêng.

**Giới hạn tần suất mặc định** (mã nguồn `src/api/middleware/rate-limit.ts`): đăng nhập tối đa 20 lần thất bại mỗi IP trong 15 phút; các API khác tối đa 600 yêu cầu mỗi IP mỗi phút. Thân yêu cầu JSON tối đa 200 KB.

### 5.1. Xử lý sự cố thường gặp

**Ứng dụng không khởi động, log báo từ chối vì chuỗi kết nối còn `DOI_MAT_KHAU`.** Nghĩa là CSDL đã được khởi tạo khi `.env` còn giá trị giữ chỗ, hoặc `.env` chưa được sửa trước lần up đầu. Ứng dụng từ chối khởi động và không in chuỗi kết nối ra log.

- Nếu CSDL đã có dữ liệu thật, đổi mật khẩu vai trò trong PostgreSQL rồi sửa `.env`. Mở psql trong container và nhập mật khẩu mới bằng lệnh `\password` (không đưa mật khẩu vào dòng lệnh; thay `bnc` bằng `POSTGRES_USER` nếu khác):

  ```bash
  docker compose exec -it db psql -U bnc -d bnc
  ```

  Trong psql, gõ `\password bnc`, nhập mật khẩu mới hai lần, rồi gõ `\q`. Sau đó sửa `POSTGRES_PASSWORD` trong `.env` cho khớp và chạy `docker compose up -d` để ứng dụng nhận cấu hình mới.
- Nếu hệ thống mới, chưa có dữ liệu cần giữ, xóa volume rồi khởi tạo lại. **Lệnh `down -v` xóa toàn bộ dữ liệu trong CSDL**, chỉ dùng khi chắc chắn không có dữ liệu thật:

  ```bash
  docker compose down -v
  ```

  Sau đó sửa `.env`, chạy `docker compose up -d` và nạp seed lại theo mục 2.3.

**Trang web trả lỗi 500 và log có dòng mức error "Không phục vụ được index.html".** Thư mục giao diện đã dựng (`dist/client`) thiếu tệp `index.html` khi ứng dụng đang chạy. Dòng log mức error này **chỉ** xuất hiện khi tệp thật sự thiếu hoặc không đọc được. Việc người dùng đóng thẻ hay tải lại trang giữa chừng **không** sinh log mức error. Với Docker, dựng lại image rồi khởi động lại: `docker compose build app && docker compose up -d app`. Không dùng systemd, chạy `npm run build` rồi `sudo systemctl restart bnc`.

**Tài khoản bị từ chối đăng nhập dù nhập đúng mật khẩu.** Tài khoản có thể đang bị khóa tạm sau nhiều lần nhập sai. Nhật ký ghi lý do `LOCKED`. Chờ hết `LOGIN_LOCK_MINUTES` hoặc quản trị viên bấm **Mở khóa** trong **Quản trị > Tài khoản**.

Lý do `LOCKED` trong nhật ký không phải lúc nào cũng nghĩa là tài khoản đang bị khóa. Khi rất nhiều lần đăng nhập đúng của cùng một tài khoản tới cùng lúc, hoặc hai lần đúng cùng lúc khi tài khoản vừa nhập sai gần chạm ngưỡng, các lần dư bị từ chối tạm thời nhưng tài khoản **không** bị khóa. Trường hợp này: đăng nhập lại ngay. Muốn biết tình trạng thực tế, xem trạng thái hiện tại của tài khoản trong **Quản trị > Tài khoản**; nếu tài khoản không bị khóa thì không cần mở khóa.

## 6. Dữ liệu mẫu trên máy chủ thật

- **Không** đặt `SEED_DEMO_DATA=true` trên máy chủ thật. Chế độ này tạo tài khoản mẫu `chuyenvien`, `lanhdao` và một tài khoản cho mỗi đơn vị, dùng chung một mật khẩu, và các kỳ báo cáo cùng số liệu giả.
- Khi `NODE_ENV=production`, seed từ chối `SEED_DEMO_DATA=true` (thoát mã lỗi, không ghi gì) trừ khi đặt `SEED_DEMO_ALLOW_PRODUCTION=true`. Cờ này không được đặt trên hệ thống thật; nó chỉ tồn tại cho bản trình diễn có chủ ý.
- Nếu từng bật chế độ này trên một môi trường thử rồi chuyển dữ liệu sang máy chủ thật, cần vô hiệu hóa hoặc xóa các tài khoản mẫu, hoặc dựng lại CSDL sạch.
- Danh mục đơn vị, lĩnh vực, chỉ tiêu, biểu mẫu trong `mocks/` là dữ liệu mẫu. Ban Nội chính cần rà soát và điều chỉnh trong giao diện quản trị trước khi dùng chính thức.

## 7. Sao lưu và phục hồi

Hệ thống chỉ có một nguồn dữ liệu nghiệp vụ là PostgreSQL. Sao lưu CSDL là việc quan trọng nhất.

**Gợi ý lịch sao lưu** (tùy chỉnh theo quy định của đơn vị): sao lưu mỗi ngày, giữ tối thiểu 30 bản gần nhất, sao lưu thêm trước mỗi lần cập nhật phiên bản. Lưu bản sao ở ngoài máy chủ ứng dụng, mã hóa khi lưu trữ. Thử phục hồi định kỳ (ví dụ mỗi quý) trên một máy khác để chắc chắn bản sao dùng được.

### 7.1. Cách A (Docker)

Sao lưu (định dạng nén của `pg_dump`):

```bash
mkdir -p /var/backups/bnc
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > /var/backups/bnc/bnc_$(date +%F_%H%M).dump
```

Phục hồi (ghi đè dữ liệu hiện tại; dừng `app` trước để không ghi dữ liệu trong lúc phục hồi):

```bash
docker compose stop app
docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' < /var/backups/bnc/TEN_TEP.dump
docker compose up -d app
```

### 7.2. Cách B (không Docker)

```bash
pg_dump -h 127.0.0.1 -U bnc -d bnc -Fc -f /var/backups/bnc/bnc_$(date +%F_%H%M).dump
```

```bash
sudo systemctl stop bnc
pg_restore -h 127.0.0.1 -U bnc -d bnc --clean --if-exists --no-owner /var/backups/bnc/TEN_TEP.dump
sudo systemctl start bnc
```

Sau khi phục hồi, kiểm tra `GET /api/healthz` và đăng nhập thử bằng một tài khoản quản trị.

## 8. Danh sách kiểm tra bảo mật trước khi vận hành

- [ ] HTTPS hoạt động với chứng chỉ hợp lệ, HTTP chuyển hướng sang HTTPS.
- [ ] `NODE_ENV=production`, `COOKIE_SECURE=true`, `APP_ORIGIN` là địa chỉ HTTPS thật.
- [ ] `TRUST_PROXY` đúng số lớp reverse proxy.
- [ ] Mật khẩu quản trị đầu tiên đã được đổi khi đăng nhập lần đầu. Mật khẩu PostgreSQL mạnh, không dùng giá trị mẫu.
- [ ] `SEED_DEMO_DATA=false` và `SEED_DEMO_ALLOW_PRODUCTION=false`. Không có tài khoản mẫu còn hoạt động trên máy chủ thật.
- [ ] `POSTGRES_PASSWORD` đã thay khỏi giá trị mẫu. Compose chỉ kiểm tra biến không rỗng, không kiểm tra giá trị. Chạy `grep -n DOI_MAT_KHAU .env` và kết quả phải rỗng. Ứng dụng từ chối khởi động nếu chuỗi kết nối còn `DOI_MAT_KHAU` (xem mục 5.1).
- [ ] Chỉ chạy một bản máy chủ ứng dụng (bộ đếm tần suất lưu trong bộ nhớ, xem mục 10).
- [ ] Mật khẩu tạm của người dùng mới được giao trực tiếp, và người dùng đổi ngay ở lần đăng nhập đầu (mật khẩu tạm chưa có thời hạn).
- [ ] Cổng 5432 (PostgreSQL) không mở ra ngoài. Cổng ứng dụng: với Docker, cổng công bố `APP_PORT` (mặc định 3000) chỉ bind trên `APP_BIND_ADDRESS` (mặc định loopback). Nếu đã đổi `APP_BIND_ADDRESS` sang IP nội bộ vì reverse proxy ở máy khác, tường lửa `DOCKER-USER` phải chỉ cho IP của proxy kết nối (mục 2.6), và kiểm tra hai chiều bằng `APP_PORT`: máy không phải proxy không truy cập được, máy proxy truy cập được. Với systemd (Cách B), ứng dụng nghe trên mọi giao diện nên tường lửa phải chặn cổng 3000 với mọi nguồn trừ reverse proxy (mục 3.5.1), kiểm tra từ máy khác qua IPv4 và IPv6 nếu có. Kiểm tra lại sau mỗi lần khởi động lại máy hoặc Docker.
- [ ] Tệp `.env` hoặc `/etc/bnc/bnc.env` có quyền `600`, không nằm trong kho mã nguồn.
- [ ] Tường lửa chỉ mở cổng HTTPS (443) cho người dùng trong mạng nội bộ hoặc mạng truyền số liệu chuyên dùng.
- [ ] Đồng bộ giờ NTP đang hoạt động.
- [ ] Đã chạy `npm audit --omit=dev` và không còn lỗ hổng mức cao hoặc nghiêm trọng. Lặp lại khi cập nhật phụ thuộc.
- [ ] Đã thử đăng nhập sai để xác nhận khóa tài khoản hoạt động, rồi mở khóa.
- [ ] Đã thử sao lưu và phục hồi trên môi trường thử.
- [ ] Đã đọc mục Lưu ý trong [README.md](../README.md) và danh sách trạng thái kiểm toán trong [AUDIT.md](../AUDIT.md). Chỉ đưa vào vận hành khi AUDIT.md ghi `PASSED`.

## 9. Mục chưa được kiểm chứng

### 9.1. Đã kiểm chứng bằng mô phỏng (ngoài Docker, không phải container thật)

Leader đã chạy các mô phỏng sau trên bản mã hiện tại, bằng một user hệ điều hành thường, không có quyền ghi vào cây mã và không có tệp `.env`, với `NODE_ENV=production`:

1. `prisma generate` chạy được khi không có `DATABASE_URL`, như ở tầng build của Dockerfile.
2. `npx prisma migrate deploy` áp dụng đủ hai migration lên một CSDL trống. Bước migrate **không cần quyền ghi** vào thư mục mã, nên phù hợp với `USER node` ở tầng `migrate`.
3. `npm run db:seed` tạo tài khoản quản trị ban đầu, chạy bằng user thường.
4. Với `SEED_DEMO_DATA=true` và `NODE_ENV=production` nhưng thiếu `SEED_DEMO_ALLOW_PRODUCTION=true`, seed **từ chối**: in thông báo tiếng Việt, thoát mã 1, không ghi dữ liệu. Khi thêm `SEED_DEMO_ALLOW_PRODUCTION=true`, seed nạp dữ liệu mẫu thành công.
5. Ứng dụng (`node dist/server/index.js`) chạy bằng user thường, không có thư mục HOME ghi được, chỉ `/tmp` ghi được. Kiểm tra sức khỏe, đăng nhập và xuất Excel đều thành công. Log không có lỗi quyền ghi (`EACCES`/`EROFS`). Ứng dụng không cần ghi đĩa ngoài `/tmp`, nên phù hợp với `read_only: true` và `tmpfs: [/tmp]`.
6. `docker compose config` hợp lệ với các tùy chọn tăng cường mới.
7. Bố cục runtime `npm ci --omit=dev` cùng thư mục `dist/` khởi động được với `NODE_ENV=production`. Máy chủ trả đủ header bảo mật, và cookie phiên có `HttpOnly; Secure; SameSite=Strict`.

Các mô phỏng này giảm rủi ro của `USER node` và `read_only`, nhưng **chưa loại hẳn**: môi trường container thật có thể khác (ví dụ quyền sở hữu tệp, đường dẫn cache của công cụ).

### 9.2. Chưa kiểm chứng

- **Dựng image và chạy `docker compose` trên máy chủ thật.** Gói Docker đã được build và chạy thật trong môi trường phát triển (xem phần trạng thái ở đầu tài liệu). Mục 9.1 vẫn chỉ là mô phỏng ngoài Docker.
- **Hiệu lực của `cap_drop: [ALL]`, `no-new-privileges` và hệ tệp gốc chỉ đọc** đã được kiểm tra trong môi trường phát triển; trên máy chủ thật cần kiểm tra lại.
- **Lệnh seed trong container** (`docker compose run --rm migrate npm run db:seed`) đã chạy thật trong môi trường phát triển; trên máy chủ thật cần chạy lại.
- **Quyền của user `node` ở tầng `migrate`** trên máy chủ thật: đã chạy được trong container ở môi trường phát triển; cần kiểm tra lại trên máy chủ thật.
- **HTTPS và reverse proxy thật**, cookie `Secure` trên trình duyệt thật, HSTS.
- **Thử tải** và từ chối dịch vụ.
- **Các tùy chọn tăng cường Docker** (mục 9.3) chưa chạy thử trên máy chủ thật.
- **Quy tắc tường lửa chặn cổng ứng dụng** (3000 khi dùng systemd, `APP_PORT` khi dùng Docker; mục 3.5.1 và 2.6) **và việc reverse proxy thật che chắn cổng ứng dụng**. Các ví dụ ufw, iptables và ip6tables, kể cả phần IPv6, chưa chạy thử.
- **Quy tắc DOCKER-USER** (mục 2.6) để chặn cổng ứng dụng khi proxy ở máy khác: chưa được chạy thử trên Docker thật. Việc quy tắc còn hiệu lực sau khi khởi động lại máy hoặc Docker cũng chưa được kiểm chứng.
- **Cấu hình nginx và systemd** trong tài liệu này là khung, cần kiểm chứng trên máy chủ thật.

### 9.3. Tùy chọn tăng cường Docker (đã chạy thử trong môi trường phát triển)

Các tùy chọn sau đã được thêm vào `docker-compose.yml` và `Dockerfile` ở mức an toàn cao hơn. Đã chạy thật trong môi trường phát triển (17/12/2026), chưa chạy trên máy chủ thật. Nếu gây lỗi khi triển khai, gỡ từng tùy chọn như sau:

| Tùy chọn | Vị trí | Gỡ bằng cách |
|---|---|---|
| `read_only: true` và `tmpfs: [/tmp]` (service `app`) | `docker-compose.yml` | Xóa hai khối này. Rủi ro đã giảm nhờ mô phỏng 9.1 (ứng dụng chỉ cần ghi `/tmp`), nhưng chưa loại hẳn. Nếu ứng dụng cần ghi vào một thư mục khác, thêm `tmpfs` cho thư mục đó. |
| `cap_drop: [ALL]` (service `app` và `migrate`) | `docker-compose.yml` | Xóa khối `cap_drop`. Hiệu lực đã kiểm tra trong môi trường phát triển; cần kiểm tra lại trên máy chủ thật. |
| `security_opt: [no-new-privileges:true]` (service `app` và `migrate`) | `docker-compose.yml` | Xóa khối `security_opt`. |
| `USER node` ở tầng `migrate` | `Dockerfile` | Xóa dòng `USER node` (khi đó migrate chạy bằng root như trước). Mô phỏng 9.1 cho thấy migrate không cần quyền ghi vào mã, nên rủi ro đã giảm; chưa loại hẳn trong container thật. |

Nếu một tùy chọn gây lỗi, gỡ đúng tùy chọn đó, giữ các tùy chọn còn lại, rồi chạy lại `docker compose up -d --build`.

### 9.4. Khuyến nghị: ghim digest image nền

Image nền trong `Dockerfile` (`node:22-bookworm-slim`) và trong `docker-compose.yml` (`postgres:16-alpine`) **chưa được ghim digest**. Tài liệu chỉ khuyến nghị ghim, không tự điền giá trị. Cách làm trên máy có quyền truy cập registry:

```bash
docker pull node:22-bookworm-slim
docker inspect --format='{{index .RepoDigests 0}}' node:22-bookworm-slim
```

Sau khi kiểm tra digest theo quy trình của đơn vị, thay tham chiếu thành `node:22-bookworm-slim@sha256:...` (tương tự cho `postgres`). Ghi lại digest đã dùng trong sổ vận hành.

## 10. Hạn chế đã biết (liên quan vận hành)

Danh sách đầy đủ nằm trong [README.md](../README.md), mục "Hạn chế đã biết và lộ trình". Các điểm cần chú ý khi vận hành:

- **Ứng dụng nghe trên mọi giao diện mạng khi chạy không dùng Docker** (mục 3.5.1). Ứng dụng chưa có biến cấu hình địa chỉ lắng nghe, nên tường lửa là lớp bắt buộc.
- **Chỉ chạy một bản máy chủ ứng dụng.** Bộ đếm tần suất lưu trong bộ nhớ tiến trình, mất khi khởi động lại và không dùng chung giữa các bản. Không tăng số bản `app` (`replicas`) khi chưa có kế hoạch thay bộ đếm.
- **Mật khẩu tạm không có thời hạn.** Giao trực tiếp cho người dùng và yêu cầu đổi ngay.
- **Nhật ký đăng nhập thất bại có thể lưu chuỗi gõ nhầm** vào ô tên đăng nhập, nếu chuỗi đó có dạng tên đăng nhập. Chỉ quản trị viên xem được. Nhắc người dùng không gõ mật khẩu vào ô tên đăng nhập.
- **Khóa tài khoản có thể bị lợi dụng** để khóa tạm tài khoản khác trong `LOGIN_LOCK_MINUTES` phút. Ngưỡng áp dụng cả với các lần thử đến đồng thời: mỗi chu kỳ chỉ xét tối đa `LOGIN_MAX_FAILURES` lần.
- **Đăng nhập đúng đồng thời có thể bị từ chối tạm thời** (quyết định 31): các lần dư không khóa tài khoản và đăng nhập lại ngay được. Nhật ký ghi lý do `LOCKED` cho các lần này, nên đừng coi mọi `LOCKED` là tài khoản đang khóa; xem trạng thái tài khoản để biết. Theo dõi nhật ký đăng nhập thất bại trong **Quản trị > Nhật ký hệ thống** khi có dấu hiệu bất thường.
- **Khối `overrides` trong `package.json`** (`effect`, `minimatch`): chạy lại `npm audit` sau mỗi lần nâng phiên bản phụ thuộc và gỡ khi thư viện gốc đã vá.
- **Trạng thái kiểm toán** hiện hành xem trong [AUDIT.md](../AUDIT.md). Chỉ đưa vào vận hành khi AUDIT.md ghi `PASSED`.
