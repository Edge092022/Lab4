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
