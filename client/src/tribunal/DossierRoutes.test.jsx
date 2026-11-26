import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

// DossierView sẽ gọi GET /api/time (timer) — chặn mạng thật.
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify({ now: new Date().toISOString() })))),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Tribunal routes', () => {
  it('nav gốc có link "Tribunal" tới /dossier', () => {
    renderAt('/');
    const nav = screen.getByRole('navigation', { name: 'Điều hướng chính' });
    expect(within(nav).getByRole('link', { name: 'Tribunal' })).toHaveAttribute('href', '/dossier');
  });

  it('/dossier: NavLink 2 tuyển thủ + bảng ma trận', () => {
    renderAt('/dossier');
    const nav = screen.getByRole('navigation', { name: 'Tuyển thủ' });
    const hrefs = within(nav).getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/dossier/himass', '/dossier/tanvuu']);

    const table = screen.getByRole('table', { name: /ma trận/i });
    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(3); // header + 2
    expect(within(rows[1]).getByText('Cân xứng')).toBeInTheDocument();
    expect(within(rows[2]).getByText('Quá tay')).toBeInTheDocument();
  });

  it('/dossier/himass: hồ sơ dạng <dl>, NavLink đang chọn có active-link', () => {
    const { container } = renderAt('/dossier/himass');
    const dl = container.querySelector('dl');
    expect(dl).not.toBeNull();
    expect(within(dl).getByText('Himass')).toBeInTheDocument();
    expect(within(dl).getByText('S3T Phoenix')).toBeInTheDocument();
    expect(within(dl).getByText('Dùng macro trong trận')).toBeInTheDocument();
    expect(within(dl).getByText('Cấm thi đấu 2 tuần')).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Tuyển thủ' });
    expect(within(nav).getByRole('link', { name: 'Himass' })).toHaveClass('active-link');
    expect(screen.getAllByRole('main')).toHaveLength(1);
  });

  it('/dossier/abc → 404 role="alert"', () => {
    renderAt('/dossier/abc');
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
