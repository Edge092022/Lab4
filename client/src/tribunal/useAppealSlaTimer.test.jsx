import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAppealSlaTimer } from './useAppealSlaTimer.js';

const CLIENT_NOW = Date.parse('2026-11-26T03:00:00.000Z');
const HOUR = 3_600_000;

function timeResponse(iso) {
  return Promise.resolve(new Response(JSON.stringify({ now: iso })));
}

// Đợi promise fetch/json trong hook resolve (microtask), vẫn trong act.
async function flush() {
  await act(async () => {});
}

function setVisibility(state) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
  document.dispatchEvent(new Event('visibilitychange'));
}

let fetchMock;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date'] });
  vi.setSystemTime(CLIENT_NOW);
  // Mặc định: server cùng giờ client (offset 0).
  fetchMock = vi.fn(() => timeResponse(new Date(Date.now()).toISOString()));
  vi.stubGlobal('fetch', fetchMock);
  setVisibility('visible');
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('useAppealSlaTimer', () => {
  it('render đầu: remainingMs đúng, label HH:MM:SS, giờ có thể > 24', async () => {
    const deadline = new Date(CLIENT_NOW + 47 * HOUR + 59 * 60_000 + 59_000).toISOString();
    const { result } = renderHook(() => useAppealSlaTimer(deadline));
    expect(result.current).toEqual({ remainingMs: 47 * HOUR + 59 * 60_000 + 59_000, expired: false, label: '47:59:59' });
    await flush();
  });

  it('gọi GET /api/time 1 lần kèm AbortSignal', async () => {
    renderHook(() => useAppealSlaTimer(new Date(CLIENT_NOW + HOUR).toISOString()));
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/time');
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('áp offset server: server nhanh hơn 10 phút → còn ít hơn 10 phút', async () => {
    fetchMock.mockImplementationOnce(() => timeResponse(new Date(CLIENT_NOW + 10 * 60_000).toISOString()));
    const { result } = renderHook(() => useAppealSlaTimer(new Date(CLIENT_NOW + HOUR).toISOString()));
    await flush();
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.label).toBe('00:49:59');
  });

  it('mỗi tick tính lại từ đồng hồ, KHÔNG tự trừ dần (zero drift)', async () => {
    const { result } = renderHook(() => useAppealSlaTimer(new Date(CLIENT_NOW + HOUR).toISOString()));
    await flush();
    // Giả lập tab bị throttle: đồng hồ hệ thống nhảy 30s mà interval chưa chạy.
    vi.setSystemTime(Date.now() + 30_000);
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.label).toBe('00:59:29');
  });

  it('visibilitychange → visible: tính lại ngay (không chờ tick) + resync offset', async () => {
    const { result } = renderHook(() => useAppealSlaTimer(new Date(CLIENT_NOW + HOUR).toISOString()));
    await flush();
    setVisibility('hidden');
    vi.setSystemTime(Date.now() + 5 * 60_000); // tab ẩn 5 phút, interval không chạy
    act(() => setVisibility('visible'));
    expect(result.current.label).toBe('00:55:00');
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('hidden không resync', async () => {
    renderHook(() => useAppealSlaTimer(new Date(CLIENT_NOW + HOUR).toISOString()));
    await flush();
    act(() => setVisibility('hidden'));
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('quá hạn → remainingMs 0, expired true, label 00:00:00', async () => {
    const { result } = renderHook(() => useAppealSlaTimer(new Date(CLIENT_NOW - 1000).toISOString()));
    expect(result.current).toEqual({ remainingMs: 0, expired: true, label: '00:00:00' });
    await flush();
  });

  it('chạy qua deadline thì chuyển expired', async () => {
    const { result } = renderHook(() => useAppealSlaTimer(new Date(CLIENT_NOW + 2000).toISOString()));
    await flush();
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.expired).toBe(true);
    expect(result.current.label).toBe('00:00:00');
  });

  it('fetch /api/time lỗi → offset 0, không crash', async () => {
    fetchMock.mockImplementationOnce(() => Promise.reject(new TypeError('Failed to fetch')));
    const { result } = renderHook(() => useAppealSlaTimer(new Date(CLIENT_NOW + HOUR).toISOString()));
    await flush();
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.label).toBe('00:59:59');
  });

  it('unmount: clearInterval + removeEventListener + abort fetch', async () => {
    const clearSpy = vi.spyOn(globalThis, 'clearInterval');
    const removeSpy = vi.spyOn(document, 'removeEventListener');
    let signal;
    fetchMock.mockImplementationOnce((_url, init) => {
      signal = init.signal;
      return new Promise(() => {}); // treo, để kiểm tra abort
    });
    const { unmount } = renderHook(() => useAppealSlaTimer(new Date(CLIENT_NOW + HOUR).toISOString()));
    unmount();
    expect(clearSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    expect(signal.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });
});
