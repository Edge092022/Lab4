import { useRef, useState } from 'react';
import { score, remainingDeck } from './score.js';

const THRESHOLD = 50; // px
const KEY_TO_ACTION = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', Backspace: 'undo' };

/** Ngưỡng 50px; ưu tiên trục lệch nhiều hơn; kéo xuống không có hành động. */
function directionFromDrag(dx, dy) {
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx > THRESHOLD) return 'right';
    if (dx < -THRESHOLD) return 'left';
  } else if (dy < -THRESHOLD) {
    return 'up';
  }
  return null;
}

// Nguồn sự thật duy nhất: `history` (stack). Điểm và deck còn lại tính lại mỗi render.
// `api` (tuỳ chọn): { postSwipe, deleteSwipe } → lưu server, optimistic + rollback khi lỗi.
export default function SwipeDeck({ profiles, api = null }) {
  const [history, setHistory] = useState([]);
  const [syncError, setSyncError] = useState(null);
  const [drag, setDrag] = useState(null); // { pointerId, x, y, dx, dy } — chỉ để vẽ thẻ khi kéo

  const deck = remainingDeck(profiles, history);
  const top = deck[0];
  const total = score(history);
  const last = history.at(-1);
  // Swipe cuối còn chờ POST → chưa có _id server để DELETE → chưa cho undo.
  const canUndo = Boolean(last) && !last.pending;

  function swipe(direction) {
    if (!top) return;
    const tempId = crypto.randomUUID();
    const entry = { _id: tempId, profileId: top._id, direction, pending: Boolean(api) };
    setSyncError(null);
    setHistory((prev) => [...prev, entry]); // optimistic
    if (!api) return;
    api
      .postSwipe(entry.profileId, direction)
      .then((saved) => {
        setHistory((prev) => prev.map((s) => (s._id === tempId ? { ...s, _id: saved._id, pending: false } : s)));
      })
      .catch((err) => {
        setHistory((prev) => prev.filter((s) => s._id !== tempId)); // rollback
        setSyncError(`Không lưu được lượt swipe: ${err.message}`);
      });
  }

  function undo() {
    if (!canUndo) return;
    setSyncError(null);
    setHistory((prev) => prev.slice(0, -1)); // LIFO: bỏ phần tử cuối
    if (!api) return;
    api.deleteSwipe(last._id).catch((err) => {
      setHistory((prev) => [...prev, last]); // rollback: đưa lại lên đỉnh stack
      setSyncError(`Không hoàn tác được: ${err.message}`);
    });
  }

  function handleKeyDown(event) {
    const action = KEY_TO_ACTION[event.key];
    if (!action) return;
    event.preventDefault(); // không cuộn trang (mũi tên) / không quay lại trang (Backspace)
    if (action === 'undo') undo();
    else swipe(action);
  }

  function handlePointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId); // vẫn nhận move/up khi ngón tay ra ngoài thẻ
    setDrag({ pointerId: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0 });
  }

  function handlePointerMove(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    setDrag({ ...drag, dx: event.clientX - drag.x, dy: event.clientY - drag.y });
  }

  function handlePointerUp(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const direction = directionFromDrag(event.clientX - drag.x, event.clientY - drag.y);
    setDrag(null);
    if (direction) swipe(direction);
  }

  const dragStyle = drag
    ? { transform: `translate(${drag.dx}px, ${drag.dy}px) rotate(${drag.dx / 20}deg)` }
    : undefined;

  return (
    <section className="swipe" aria-label="Bộ thẻ" tabIndex={0} onKeyDown={handleKeyDown}>
      <p role="status" className="swipe-score">
        Điểm: {total}
      </p>

      <div className="swipe-stage">
        {top ? (
          <article
            key={top._id}
            className="swipe-card"
            data-testid="swipe-card"
            style={dragStyle}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => setDrag(null)}
          >
            <img src={top.photo} alt={`Ảnh của ${top.name}`} width="800" height="600" draggable="false" />
            <h3>
              {top.name}, {top.age}
            </h3>
            <p>{top.bio}</p>
          </article>
        ) : (
          <p className="swipe-empty">Hết hồ sơ rồi. Bấm ↶ để xem lại.</p>
        )}
      </div>

      <div className="swipe-actions">
        <button type="button" aria-label="Bỏ qua" disabled={!top} onClick={() => swipe('left')}>
          ✕
        </button>
        <button type="button" aria-label="Hoàn tác" disabled={!canUndo} onClick={undo}>
          ↶
        </button>
        <button type="button" aria-label="Siêu thích" disabled={!top} onClick={() => swipe('up')}>
          ★
        </button>
        <button type="button" aria-label="Thích" disabled={!top} onClick={() => swipe('right')}>
          ♥
        </button>
      </div>
      {syncError && (
        <p role="alert" className="field-error">
          {syncError}
        </p>
      )}
      <p className="swipe-hint">Phím tắt: ← bỏ qua · → thích · ↑ siêu thích · Backspace hoàn tác</p>
    </section>
  );
}
