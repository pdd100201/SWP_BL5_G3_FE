# Kiến trúc frontend theo feature

Ngày áp dụng: 12/12/2026. Nguồn thiết kế: tài liệu người dùng cung cấp
`feature-based-architecture.md`; phạm vi lần này là tổ chức mã nguồn hiện có.

Giữ nguyên URL, API contract, database schema, storage key và hành vi nghiệp vụ.
Không thêm TypeScript, TanStack Query, React Hook Form, MSW, dependency hay feature trống.
Các ví dụ trong tài liệu thiết kế là cấu trúc mục tiêu; không coi chúng là chức năng đã có.

## Cấu trúc thực tế

`main.jsx → app/App.jsx → app/router/AppRoutes.jsx`.
App lắp ghép provider nguồn dữ liệu và layout; feature sở hữu UI/logic của nghiệp vụ;
shared cung cấp HTTP, UI, hook phiên, helper điều hướng dùng chung.

| Trước | Sau |
|---|---|
| src/App.jsx, routes, index.css | app/App.jsx, app/router, app/styles/globals.css |
| shared/components/Shell.jsx | app/layouts/Shell.jsx |
| shared/components/UI.jsx, ApiStatus.jsx | shared/ui |
| shared/services | shared/api, shared/hooks; quyền demo sang administration |
| features/auth, admin | features/authentication, administration |
| features/home/HomePage | features/dashboard/pages/HomePage.jsx |
| features/home/Account + healthApi | features/account/pages + api |
| features/settings | features/learning-settings |
| ngôn ngữ trong LandingPage | features/language-settings/hooks/useLandingLanguage.js |
| features/learning/Learn.jsx | reading/components/ReadingExercise; topik/components/TopikAttempt; app/router/LearningPage lắp ghép |
| features/learning/modules.js | shared/lib/learningModules.js; câu hỏi TOPIK sang topik/topikQuestions.js |
| features/learning/learningState.js | topik/topikState.js và content-review/reviewState.js |
| Progress trong router | features/learning-progress/pages/ProgressPage.jsx |
| features/study-room | features/study-collections |
| features/library, books, podcast, blog | features/resources/search, books, podcasts, blog |
| features/content-catalog | features/content-management; useCatalogApi sang app/providers |
| features/workspace | features/content-review |
| journal/journalCollectibles.js | features/collectibles/journalCollectibles.js |
| screens hoặc trang đặt trực tiếp trong feature | pages; CSS riêng nằm cạnh trang |

Hangul có catalog/writing/recognition. Giữ home cho landing page và classroom hiện có
vì không xóa chức năng ngoài danh sách 68 UC. Journal giữ màn lắp ghép các tab; logic xác định
vật phẩm đã chuyển sang collectibles. Cá nhân hóa dashboard vẫn dùng cài đặt browser hiện có.

## Public exports

- `index.js`: logic, dữ liệu mẫu, API và hook không chứa JSX/CSS.
- `index.jsx`: component/trang React.
- Consumer ngoài feature dùng public entry; bên trong feature import tương đối trực tiếp.
- Không để shared phụ thuộc app hoặc features. Không có import cycle.
- App provider dùng API của authentication/content-management và dữ liệu resources/tutors;
  các feature này không phụ thuộc ngược app provider.

Ví dụ: `import { Topik } from '../topik/index.jsx'` và
`import { finishTopik } from './topikState.js'` bên trong topik.
Tách entry UI khỏi logic để Node test không cần thêm loader JSX.

## Vòng đời dữ liệu và giới hạn

Giữ nguyên cài đặt localStorage, tiến độ/sessionStorage, nháp gia sư,
chế độ dữ liệu mẫu và chế độ API. Content-review vẫn chỉ là demo theo điều kiện dev cũ;
khác biệt Expert/Manager của checkout được ghi rõ ở use-case-decisions.md.
Không coi UC-41/45 hoặc UC-58–64 là UI đã được bổ sung; không tự thêm UC-50–53 còn thiếu.

## Kiểm tra

`npm test`, `npm run lint`, `npm run build`.
`src/architecture.test.js` kiểm tra import tồn tại, public entry,
shared độc lập và không có import cycle; các test nghiệp vụ cũ được chuyển cùng logic.

## Bản base đưa lên GitHub

Đã tích hợp upstream `6e48de4` vào các đường dẫn feature mới, gồm đổi mật khẩu,
quản trị tài khoản và quyền danh mục Manager/Admin. Demo hiện dùng Manager gửi/duyệt;
không còn vai trò Expert trong frontend. Các ghi chú về checkout cũ phía trên là lịch sử refactor.
Giữ test nghiệp vụ, bỏ theo dõi build/cache/dependency và xóa scaffold không sử dụng.
Xem README để chạy ứng dụng và tìm code theo nghiệp vụ.
