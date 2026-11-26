import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';

const PROFILES = [
  { _id: 'p1', name: 'Minh Anh', age: 22, bio: 'Bio 1', photo: '/photos/team.webp' },
  { _id: 'p2', name: 'Quốc Bảo', age: 25, bio: 'Bio 2', photo: '/photos/fans.webp' },
];

const json = (body, status = 200) =>
  Promise.resolve(new Response(status === 204 ? null : JSON.stringify(body), { status }));

let fetchMock;
// Mặc định: server chạy đúng contract.
function server(overrides = {}) {
  let n = 0;
  fetchMock = vi.fn((url, init = {}) => {
    const method = init.method ?? 'GET';
    const key = `${method} ${url}`;
    if (overrides[key]) return overrides[key](url, init);
    if (key === 'GET /api/profiles') return json(PROFILES);
    if (key === 'POST /api/swipe') {
      const body = JSON.parse(init.body);
      return json({ _id: `srv-${++n}`, ...body, createdAt: new Date().toISOString() }, 201);
    }
    if (method === 'DELETE') return json(null, 204);
    return json({ error: 'unexpected' }, 500);
  });
  vi.stubGlobal('fetch', fetchMock);
}

const flush = () => act(async () => {});
const calls = (method) => fetchMock.mock.calls.filter(([, init = {}]) => (init.method ?? 'GET') === method);
const current = () => screen.queryByRole('heading', { level: 3 })?.textContent;

async function renderSwipe() {
  const utils = render(
    <MemoryRouter initialEntries={['/swipe']}>
      <App />
    </MemoryRouter>,
  );
  await flush();
  return utils;
}

beforeEach(() => server());
afterEach(() => vi.unstubAllGlobals());

describe('/swipe — tải profile', () => {
  it('nav gốc có link "Swipe" tới /swipe', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    const nav = screen.getByRole('navigation', { name: 'Điều hướng chính' });
    expect(within(nav).getByRole('link', { name: 'Swipe' })).toHaveAttribute('href', '/swipe');
  });

  it('đang tải → aria-busy; xong → thẻ đầu', async () => {
    render(
      <MemoryRouter initialEntries={['/swipe']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Đang tải/)).toHaveAttribute('aria-busy', 'true');
    await flush();
    expect(current()).toMatch('Minh Anh');
  });

  it('GET /api/profiles kèm AbortSignal; unmount → abort', async () => {
    let signal;
    server({
      'GET /api/profiles': (_u, init) => {
        signal = init.signal;
        return new Promise(() => {});
      },
    });
    const { unmount } = render(
      <MemoryRouter initialEntries={['/swipe']}>
        <App />
      </MemoryRouter>,
    );
    expect(signal).toBeInstanceOf(AbortSignal);
    unmount();
    expect(signal.aborted).toBe(true);
  });

  it('tải lỗi → role="alert"', async () => {
    server({ 'GET /api/profiles': () => json({ error: 'DB down' }, 500) });
    await renderSwipe();
    expect(screen.getByRole('alert')).toHaveTextContent(/Không tải được/);
  });
});

describe('/swipe — đồng bộ server', () => {
  it('swipe → POST { profileId, direction }; undo → DELETE id của SERVER', async () => {
    await renderSwipe();
    fireEvent.click(screen.getByRole('button', { name: 'Thích' }));
    await flush();
    const [url, init] = calls('POST')[0];
    expect(url).toBe('/api/swipe');
    expect(JSON.parse(init.body)).toEqual({ profileId: 'p1', direction: 'right' });

    fireEvent.click(screen.getByRole('button', { name: 'Hoàn tác' }));
    await flush();
    expect(calls('DELETE')[0][0]).toBe('/api/swipe/srv-1');
    expect(current()).toMatch('Minh Anh');
  });

  it('POST lỗi → rollback (thẻ quay lại, điểm 0) + role="alert"', async () => {
    server({ 'POST /api/swipe': () => json({ error: 'boom' }, 500) });
    await renderSwipe();
    fireEvent.click(screen.getByRole('button', { name: 'Siêu thích' }));
    expect(current()).toMatch('Quốc Bảo'); // optimistic
    await flush();
    expect(current()).toMatch('Minh Anh');
    expect(screen.getByRole('status')).toHaveTextContent('Điểm: 0');
    expect(screen.getByRole('alert')).toHaveTextContent(/Không lưu được/);
  });

  it('DELETE lỗi → swipe được đưa lại + role="alert"', async () => {
    server({ 'DELETE /api/swipe/srv-1': () => json({ error: 'nope' }, 500) });
    await renderSwipe();
    fireEvent.click(screen.getByRole('button', { name: 'Thích' }));
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Hoàn tác' }));
    await flush();
    expect(current()).toMatch('Quốc Bảo');
    expect(screen.getByRole('status')).toHaveTextContent('Điểm: 10');
    expect(screen.getByRole('alert')).toHaveTextContent(/Không hoàn tác được/);
  });

  it('POST đang chờ → chưa undo được (chưa có id server)', async () => {
    let resolvePost;
    server({ 'POST /api/swipe': () => new Promise((r) => (resolvePost = r)) });
    await renderSwipe();
    fireEvent.click(screen.getByRole('button', { name: 'Thích' }));
    expect(screen.getByRole('button', { name: 'Hoàn tác' })).toBeDisabled();
    resolvePost(new Response(JSON.stringify({ _id: 'srv-9', profileId: 'p1', direction: 'right' }), { status: 201 }));
    await flush();
    expect(screen.getByRole('button', { name: 'Hoàn tác' })).toBeEnabled();
  });
});
