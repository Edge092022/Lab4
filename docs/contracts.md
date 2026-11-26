# Contracts — Homework

> Contract-first: interface chốt ở đây TRƯỚC khi viết test/code. Nguồn: `TASK_DECOMPOSITION.md` §H1.1.
> Mục **"Chốt chi tiết (đề xuất)"** là phần bổ sung chỗ WBS chưa nói rõ — người làm lab duyệt/sửa trước khi viết test H1.2.

---

## H1. Fair-Play Appeal Tribunal

### Route

| Route                | Hiển thị                                                       |
| -------------------- | -------------------------------------------------------------- |
| `/dossier`           | `DossierLayout`: NavLink 2 tuyển thủ + bảng ma trận + `<Outlet/>` |
| `/dossier/:playerID` | `DossierView`: hồ sơ dạng `<dl>`, form appeal, countdown SLA   |
| `/dossier/<sai>`     | `NotFound` (`role="alert"`)                                     |

`playerID` lấy bằng `useParams()` — URL là nguồn sự thật, không copy vào `useState`.

### Dữ liệu tĩnh — `client/src/tribunal/dossiers.js`

```ts
Dossier = {
  playerID: "himass" | "tanvuu",
  name: string,
  team: string,
  violation: string,
  violationSeverity: 1 | 2 | 3 | 4 | 5,
  penalty: string,
  penaltySeverity: 1 | 2 | 3 | 4 | 5,
  penaltyDate: string, // ISO 8601
}
```

### Hàm thuần — `client/src/tribunal/matrix.js`

```ts
computeMatrix(dossiers: Dossier[]) → Array<{
  playerID: string,
  violationSeverity: number,
  penaltySeverity: number,
  ratio: number,                    // penaltySeverity / violationSeverity
  verdict: "Quá tay" | "Cân xứng",  // ratio > 1.5 → "Quá tay"
}>
```

- Giữ nguyên thứ tự đầu vào; không mutate mảng gốc.
- Biên: `ratio === 1.5` → `"Cân xứng"` (điều kiện là `>` chặt).
- Dùng trong component qua `useMemo(() => computeMatrix(dossiers), [dossiers])` — derived, không lưu state.

### Validation dùng chung (parity) — `validateAppeal`

Có ở cả `client/src/tribunal/` (hoặc `client/src/form/validate.js`) và `server/validate.js`, **cùng luật, cùng message**.

```ts
validateAppeal({ reason, evidenceUrl, email }) → { [field]: message }   // hợp lệ → {}
```

Kiểm tra trên giá trị đã `trim()`. Field hợp lệ không có key.

| Field       | Điều kiện lỗi (theo thứ tự)                 | Message (đề xuất)                          |
| ----------- | ------------------------------------------- | ------------------------------------------ |
| reason      | rỗng                                        | `Vui lòng nhập lý do kháng cáo.`           |
|             | < 20 ký tự                                  | `Lý do phải có ít nhất 20 ký tự.`          |
| evidenceUrl | rỗng                                        | `Vui lòng nhập link bằng chứng.`           |
|             | không bắt đầu `https://` hoặc `new URL` lỗi | `Link bằng chứng phải là URL https://.`    |
| email       | rỗng                                        | `Vui lòng nhập email.`                     |
|             | không khớp `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`   | `Email không đúng định dạng.`              |

Email dùng lại đúng regex + message của Form Contract (§1.5) để nhất quán.
Giá trị không phải string → coi như rỗng.

### Hook — `client/src/tribunal/useAppealSlaTimer.js`

```ts
useAppealSlaTimer(deadlineISO: string) → {
  remainingMs: number,  // >= 0, kẹp về 0 khi quá hạn
  expired: boolean,     // remainingMs === 0
  label: string,        // "HH:MM:SS", giờ có thể > 24 (vd "47:59:59"); quá hạn → "00:00:00"
}
```

- `deadline = penaltyDate + 48 giờ` (tính ở component gọi hook).
- Tick mỗi 1000 ms; **mỗi tick** tính `deadline - (Date.now() + offset)` — không tự trừ dần.
- `offset = serverNow - clientNow`, lấy 1 lần từ `GET /api/time` khi mount (fetch có `AbortController`). Fetch lỗi → `offset = 0`, không crash.
- `visibilitychange` sang `visible` → tính lại ngay + resync offset.
- Cleanup: `clearInterval` + `removeEventListener('visibilitychange', ...)` + `controller.abort()`.
- UI hiển thị trong phần tử có `aria-live="polite"`.

### API

```
GET  /api/time
  200 → { now: string }   // ISO, new Date().toISOString()

POST /api/appeals
  body: { playerID, reason, evidenceUrl, email }
  404 → { error: "Unknown player" }   // playerID ∉ {himass, tanvuu}
  400 → { error: string }             // vi phạm validateAppeal; JSON hỏng cũng 400
  201 → Appeal

GET  /api/appeals/:playerID
  200 → Appeal[]   // .lean(), mới nhất trước
  404 → { error: "Unknown player" }

Appeal = { _id: string, playerID, reason, evidenceUrl, email, createdAt: string }
```

**Chốt chi tiết (đề xuất):**

- Thứ tự kiểm tra POST: `playerID` trước (404) → `validateAppeal` (400). `error` 400 là message của field lỗi đầu tiên.
- Server lưu giá trị đã `trim()`.
- Danh sách playerID hợp lệ ở server là hằng số riêng (server không import file của client).
- Model Mongoose `Appeal` có `timestamps: { createdAt: true, updatedAt: false }`.
- Lỗi DB không mong đợi → error middleware → `500 { error: "Internal server error" }`.
- Test API dùng `MONGODB_URI_TEST`, xoá collection sau mỗi test.

---

## H2. Photo & Evidence Gallery

### Dữ liệu tĩnh — `client/src/gallery/photos.js`

```ts
Photo = {
  id: string,                               // duy nhất, dùng trong ?photoId=
  title: string,
  category: "nature" | "city" | "people",
  src: `/photos/${id}.webp`,                // file trong client/public/photos/, WebP ≤ 100KB
  alt: string,                              // mô tả nội dung, không lặp "ảnh của..."
  width: number, height: number,            // kích thước thật (800×600) → giữ chỗ, CLS = 0
}
CATEGORIES = [{ id, label }]                // nature "Thiên nhiên", city "Thành phố", people "Con người"
```

9 ảnh, mỗi category 3. Ảnh placeholder tạo bằng `npm run photos` (script `client/scripts/make-photos.mjs`, dùng `sharp`); script báo lỗi nếu file > 100KB.

### URL là nguồn sự thật — `/gallery?category=<cat>&photoId=<id>`

| Tình huống                                   | Kết quả                                                    |
| -------------------------------------------- | ---------------------------------------------------------- |
| `category` thiếu / không thuộc 3 giá trị     | Hiện cả 9 ảnh; filter "Tất cả" active                      |
| `category` hợp lệ                            | Chỉ hiện ảnh của category đó                               |
| `photoId` tồn tại                            | Mở `<dialog>` (`showModal()`) với ảnh đó                    |
| `photoId` không tồn tại                      | Không mở dialog (không crash, không 404)                   |
| `photoId` hợp lệ nhưng khác `category` đang lọc | Vẫn mở dialog (deep link ưu tiên ảnh được chỉ định)      |
| Bấm thumbnail                                | Set `photoId`, **giữ** `category`                          |
| Bấm filter                                   | Đổi `category`, **xoá** `photoId`                          |
| Đóng dialog (Esc, nút đóng, click nền)       | Xoá `photoId`, giữ `category`; focus trả về thumbnail vừa bấm |

**Chốt chi tiết (đề xuất):**

- Không giữ bản sao category/photoId trong `useState` — chỉ đọc `useSearchParams()`.
- Thumbnail là `<button>` (không phải link) chứa `<img>`; ảnh đầu tiên `loading="eager"`, còn lại `loading="lazy"`; luôn có `width`/`height`.
- Filter là `<Link>` tới `?category=...`, có `aria-current="page"` khi đang chọn.
- Mở ảnh: `setSearchParams` dạng **push** (Back đóng được dialog); đóng: **replace**.
- Nút đóng dialog chỉ có icon `✕` → `aria-label="Đóng"`. Dialog có `aria-labelledby` trỏ tới tiêu đề ảnh.
- Thumbnail nhận focus lại: tìm bằng `photoId` vừa đóng (không phụ thuộc ref lưu lúc bấm → đúng cả khi mở bằng deep link).

---

## H3. Swipe Deck "Hẹn Hò Nhưng Không Yêu"

### Model (Mongoose 8) — `server/models/`

```ts
Profile = { _id: string, name: string, age: number (18–100), bio: string, photo: string }  // seed: npm run seed (10 bản)
Swipe   = { _id: string, profileId: string (ObjectId → Profile), direction: "left" | "right" | "up", createdAt: string }
```

Kết nối: `await mongoose.connect(process.env.MONGODB_URI)` — không flag cũ; thiếu biến → throw khi khởi động. Đọc dùng `.lean()`.

### API

```
GET    /api/profiles     200 → Profile[]   (.lean(), thứ tự seed)
POST   /api/swipe        body { profileId, direction }
                         400 → { error }   // thiếu field, direction ∉ {left,right,up}, profileId không phải ObjectId
                         404 → { error: "Unknown profile" }   // ObjectId hợp lệ nhưng không có profile
                         201 → Swipe
DELETE /api/swipe/:id    204 (không body)
                         404 → { error: "Swipe not found" }   // id không tồn tại HOẶC không phải ObjectId (CastError không thành 500)
```

### Client — `client/src/swipe/`

```ts
score(history: Swipe[]) → number      // hàm thuần: right +10 · up +20 · left −5; [] → 0
remainingDeck(profiles, history)      // profiles chưa có profileId trong history, giữ thứ tự
history: Swipe[]                       // useState, stack: push khi swipe, pop phần tử CUỐI khi undo (LIFO)
```

Input (đều ra cùng một hàm `swipe(direction)`):

| Nguồn     | left (Nope ✕) | right (Like ♥) | up (Super ★) | undo (↶)   |
| --------- | ------------- | -------------- | ------------ | ---------- |
| Pointer   | dx < −50      | dx > 50        | dy < −50     | —          |
| Bàn phím  | `ArrowLeft`   | `ArrowRight`   | `ArrowUp`    | `Backspace`|
| Nút       | `aria-label="Bỏ qua"` | `aria-label="Thích"` | `aria-label="Siêu thích"` | `aria-label="Hoàn tác"` |

- Vùng swipe: `touch-action: none` + `setPointerCapture`. Ưu tiên trục có độ lệch lớn hơn; dưới ngưỡng 50px → không swipe.
- Deck hết → không swipe được, vẫn undo được. History rỗng → undo không làm gì.

### Đồng bộ server (H3.5)

- Tải profile: `fetch('/api/profiles', { signal })` trong effect có `AbortController` + cleanup.
- Swipe: **optimistic** push vào history → POST; lỗi → bỏ swipe đó khỏi history (rollback) + `role="alert"`.
- Undo: pop → `DELETE /api/swipe/:id`; lỗi → đưa lại vào cuối history (rollback) + `role="alert"`.

**Chốt chi tiết (đề xuất):** 404 cho `profileId` không tồn tại; DELETE id sai định dạng → 404 (không 400); server không chặn swipe trùng profile (client đã loại khỏi deck).
