# VAM Group Website V2.1 — Complete System (Next.js 15 + MySQL + Docker)

Hệ thống website giới thiệu, tư vấn AI, tiếp nhận & chia lượt lead (round-robin), Podcast, Affiliate tracking, hồ sơ chuyên môn, LMS (M2), Marketplace chuyên gia (M3) và Admin Console cho **VAM Group**, xây dựng đúng theo tài liệu bàn giao `VAM_WebV2_Master_Handover`.

## Cấu hình MySQL (khớp với server hiện tại)

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=vamgroup_vam
DB_USER=vamgroup_tu
DB_PASS=<your-mysql-password>
```

> Trong `docker-compose.yml`, container `web` kết nối qua `DB_HOST=mysql` nội bộ. Khi deploy trực tiếp lên VPS/server dùng MySQL sẵn có, chỉ cần giữ `DB_HOST=localhost` trong `.env`.

## Chạy nhanh bằng Docker Compose (Development)

```bash
cd VAM-website
cp .env.example .env
docker compose up -d --build
```

Container `web` sẽ tự động:
1. Chờ MySQL (`vamgroup_vam`) sẵn sàng.
2. Đẩy schema Drizzle (`drizzle-kit push --force`).
3. Chạy seed idempotent (`src/db/seed.ts`) tạo dữ liệu V2 tiếng Việt.
4. Khởi động Next.js production server tại **http://localhost:3000**.

## Deploy trực tiếp lên server MySQL hiện có (`localhost`)

```bash
npm ci
cp .env.example .env
# Đảm bảo DB_HOST=localhost, DB_NAME=vamgroup_vam, DB_USER=vamgroup_tu, DB_PASS=<your-mysql-password>
npm run db:push
npm run db:seed
npm run build
npm start
```

## Tài khoản Demo (Mật khẩu chung: `Vam@2026`)

| Vai trò | Email |
|---|---|
| Admin / Operations / Reviewer / Publisher | `admin@vamgroup.vn` |
| Tư vấn viên nội bộ 1 (Pool Round-Robin) | `consultant1@vamgroup.vn` |
| Tư vấn viên nội bộ 2 (Pool Round-Robin) | `consultant2@vamgroup.vn` |
| Giảng viên (M2) | `instructor@vamgroup.vn` |
| Chuyên gia độc lập (M3) | `expert@vamgroup.vn` |
| Học viên / Khách hàng demo | `learner@vamgroup.vn` |

## Các nhóm Route đã triển khai

- **Public Web V2 (P01–P30)**: `/`, `/giai-phap`, `/giai-phap/[slug]`, `/chuong-trinh`, `/chuong-trinh/[slug]`, `/doanh-nghiep`, `/nha-truong`, `/du-an`, `/du-an/[slug]`, `/ve-vam`, `/chuyen-gia` (Tuấn Lê, Ms Thy, Will Nguyen), `/thu-vien`, `/blogs`, `/blogs/[slug]`, `/podcast`, `/podcast/[slug]`, `/lien-he`, `/quyen-rieng-tu`. (`/kien-thuc` 301 redirect → `/blogs`).
- **Auth & Portal (N01–N10)**: `/dang-nhap`, `/dang-ky`, `/quen-mat-khau`, `/portal`, `/portal/yeu-cau`, `/dang-ky-giang-day`, `/dang-ky-chuyen-gia`, `/portal/ho-so`, `/portal/consultant`.
- **Learning / LMS (M2)**: `/khoa-hoc`, `/khoa-hoc/[slug]`, `/portal/hoc-vien`, `/hoc/[courseSlug]/[lessonSlug]`, `/portal/giang-vien`.
- **Expert Marketplace (M3)**: `/tu-van/chuyen-gia`, `/tu-van/chuyen-gia/[slug]`, `/tu-van/dat-lich`, `/portal/lich-hen`, `/portal/chuyen-gia`.
- **Admin Console (A01–A14)**: `/admin`, `/admin/leads`, `/admin/consultants`, `/admin/knowledge`, `/admin/podcast`, `/admin/partners`, `/admin/conversions`, `/admin/applications`, `/admin/users`, `/admin/audit`, `/admin/learning`, `/admin/bookings`.
- **Affiliate Redirect**: `/go/vam-partner-demo` (302 redirect tới target allowlisted + opaque `click_id` cookie).
- **API v1**: Toàn bộ endpoints tại `/api/v1/...` tuân thủ hợp đồng `API_Contracts_v2.json`.
