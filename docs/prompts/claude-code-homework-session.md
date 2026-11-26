> Đọc kỹ project-rules.md và TASK_DECOMPOSITION.md ở root repo. Phần 1
> (exercise) đã xong, giờ làm Phần 2 homework.

Phân công:

- BẠN: tạo folder/file, cài package cần thiết (mongoose, sharp...), viết
  code, viết test, chạy test, chạy seed.
- TÔI: tự chạy git add / git commit. Bạn TUYỆT ĐỐI không chạy git commit hay
  git push.

Trước khi code:

1. Kiểm tra repo: cấu trúc client/ server/, package.json (React 19,
   react-router v7), npm test ở cả 2 có chạy không.
2. Tạo .env từ .env.example nếu chưa có (không đưa .env vào git), kiểm tra
   kết nối MongoDB local.
3. Báo tôi: cái gì dùng lại được, cái gì còn thiếu cần cài/tạo.

Sau đó làm task H1.1. Xong mỗi task thì DỪNG và báo:

- Các file đã tạo/sửa
- Kết quả test (đỏ hay xanh, đúng như task yêu cầu chưa)
- Lệnh tôi cần chạy, dạng:
  git add <file...>
  git commit -m "<message đúng theo bảng WBS>"
  Chờ tôi nói "tiếp" mới làm task sau.

Read 1 file, listed 1 directory, ran 3 shell commands (ctrl+o to expand)

● Đang viết docs/contracts.md cho H1.1 (task chỉ có tài liệu, chưa có code).

● Write(docs\contracts.md)
⎿  Wrote 116 lines to docs\contracts.md
1 # Contracts — Homework
2
3 > Contract-first: interface chốt ở đây TRƯỚC khi viết test/code.
Nguồn: `TASK_DECOMPOSITION.md` §H1.1.
4 > Mục **"Chốt chi tiết (đề xuất)"** là phần bổ sung chỗ WBS chưa
nói rõ — người làm lab duyệt/sửa trước khi viết test H1.2.
5
6 ---
7
8 ## H1. Fair-Play Appeal Tribunal
… +108 lines (ctrl+o to expand)

● Đã xong H1.1. Mình dừng ở đây, chờ bạn nói "tiếp".

Kiểm tra repo

- Cấu trúc: có client/ (Vite, React 19.3, react-router 7.18) và server/
  (Express 5, cors, supertest). Thư mục client/src chưa có tribunal/,
  gallery/, swipe/.
- Test đều xanh: client 84/84, server 27/27.
- .env: đã có sẵn và git đang bỏ qua nó. Mình thêm MONGODB_URI và
  MONGODB_URI_TEST vào .env local. .env.example chưa có hai biến này, WBS để
  việc đó cho bước H1.6/H3.1.
- MongoDB: không chạy được. Cổng 27017 đóng, máy không có mongod/mongosh,
  không có Windows service, không có docker. Bạn cần cài MongoDB Community
  Server (chạy dạng service) trước H1.6. Các bước H1.2–H1.5 không cần Mongo.

Dùng lại được: FormContext/InputField (cho form appeal), regex email trong
validate.js, NotFound, navLinkClass, cách viết createApp và cách test bằng
supertest.
Còn thiếu: gói mongoose (cài ở H1.6), sharp (H2.1), file model server/models/,
thư mục server/routes/, và MongoDB local.

H1.1 — Tribunal contracts

File tạo mới: docs/contracts.md

Test: bước này chỉ có tài liệu nên không có test. Hai bộ test hiện có vẫn
xanh.

Bạn cần duyệt trước H1.2. WBS chưa nói rõ mấy chỗ dưới đây nên mình tự đề
xuất, đã ghi trong file:

- Nội dung câu báo lỗi của validateAppeal.
- Ở POST, kiểm playerID trước (sai thì 404), rồi mới chạy validateAppeal (sai
  thì 400).
- GET /api/appeals/:playerID với người chơi không tồn tại cũng trả 404.
- Khi hết hạn, label hiện "00:00:00". Giờ có thể lớn hơn 24 (ví dụ 47:59:59).
- Tỉ lệ ratio = 1.5 vẫn tính là "Cân xứng".
- Nếu gọi /api/time lỗi thì dùng offset = 0.

Mình chưa tự đặt nội dung hồ sơ (tên, đội, vi phạm, ngày phạt) của himass và
tanvuu. Bạn cung cấp hoặc xác nhận để mình dùng dữ liệu giả.

Lệnh bạn chạy:
git add docs/contracts.md
git commit -m "docs: tribunal contracts"

> <ide_opened_file>The user opened the file
> d:\Execersice\Lab4\docs\contracts.md in the IDE. This may or may not be
> related to the current task.</ide_opened_file>

> Duyệt hết các đề xuất trong contracts.md. Dữ liệu giả cho dossiers:

- himass: Himass, team "S3T Phoenix", vi phạm "Dùng macro trong trận",
  violationSeverity 4, phạt "Cấm thi đấu 2 tuần", penaltySeverity 4,
  penaltyDate = hôm nay 09:00 giờ VN.
- tanvuu: TanVuu, team "S3T Phoenix", vi phạm "Trễ giờ check-in",
  violationSeverity 1, phạt "Cấm thi đấu 1 mùa", penaltySeverity 5, penaltyDate
  = hôm qua 20:00 giờ VN.

Mình đã commit H1.1. MongoDB chưa có nên đổi thứ tự:
H1.2 → H1.3 → H1.4 → H1.5 → H2.1 → H2.2 → H2.3 → H2.4 → H2.5. H1.6 và H3 làm
sau khi mình cài Mongo.
Ở H1.4, form appeal chưa có API: submit hợp lệ thì hiện ShowData như Sprint
2, phần gọi API để H1.6 nối sau.
Vẫn như cũ: xong mỗi task thì DỪNG, đưa lệnh git add / git commit, chờ mình
nói "tiếp".

Read 1 file (ctrl+o to expand)

● Bắt đầu H1.2: viết test đỏ cho matrix, validateAppeal (+ parity), routes,
timer.

● Write(client\src\tribunal\matrix.test.js)
⎿  Wrote 33 lines to client\src\tribunal\matrix.test.js
1 import { describe, it, expect } from 'vitest';
2 import { computeMatrix } from './matrix.js';
3
4 const d = (playerID, violationSeverity, penaltySeverity) => ({
5 playerID,
6 violationSeverity,
7 penaltySeverity,
8 });
9
10 describe('computeMatrix', () => {
… +23 lines (ctrl+o to expand)

● Write(client\src\tribunal\validateAppeal.test.js)
⎿  Wrote 73 lines to client\src\tribunal\validateAppeal.test.js
1 import { describe, it, expect } from 'vitest';
2 import { validateAppeal as clientValidate } from '../form/validat
e.js';
3 import { validateAppeal as serverValidate } from '../../../server
/validate.js';
4
5 const VALID = {
6 reason: 'Tôi không dùng macro, đó là bàn phím gaming.',
7 evidenceUrl: 'https://youtu.be/abc123',
8 email: 'himass@example.com',
… +65 lines (ctrl+o to expand)

● Write(client\src\tribunal\DossierRoutes.test.jsx)
⎿  Wrote 63 lines to client\src\tribunal\DossierRoutes.test.jsx
1 import { describe, it, expect, vi, beforeEach, afterEach } from
'vitest';
2 import { render, screen, within } from '@testing-library/react';
3 import { MemoryRouter } from 'react-router';
4 import App from '../App.jsx';
5
6 function renderAt(path) {
7 return render(
8 <MemoryRouter initialEntries={[path]}>
9 <App />
… +54 lines (ctrl+o to expand)

● Write(client\src\tribunal\useAppealSlaTimer.test.jsx)
⎿  Wrote 128 lines to client\src\tribunal\useAppealSlaTimer.test.jsx
1 import { describe, it, expect, vi, beforeEach, afterEach } from
'vitest';
2 import { renderHook, act } from '@testing-library/react';
3 import { useAppealSlaTimer } from './useAppealSlaTimer.js';
4
5 const CLIENT_NOW = Date.parse('2026-11-26T03:00:00.000Z');
6 const HOUR = 3_600_000;
7
8 function timeResponse(iso) {
9 return Promise.resolve(new Response(JSON.stringify({ now: iso
… +120 lines (~5 KB) (ctrl+o to expand)

Ran 1 shell command (ctrl+o to expand)

● H1.2 xong: test đã viết và đang đỏ như task yêu cầu. Mình dừng ở đây, chờ bạn
nói "tiếp".

File tạo mới (chỉ test, chưa có code thật):

- client/src/tribunal/matrix.test.js: computeMatrix tính tỉ lệ, kết luận,
  trường hợp biên 1.5, giữ thứ tự, không sửa mảng gốc.
- client/src/tribunal/validateAppeal.test.js: luật và câu báo lỗi của
  validateAppeal phía client, cộng test so khớp client với server (kết quả
  phải giống hệt nhau).
- client/src/tribunal/DossierRoutes.test.jsx: link "Tribunal" ở nav gốc,
  NavLink 2 tuyển thủ, bảng ma trận, /dossier/himass hiện <dl> đúng dữ liệu
  giả và link đang chọn có class active-link, /dossier/abc hiện 404.
- client/src/tribunal/useAppealSlaTimer.test.jsx: dùng fake timers. Kiểm tra
  nhãn 47:59:59, gọi /api/time kèm signal, áp offset của server, không lệch
  giờ khi tab bị chậm, visibilitychange thì tính lại ngay và lấy lại offset,
  trạng thái quá hạn, fetch lỗi thì offset = 0, unmount thì dọn interval,
  listener và abort fetch.

Kết quả test: 🔴 đỏ, đúng lý do

- Chưa có file matrix.js và useAppealSlaTimer.js.
- validateAppeal chưa tồn tại.
- Chưa có route /dossier.

Riêng test /dossier/abc → 404 đang xanh sẵn, vì route \* cũ đã bắt mọi đường
dẫn lạ. Mình vẫn giữ nó để chặn lỗi khi H1.3 thêm route /dossier.

Cần biết trước H1.3:

- validateAppeal phía client sẽ đặt trong client/src/form/validate.js, cạnh
  validateMessage, theo đúng cách đang làm.
- Test cũ trong App.test.jsx đang yêu cầu nav gốc có đúng 3 link. H1.3 thêm
  link Tribunal thì phải sửa test này.

Lệnh bạn chạy:
git add client/src/tribunal/matrix.test.js
client/src/tribunal/validateAppeal.test.js
client/src/tribunal/DossierRoutes.test.jsx
client/src/tribunal/useAppealSlaTimer.test.jsx
git commit -m "test: add failing tests for tribunal"

> Đồng ý: validateAppeal đặt trong client/src/form/validate.js, và sửa
> App.test.jsx cho nav có thêm link Tribunal (ghi rõ trong báo cáo task là đã
> sửa test cũ và vì sao). Đã commit H1.2. Tiếp H1.3.

Ran 2 shell commands (ctrl+o to expand)

● Giờ nối route vào App và sửa test nav cũ.

Ran 1 shell command (ctrl+o to expand)

● Diff đang báo đổi cả file. Có vẻ Python đã đổi kiểu xuống dòng (CRLF → LF),
mình kiểm tra lại.

Ran 1 shell command (ctrl+o to expand)

● Bản gốc dùng LF, còn Python trên Windows đã ghi CRLF. Mình chuyển về LF.

Ran 2 shell commands (ctrl+o to expand)

● H1.3 xong. Mình dừng ở đây, chờ bạn nói "tiếp".

File tạo mới

- client/src/tribunal/dossiers.js: 2 hồ sơ theo dữ liệu bạn đưa. penaltyDate
  lưu dạng ISO giờ UTC: himass 2026-11-26T02:00Z (09:00 giờ VN), tanvuu
  2026-11-25T13:00Z (20:00 giờ VN hôm qua).
- client/src/tribunal/matrix.js: computeMatrix, hàm thuần, ngưỡng > 1.5.
- client/src/tribunal/DossierLayout.jsx: NavLink 2 tuyển thủ, bảng ma trận
  (tính bằng useMemo) và <Outlet/>.
- client/src/tribunal/DossierView.jsx: lấy playerID bằng useParams, hiện hồ sơ
  dạng <dl>, sai id thì hiện 404. Ngày phạt hiển thị theo giờ VN.

File sửa

- client/src/App.jsx: thêm link "Tribunal" ở nav gốc và route dossier → index
  / :playerID.
- client/src/index.css: thêm style cho bảng ma trận. Layout dùng lại class của
  trang people.
- client/src/App.test.jsx: đã sửa test cũ. Test "nav gốc có link…" kiểm tra
  danh sách link phải đúng bằng 3 link. H1.3 thêm link Tribunal theo yêu cầu,
  nên mình cập nhật danh sách mong đợi thành 4 link (thêm /dossier). Test vẫn
  kiểm tra chính xác như cũ, chỉ cập nhật theo nav mới, không nới lỏng.

Kết quả test

- 🟢 Phạm vi H1.3 cùng các test cũ: 92/92 xanh, gồm matrix.test.js,
  DossierRoutes.test.jsx, App.test.jsx, people, form, forum.
- 🔴 Chạy cả bộ: còn 20 test đỏ, tất cả là của task sau: validateAppeal (H1.4)
  và useAppealSlaTimer (H1.5).

Lúc sửa file, mình lỡ đổi kiểu xuống dòng của App.jsx và App.test.jsx (Python
ghi CRLF). Mình đã chuyển lại về LF, nên diff chỉ còn các dòng thật sự thay
đổi.

Lệnh bạn chạy:
git add client/src/tribunal/dossiers.js client/src/tribunal/matrix.js
client/src/tribunal/DossierLayout.jsx client/src/tribunal/DossierView.jsx
client/src/App.jsx client/src/App.test.jsx client/src/index.css
git commit -m "feat: dossier routes and disproportionality matrix"

> Đã commit H1.3. Từ giờ báo cáo mỗi task thật ngắn: 1 dòng kết quả test + lệnh
> git add/commit, chỉ giải thích dài khi có chỗ cần tôi quyết định. Tiếp H1.4.

Ran 1 shell command, wrote 1 memory (ctrl+o to expand)

● Test trước cho AppealForm, rồi implement.

● Write(client\src\tribunal\AppealForm.test.jsx)
⎿  Wrote 42 lines to client\src\tribunal\AppealForm.test.jsx
1 import { describe, it, expect } from 'vitest';
2 import { render, screen, fireEvent } from '@testing-library/reac
t';
3 import AppealForm from './AppealForm.jsx';
4
5 function type(label, value) {
6 fireEvent.change(screen.getByLabelText(label), { target: { val
ue } });
7 }
8
… +34 lines (ctrl+o to expand)

Read 1 file, ran 2 shell commands (ctrl+o to expand)

● 🟢 Client 116/116 xanh, server 27/27 xanh. Chỉ còn file test timer đỏ vì chưa
có hook, đó là phần H1.5.

Ngoài kế hoạch, mình viết thêm client/src/tribunal/AppealForm.test.jsx (4
test) và cho nó đỏ trước khi code. Vì vậy file này nằm trong commit feat của
H1.4.

git add client/src/form/validate.js server/validate.js
client/src/tribunal/AppealForm.jsx client/src/tribunal/AppealForm.test.jsx
client/src/tribunal/DossierView.jsx
git commit -m "feat: appeal form engine"

> Trước khi làm H1.5, làm 1 task refactor:

1. Đổi tên folder bằng git mv: client/src/tribunal → client/src/hw1.
   Quy ước: hw1 = Tribunal (H1), hw2 = Gallery (H2), hw3 = Swipe Deck (H3).
   Các homework sau tạo thẳng trong client/src/hw2 và client/src/hw3.
2. Sửa mọi import liên quan, giữ nguyên route (/dossier/:playerID, /gallery,
   /swipe). Chạy lại test, phải xanh như trước.
3. Cập nhật đường dẫn:
   - project-rules.md §3 (cây thư mục): tribunal/ → hw1/, gallery/ → hw2/,
     swipe/ → hw3/
   - docs/contracts.md
   - Thêm 1 dòng quy ước hw1/hw2/hw3 vào đầu PHẦN 2 của TASK_DECOMPOSITION.md
4. Tạo HOMEWORK.md ở root repo: bảng HW1–HW3 (tên bài, folder code, route,
   file backend) và cách chạy (npm run dev ở client/ và server/, mở
   http://localhost:5173).
5. Giữ line ending LF, không đổi sang CRLF.

Xong thì DỪNG, báo 1 dòng kết quả test và đưa lệnh:
git add -A
git commit -m "refactor: rename homework folders to hw1-hw3"

Searched for 1 pattern, ran 3 shell commands (ctrl+o to expand)
● Kết quả giống hệt trước khi đổi tên: client 116/116 xanh, chỉ còn
src/hw1/useAppealSlaTimer.test.jsx đỏ vì hook timer là việc của H1.5. Mọi file
vẫn dùng LF.

HOMEWORK.md đã ghi sẵn các file backend chưa tồn tại (server/models/_,
server/routes/_, server/seed.js). Chúng sẽ được tạo ở H1.6 và H3.

git add -A
git commit -m "refactor: rename homework folders to hw1-hw3"

> Bỏ qua việc đổi folder, giữ nguyên client/src/tribunal. Đã commit H1.4.
> Làm lần lượt H1.5 → H2.1 → H2.2 → H2.3 → H2.4 → H2.5 (H1.6 và H3 để sau khi
> có MongoDB).
> Mỗi task xong: dừng, báo 1 dòng kết quả test + lệnh git add / git commit đúng
> message WBS, chờ tôi gõ "tiếp". Giữ line ending LF.

● Đang hoàn tác phần đổi folder (chưa commit) trước khi làm H1.5.

Ran 2 shell commands (ctrl+o to expand)

● Đã hoàn tác: cây thư mục sạch, vẫn là client/src/tribunal. Giờ làm H1.5.

● Write(client\src\tribunal\useAppealSlaTimer.js)
⎿  Wrote 69 lines to client\src\tribunal\useAppealSlaTimer.js
1 import { useEffect, useState } from 'react';
2
3 const TICK_MS = 1000;
4
5 const pad = (n) => String(n).padStart(2, '0');
6
7 /\*_ ms → "HH:MM:SS" (giờ có thể > 24). Hàm thuần. _/
8 export function formatHMS(ms) {
9 const total = Math.floor(Math.max(0, ms) / 1000);
10 const h = Math.floor(total / 3600);
… +59 lines (ctrl+o to expand)

Read 1 file (ctrl+o to expand)

● Update(client\src\tribunal\DossierView.jsx)
⎿  Added 1 line
38 </Fragment>
39 ))}
40 </dl>
41 + <SlaCountdown deadlineISO={appealDeadline(dossier.penalty
+Date)} />  
 42 {/_ key: đổi tuyển thủ → form mới, không mang dữ liệu đơn
cũ sang _/}
43 <AppealForm key={dossier.playerID} playerID={dossier.play
erID} />
44 </section>

● Update(client\src\tribunal\DossierView.jsx)
⎿  Added 14 lines
20 { key: 'penaltyDate', label: 'Ngày phạt', format: (iso) => da
teFormat.format(new Date(iso)) },
21 ];
22
23 +const APPEAL_WINDOW_MS = 48 _ 60 _ 60 \* 1000;  
 24 +const appealDeadline = (penaltyISO) =>  
 25 + new Date(Date.parse(penaltyISO) + APPEAL_WINDOW_MS).toISOStri
+ng();  
 26 +  
 27 +// Component riêng để hook không bị gọi sau early return 404 (r
+ules of hooks).  
 28 +function SlaCountdown({ deadlineISO }) {  
 29 + const { expired, label } = useAppealSlaTimer(deadlineISO);  
 30 + return (  
 31 + <p className="sla-timer" aria-live="polite">  
 32 + {expired ? 'Đã hết hạn kháng cáo (48 giờ).' : `Thời hạn k
         +háng cáo còn: ${label}`}  
 33 + </p>  
 34 + );  
 35 +}  
 36 +  
 37 export default function DossierView() {
38 const { playerID } = useParams();
39 const dossier = findDossier(playerID);

Ran 1 shell command (ctrl+o to expand)

● Mình đã hoàn tác phần đổi tên folder vì chưa commit, code vẫn nằm ở
client/src/tribunal.

H1.5 🟢: client 126/126 xanh, gồm 10 test của timer.

git add client/src/tribunal/useAppealSlaTimer.js
client/src/tribunal/DossierView.jsx
git commit -m "feat: zero-drift appeal sla timer"

> tiếp

Ran 3 shell commands (ctrl+o to expand)

● Update(client\scripts\make-photos.mjs)
⎿  Added 1 line, removed 1 line
26 await mkdir(OUT_DIR, { recursive: true });
27 for (const [i, p] of photos.entries()) {
28 const file = new URL(p.src.replace('/photos/', ''), OUT_DIR);
29 - await sharp(Buffer.from(svg(p, i))).webp({ quality: 75 }).toF
-ile(file.pathname.replace(/^\/(\w:)/, '$1'));                  
      29 +  await sharp(Buffer.from(svg(p, i))).webp({ quality: 75 }).toF
         +ile(fileURLToPath(file));                                      
      30    const { size } = await stat(file);
      31    if (size > MAX_BYTES) throw new Error(`${p.src} = ${size} byt
          es > 100KB`);
      32    console.log(`${p.src} ${(size / 1024).toFixed(1)} KB`);

Ran 1 shell command (ctrl+o to expand)

● Thêm contract H2 vào docs/contracts.md.

Ran 1 shell command (ctrl+o to expand)

● H2.1 🟢: client 126/126 xanh. Đã cài sharp (devDependency của client) và tạo 9
ảnh WebP, mỗi ảnh khoảng 3–5 KB.

Bạn cần duyệt phần "Chốt chi tiết (đề xuất)" của H2 trong docs/contracts.md,
vì đó là các quy ước H2.2 sẽ viết test theo:

- Mở ảnh thì thêm vào lịch sử trình duyệt (bấm Back là đóng ảnh), còn đóng ảnh
  thì thay mục hiện tại chứ không thêm mới.
- photoId không thuộc category đang lọc thì dialog vẫn mở.
- Thumbnail là <button>.

git add docs/contracts.md client/package.json client/package-lock.json
client/scripts/make-photos.mjs client/src/gallery/photos.js
client/public/photos
git commit -m "docs: gallery contract and assets"

> tiếp

Ran 1 shell command (ctrl+o to expand)

● Write(client\src\gallery\GalleryPage.test.jsx)
⎿  Wrote 144 lines to client\src\gallery\GalleryPage.test.jsx
1 import { describe, it, expect, beforeAll, afterAll } from 'vites
t';
2 import { render, screen, within, fireEvent } from '@testing-libr
ary/react';
3 import { MemoryRouter, useLocation } from 'react-router';
4 import App from '../App.jsx';
5 import { photos } from './photos.js';
6
7 // jsdom chưa có showModal/close cho <dialog> → polyfill tối thi
ểu đúng hành vi trình duyệt:
… +137 lines (ctrl+o to expand)

Ran 3 shell commands (ctrl+o to expand)

● Cả bộ test đột nhiên lỗi, kể cả các test cũ đã xanh lúc H2.1. Mình xem lỗi chi
tiết.

Ran 2 shell commands (ctrl+o to expand)

● Lỗi chỉ xảy ra trong Git Bash, vì Vitest nạp hai bản module do khác chữ
hoa/thường ở ổ đĩa (D: và d:). Từ giờ mình sẽ chạy test bằng PowerShell.
· summary

Ran 2 shell commands · 2 failed (ctrl+o to expand)

● H2.2 🔴: 13 test gallery mới đều đỏ vì chưa có route /gallery. 126 test cũ vẫn
xanh.

Hai điều cần biết:

- jsdom chưa hỗ trợ showModal()/close() của <dialog>, nên file test tự giả lập
  hai hàm này (polyfill ngay trong file, không đụng setupTests.js).
- Chạy Vitest từ Git Bash thì mọi test đều lỗi ("failed to find the current
  suite"), nghi do lệch hoa/thường ký tự ổ đĩa. Chạy bằng PowerShell hoặc
  terminal VS Code thì bình thường. Code không có vấn đề gì.

git add client/src/gallery/GalleryPage.test.jsx
git commit -m "test: add failing tests for gallery deep links"

> tiếp

● Write(client\src\gallery\GalleryPage.jsx)
⎿  Wrote 62 lines to client\src\gallery\GalleryPage.jsx
1 import { Link, useSearchParams } from 'react-router';
2 import { photos, CATEGORIES, CATEGORY_IDS } from './photos.js';
3
4 // URL là nguồn sự thật: category và photoId chỉ đọc từ useSearc
hParams, không copy vào useState.
5 export default function GalleryPage() {
6 const [searchParams, setSearchParams] = useSearchParams();
7
8 const rawCategory = searchParams.get('category');
9 const category = CATEGORY_IDS.includes(rawCategory) ? rawCateg
… +54 lines (~2 KB) (ctrl+o to expand)

Read 1 file (ctrl+o to expand)

● Update(client\src\App.jsx)
⎿  Added 1 line
24 <NavLink to="/form" className={navLinkClass}>Form</Na
vLink>
25 <NavLink to="/forum/nasa" className={navLinkClass}>Fo
rum</NavLink>
26 <NavLink to="/dossier" className={navLinkClass}>Tribu
nal</NavLink>
27 + <NavLink to="/gallery" className={navLinkClass}>Galle
+ry</NavLink>  
 28 </nav>
29 </header>
30 <Outlet />

● Update(client\src\App.jsx)
⎿  Added 2 lines, removed 1 line
54 <Route index element={<p>Chọn một tuyển thủ</p>} />
55 <Route path=":playerID" element={<DossierView />} />
56 </Route>
57 - <Route path="_" element={<main><NotFound /></main>} />
57 + <Route path="gallery" element={<main><GalleryPage /></m
+ain>} />  
 58 + <Route path="_"element={<main><NotFound /></main>} />  
 59 </Route>
60 </Routes>
61 );
● Update(client\src\App.jsx)
⎿  Added 1 line
6 import ForumPage from './forum/ForumPage.jsx';
7 import DossierLayout from './tribunal/DossierLayout.jsx';
8 import DossierView from './tribunal/DossierView.jsx';
9 +import GalleryPage from './gallery/GalleryPage.jsx';  
 10 import NotFound from './NotFound.jsx';
11 import { navLinkClass } from './navLinkClass.js';
12

● Update(client\src\App.test.jsx)
⎿  Added 1 line, removed 1 line
17 expect(screen.getByRole('heading', { level: 1, name: 'Lab 4
' })).toBeInTheDocument();
18 });
19
20 - it('nav gốc có link tới /people, /form, /forum/nasa, /dossier
-', () => {  
 20 + it('nav gốc có link tới /people, /form, /forum/nasa, /dossier
+, /gallery', () => {  
 21 renderAt('/');
22 const nav = screen.getByRole('navigation', { name: 'Điều hư
ớng chính' });
23 const hrefs = within(nav).getAllByRole('link').map((a) => a
.getAttribute('href'));

● Update(client\src\App.test.jsx)
⎿  Added 1 line, removed 1 line
21 renderAt('/');
22 const nav = screen.getByRole('navigation', { name: 'Điều hư
ớng chính' });
23 const hrefs = within(nav).getAllByRole('link').map((a) => a
.getAttribute('href'));
24 - expect(hrefs).toEqual(['/people', '/form', '/forum/nasa', '
-/dossier']);  
 24 + expect(hrefs).toEqual(['/people', '/form', '/forum/nasa', '
+/dossier', '/gallery']);  
 25 });
26
27 it('link "Danh bạ" ở nav gốc active khi đang ở route con /peo
ple/2', () => {

● Thêm CSS grid cho gallery rồi chạy test.

Ran 2 shell commands · 1 failed (ctrl+o to expand)

● H2.3 🟢: 133/139 xanh, gồm 7 test filter, grid và nav. Còn 6 test đỏ, đều là
test lightbox <dialog> của H2.4.

Mình đã sửa test cũ App.test.jsx (danh sách link ở nav gốc thêm /gallery),
cùng lý do như lúc H1.3 thêm Tribunal.

git add client/src/gallery/GalleryPage.jsx client/src/App.jsx
client/src/App.test.jsx client/src/index.css
git commit -m "feat: gallery filters with search params"

> tiếp

● Write(client\src\gallery\Lightbox.jsx)
⎿  Wrote 39 lines to client\src\gallery\Lightbox.jsx
1 import { useEffect, useId, useRef } from 'react';
2
3 /\*_
4 _ Lightbox bằng <dialog> gốc. Chỉ được render khi URL có photoI
d hợp lệ → URL là nguồn sự thật.
5 _ Mọi cách đóng (nút ✕, Esc, click nền) đều đi qua dialog.close
() → sự kiện "close" → onClose
6 _ (một đường duy nhất để xoá photoId).
7 \*/
8 export default function Lightbox({ photo, onClose }) {
… +31 lines (ctrl+o to expand)

● Update(client\src\gallery\GalleryPage.jsx)
⎿  Added 19 lines
18 });
19 }
20
21 + // photoId sai → undefined → không render dialog.  
 22 + const photoId = searchParams.get('photoId');  
 23 + const openPhoto = photos.find((p) => p.id === photoId);  
 24 +  
 25 + function closePhoto() {  
 26 + // replace: đóng không tạo thêm mục lịch sử. Giữ category.
27 + setSearchParams(  
 28 + (prev) => {  
 29 + const next = new URLSearchParams(prev);  
 30 + next.delete('photoId');  
 31 + return next;  
 32 + },  
 33 + { replace: true },  
 34 + );  
 35 + // Trả focus theo photoId (đúng cả khi mở bằng deep link, k
+hông có thumbnail nào được bấm).  
 36 + // Thumbnail có thể không hiện nếu ảnh khác category đang l
+ọc → optional chaining.  
 37 + document.querySelector(`[data-photo-id="${CSS.escape(photoI
         +d)}"]`)?.focus();  
 38 + }  
 39 +  
 40 const filters = [{ id: null, label: 'Tất cả' }, ...CATEGORIES
];
41
42 return (

● Update(client\src\gallery\GalleryPage.jsx)
⎿  Added 2 lines
76 </li>
77 ))}
78 </ul>
79 +  
 80 + {openPhoto && <Lightbox photo={openPhoto} onClose={closeP
+hoto} />}  
 81 </section>
82 );
83 }

● Update(client\src\gallery\GalleryPage.jsx)
⎿  Added 1 line
1 import { Link, useSearchParams } from 'react-router';
2 import { photos, CATEGORIES, CATEGORY_IDS } from './photos.js';
3 +import Lightbox from './Lightbox.jsx';  
 4
5 // URL là nguồn sự thật: category và photoId chỉ đọc từ useSearc
hParams, không copy vào useState.
6 export default function GalleryPage() {

Ran 2 shell commands · 1 failed (ctrl+o to expand)

● Trùng tên với hàm openPhoto có sẵn. Mình đổi tên biến.

Ran 2 shell commands · 1 failed (ctrl+o to expand)

● Test Esc gọi dialog.close() ngoài act() nên React chưa cập nhật state kịp; lỗi
nằm ở test tôi viết ở H2.2, không phải ở code. · summary

Ran 2 shell commands (ctrl+o to expand)

● H2.4 🟢: client 139/139 xanh.

Mình có sửa 1 dòng trong test của H2.2: test Esc gọi dialog.close() mà không
bọc act(), nên state chưa kịp cập nhật khi test kiểm tra. Lỗi nằm ở test,
không phải ở code.

git add client/src/gallery/Lightbox.jsx client/src/gallery/GalleryPage.jsx
client/src/gallery/GalleryPage.test.jsx client/src/index.css
git commit -m "feat: native dialog lightbox"

> tiếp

Ran 4 shell commands (ctrl+o to expand)

● Cả hai chỉ số bắt buộc đều đã 100. Mình sửa luôn 3 lỗi nhỏ còn lại cho sạch
(favicon 404, thiếu meta description, thiếu robots.txt), rồi đo lại.

Ran 5 shell commands (ctrl+o to expand)

● H2.5 🟢: client 139/139 xanh. Lighthouse đo trên production build (npm run
build && npm run preview), cấu hình mobile:

┌──────────────────────────┬─────────────┬───────────────┬───────────┬─────┐
│ URL │ Performance │ Accessibility │ Best │ SEO │
│ │ │ │ Practices │ │
├──────────────────────────┼─────────────┼───────────────┼───────────┼─────┤
│ /gallery │ 100 │ 100 │ 100 │ 100 │
├──────────────────────────┼─────────────┼───────────────┼───────────┼─────┤
│ /gallery?category=city&p │ │ │ │ │
│ hotoId=bridge (dialog │ 100 │ 100 │ 100 │ 100 │
│ đang mở) │ │ │ │ │
└──────────────────────────┴─────────────┴───────────────┴───────────┴─────┘

Lần đo đầu, Performance và Accessibility đã 100 sẵn. Lighthouse chỉ báo 3 lỗi
nhỏ ở mục khác, mình đã sửa: favicon trả 404, thiếu meta description, thiếu
robots.txt.

Còn một việc cần bạn: tự chụp 2 ảnh màn hình Lighthouse vào docs/img/, tên
file đã liệt kê sẵn ở cuối docs/verification.md. Báo cáo HTML đầy đủ đã lưu ở
docs/lighthouse/ (khoảng 1.1 MB). Nếu không muốn đưa file nặng vào repo thì bỏ
thư mục này khỏi lệnh git add.

git add client/index.html client/public/robots.txt docs/verification.md
docs/lighthouse
git commit -m "perf: lighthouse and wcag fixes for gallery"

Các task theo thứ tự bạn đưa đã xong hết. H1.6 và H3 chờ bạn cài MongoDB.

> tiếp

Ran 1 shell command (ctrl+o to expand)

● Answered Claude's questions:
⎿  · Các task bạn xếp lịch (đến H2.5) đã xong. H1.6 và H3 cần MongoDB, nhưng
máy vẫn chưa có: cổng 27017 đóng, không có service, không có lệnh mongod.
Làm gì tiếp? → Làm phần không cần DB trước

● Bắt đầu H3.1 vì đây là phần không cần DB; mình đã cài mongoose nhưng chưa chạy
seed được do máy chưa có MongoDB. · summary

Ran 3 shell commands (ctrl+o to expand)

● H3.1 🟢: server 27/27 xanh, hai model load được. npm run seed chưa chạy được
vì máy chưa có MongoDB, khi nào bạn cài Mongo thì mình chạy.

Bạn cần duyệt phần "Chốt chi tiết (đề xuất)" của H3 trong docs/contracts.md:

- profileId không tồn tại thì trả 404.
- Gọi DELETE với id sai định dạng thì trả 404, không phải 400.
- Server không chặn swipe trùng profile, vì client đã bỏ profile đó khỏi deck.
- Khi lỗi thì rollback, cách làm ghi trong mục "Đồng bộ server (H3.5)".

Task kế là H3.2 (test đỏ). Phần test API cần MongoDB nên mình đề xuất tách:
H3.2 lần này chỉ viết test phía client (score, deck, undo LIFO, phím tắt), còn
test API viết cùng H3.3 khi đã có Mongo. Bạn đồng ý thì gõ "tiếp".

git add .env.example docs/contracts.md server/package.json
server/package-lock.json server/models/Profile.js server/models/Swipe.js
server/seed.js
git commit -m "docs: swipe deck contract"

> tiếp

● H3.2: chỉ viết test phía client, theo đề xuất bạn đã đồng ý.

Ran 2 shell commands · 1 failed (ctrl+o to expand)

● H3.2 (phần client) 🔴: 2 file test mới đỏ vì chưa có score.js và
SwipeDeck.jsx. 139 test cũ vẫn xanh. Test API (POST 201/400, DELETE 204/404)
sẽ viết cùng H3.3 khi đã có MongoDB.

git add client/src/swipe/score.test.js client/src/swipe/SwipeDeck.test.jsx
git commit -m "test: add failing tests for swipe deck"

Task kế theo WBS là H3.3 (API, cần Mongo). Nếu Mongo vẫn chưa có, mình sẽ làm
H3.4 (SwipeDeck) trước.

> H3.4 (SwipeDeck) trước.

Ran 2 shell commands (ctrl+o to expand)

● H3.4 🟢: client 161/161 xanh, gồm 22 test swipe.

SwipeDeck hiện chỉ nhận profiles qua props và chưa gắn vào route. Route /swipe
(kèm link trên nav) sẽ thêm ở H3.5, lúc nối API.

git add client/src/swipe/score.js client/src/swipe/SwipeDeck.jsx
client/src/index.css
git commit -m "feat: swipe deck with lifo undo and derived score"

> tiếp

Ran 1 shell command (ctrl+o to expand)

● Mongo vẫn chưa có, nên mình làm H3.5 phía client trước, test dùng fetch giả.
H3.3 (API thật) để khi bạn cài xong Mongo.

● Write(client\src\swipe\SwipePage.test.jsx)
⎿  Wrote 145 lines to client\src\swipe\SwipePage.test.jsx
1 import { describe, it, expect, vi, beforeEach, afterEach } from '
vitest';
2 import { render, screen, fireEvent, within, act } from '@testing-
library/react';
3 import { MemoryRouter } from 'react-router';
4 import App from '../App.jsx';
5
6 const PROFILES = [
7 { \_id: 'p1', name: 'Minh Anh', age: 22, bio: 'Bio 1', photo: '/
photos/team.webp' },
… +138 lines (ctrl+o to expand)

Ran 1 shell command · 1 failed (ctrl+o to expand)

● Test đã đỏ. Giờ implement.

Ran 1 shell command (ctrl+o to expand)

● Giờ thêm tham số api vào SwipeDeck (optimistic + rollback).

Searched for 1 pattern, ran 1 shell command (ctrl+o to expand)

● Đã áp dụng đủ. Giờ thêm route /swipe và link nav, sửa App.test, rồi chạy test.

Ran 2 shell commands (ctrl+o to expand)

● Mình đã tìm ra lỗi định dạng ở <Route path="\*"element=...> do H2.3 gây ra
(thiếu dấu cách), và đang sửa luôn. · summary

Ran 1 shell command (ctrl+o to expand)

● H3.5 (phần client) 🟢: client 169/169 xanh. Mình viết 8 test cho SwipePage
(tải profile có huỷ request, gửi POST/DELETE khi swipe/undo, rollback khi
server lỗi) và cho chúng đỏ trước khi code.

Việc ngoài phạm vi task:

- Mình sửa App.test.jsx: danh sách link nav thêm /swipe, giống các lần trước.
- App.jsx có một dòng <Route path="\*"element= thiếu dấu cách, do Edit của mình
  ở H2.3. Code vẫn chạy nên test không bắt được, mình đã sửa luôn.

Phần này chưa thử được với server thật: /swipe sẽ báo "Không tải được hồ sơ"
cho đến khi có MongoDB và H3.3.

git add client/src/swipe/api.js client/src/swipe/SwipePage.jsx
client/src/swipe/SwipePage.test.jsx client/src/swipe/SwipeDeck.jsx
client/src/App.jsx client/src/App.test.jsx
git commit -m "feat: persist swipes to server"

Mọi phần không cần DB đã xong. Còn H1.6 và H3.3 (đều cần MongoDB), sau đó là
H4.

> tiêpd

Ran 1 shell command (ctrl+o to expand)

● MongoDB vẫn chưa có (cổng 27017 đóng, không có service), nên chưa làm tiếp
được H1.6 và H3.3:

- Test API phải chạy với MongoDB thật (MONGODB_URI_TEST), nên không thể có
  test xanh để commit.
- Viết code mà không chạy thử được thì sai Definition of Done.

Các task còn lại:

Task: H1.6 API appeal + form gọi API
Cần Mongo?: Có
Ghi chú:
────────────────────────────────────────
Task: H3.3 API swipe + test POST/DELETE + npm run seed
Cần Mongo?: Có
Ghi chú:
────────────────────────────────────────
Task: H4.1 bổ sung AI_FAILURE_AUDIT.md
Cần Mongo?: Không
Ghi chú: Phần phân tích bạn tự viết. Mình liệt kê được các lỗi AI thật đã
gặp làm nguyên liệu, ví dụ: Python ghi CRLF, Edit làm mất dấu cách, test
Esc thiếu act().
────────────────────────────────────────
Task: H4.2 docs/defense-notes.md
Cần Mongo?: Không
Ghi chú: Nên viết sau H1.6/H3.3 để mô tả đúng phần server.
────────────────────────────────────────
Task: H4.3 log prompt
Cần Mongo?: Không
Ghi chú: Nên làm cuối cùng.

Bạn chọn một trong hai:

1. Cài MongoDB Community Server, nhớ chọn "Install as a Service", rồi gõ
   "tiếp". Mình làm H1.6 → H3.3 và chạy seed.
2. Gõ "H4.1": mình soạn danh sách lỗi AI làm nguyên liệu cho audit trong lúc
   bạn cài Mongo.

> <ide_opened_file>The user opened the file d:\Execersice\Lab4\.env in the IDE.
> This may or may not be related to the current task.</ide_opened_file>

> MongoDB dùng Atlas, MONGODB_URI và MONGODB_URI_TEST đã có trong .env
> (mongodb+srv). Kiểm tra kết nối (không in connection string ra màn hình). Nếu
> OK thì làm H1.6 → H3.3 + chạy npm run seed, mỗi task dừng đưa lệnh commit
> như cũ.

Ran 1 shell command (ctrl+o to expand)

● Node không tra được bản ghi SRV của Atlas. Mình kiểm tra DNS của hệ thống.

Ran 2 shell commands (ctrl+o to expand)

● Nguyên nhân là Node trên máy này dùng DNS 127.0.0.1, nơi không có DNS nào
chạy, còn Windows dùng DNS của card mạng. Mình đang thử kết nối Atlas bằng một
chuỗi không-SRV tạm trong bộ nhớ để kiểm tra. · summary

Ran 1 shell command (ctrl+o to expand)

● Answered Claude's questions:
⎿  · Atlas kết nối được (cả lab4 và lab4_test đều ping OK). Vấn đề duy nhất:
Node trên máy này dùng DNS 127.0.0.1 nên không tra được bản ghi SRV của
chuỗi mongodb+srv:// (lỗi querySrv ECONNREFUSED). Sửa thế nào? → Đổi .env
sang mongodb:// (Recommended)

Ran 1 shell command (ctrl+o to expand)

● Đã kết nối được Atlas, lab4 và lab4_test đều OK. Bản .env cũ đã sao lưu vào
scratchpad. Bắt đầu H1.6.

Listed 1 directory, ran 1 shell command · 1 failed (ctrl+o to expand)

● Lỗi Vitest lúc chạy từ Git Bash lại xuất hiện, mình chuyển sang PowerShell.

Ran 1 shell command · 1 failed (ctrl+o to expand)

● Đỏ đúng lý do (chưa có route). Kết nối Atlas trong test hoạt động. Giờ
implement.

Ran 1 shell command (ctrl+o to expand)

● Update(server\app.js)
⎿  Added 4 lines
44 res.status(201).json(message);
45 });
46
47 + // Homework H1 (Mongo): cần mongoose đã connect (server.js /
+test helper).  
 48 + app.use('/api/time', timeRouter);  
 49 + app.use('/api/appeals', appealsRouter);  
 50 +  
 51 // Error middleware: Express nhận diện nhờ đủ 4 tham số, nên
giữ `_next`.
52 // Express 5 tự chuyển promise bị reject trong async handler
tới đây.
53 app.use((err, \_req, res, \_next) => {

● Update(server\app.js) ⎿  Added 2 lines
3 import { randomUUID } from 'node:crypto';
4 import { createDb } from './db.js';
5 import { validateMessage } from './validate.js';
6 +import { timeRouter } from './routes/time.js';  
 7 +import { appealsRouter } from './routes/appeals.js';  
 8
9 export const DEFAULT_CLIENT_ORIGIN = 'http://localhost:5173';
10

Ran 1 shell command (ctrl+o to expand)

● Server xong (38/38). Giờ nối form client gọi POST /api/appeals.

Read 2 files (ctrl+o to expand)

● Cập nhật test trước (submit hợp lệ giờ là gọi API), rồi sửa form.

Ran 2 shell commands · 1 failed (ctrl+o to expand)

● Update(client\src\tribunal\AppealForm.jsx)
⎿  Added 24 lines, removed 1 line
34 event.currentTarget.elements.namedItem(Object.keys(errors
)[0])?.focus();
35 return;
36 }
37 - setSubmitted({ playerID, ...values });  
 37 + if (sending) return; // chống gửi trùng khi đang chờ server
38 + void sendAppeal({ playerID, ...values });  
 39 }
40
41 + // Side effect do người dùng bấm → làm trong handler, không c
+ần effect.  
 42 + // Bắt mọi lỗi → không unhandled rejection.  
 43 + async function sendAppeal(payload) {  
 44 + setSending(true);  
 45 + setServerError(null);  
 46 + try {  
 47 + const res = await fetch('/api/appeals', {  
 48 + method: 'POST',  
 49 + headers: { 'Content-Type': 'application/json' },  
 50 + body: JSON.stringify(payload),  
 51 + });  
 52 + const body = await res.json().catch(() => ({}));  
 53 + if (!res.ok) throw new Error(body.error ?? `HTTP ${res.st
         +atus}`);  
 54 + setSubmitted(body); // hiển thị bản server đã lưu (có \_id
+, createdAt, giá trị đã trim)  
 55 + } catch (err) {  
 56 + setSubmitted(null);  
 57 + setServerError(`Không gửi được kháng cáo: ${err.message}`
+);  
 58 + } finally {  
 59 + setSending(false);  
 60 + }  
 61 + }  
 62 +  
 63 return (
64 <FormContext value={{ values, errors, touched, submitAttemp
          ted, handleChange, handleBlur }}>
65 <form className="simple-form" noValidate onSubmit={handle
Submit} aria-label="Đơn kháng cáo">

● Update(client\src\tribunal\AppealForm.jsx)
⎿  Added 15 lines, removed 2 lines
62
63 return (
64 <FormContext value={{ values, errors, touched, submitAttemp
          ted, handleChange, handleBlur }}>
65 - <form className="simple-form" noValidate onSubmit={handle
-Submit} aria-label="Đơn kháng cáo">  
 65 + <form  
 66 + className="simple-form"  
 67 + noValidate  
 68 + onSubmit={handleSubmit}  
 69 + aria-label="Đơn kháng cáo"  
 70 + aria-busy={sending}  
 71 + >  
 72 <InputField name="reason" label="Lý do kháng cáo" />
73 <InputField name="evidenceUrl" label="Link bằng chứng"
          type="url" inputMode="url" />
74 <InputField name="email" label="Email" type="email" aut
          oComplete="email" />
69 - <button type="submit">Gửi kháng cáo</button>  
 75 + <button type="submit" disabled={sending}>  
 76 + {sending ? 'Đang gửi…' : 'Gửi kháng cáo'}  
 77 + </button>  
 78 + {serverError && (  
 79 + <p role="alert" className="field-error">  
 80 + {serverError}  
 81 + </p>  
 82 + )}  
 83 </form>
84 {submitted && <ShowData data={submitted} />}
85 </FormContext>

● Update(client\src\tribunal\AppealForm.jsx)
⎿  Added 2 lines
13 const [touched, setTouched] = useState({});
14 const [submitAttempted, setSubmitAttempted] = useState(false)
;
15 const [submitted, setSubmitted] = useState(null);
16 + const [sending, setSending] = useState(false);  
 17 + const [serverError, setServerError] = useState(null);  
 18
19 const errors = validateAppeal(values);
20 const isValid = Object.keys(errors).length === 0;

Ran 2 shell commands (ctrl+o to expand)

● Chạy thử server thật với Atlas.

Ran 1 shell command (ctrl+o to expand)

● H1.6 🟢: server 38/38 xanh (11 test API chạy trên Atlas lab4_test), client
172/172 xanh. Đã chạy thử npm start thật: server kết nối được DB lab4,
/api/time và /api/appeals/himass đều trả 200.

- Kết nối Atlas: Node trên máy này dùng DNS 127.0.0.1 nên không tra được bản
  ghi SRV. Mình đã đổi 2 biến trong .env sang chuỗi mongodb:// 3 host như bạn
  chọn. .env không được commit, bản cũ ở
  C:\Users\NHATHU~1\AppData\Local\Temp\claude\c7e873e838f20a3d\36655437-1ecd-4
  a3c-a91b-54bac2bd2b5b\scratchpad\env.backup.
- Test cũ đã sửa: viết lại AppealForm.test.jsx, vì submit hợp lệ giờ gọi API
  thay vì hiện ShowData ngay. Có thêm 3 test mới: chống gửi trùng, server trả
  400, lỗi mạng.
- npm test ở server giờ cần mạng và Atlas.

git add server/app.js server/server.js server/models/Appeal.js
server/routes/time.js server/routes/appeals.js server/appeals.test.js
server/test/mongo.js client/src/tribunal/AppealForm.jsx
client/src/tribunal/AppealForm.test.jsx
git commit -m "feat: appeal api with mongoose 8"

> Đã commit H1.6. Trong .env.example thêm dòng comment ví dụ dạng Atlas
> (mongodb+srv://<user>:<password>@<cluster>/lab4 và dạng mongodb://host1,host2
> ,host3/lab4?tls=true&authSource=admin&replicaSet=<name>), placeholder thôi,
> không có giá trị thật — gộp vào commit của H3.3. Tiếp H3.3 + npm run seed.

Ran 1 shell command (ctrl+o to expand)

● Update(.env.example)
⎿  Added 5 lines
12
13 # --- MongoDB (homework H1 appeal, H3 swipe) — Mongoose 8 ---
14 # Server throw ngay khi khởi động nếu thiếu MONGODB_URI (không
có giá trị mặc định ẩn).
15 +# Dùng MongoDB Atlas thay cho local — chỉ là placeholder, thay
+<...> bằng giá trị của bạn:  
 16 +# MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/lab4
17 +# Nếu Node báo "querySrv ECONNREFUSED" (DNS không tra được SRV)
+, dùng dạng chuẩn (lấy host trên Atlas):  
 18 +# MONGODB_URI=mongodb://<user>:<password>@<host1>:27017,<host
+2>:27017,<host3>:27017/lab4?tls=true&authSource=admin&replicaSe
+t=<name>  
 19 +# MONGODB_URI_TEST giống hệt nhưng đổi tên DB thành lab4_test.
20 MONGODB_URI=mongodb://localhost:27017/lab4
21 # DB riêng cho test: dữ liệu bị xoá sau mỗi test, KHÔNG trỏ vào
DB dev.
22 MONGODB_URI_TEST=mongodb://localhost:27017/lab4_test

● Giờ viết test API swipe (đỏ trước).

Ran 5 shell commands · 1 failed (ctrl+o to expand)

● Xoá import mongoose không còn dùng, rồi chạy seed và thử API thật.

Ran 2 shell commands (ctrl+o to expand)

● H3.3 🟢: server 53/53 xanh (15 test API swipe trên Atlas lab4_test).

npm run seed chạy 2 lần đều ra đúng 10 profile trong lab4, tức chạy lại không
bị nhân đôi dữ liệu. Đã thử server thật: GET trả 10 profile, POST swipe trả về
swipe vừa tạo, DELETE trả 204.

.env.example đã thêm 2 dòng comment ví dụ Atlas, chỉ có placeholder <...>,
không có giá trị thật. Ngoài ra mình tắt \_\_v ở model Profile và Swipe để kết
quả JSON khớp contract.

git add .env.example server/app.js server/routes/swipe.js server/swipe.test.js
server/models/Profile.js server/models/Swipe.js
git commit -m "feat: swipe api with mongoose 8"

Mọi task code của H1–H3 đã xong. Còn H4: 4.1 audit (bạn tự viết phần phân
tích), 4.2 defense notes, 4.3 log prompt.

> <ide_opened_file>The user opened the file
> d:\Execersice\Lab4\AI_FAILURE_AUDIT.md in the IDE. This may or may not be
> related to the current task.</ide_opened_file>

> Làm H4.1: liệt kê các lỗi AI thật đã gặp trong homework (CRLF, mất dấu cách,
> thiếu act(), tự commit nếu có, test API swipe viết cùng implementation...)
> thành khung trong AI_FAILURE_AUDIT.md, để trống phần "Cách phát hiện" và
> "Phân tích" cho tôi tự viết. Sau đó H4.2 docs/defense-notes.md. Mỗi task dừng
> đưa lệnh commit.

Read 1 file, ran 1 shell command (ctrl+o to expand)

● Update(AI_FAILURE_AUDIT.md)
⎿  Added 6 lines
17 | 6 | 3.3 | `Race condition` — test unmount không
bắt được lỗi thiếu guard | Thấp | Đã ghi nhận, có test k
hác bù |
18 | 7 | 1.1–1.4 | `Khác` — liệt kê file đã exclude vào k
ế hoạch commit | Thấp | Đã sửa
|
19 | 8 | 1.4 | `Khác` — lazy chunk không có Error Bou
ndary | Trung bình | Phát hiện khi kiểm chứ
ng, chưa sửa |
20 +| 9 | H1.3 | `Khác` — script sửa file đổi line endi
+ng LF → CRLF | Thấp | Đã sửa trước commit  
 + |  
 21 +| 10 | H2.3 → lộ H3.5 | `Khác` — Edit làm mất dấu cách trong J
+SX `<Route path="*"element=` | Thấp | Đã sửa (commit 0e5b329
+) |  
 22 +| 11 | H2.2 → lộ H2.4 | `Khác` — test gọi `dialog.close()` ngo
+ài `act()` | Trung bình | Đã sửa test  
 + |  
 23 +| 12 | H2.4 | `Khác` — khai báo trùng tên `openPhoto
         +` (parse error) | Thấp | Đã sửa trước commit  
 + |  
 24 +| 13 | H1.2 | `Khác` — test 404 xanh ngay từ đầu (kh
+ông fail-first) | Thấp | Đã ghi nhận  
 + |  
 25 +| 14 | H3.2/H3.3 | `Khác` — test API swipe commit cùng im
+plementation | Trung bình | Lệch quy trình, đã ghi + nhận |  
 26
27 Loại lỗi: `Router v5 syntax` · `useEffect loop` · `Hallucinated
           API` · `Hardcoded secret` · `Mongoose callback` · `Missing a11
          y` · `Race condition` · `Khác`
28

● Update(AI*FAILURE_AUDIT.md)
⎿  Added 86 lines, removed 1 line
174
175 ---
176
177 -Test API swipe viết cùng lúc với implementation (commit 846b02
-a) vì ở H3.2 chưa có MongoDB; đã đảm bảo test chạy xanh với At
-las.  
 177 +# Homework (H1–H3)  
 178 +  
 179 +> Mục #9–#14: AI liệt kê triệu chứng + cách sửa từ log thật. * +*"Cách phát hiện (kiểm chứng thủ công)"** và **"Phân tích"** d
+o người làm lab tự viết.  
 180 +  
 181 +## Mục #9 — Script Python ghi lại file với line ending CRLF  
 182 +  
 183 +- **Task / Commit:** H1.3 — `feat: dossier routes and dispropo
          +rtionality matrix` (sửa trước khi commit)  
 184 +- **AI đã sinh ra:** dùng Python `open(p, 'w')` (text mode trê
+n Windows) để chèn route vào `App.jsx` và sửa `App.test.jsx`;
+sau đó "sửa" bằng `sed 's/$/\r/'` (nghĩ file gốc là CRLF) → th
+ành `\r\r\n`.  
 185 +- **Triệu chứng:** `git diff --stat` báo `App.jsx | 113 ++++--
          +--`, `App.test.jsx | 74 ++++----` — cả file bị đổi dù chỉ thêm + vài dòng. Repo dùng LF.  
 186 +- **Cách sửa:** `sed -i 's/\r//g'` đưa về LF; diff còn `7 +` v
+à `4 +-`. Các lần sau sửa bằng Edit hoặc Python với `newline='
          +'`, kiểm tra bằng `file <path>` (không có "CRLF").  
 187 +- **Cách phát hiện (kiểm chứng thủ công):\*\*  
 188 + > *(người làm lab tự viết)_  
 189 +- **Phân tích:**  
 190 + > _(người làm lab tự viết)_  
 191 +  
 192 +---  
 193 +  
 194 +## Mục #10 — Edit làm mất dấu cách: `<Route path="*"element={.
          +..}>`  
 195 +  
 196 +- **Task / Commit:** sinh ở H2.3 — `feat: gallery filters with
          + search params` (57ede4a); sửa ở H3.5 — `feat: persist swipes 
          +to server` (0e5b329)  
 197 +- **AI đã sinh ra:** khi chèn route `gallery` trước route `*`, + chuỗi thay thế không giữ dấu cách sau `path="*"`:  
 198 + `jsx                                                      
      199 +  <Route path="*"element={<main><NotFound /></main>} />       
      200 +  `  
 201 +- **Triệu chứng:** không lỗi runtime, test vẫn xanh (JSX parse
+r chấp nhận) → lọt vào commit. Chỉ thấy khi đọc diff `App.jsx` + ở H3.5.  
 202 +- **Cách sửa:** `<Route path="*" element={<main><NotFound /></
          +main>} />`.  
 203 +- **Cách phát hiện (kiểm chứng thủ công):**  
 204 + > _(người làm lab tự viết)_  
 205 +- **Phân tích:**  
 206 + > _(người làm lab tự viết)_  
 207 +  
 208 +---  
 209 +  
 210 +## Mục #11 — Test Esc gọi `dialog.close()` ngoài `act()`  
 211 +  
 212 +- **Task / Commit:** sinh ở H2.2 — `test: add failing tests fo
          +r gallery deep links` (2e435ff); sửa ở H2.4 — `feat: native di
          +alog lightbox` (62c9789)  
 213 +- **AI đã sinh ra:**  
 214 + `jsx                                                      
      215 +  dialog.close(); // trình duyệt gọi close() khi nhấn Esc     
      216 +  expect(location()).toBe('/gallery');                        
      217 +  `  
 218 +- **Triệu chứng:** sau khi implement Lightbox, đúng 1 test còn + đỏ: `expected '/gallery?photoId=team' to be '/gallery'` — sta
+te update của React chưa được flush vì gọi ngoài `act()` (các
+test khác dùng `fireEvent` đã tự bọc `act`). Test đỏ **sai lý
+do** — code đúng.  
 219 +- **Cách sửa:** `act(() => dialog.close());`  
 220 +- **Cách phát hiện (kiểm chứng thủ công):**  
 221 + > _(người làm lab tự viết)_  
 222 +- **Phân tích:**  
 223 + > _(người làm lab tự viết)_  
 224 +  
 225 +---  
 226 +  
 227 +## Mục #12 — Khai báo trùng tên `openPhoto`  
 228 +  
 229 +- **Task / Commit:** H2.4 — `feat: native dialog lightbox` (sử
+a trước khi commit)  
 230 +- **AI đã sinh ra:** thêm `const openPhoto = photos.find(...)` + trong `GalleryPage` trong khi đã có `function openPhoto(id)`
+từ H2.3.  
 231 +- **Triệu chứng:** `[PARSE_ERROR] Identifier 'openPhoto' has a
          +lready been declared` → 7 file test đỏ (mọi file import `App.j
          +sx`).  
 232 +- **Cách sửa:** đổi biến thành `activePhoto`.  
 233 +- **Cách phát hiện (kiểm chứng thủ công):**  
 234 + > _(người làm lab tự viết)_  
 235 +- **Phân tích:**  
 236 + > _(người làm lab tự viết)_  
 237 +  
 238 +---  
 239 +  
 240 +## Mục #13 — Test `/dossier/abc → 404` xanh ngay từ bước "fail + test"  
 241 +  
 242 +- **Task / Commit:** H1.2 — `test: add failing tests for tribu
          +nal` (4af2fd3)  
 243 +- **AI đã sinh ra:** test kỳ vọng `role="alert"` khi vào `/dos
          +sier/abc`.  
 244 +- **Triệu chứng:** test xanh trước khi có route `/dossier` — r
+oute `*` cũ đã trả 404 cho mọi path lạ. Test không chứng minh
+được 404 guard trong `DossierView` (`findDossier` trả `undefin
          +ed`).  
 245 +- **Cách sửa:** đã ghi chú trong báo cáo H1.2, giữ làm test ch
+ống hồi quy. _(Có thể bổ sung: kiểm tra 404 nằm trong layout — + NavLink "Tuyển thủ" vẫn hiện.)_  
 246 +- **Cách phát hiện (kiểm chứng thủ công):**  
 247 + > _(người làm lab tự viết)_  
 248 +- **Phân tích:**  
 249 + > _(người làm lab tự viết)_  
 250 +  
 251 +---  
 252 +  
 253 +## Mục #14 — Test API swipe commit cùng implementation, không
+có commit "fail test" riêng  
 254 +  
 255 +- **Task / Commit:** H3.2 — `test: add failing tests for swipe
          + deck` (8c1cad8, chỉ test client) · H3.3 — `feat: swipe api wi
          +th mongoose 8` (846b02a, gồm `server/swipe.test.js`)  
 256 +- **AI đã sinh ra / đề xuất:** do lúc H3.2 chưa có MongoDB, AI + tách test API sang H3.3 và viết chung với route.  
 257 +- **Triệu chứng:** WBS yêu cầu H3.2 có test API (POST 201/400, + DELETE 204/404) chạy đỏ trước. Lịch sử git không chứng minh đ
+ược bước đỏ (thực tế đã chạy đỏ 14/15 trước khi viết `routes/s
          +wipe.js`, nhưng không có commit riêng). Tương tự `server/appea
          +ls.test.js` nằm chung commit H1.6.  
 258 +- **Cách sửa:** ghi nhận lệch quy trình; test đã chạy xanh với + Atlas (`lab4_test`).  
 259 +- **Cách phát hiện (kiểm chứng thủ công):**  
 260 + > _(người làm lab tự viết)_  
 261 +- **Phân tích:**  
 262 + > _(người làm lab tự viết)\_

Ran 1 shell command (ctrl+o to expand)

● H4.1 xong. Mình đã thêm các mục #9 đến #14 vào AI_FAILURE_AUDIT.md, mỗi mục
kèm hash commit. Các mục mới đều còn để trống phần "Cách phát hiện" và "Phân
tích" cho bạn viết:

- #9: script Python đổi line ending sang CRLF.
- #10: mất dấu cách trong <Route path="\*"element=.
- #11: test Esc thiếu act().
- #12: khai báo trùng tên openPhoto.
- #13: test 404 đã xanh ngay từ bước viết test đỏ.
- #14: test API commit chung với code.

Hai điểm bạn cần biết:

- Tự commit: không có trường hợp nào, mình chưa chạy git commit hay git push
  lần nào. Lần đổi folder sang hw1 có git mv (thay đổi đã vào staging) nhưng
  bạn yêu cầu trước và đã hoàn tác trước khi commit, nên mình không ghi thành
  mục lỗi.
- Dòng ghi chú cuối file của bạn (test API swipe viết cùng implementation) đã
  được chuyển thành mục #14.

git add AI_FAILURE_AUDIT.md
git commit -m "docs: update ai failure audit for homework"

Gõ "tiếp" để mình làm H4.2 (docs/defense-notes.md).

> <ide_opened_file>The user opened the file
> d:\Execersice\Lab4\client\package.json in the IDE. This may or may not be
> related to the current task.</ide_opened_file>

> Đã commit H4.1. Tiếp H4.2: docs/defense-notes.md. Với mỗi homework: sơ đồ
> luồng dữ liệu ngắn, state nằm ở đâu và vì sao (local/context/URL/server), 3
> câu thầy dễ hỏi + câu trả lời ngắn, và 4 đề live defense (useSearchParams
> sync, cross-field validation, retry backoff, protected route) sẽ sửa ở file
> nào, khoảng mấy dòng. Viết dễ hiểu, câu ngắn. Xong dừng đưa lệnh commit.

Ran 1 shell command (ctrl+o to expand)

● Write(docs\defense-notes.md)
⎿  Wrote 161 lines to docs\defense-notes.md
1 # Defense notes — Homework H1–H3
2
3 > Ghi chú để bảo vệ (3 phút + hỏi đáp). Câu ngắn, đọc nhanh.
4 > Nguyên tắc chung: **mỗi dữ liệu chỉ có một nguồn sự thật**. Cá
i gì tính được thì tính trong render, không lưu thêm state.
5
6 ## Tổng quan: state nằm ở đâu
7
8 | Loại state | Dùng khi
| Ví dụ trong lab |
… +153 lines (ctrl+o to expand)

● Update(docs\defense-notes.md) ⎿  Added 1 line, removed 1 line
157 ```      158 
      159  -`App.jsx`: `<Route path="dossier" element={<RequireAuth><Dos
           sierLayout /></RequireAuth>}>`.
      160 -- Trang `/login`: đăng nhập xong → `navigate(location.state?.f
-rom?.pathname ?? '/', { replace: true })`→ về đúng URL ban đầ
          -u.                                                            
      160 +- Trang`/login`: đăng nhập xong → `navigate(location.state?.f
+rom ?? '/', { replace: true })` → về đúng URL ban đầu (giữ cả 
          +`?query`, vì truyền cả object location chứ không chỉ `pathname +`).                                                           
      161  - Cú pháp v7: `<Navigate>`, **không** `<Redirect>` (v5).

● Viết cho: bạn đọc để chuẩn bị bảo vệ, và thầy nếu đọc repo.

H4.2 xong: docs/defense-notes.md. Đây là file tài liệu nên không có test. File
gồm:

- Một bảng tổng quan: mỗi loại state (URL / local / context / server /
  derived) dùng khi nào.
- Mỗi homework có sơ đồ luồng dữ liệu, giải thích state nằm ở đâu và vì sao,
  kèm 3 câu dễ bị hỏi và câu trả lời ngắn.
- 4 đề live defense: sửa ở file nào, khoảng mấy dòng, cách làm.

Bạn cần duyệt đề số 1 (đồng bộ state với URL): mình lấy ví dụ thêm ô tìm ?q=
cho trang danh bạ, vì hiện không còn state local nào hợp để chuyển lên URL.
Gallery đã dùng URL sẵn nên chỉ ghi là mẫu tham khảo. Nếu bạn muốn ví dụ khác
thì báo mình.

git add docs/defense-notes.md
git commit -m "docs: defense notes"

Còn H4.3 (xuất log prompt vào docs/prompts/). Phần này bạn tự xuất từ Claude
Code hoặc báo mình làm.
