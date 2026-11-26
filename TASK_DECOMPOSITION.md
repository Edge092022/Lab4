# TASK DECOMPOSITION (WBS) — Lab 4

> Phạm vi: **Phần 1 — Exercises + Sprint 1–3 trên lớp (đã xong)** · **Phần 2 — Homework H1 Tribunal, H2 Photo Gallery, H3 Swipe Deck**.
> Đọc kèm `project-rules.md`. AI agent: làm **đúng thứ tự**, mỗi task xong (test xanh) thì commit theo đúng message trong bảng (xem `project-rules.md` §2).

---

# PHẦN 1 — EXERCISES (đã hoàn thành)

## 1. Brainstorm & quyết định kiến trúc (làm TRƯỚC khi code)

### 1.1 Bài toán

App SPA gồm 3 khu vực, mỗi khu chứng minh một kỹ năng:

| Route                    | Khu vực               | Kỹ năng chính                                      |
| ------------------------ | --------------------- | -------------------------------------------------- |
| `/people`, `/people/:id` | Danh bạ Master–Detail | Router v7, Outlet, useParams, 404, lazy + Suspense |
| `/form`                  | Form engine           | Context, validation đồng bộ, useId, a11y           |
| `/forum/:forumId`        | Forum 3 kênh          | Custom hook fetch + AbortController, Express API   |
| `*`                      | 404                   | Fallback                                           |

### 1.2 Luồng dữ liệu (giải thuật trên giấy)

- **People:** `people` (mảng tĩnh) → `PeopleLayout` render danh sách `NavLink` → click → URL đổi `/people/:id` → `PersonDetail` đọc `id` bằng `useParams()` → `people.find(p => p.id === id)` → không thấy thì render 404 `role="alert"`. URL là nguồn sự thật, không có state chọn người.
- **Form:** `values` (useState duy nhất ở `SimpleForm`) → mỗi render tính `errors = validateForm(values)` → `isValid = Object.keys(errors).length === 0` → đưa vào Context → `InputField` đọc lỗi qua `useFormContext()`. Một phím gõ = **một** render, không effect. Submit hợp lệ → lưu `submitted` → `<ShowData data={submitted} />`.
- **Forum:** `forumId` từ URL → `useForumMessages(forumId)` → effect tạo `AbortController` → fetch `GET /api/messages/:forum` → đổi kênh → cleanup abort request cũ → chỉ request mới được `setState`. POST → server validate → 201 → hook refetch.

### 1.3 Scale → công nghệ

1 user, local, ~10 người, 3 kênh, vài chục tin nhắn → React 19 + Router v7 + Context + Express in-memory. **Không** cần DB, Redux, React Query. (Chi tiết: `project-rules.md` §3.)

### 1.4 API Contract (chốt trước khi code)

Slide có 3 cách đặt path khác nhau (`/api/channels/...`, `/api/forums/.../messages`, `/api/messages/:forum`). **Chốt dùng contract Slide 27:**

```
GET  /api/messages/:forum
  200 → Message[]
  404 → { error: "Unknown forum" }   // forum ∉ {nasa, esports-tribunal, notNasa}

POST /api/messages/:forum
  body: { author: string (1–50), text: string (1–500) }
  400 → { error: "Missing required fields" }
  201 → Message

Message = { id: string (uuid), author: string, text: string, timestamp: ISO string }
```

Chốt chi tiết (task 3.1):

- `author`/`text` được `trim()` trước khi kiểm tra **và** trước khi lưu. Thiếu field, không phải string, hoặc rỗng sau trim → `400 { error: "Missing required fields" }`. Quá độ dài (author > 50, text > 500) → `400 { error: <message> }`.
- POST vào kênh lạ → `404 { error: "Unknown forum" }`. Tên kênh phân biệt hoa thường.
- JSON body hỏng → `400 { error }`, không crash.
- `timestamp` = `new Date().toISOString()`. `createApp({ clientOrigin, db })` nhận `db` từ `createDb()` (inject để test độc lập).

> Ghi chú: `GET /api/health → 200 { status: "ok" }` chỉ là endpoint smoke test của scaffold (task 0.2), **không** thuộc contract.

Validation `author`/`text` dùng **chung luật** ở `client/src/form/validate.js` và `server/validate.js` (parity).

### 1.5 Form Contract

Field: `name` (bắt buộc, ≥ 2 ký tự), `email` (bắt buộc, đúng định dạng), `age` (số nguyên 18–100).
`validateForm(values) → { [field]: message }` — hàm thuần, test được độc lập.

Chốt chi tiết (task 2.1): `values = { name: string, email: string, age: string }` (giá trị thô từ input). Cả 3 field **bắt buộc**. Validate trên giá trị đã `trim()`; giá trị lưu vẫn là chuỗi gốc. Field hợp lệ **không có key** trong kết quả → hợp lệ toàn form = `{}`.

| Field | Điều kiện lỗi (theo thứ tự)               | Message                           |
| ----- | ----------------------------------------- | --------------------------------- |
| name  | rỗng                                      | `Vui lòng nhập họ tên.`           |
|       | < 2 ký tự                                 | `Họ tên phải có ít nhất 2 ký tự.` |
| email | rỗng                                      | `Vui lòng nhập email.`            |
|       | không khớp `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` | `Email không đúng định dạng.`     |
| age   | rỗng                                      | `Vui lòng nhập tuổi.`             |
|       | không khớp `/^-?\d+$/` (vd `18.5`, `abc`) | `Tuổi phải là số nguyên.`         |
|       | ngoài [18, 100]                           | `Tuổi phải từ 18 đến 100.`        |

UI: label `Họ tên` / `Email` / `Tuổi`, nút `Gửi`; inspector nằm dưới heading `Dữ liệu đã gửi`.

### 1.6 Rủi ro đã biết

- AI sinh cú pháp Router v5 → soát theo `project-rules.md` §4.
- AI dùng `useEffect` để validate → cấm.
- Race condition khi đổi kênh nhanh → AbortController + guard `signal.aborted`.

---

## 2. WBS & lịch commit (16 commit, tối thiểu 10)

### BLOCK 1 — Setup & WBS (0–40')

| #   | Task                                                                                                                                                                                    | Output                                      | Commit                                               |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------- |
| 0.1 | Viết rules + WBS (2 file này)                                                                                                                                                           | `project-rules.md`, `TASK_DECOMPOSITION.md` | `docs: add project rules and task decomposition`     |
| 0.2 | Scaffold `client/` (Vite + React 19 + react-router v7 + Vitest + RTL) và `server/` (Express + cors + supertest), `.env.example`, `.gitignore`, `AI_FAILURE_AUDIT.md` rỗng theo template | Chạy được `npm run dev` + `npm test` ở cả 2 | `chore: scaffold react 19 client and express server` |

**Kiểm tra:** `package.json` có `react@^19`, `react-dom@^19`, `react-router@^7`.

### BLOCK 2 — Sprint 1: Router Migration (40–75') — Ex 1.1, 1.2, 1.2.1, 1.2.2

| #   | Task                                 | Chi tiết                                                                                                                                                                                                                                                       | Commit                                                 |
| --- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1.1 | Fail test cho route people           | Test: `/people` render danh sách link; `/people/1` render `<dl>` có tên; `/people/xyz` render `role="alert"` 404; NavLink đang chọn có class `active-link`                                                                                                     | `test: add failing tests for people routes`            |
| 1.2 | **Router layout** (Ex 1.2, 1.2.1)    | `App.jsx` dùng `<Routes>` + layout gốc có nav (`NavLink` tới /people, /form, /forum/nasa) + `<Outlet />`. `PeopleLayout.jsx` theo contract Slide 23: sidebar `NavLink` + `<main><Outlet/></main>`. Route `index` của people: "Chọn một người". Route `*` → 404 | `feat: router layout`                                  |
| 1.3 | **Detail route handling** (Ex 1.2.2) | `PersonDetail.jsx`: `useParams`, `people.find`, 404 guard, `<dl>/<dt>/<dd>`. CSS Grid: `grid-template-columns: minmax(280px, 1fr) 2fr`, `@media (max-width: 640px)` về 1 cột                                                                                   | `feat: detail route handling`                          |
| 1.4 | **Lazy + Suspense** (Ex 1.1)         | `React.lazy(() => import('./PersonDetail'))`, `<Suspense fallback={<Skeleton aria-busy="true" aria-live="polite" />}>`. Skeleton có cùng kích thước với `<dl>` thật → CLS = 0                                                                                  | `perf: lazy load person detail with skeleton fallback` |

**Checkpoint Sprint 1:** Console không warning; reload trực tiếp `/people/2` vẫn chạy; id sai → 404; Network tab thấy chunk PersonDetail tách riêng.

### BLOCK 3 — Sprint 2: Context Form Engine (75–120') — Ex 1.3

| #   | Task                          | Chi tiết                                                                                                                                                                                                                                                                                             | Commit                                        |
| --- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 2.0 | Phân tích anti-pattern Ex 1.3 | Ghi vào audit/README ngắn: vì sao chuỗi 5 `useEffect` (sync → validate → validity → sync lỗi → scroll) gây 5 render/phím, race condition, "Maximum update depth exceeded". Đây là phần **người dùng tự viết**                                                                                        | (gộp vào 2.1)                                 |
| 2.1 | Fail test validation          | Unit test `validateForm` (từng field, cả trường hợp hợp lệ); component test: gõ sai → `aria-invalid="true"` + thông báo; submit hợp lệ → hiện inspector                                                                                                                                              | `test: add failing tests for form validation` |
| 2.2 | **Form context**              | `validate.js` (hàm thuần). `FormContext.js`: `createContext(null)` + `useFormContext()` (throw nếu dùng ngoài Provider). `SimpleForm.jsx`: 1 `useState(values)`, `errors = validateForm(values)` trong render, `isValid` derived, Provider value `{ values, errors, handleChange }`. **0 useEffect** | `feat: form context`                          |
| 2.3 | **Input field validation**    | `InputField.jsx` theo Slide 25: `useId()`, `<label htmlFor>`, `aria-invalid`, `aria-describedby`, lỗi `role="alert"`. Lấy value/error/onChange từ context theo `name`. Chỉ hiện lỗi sau khi field đã touched hoặc đã bấm submit (state `touched` cũng là state thường, không effect)                 | `feat: input field validation`                |
| 2.4 | **Inspector output**          | `ShowData.jsx`: `<dl className="json-inspector">` từ `Object.entries(data)`. Render khi submit hợp lệ                                                                                                                                                                                                | `feat: inspector output`                      |

**Checkpoint Sprint 2:** React DevTools Profiler: 1 commit/phím gõ; `grep useEffect client/src/form` → rỗng.

### BLOCK 4 — Sprint 3: Full-Stack Hook & Express API (120–155') — Ex 1.7.1

| #   | Task                                    | Chi tiết                                                                                                                                                                                                                                                                                                                                                                                 | Commit                                                      |
| --- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 3.1 | Fail test API                           | supertest: GET kênh hợp lệ → 200 mảng; kênh lạ → 404; POST thiếu field → 400; POST đúng → 201 có `id`, `timestamp`                                                                                                                                                                                                                                                                       | `test: add failing tests for messages api`                  |
| 3.2 | **Express API**                         | `db.js` in-memory seed 3 kênh `nasa`, `esports-tribunal`, `notNasa`. `server.js`: `express.json()`, `cors({ origin: process.env.CLIENT_ORIGIN })`, GET/POST theo contract §1.4, `crypto.randomUUID()`, error middleware. Port từ `process.env.PORT`. Biến khai báo trong `.env.example`                                                                                                  | `feat: express messages api with payload validation`        |
| 3.3 | Fail test hook                          | Mock `fetch`: đổi `forumId` nhanh → request cũ bị abort (`signal.aborted === true`) và data cũ **không** ghi đè data mới                                                                                                                                                                                                                                                                 | `test: add failing test for forum hook abort`               |
| 3.4 | **useForumMessages + channel switcher** | Hook theo Slide 26: `AbortController` trong effect, try/catch/finally có guard `signal.aborted`, set `loading` lại `true` khi đổi kênh, trả `{ data, loading, error, postMessage }`. `postMessage` POST rồi refetch. `ForumPage.jsx`: `NavLink` 3 kênh, list tin dùng `<dl>` + `<React.Fragment key={msg.id}>`, form gửi tin (dùng lại luật validate client). Vite proxy `/api` → server | `feat: forum messages hook with abort and channel switcher` |
| 3.5 | Kiểm chứng Slow 3G                      | DevTools → Network → Slow 3G → đổi kênh liên tục → request cũ hiện **(canceled)**. Chụp màn hình + ghi log lỗi full-stack vào `docs/verification.md`                                                                                                                                                                                                                                     | `docs: add slow 3g abort verification log`                  |

### BLOCK 5 — Defense & Audit (155–180')

| #   | Task                                                                                        | Commit                            |
| --- | ------------------------------------------------------------------------------------------- | --------------------------------- |
| 5.1 | Hoàn thiện `AI_FAILURE_AUDIT.md` từ các lỗi thật đã gặp (người dùng tự viết phần phân tích) | `docs: complete ai failure audit` |
| 5.2 | Tập 4 câu Live Defense (`project-rules.md` §7)                                              | —                                 |

---

## 3. Tổng kết commit

| Block    | Số commit       |
| -------- | --------------- |
| Setup    | 2               |
| Sprint 1 | 4               |
| Sprint 2 | 4               |
| Sprint 3 | 5               |
| Audit    | 1               |
| **Tổng** | **16** (≥ 10 ✔) |

---

# PHẦN 2 — HOMEWORK: Tribunal, Photo Gallery, Swipe Deck

> Cùng repo `Lab4`, mỗi homework là một route mới trong `client/` + route API mới trong `server/`.
> Thứ tự làm: **H1 Tribunal → H2 Gallery → H3 Swipe Deck**. Mỗi task xong: test xanh → commit → task kế.

## H0. Brainstorm & quyết định chung (chốt TRƯỚC khi code)

### H0.1 Bài toán

| Route                         | Homework                               | Kỹ năng chính                                                                                            |
| ----------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `/dossier/:playerID`          | H1 Fair-Play Appeal Tribunal           | Router v7 dynamic route, Context form, `useMemo` derived matrix, custom hook timer + Page Visibility API |
| `/gallery?category=&photoId=` | H2 Photo & Evidence Gallery            | `useSearchParams` deep link, `<dialog>` lightbox, WCAG 2.2 AA, Lighthouse 100                            |
| `/swipe`                      | H3 Swipe Deck "Hẹn Hò Nhưng Không Yêu" | Pointer + keyboard events, LIFO undo stack, derived score, Express + Mongoose 8                          |

### H0.2 Scale → công nghệ

1 user, chạy local, 2 hồ sơ, ~9 ảnh, ~10 profile. → Giữ stack exercise (React 19, Router v7, Context, Express). **Thêm MongoDB + Mongoose 8** cho dữ liệu cần lưu lâu (appeal, profile, swipe) vì homework yêu cầu persistence. Không Redux, không React Query, không UI kit, không thư viện swipe/lightbox.

### H0.3 Nguồn sự thật (state ở đâu)

| Dữ liệu                                     | Ở đâu                                            | Lý do                                  |
| ------------------------------------------- | ------------------------------------------------ | -------------------------------------- |
| Hồ sơ đang xem                              | URL `:playerID`                                  | Deep link, reload không mất            |
| Giá trị form appeal                         | `useState` trong form + Context                  | Chỉ form cần, không cần global         |
| Lỗi form, ma trận, điểm swipe, deck còn lại | **Derived** (tính trong render / `useMemo`)      | Không lưu state trùng lặp → không lệch |
| Danh mục + ảnh đang mở                      | URL `?category=&photoId=`                        | Đề bài yêu cầu deep link               |
| Lịch sử swipe                               | `useState` mảng (stack) + MongoDB                | Undo cần thứ tự; server để lưu lâu     |
| Thời gian còn lại SLA                       | Tính từ `deadline - (Date.now() + serverOffset)` | Không tự trừ dần → không drift         |

### H0.4 Rủi ro đã biết

- `setInterval` bị trình duyệt làm chậm khi tab ẩn → timer lệch. Giải pháp: mỗi tick tính lại từ đồng hồ hệ thống + resync khi `visibilitychange`.
- `<dialog>` mở/đóng phải đồng bộ với URL, không để 2 nguồn sự thật.
- Pointer event trên mobile: cần `setPointerCapture` + `touch-action: none`.
- Undo khi server lỗi → rollback local + báo lỗi.
- Lighthouse phải đo trên **production build** (`npm run build && npm run preview`), không đo dev server.

---

## H1. Fair-Play Appeal Tribunal

### H1.1 Contract

```
Dossier = { playerID: "himass" | "tanvuu", name, team, violation, violationSeverity: 1–5,
            penalty, penaltySeverity: 1–5, penaltyDate: ISO string }
// lưu trong client/src/tribunal/dossiers.js (file tĩnh)

computeMatrix(dossiers) → [{ playerID, violationSeverity, penaltySeverity,
                             ratio = penaltySeverity / violationSeverity,
                             verdict: ratio > 1.5 ? "Quá tay" : "Cân xứng" }]   // hàm thuần

validateAppeal({ reason, evidenceUrl, email }) → { [field]: message }   // dùng chung client + server
  reason: bắt buộc, ≥ 20 ký tự (sau trim)
  evidenceUrl: bắt buộc, URL bắt đầu bằng https://
  email: bắt buộc, đúng định dạng

useAppealSlaTimer(deadlineISO) → { remainingMs, expired, label: "HH:MM:SS" }
  deadline = penaltyDate + 48 giờ
  - tick mỗi 1s, MỖI tick tính lại: deadline - (Date.now() + offset)
  - offset lấy 1 lần từ GET /api/time (server now - client now)
  - visibilitychange → visible: tính lại ngay + resync offset
  - cleanup: clearInterval + removeEventListener + AbortController cho fetch

GET  /api/time            200 → { now: ISO string }
POST /api/appeals         body { playerID, reason, evidenceUrl, email }
  400 → { error }   (cùng luật validateAppeal; playerID không tồn tại → 404 { error: "Unknown player" })
  201 → Appeal { _id, ...body, createdAt }
GET  /api/appeals/:playerID  200 → Appeal[]
```

### H1.2 Task & commit

| #    | Task                                                                                                                                                        | Commit                                               |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| H1.1 | Contract ở trên + `docs/contracts.md`                                                                                                                       | `docs: tribunal contracts`                           |
| H1.2 | Fail test: `computeMatrix`, `validateAppeal`, route `/dossier/himass` render `<dl>`, `/dossier/abc` → 404, timer (fake timers + giả lập `visibilitychange`) | `test: add failing tests for tribunal`               |
| H1.3 | `DossierLayout` (NavLink 2 tuyển thủ + `<Outlet/>`) + `DossierView` (`useParams`, `<dl>`, 404) + bảng ma trận                                               | `feat: dossier routes and disproportionality matrix` |
| H1.4 | Form appeal dùng lại `FormContext`/`InputField` của Sprint 2, 0 useEffect                                                                                   | `feat: appeal form engine`                           |
| H1.5 | `useAppealSlaTimer` + hiển thị countdown có `aria-live="polite"`                                                                                            | `feat: zero-drift appeal sla timer`                  |
| H1.6 | Mongoose 8: model `Appeal`, `GET /api/time`, `POST/GET /api/appeals` (async/await, try/catch) + form gọi API                                                | `feat: appeal api with mongoose 8`                   |

---

## H2. Photo & Evidence Gallery

### H2.1 Contract

```
Photo = { id: string, title, category: "nature" | "city" | "people", src: "/photos/*.webp", alt, width, height }
// client/src/gallery/photos.js — 9 ảnh WebP ≤ 100KB đặt trong client/public/photos/

URL: /gallery?category=<cat>&photoId=<id>
  - category thiếu / không hợp lệ → hiện tất cả
  - photoId không tồn tại → không mở dialog
  - bấm thumbnail → set photoId (giữ category)
  - đóng dialog (Esc, nút đóng, click nền) → xoá photoId, focus trả về thumbnail vừa bấm
```

### H2.2 Task & commit

| #    | Task                                                                                                                   | Commit                                           |
| ---- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| H2.1 | Contract + chuẩn bị 9 ảnh WebP                                                                                         | `docs: gallery contract and assets`              |
| H2.2 | Fail test: lọc theo `?category`, mở dialog theo `?photoId`, đóng dialog xoá param, id sai không mở                     | `test: add failing tests for gallery deep links` |
| H2.3 | `GalleryPage`: filter (NavLink/Link giữ query), grid ảnh có `width`/`height`/`loading="lazy"` (trừ ảnh đầu), `alt` đủ  | `feat: gallery filters with search params`       |
| H2.4 | `Lightbox` bằng `<dialog>` + `showModal()`, nút đóng có `aria-label`, trả focus                                        | `feat: native dialog lightbox`                   |
| H2.5 | Đo Lighthouse trên build production, sửa đến 100 Performance + Accessibility, chụp màn hình vào `docs/verification.md` | `perf: lighthouse and wcag fixes for gallery`    |

---

## H3. Swipe Deck "Hẹn Hò Nhưng Không Yêu"

### H3.1 Contract

```
Profile = { _id, name, age, bio, photo }                 // seed bằng `npm run seed`
Swipe   = { _id, profileId, direction: "left" | "right" | "up", createdAt }

GET    /api/profiles      200 → Profile[]           (.lean())
POST   /api/swipe         body { profileId, direction } → 201 Swipe | 400 { error }
DELETE /api/swipe/:id     204 | 404 { error }      (dùng cho undo)

Điểm (derived từ history, không lưu state riêng):
  right (like) +10 · up (super like) +20 · left (nope) −5
Deck còn lại = profiles chưa có trong history (derived)

Input:
  Pointer: dx > 50 → right · dx < −50 → left · dy < −50 → up
  Bàn phím: ← left · → right · ↑ up · Backspace undo
  Nút: ✕ ♥ ★ ↶ đều có aria-label
Undo (LIFO): pop phần tử cuối history → DELETE server; lỗi → rollback + báo lỗi role="alert"
```

### H3.2 Task & commit

| #    | Task                                                                                                         | Commit                                              |
| ---- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| H3.1 | Contract + model + seed script, `MONGODB_URI` trong `.env.example`                                           | `docs: swipe deck contract`                         |
| H3.2 | Fail test: API (POST 201/400, DELETE 204/404), hàm `score(history)`, undo LIFO, phím tắt                     | `test: add failing tests for swipe deck`            |
| H3.3 | Express + Mongoose 8: `mongoose.connect(process.env.MONGODB_URI)` không flag cũ, GET/POST/DELETE async/await | `feat: swipe api with mongoose 8`                   |
| H3.4 | `SwipeDeck`: pointer + keyboard, history stack, score derived, undo                                          | `feat: swipe deck with lifo undo and derived score` |
| H3.5 | Nối API (AbortController khi tải profile), rollback khi lỗi                                                  | `feat: persist swipes to server`                    |

---

## H4. Kết thúc

| #    | Task                                                                                              | Commit                                       |
| ---- | ------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| H4.1 | `AI_FAILURE_AUDIT.md`: bổ sung lỗi AI thật gặp trong homework (người dùng tự viết phần phân tích) | `docs: update ai failure audit for homework` |
| H4.2 | `docs/defense-notes.md`: kiến trúc + lý do chọn state từng phần                                   | `docs: defense notes`                        |
| H4.3 | Export log prompt vào `docs/prompts/`                                                             | `docs: add prompt log`                       |

**Tổng commit homework: 19** · Exercise: 16 · **Cả lab: 35** (≥ 10 ✔).
