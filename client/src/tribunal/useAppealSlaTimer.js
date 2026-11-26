import { useEffect, useState } from 'react';

const TICK_MS = 1000;

const pad = (n) => String(n).padStart(2, '0');

/** ms → "HH:MM:SS" (giờ có thể > 24). Hàm thuần. */
export function formatHMS(ms) {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

/**
 * Đếm ngược SLA không drift: KHÔNG tự trừ dần, mỗi tick đọc lại Date.now().
 * offset = giờ server − giờ client, lấy từ GET /api/time (mount + mỗi lần tab visible lại).
 */
export function useAppealSlaTimer(deadlineISO) {
  const deadline = Date.parse(deadlineISO);
  const [offset, setOffset] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let controller = null;

    function syncOffset() {
      controller?.abort(); // resync mới thay request cũ còn treo
      controller = new AbortController();
      const { signal } = controller;
      fetch('/api/time', { signal })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then(({ now: serverNow }) => {
          if (signal.aborted) return;
          const next = Date.parse(serverNow) - Date.now();
          if (Number.isFinite(next)) setOffset(next);
        })
        // Abort hoặc lỗi mạng → giữ offset hiện tại (ban đầu 0). Bắt hết → không unhandled rejection.
        .catch(() => {});
    }

    const tick = () => setNow(Date.now());

    function handleVisibility() {
      if (document.visibilityState === 'visible') {
        tick(); // tab bị throttle khi ẩn → tính lại ngay, không chờ tick kế
        syncOffset();
      }
    }

    const intervalId = setInterval(tick, TICK_MS);
    document.addEventListener('visibilitychange', handleVisibility);
    syncOffset();

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      controller.abort();
    };
  }, []);

  // Derived trong render: deadline − (Date.now() lúc tick + offset).
  const remainingMs = Math.max(0, deadline - (now + offset));
  return { remainingMs, expired: remainingMs === 0, label: formatHMS(remainingMs) };
}
