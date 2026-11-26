# Defense notes — Homework H1–H3

> Ghi chú để bảo vệ (3 phút + hỏi đáp). Câu ngắn, đọc nhanh.
> Nguyên tắc chung: **mỗi dữ liệu chỉ có một nguồn sự thật**. Cái gì tính được thì tính trong render, không lưu thêm state.

## Tổng quan: state nằm ở đâu

| Loại state | Dùng khi                                         | Ví dụ trong lab                                    |
| ---------- | ------------------------------------------------ | -------------------------------------------------- |
| **URL**    | Cần deep link, reload không mất, nút Back dùng được | `:playerID`, `?category`, `?photoId`               |
| **Local**  | Chỉ một component cần                             | giá trị form, `history` swipe, trạng thái kéo thẻ   |
| **Context**| Nhiều component con cùng cần, tránh truyền props qua nhiều tầng | `FormContext` (form → `InputField`)  |
| **Server** | Phải lưu lâu, dùng chung                          | Appeal, Profile, Swipe (MongoDB)                   |
| **Derived**| Tính được từ state khác → **không** lưu           | lỗi form, ma trận, điểm, deck còn lại, thời gian SLA |

---

## H1 — Fair-Play Appeal Tribunal (`/dossier/:playerID`)

### Luồng dữ liệu

```
URL /dossier/himass
  └─ useParams() → playerID → findDossier(playerID)
        ├─ không thấy → <NotFound role="alert">
        └─ thấy → <dl> hồ sơ
                 ├─ SlaCountdown: useAppealSlaTimer(penaltyDate + 48h)
                 │     GET /api/time → offset ; mỗi giây: deadline − (Date.now() + offset)
                 └─ AppealForm: values (useState) → errors = validateAppeal(values) (derived)
                       submit hợp lệ → POST /api/appeals → server validateAppeal lại → MongoDB
DossierLayout: useMemo(computeMatrix(dossiers)) → bảng "Quá tay / Cân xứng"
```

### State ở đâu, vì sao

- **Tuyển thủ đang xem → URL** (`:playerID`). Dán link là mở đúng hồ sơ. Không copy vào `useState`.
- **Giá trị form → local** `useState` trong `AppealForm`, chia cho `InputField` qua **Context**. Chỉ form cần, không cần global.
- **Lỗi form, ma trận → derived.** Tính lại mỗi render, không có `useEffect` → không lệch, không loop.
- **Thời gian còn lại → derived** từ `deadline`, `Date.now()`, `offset`. Không tự trừ 1 mỗi giây.
- **Đơn kháng cáo → server** (MongoDB), vì phải lưu lâu.

### Câu thầy dễ hỏi

1. **Sao timer không trừ 1 mỗi giây cho đơn giản?**
   Tab ẩn thì trình duyệt làm chậm `setInterval`. Trừ dần sẽ lệch. Mình tính lại từ đồng hồ mỗi tick, và tính ngay khi tab hiện lại (`visibilitychange`).
2. **`offset` để làm gì?**
   Đồng hồ máy người dùng có thể sai. `offset = giờ server − giờ client`, lấy từ `GET /api/time`. Deadline tính theo giờ server.
3. **Client đã validate rồi, sao server validate lại?**
   Ai cũng gọi thẳng API được (curl, Postman). Server là chốt chặn cuối. Hai bên dùng **cùng luật, cùng message** (`validateAppeal`), có test parity.

---

## H2 — Photo & Evidence Gallery (`/gallery?category=&photoId=`)

### Luồng dữ liệu

```
URL ?category=city&photoId=bridge
  └─ useSearchParams()
        ├─ category hợp lệ? → lọc photos : hiện tất cả
        └─ photoId tồn tại? → <Lightbox> (render) → useEffect: dialog.showModal()
Bấm thumbnail  → setSearchParams(+photoId)          (push → Back đóng được)
Đóng (✕ / Esc / click nền) → dialog.close() → sự kiện "close"
               → setSearchParams(−photoId, replace) → focus lại thumbnail
```

### State ở đâu, vì sao

- **Category + ảnh đang mở → URL.** Đề yêu cầu deep link. Không có `useState` nào giữ bản sao.
- **Dialog mở hay đóng → suy ra từ URL.** Có `photoId` hợp lệ thì render `<Lightbox>`, không thì không. Một nguồn sự thật.
- **Danh sách ảnh → hằng số** (`photos.js`), không cần state.

### Câu thầy dễ hỏi

1. **Sao dùng `<dialog>` mà không tự làm modal bằng `div`?**
   `showModal()` có sẵn: chặn focus bên ngoài, Esc để đóng, `::backdrop`, `role="dialog"`. Ít code, a11y đúng.
2. **Có 3 cách đóng, sao không bị lệch?**
   Cả 3 đều gọi `dialog.close()`, rồi đi chung một đường: sự kiện `close` → xoá `photoId`. Chỉ một chỗ sửa URL.
3. **Làm gì để đạt Lighthouse 100?**
   Ảnh WebP nhỏ (3–6 KB). Có `width`/`height` → CLS 0. Ảnh đầu tải ngay, còn lại `loading="lazy"`. Đo trên `npm run build && npm run preview`, không đo dev server.

---

## H3 — Swipe Deck (`/swipe`)

### Luồng dữ liệu

```
SwipePage: useEffect + AbortController → GET /api/profiles → profiles
SwipeDeck: history (useState, stack)
   deck  = remainingDeck(profiles, history)   (derived)
   điểm  = score(history)                      (derived)
Swipe (kéo / phím / nút) → push vào history (optimistic) → POST /api/swipe
     lỗi → bỏ phần tử đó khỏi history (rollback) + role="alert"
Undo  → pop phần tử cuối (LIFO) → DELETE /api/swipe/:id
     lỗi → đẩy lại vào history (rollback) + role="alert"
```

### State ở đâu, vì sao

- **`history` → local** trong `SwipeDeck`. Undo cần đúng thứ tự → dùng stack.
- **Điểm, deck còn lại → derived** từ `history`. Không lưu riêng, nên undo một phát là cả điểm lẫn deck đều đúng.
- **Profile, swipe → server** (MongoDB) để lưu lâu. Client cập nhật trước (optimistic) cho nhanh, server lỗi thì rollback.
- **Toạ độ khi kéo → local**, chỉ để vẽ thẻ. Thả tay ra là xoá.

### Câu thầy dễ hỏi

1. **Sao không lưu `score` vào state cho tiện?**
   Lưu 2 nơi thì dễ lệch (undo quên trừ điểm). Tính từ `history` thì luôn đúng.
2. **Swipe xong mà POST chưa về, bấm undo thì sao?**
   Chưa có `_id` của server để DELETE. Nên swipe cuối còn "pending" thì nút ↶ bị khoá. POST về xong mới mở.
3. **`touch-action: none` và `setPointerCapture` để làm gì?**
   `touch-action: none`: trình duyệt không cuộn/zoom khi kéo trên điện thoại. `setPointerCapture`: kéo ra ngoài thẻ vẫn nhận được `pointermove`/`pointerup`.

---

## 4 đề live defense — sửa ở đâu

| # | Đề | File sửa | Ước lượng |
|---|----|----------|-----------|
| 1 | **URL Search Params Sync** — chuyển state local sang URL | Ví dụ thêm ô tìm `?q=` cho danh bạ: `client/src/people/PeopleLayout.jsx` | ~10 dòng |
| 2 | **Cross-Field Validation** — vd. xác nhận email/mật khẩu | `client/src/form/validate.js` (+ `server/validate.js` nếu là appeal), `client/src/form/SimpleForm.jsx` | ~8–12 dòng |
| 3 | **Auto-Retry Backoff** | `client/src/forum/useForumMessages.js` | ~15 dòng |
| 4 | **Protected Route Guard** | file mới `client/src/RequireAuth.jsx` + `client/src/App.jsx` (bọc route, thêm `/login`) | ~15 + 5 dòng |

### 1. useSearchParams sync

- Mẫu có sẵn: `GalleryPage.jsx` (đọc `searchParams.get(...)`, ghi bằng `setSearchParams`).
- Cách làm: bỏ `useState(x)`. Đọc `const q = searchParams.get('q') ?? ''`. `onChange` → `setSearchParams({ q }, { replace: true })` (replace để gõ phím không tạo 1 mục lịch sử mỗi chữ).
- Danh sách lọc vẫn là **derived**: `people.filter(p => p.name.includes(q))`.

### 2. Cross-field validation

- Trong `validateForm`: sau khi kiểm từng field, so 2 field:
  `if (values.confirmEmail.trim() !== values.email.trim()) errors.confirmEmail = 'Email xác nhận không khớp.'`
- Thêm `confirmEmail: ''` vào `INITIAL_VALUES` và một `<InputField name="confirmEmail" ...>`.
- **Vẫn không `useEffect`.** Lỗi vẫn tính trong render, gõ field nào thì lỗi field kia cũng cập nhật ngay.
- Nếu sửa `validateAppeal` thì sửa **cả** `server/validate.js` (parity test sẽ báo nếu quên).

### 3. Auto-retry backoff

- Trong effect của `useForumMessages`: bọc fetch bằng vòng lặp `for (let attempt = 0; attempt < 3; attempt++)`.
- Lỗi mạng/5xx → chờ `500 * 2 ** attempt` ms rồi thử lại. Lỗi 4xx thì không retry.
- Hàm chờ phải **tôn trọng `signal`**: abort thì `clearTimeout` và dừng ngay. Đổi kênh giữa lúc chờ → không retry nữa.
- Giữ guard `if (signal.aborted) return` trước mọi `setState`.

### 4. Protected route guard

```jsx
// RequireAuth.jsx
export default function RequireAuth({ children }) {
  const { user } = useAuth();          // context hoặc state đơn giản
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}
```

- `App.jsx`: `<Route path="dossier" element={<RequireAuth><DossierLayout /></RequireAuth>}>`.
- Trang `/login`: đăng nhập xong → `navigate(location.state?.from ?? '/', { replace: true })` → về đúng URL ban đầu (giữ cả `?query`, vì truyền cả object location chứ không chỉ `pathname`).
- Cú pháp v7: `<Navigate>`, **không** `<Redirect>` (v5).
