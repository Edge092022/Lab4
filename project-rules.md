# PROJECT RULES — Lab 4: Multi-Route SPA, Context Form Engine & Full-Stack React 19

> Môn: UIT S3T — Lab 4 (MSc. Tran Vinh Khiem).
> File này + `TASK_DECOMPOSITION.md` là **toàn bộ context** cho AI agent (Claude Code / chat mới).
> AI agent: đọc hết file này TRƯỚC khi viết bất kỳ dòng code nào. Không cần file slide gốc.

---

## 0. Triết lý của lab (bắt buộc hiểu)

- _"Generate with AI. Verify with Engineering."_ — AI được dùng, nhưng **người** quyết định kiến trúc, đọc, kiểm chứng và commit.
- Brainstorm luồng làm việc, giải thuật, **xác định scale trước** → rồi mới chọn công nghệ → rồi mới code. Code là phần phụ.
- Công nghệ phải **vừa với scale**: không quá lớn (không Redux, không Next.js, không TanStack Query, không UI kit), không quá nhỏ.
- **Full-Stack Verification Contract:**
  1. Contract-first API design (định nghĩa interface trước khi code).
  2. Validation **parity**: client và server validate cùng một luật.
  3. Zero unhandled promise rejection, zero effect loop.
  4. State update xác định (deterministic) trong **một** render pass.

## 1. Luật chấm điểm (vi phạm = 0 điểm)

| Luật                                               | Hệ quả    |
| -------------------------------------------------- | --------- |
| Git commit **< 10 lần**                            | 0 điểm    |
| Giao AI làm từ A–Z rồi tạo WBS sau                 | 0 điểm    |
| Làm theo logic AI hoàn toàn / copy y xì người khác | 0 điểm    |
| Không dùng React 19                                | Không đạt |
| Thiếu 1 trong 3 file bắt buộc                      | Không đạt |

**3 file bắt buộc ở root repo (đúng tên):**

- `project-rules.md` (file này)
- `TASK_DECOMPOSITION.md`
- `AI_FAILURE_AUDIT.md` (chiếm **15%** điểm lab)
- kèm `.env.example` (template biến môi trường, không chứa secret)

## 2. Quy tắc cho AI agent

1. **Làm từng task một** theo thứ tự trong `TASK_DECOMPOSITION.md`. AI được tạo folder/file, cài package, chạy test, chạy seed. Xong một task → chạy test → **DỪNG**, báo lại: file đã đổi, kết quả test, lệnh `git add` cần chạy và commit message đúng theo bảng WBS. **AI KHÔNG chạy `git commit` / `git push`** — người dùng review diff rồi tự commit. Không thêm `Co-Authored-By` hay ghi công AI.
2. Không làm trước task tiếp theo, không gộp nhiều task vào một lần.
3. Mỗi task đi theo **vòng lặp 4 bước Contract-First**:
   1. **Contract** — nêu interface/props/API shape.
   2. **Fail test** — viết test chạy ĐỎ trước.
   3. **Implement** — code tối thiểu cho test XANH.
   4. **Refactor** — dọn code, test vẫn xanh.
4. Khi người dùng sửa code AI sinh sai (API ảo, loop, cú pháp cũ...), **ghi ngay** một mục vào `AI_FAILURE_AUDIT.md` theo template.
5. Nếu slide/contract mâu thuẫn hoặc thiếu → hỏi người dùng, không tự đoán.
6. Hết mỗi homework: in `git log --oneline` và tóm tắt 3–4 dòng vì sao chọn state (local / context / URL / server) để người dùng bảo vệ.

## 3. Tech stack (đã chốt theo scale)

**Scale:** 1 người dùng, chạy local, vài chục bản ghi mock, 3 kênh forum. → Không cần DB thật cho phần exercise.
Homework cần lưu lâu (appeal, profile, swipe) → thêm **MongoDB local + Mongoose 8**. Forum của exercise vẫn giữ in-memory.

| Tầng                  | Chọn                                                                                                          | Lý do                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Build                 | Vite                                                                                                          | Nhẹ, HMR nhanh                                                      |
| UI                    | **React 19** + JSX                                                                                            | Yêu cầu bắt buộc                                                    |
| Routing               | **React Router v7** (package `react-router`)                                                                  | Yêu cầu; import từ `'react-router'`, KHÔNG `react-router-dom` v5/v6 |
| State                 | `useState` + `createContext` / `useContext`                                                                   | Đủ cho scale; không Redux                                           |
| Style                 | CSS thuần (CSS Grid + `@media`)                                                                               | Không UI library                                                    |
| Test FE               | Vitest + @testing-library/react + jsdom                                                                       | Tích hợp Vite                                                       |
| Backend               | Node ≥ 20 + Express + `cors`                                                                                  | Theo contract slide                                                 |
| Lưu trữ BE (exercise) | **In-memory** (object `db` theo forum)                                                                        | Đủ cho forum 3 kênh                                                 |
| Lưu trữ BE (homework) | **MongoDB local + Mongoose 8** (`process.env.MONGODB_URI`)                                                    | Appeal, profile, swipe cần lưu lâu                                  |
| Test BE               | Vitest (hoặc `node:test`) + supertest; test Mongo dùng DB riêng `MONGODB_URI_TEST` (xoá dữ liệu sau mỗi test) | Không đụng dữ liệu dev                                              |
| Ảnh gallery           | WebP ≤ 100KB trong `client/public/photos/` (thiếu ảnh → script `sharp` tạo placeholder)                       | Lighthouse 100                                                      |
| ID                    | `crypto.randomUUID()`                                                                                         | Theo contract                                                       |

**Cấu trúc repo:**

```
repo-root/
├── project-rules.md
├── TASK_DECOMPOSITION.md
├── AI_FAILURE_AUDIT.md
├── .env.example       # dùng chung client + server; .env thật cũng đặt ở root
├── .gitignore
├── client/            # Vite + React 19
│   ├── index.html
│   ├── vite.config.js # proxy /api → VITE_API_TARGET, cấu hình Vitest (jsdom)
│   └── src/
│       ├── main.jsx
│       ├── App.jsx         # <Routes> + RootLayout (nav gốc)
│       ├── NotFound.jsx    # 404 role="alert", dùng cho route * và id sai
│       ├── navLinkClass.js # ({ isActive }) => 'active-link'
│       ├── setupTests.js
│       ├── data/people.js
│       ├── people/   PeopleLayout.jsx, PersonDetail.jsx, Skeleton.jsx
│       ├── form/     FormContext.js, SimpleForm.jsx, InputField.jsx, ShowData.jsx, validate.js
│       ├── forum/    useForumMessages.js, ForumPage.jsx
│       ├── tribunal/ dossiers.js, DossierLayout.jsx, DossierView.jsx, matrix.js, AppealForm.jsx, useAppealSlaTimer.js
│       ├── gallery/  photos.js, GalleryPage.jsx, Lightbox.jsx
│       └── swipe/    SwipeDeck.jsx, score.js
├── docs/             # contracts.md, verification.md, defense-notes.md, prompts/
└── server/
    ├── app.js        # createApp(): express + cors + routes + error middleware, KHÔNG listen (để supertest dùng)
    ├── server.js     # entry: mongoose.connect(MONGODB_URI) rồi createApp().listen(PORT)
    ├── db.js         # in-memory cho forum
    ├── validate.js   # cùng luật với client (parity) — cả validateAppeal
    ├── models/       # Appeal.js, Profile.js, Swipe.js (Mongoose 8)
    ├── routes/       # appeals.js, swipe.js, time.js
    └── seed.js       # npm run seed → 10 profile mẫu
```

**`.env.example`** (không chứa secret thật):

```
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
VITE_API_TARGET=http://localhost:3001
MONGODB_URI=mongodb://localhost:27017/lab4
MONGODB_URI_TEST=mongodb://localhost:27017/lab4_test
```

## 4. Coding standards

### React

- **Cấm** `<Switch>`, `<Redirect>`, `exact`, `component={...}`, `activeClassName` (React Router v5).
- Dùng `<Routes>`, `<Route element={<X />}>`, `<Outlet />`, `useParams`, `NavLink className={({ isActive }) => ...}`.
- **Cấm** `Component.defaultProps` → dùng default parameter `function C({ x = 1 })`.
- **Cấm** dùng `useEffect` để validate form hoặc đồng bộ state cha–con. Validation là **derived state** tính đồng bộ trong render (`const errors = validateForm(values)`, hoặc `useMemo` nếu tốn kém).
- `useEffect` chỉ dùng cho side effect thật (fetch, subscription, DOM API). Luôn đủ dependency array.
- Fetch trong effect: **bắt buộc** `AbortController` + cleanup `return () => controller.abort()`. Guard `if (!controller.signal.aborted)` trước mọi `setState`. **Cấm** cờ `didCancel`.
- List render: `key` ổn định (id), không dùng index.

### Accessibility (WCAG 2.2 AA)

- Mọi input có `<label htmlFor>` gắn với id từ `useId()`.
- Lỗi: `aria-invalid`, `aria-describedby` trỏ tới phần tử lỗi có `role="alert"`.
- Loading: `aria-busy="true"`, `aria-live="polite"`.
- Nút chỉ có icon **phải** có `aria-label`.
- Dữ liệu key–value dùng `<dl>/<dt>/<dd>`.

### Backend

- Mọi route handler `async/await`, có xử lý lỗi (try/catch hoặc error middleware), không để promise bị reject mà không bắt.
- `cors({ origin: process.env.CLIENT_ORIGIN })` — không dùng `cors()` mở toàn bộ.
- POST validate payload → `400` + `{ error }` nếu thiếu field; tạo mới → `201`.
- **Cấm** hardcode secret/URI. Mọi cấu hình qua `process.env`, khai báo trong `.env.example`. `.env` nằm trong `.gitignore`.
- **Mongoose 8:** `await mongoose.connect(process.env.MONGODB_URI)` — cấm cờ `useNewUrlParser`/`useUnifiedTopology`; chỉ async/await, cấm callback `.exec((err, doc) => ...)`; đọc dùng `.lean()`; thiếu `MONGODB_URI` → throw ngay khi khởi động.
- `_id` không hợp lệ (`CastError`) → `400`/`404`, không để rơi thành 500.

### Homework-specific

- **Timer:** không tự trừ dần; mỗi tick tính `deadline - (Date.now() + offset)`; resync khi `visibilitychange`; cleanup `clearInterval` + `removeEventListener`.
- **URL là nguồn sự thật** cho hồ sơ đang xem (`:playerID`) và gallery (`?category`, `?photoId`) — không giữ bản sao trong `useState`.
- **`<dialog>`:** mở/đóng bằng `showModal()`/`close()` theo URL; đóng → xoá `photoId` và trả focus về thumbnail.
- **Swipe:** điểm và deck còn lại là derived từ `history`; undo = pop cuối (LIFO); server lỗi → rollback + `role="alert"`. Vùng swipe có `touch-action: none` + `setPointerCapture`.
- **Lighthouse:** chỉ đo trên `npm run build && npm run preview`.

### Top 5 lỗi AI hay mắc (soát mỗi lần nhận code AI)

1. Cú pháp React Router v5 (`<Switch>`, `component=`) trong project v7.
2. `useEffect` để validate form → loop / lag.
3. Hardcode MongoDB URI / mật khẩu.
4. Callback Mongoose 5 (`.exec((err, doc) => ...)`) — đã bị bỏ ở Mongoose 8.
5. Icon button thiếu `aria-label`.

## 5. Git

- **Conventional Commits**: `feat:`, `fix:`, `test:`, `refactor:`, `docs:`, `chore:`, `perf:`.
- **Atomic**: 1 commit = 1 thay đổi có ý nghĩa, build và test đều pass.
- Commit message bắt buộc theo sprint đã ghi trong `TASK_DECOMPOSITION.md`.
- Tối thiểu 10 commit; kế hoạch có 16 (exercise) + 19 (homework) = 35.
- **Không** thêm `Co-Authored-By` / ghi công AI vào commit hay file. **Không** sửa timestamp commit.
- Commit đầu tiên là **docs** (rules + WBS) — chứng minh WBS có trước code.

## 6. Definition of Done (mỗi task)

- [ ] Test liên quan xanh (`npm test`).
- [ ] DevTools Console: **0 warning, 0 error**.
- [ ] Không vi phạm mục 4.
- [ ] Người dùng đã đọc hiểu và **tự giải thích được** code (sẽ bị hỏi ở live defense).
- [ ] Nếu có lỗi AI → đã ghi `AI_FAILURE_AUDIT.md`.

## 7. Live Defense (Block 5) — chuẩn bị

3 phút: trình bày kiến trúc, bảo vệ lựa chọn state (local / context / server), sửa bug được cài vào trực tiếp.
Câu hỏi có thể gặp (code phải dễ mở rộng cho các hướng này):

1. **URL Search Params Sync** — chuyển state local sang `useSearchParams` (deep link, giữ sau reload).
2. **Cross-Field Validation** — ví dụ confirm password; mở rộng `validateForm`, vẫn không `useEffect`.
3. **Auto-Retry Backoff** — retry có exponential backoff trong `useForumMessages`, tôn trọng `signal`.
4. **Protected Route Guard** — wrapper chặn route, redirect `/login` và giữ URL đích (`state.from`).
