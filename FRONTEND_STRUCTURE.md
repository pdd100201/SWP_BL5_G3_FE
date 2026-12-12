# Cấu trúc frontend Dami

Frontend sử dụng React và Vite. Mã nguồn được tổ chức theo tính năng trong `src/features/`. Route, thành phần giao diện và dịch vụ dùng chung có thư mục riêng.

> Cập nhật ngày 12/12/2026: xem [bảng ánh xạ và ranh giới feature](docs/feature-based-architecture.md).

## Cây thư mục

```text
SWP_BL5_G3_FE/
├── src/
│   ├── main.jsx              # Khởi động React
│   ├── app/                  # App, router, providers, layouts, styles
│   ├── assets/               # Tài nguyên được import trong mã nguồn
│   ├── features/             # Màn hình và logic theo nghiệp vụ
│   └── shared/
│       ├── api/              # HTTP client và request có CSRF
│       ├── hooks/            # API data và phiên browser
│       ├── ui/               # UI chung
│       └── lib/              # Helper dùng chung
├── public/                   # Tài nguyên tĩnh có URL cố định
├── docs/                     # Tài liệu, use case và sơ đồ
├── .specify/                 # Đặc tả tính năng và quy tắc kiến trúc
├── index.html                # Tài liệu HTML gốc của Vite
├── vite.config.js            # Cấu hình Vite và proxy API
├── package.json              # Dependencies và các lệnh kiểm tra
└── FRONTEND_STRUCTURE.md
```

## Các feature

| Nhóm | Thư mục | Nội dung |
|---|---|---|
| Tài khoản và giao diện cá nhân | `home`, `dashboard`, `authentication`, `account`, `learning-settings`, `language-settings` | Trang giới thiệu, trang học, đăng nhập, đăng ký, hồ sơ và tùy chọn |
| Nền tảng tiếng Hàn | `hangul`, `pronunciation`, `grammar` | Danh mục chữ, luyện viết, nhận diện, luyện âm và tra cứu ngữ pháp |
| Bài luyện và kiểm tra | `reading`, `topik`, `shadowing`, `learning-progress` | Bài đọc hiểu, giao diện làm bài TOPIK, chọn đề và luyện video |
| Không gian học | `study-collections`, `journal`, `collectibles`, `achievements` | Góc học, nhật ký, bưu thiếp, sticker, khu vườn và thành tích |
| Lớp học | `classroom` | Thi đấu nhóm, chia sẻ bài kiểm tra và theo dõi danh sách lớp |
| Tài nguyên và cộng đồng | `resources`, `tutors` | Tra cứu tài nguyên, podcast, sách, bài viết và gia sư |
| Quản lý học liệu | `content-management`, `content-review`, `administration` | Danh mục, biên soạn và duyệt demo, phân quyền học liệu |

Feature dùng `pages/`, `components/`, `api/`, `hooks/` theo nhu cầu, với public entry `index.js` và `index.jsx`. Test nằm cạnh logic được kiểm tra.

## Cách các phần kết nối

1. [main.jsx](src/main.jsx) khởi động React, nạp CSS toàn cục và render [App.jsx](src/app/App.jsx).
2. [AppRoutes.jsx](src/app/router/AppRoutes.jsx) đọc URL dạng `#/learn/topik`, chọn màn hình và áp dụng điều kiện truy cập. [Shell.jsx](src/app/layouts/Shell.jsx) cung cấp menu và bố cục dùng chung cho các màn hình sử dụng shell.
3. Feature gọi backend trực tiếp qua [apiClient.js](src/shared/api/apiClient.js) hoặc thông qua API riêng của feature. Khi chạy dev, [vite.config.js](vite.config.js) chuyển tiếp `/api` tới `http://127.0.0.1:8080` theo mặc định. Có thể đổi đích proxy bằng `API_PROXY_TARGET`.
4. [session.js](src/shared/hooks/useDemoSession.js) lưu trạng thái demo theo phiên trình duyệt. Một số tùy chọn cá nhân được lưu trong `localStorage` qua [useSettings.js](src/features/learning-settings/hooks/useSettings.js).

## Lệnh thường dùng

Chạy trong thư mục `SWP_BL5_G3_FE`.

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Khởi động frontend để phát triển |
| `npm run build` | Tạo bản build trong `dist/` |
| `npm run lint` | Kiểm tra mã nguồn bằng Oxlint |
| `npm test` | Chạy bộ test với Node.js |

Tham khảo [đặc tả nền tảng frontend](.specify/specs/001-frontend-foundation/spec.md) và [quy tắc kiến trúc](.specify/memory/constitution.md).
