import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import AppealForm from './AppealForm.jsx';

function type(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function fillValid() {
  type('Lý do kháng cáo', '  Tôi không dùng macro trong trận đấu.  ');
  type('Link bằng chứng', 'https://youtu.be/abc');
  type('Email', 'himass@example.com');
}

const submit = () => fireEvent.click(screen.getByRole('button', { name: /Gửi kháng cáo|Đang gửi/ }));
const flush = () => act(async () => {});
const reply = (body, status) => Promise.resolve(new Response(JSON.stringify(body), { status }));

let fetchMock;
beforeEach(() => {
  // Mặc định: server lưu thành công, trả lại Appeal (giá trị đã trim).
  fetchMock = vi.fn((_url, init) => {
    const body = JSON.parse(init.body);
    return reply({ _id: 'a1', ...body, reason: body.reason.trim(), createdAt: '2026-11-26T05:00:00.000Z' }, 201);
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe('AppealForm', () => {
  it('có 3 field gắn label', () => {
    render(<AppealForm playerID="himass" />);
    expect(screen.getByLabelText('Lý do kháng cáo')).toBeInTheDocument();
    expect(screen.getByLabelText('Link bằng chứng')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('submit rỗng → aria-invalid + lỗi role="alert", KHÔNG gọi API', () => {
    render(<AppealForm playerID="himass" />);
    submit();
    expect(screen.getByLabelText('Lý do kháng cáo')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getAllByRole('alert')).toHaveLength(3);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('URL http:// → lỗi sau blur', () => {
    render(<AppealForm playerID="himass" />);
    type('Link bằng chứng', 'http://x.com');
    fireEvent.blur(screen.getByLabelText('Link bằng chứng'));
    expect(screen.getByRole('alert')).toHaveTextContent('Link bằng chứng phải là URL https://.');
  });

  it('submit hợp lệ → POST /api/appeals đúng body; 201 → ShowData từ response server', async () => {
    render(<AppealForm playerID="himass" />);
    fillValid();
    submit();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/appeals');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      playerID: 'himass',
      reason: '  Tôi không dùng macro trong trận đấu.  ',
      evidenceUrl: 'https://youtu.be/abc',
      email: 'himass@example.com',
    });
    await flush();
    expect(screen.getByRole('heading', { name: 'Dữ liệu đã gửi' })).toBeInTheDocument();
    expect(screen.getByText('a1')).toBeInTheDocument(); // _id do server cấp
    expect(screen.getByText('Tôi không dùng macro trong trận đấu.')).toBeInTheDocument();
  });

  it('đang gửi → nút disabled + aria-busy, không gửi trùng', async () => {
    let resolve;
    fetchMock.mockImplementationOnce(() => new Promise((r) => (resolve = r)));
    render(<AppealForm playerID="himass" />);
    fillValid();
    submit();
    const button = screen.getByRole('button', { name: 'Đang gửi…' });
    expect(button).toBeDisabled();
    expect(screen.getByRole('form')).toHaveAttribute('aria-busy', 'true');
    submit();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    resolve(new Response(JSON.stringify({ _id: 'a2' }), { status: 201 }));
    await flush();
    expect(screen.getByRole('button', { name: 'Gửi kháng cáo' })).toBeEnabled();
  });

  it('server 400 → role="alert" với message server, không hiện ShowData', async () => {
    fetchMock.mockImplementationOnce(() => reply({ error: 'Email không đúng định dạng.' }, 400));
    render(<AppealForm playerID="himass" />);
    fillValid();
    submit();
    await flush();
    expect(screen.getByRole('alert')).toHaveTextContent('Email không đúng định dạng.');
    expect(screen.queryByRole('heading', { name: 'Dữ liệu đã gửi' })).toBeNull();
  });

  it('lỗi mạng → role="alert", không unhandled rejection', async () => {
    fetchMock.mockImplementationOnce(() => Promise.reject(new TypeError('Failed to fetch')));
    render(<AppealForm playerID="himass" />);
    fillValid();
    submit();
    await flush();
    expect(screen.getByRole('alert')).toHaveTextContent(/Không gửi được/);
  });
});
