# Dami Korean — Frontend

Frontend React 19/JavaScript/Vite theo feature-based. Giữ CSS thuần, fetch,
hash router và storage hiện có; không thêm TypeScript hoặc thư viện state/form.

## Chạy và kiểm tra

Yêu cầu Node.js tương thích Vite 8 và npm. Chạy trong thư mục repo:

```powershell
npm ci
npm run dev
npm test
npm run lint
npm run build
```

API được bật mặc định. Vite proxy `/api` tới `http://127.0.0.1:8080`;
đổi đích bằng `API_PROXY_TARGET`. Đặt `VITE_LEARNING_CATALOG_API=false` khi cần
luồng demo trong Vite dev. Demo không cấp quyền production; backend kiểm tra quyền thật.
Khi triển khai, phục vụ FE và API qua cùng origin để dùng cookie session/CSRF.

## Tìm code theo chức năng

```text
src/
├── main.jsx
├── app/
│   ├── App.jsx
│   ├── router/AppRoutes.jsx  # Định tuyến và chọn màn hình
│   ├── providers/           # Lắp ghép nguồn dữ liệu API/demo
│   ├── layouts/             # Shell và điều hướng chung
│   └── styles/globals.css
├── features/
│   ├── authentication/      # Đăng nhập/đăng ký
│   ├── account/             # Hồ sơ và đổi mật khẩu
│   ├── administration/      # Quản trị tài khoản, vai trò demo
│   ├── dashboard/
│   ├── home/                # Landing page
│   ├── learning-settings/
│   ├── language-settings/
│   ├── hangul/              # Catalog, writing, recognition
│   ├── reading/
│   ├── grammar/
│   ├── pronunciation/
│   ├── study-collections/
│   ├── topik/
│   ├── shadowing/
│   ├── learning-progress/
│   ├── achievements/
│   ├── collectibles/
│   ├── journal/
│   ├── resources/           # Search, books, podcasts, blog
│   ├── tutors/
│   ├── content-management/
│   ├── content-review/      # Review demo trong phiên browser
│   └── classroom/           # Chức năng lớp học hiện có
└── shared/                  # api, ui, hooks, lib
```

Feature sở hữu `pages`, `components`, `api`, `hooks` và logic/test theo nhu cầu.
Consumer ngoài feature dùng `index.js` cho logic/API, `index.jsx` cho UI.
Shared không phụ thuộc app/features. `architecture.test.js` kiểm tra import,
public entry và phụ thuộc vòng.

## Phạm vi base hiện tại

- Tích hợp upstream `6e48de4`: đổi mật khẩu, trang quản trị tài khoản,
  điều hướng Manager/Admin, quyền danh mục theo vai trò và Manager gửi/duyệt demo.
- Giữ các màn local hiện có, lựa chọn dữ liệu mẫu/máy chủ, tiến độ browser,
  nháp gia sư, cài đặt, ngôn ngữ, vật phẩm và classroom.
- Tách Reading, lượt thi TOPIK, Progress và logic review/vật phẩm khỏi nhóm code gom cũ.
- Xóa scaffold `.gitkeep`, asset Vite/React và màn/sample không còn được router dùng.
  `node_modules/`, cache và `dist/` được ignore, không lưu trong Git.
- Giữ test nghiệp vụ và cập nhật test vai trò theo upstream; không bỏ test để build qua.

Luồng demo hoặc storage browser không tương đương dữ liệu lưu lâu dài trên server.
Danh sách 68 use case là phạm vi tham chiếu; không khẳng định tất cả UI/API đã hoàn tất.
Kiểm tra trực quan/end-to-end chưa thực hiện được trong phiên refactor trước.

Chi tiết: [cấu trúc frontend](FRONTEND_STRUCTURE.md),
[kiến trúc và ánh xạ thư mục](docs/feature-based-architecture.md),
[quyết định nghiệp vụ](docs/use-case-decisions.md).
