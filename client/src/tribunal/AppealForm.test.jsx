import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AppealForm from './AppealForm.jsx';

function type(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe('AppealForm', () => {
  it('có 3 field gắn label', () => {
    render(<AppealForm playerID="himass" />);
    expect(screen.getByLabelText('Lý do kháng cáo')).toBeInTheDocument();
    expect(screen.getByLabelText('Link bằng chứng')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('submit rỗng → aria-invalid + lỗi role="alert", không hiện dữ liệu', () => {
    render(<AppealForm playerID="himass" />);
    fireEvent.click(screen.getByRole('button', { name: 'Gửi kháng cáo' }));
    expect(screen.getByLabelText('Lý do kháng cáo')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getAllByRole('alert')).toHaveLength(3);
    expect(screen.queryByRole('heading', { name: 'Dữ liệu đã gửi' })).toBeNull();
  });

  it('URL http:// → lỗi sau blur', () => {
    render(<AppealForm playerID="himass" />);
    type('Link bằng chứng', 'http://x.com');
    fireEvent.blur(screen.getByLabelText('Link bằng chứng'));
    expect(screen.getByRole('alert')).toHaveTextContent('Link bằng chứng phải là URL https://.');
  });

  it('submit hợp lệ → ShowData có playerID và giá trị', () => {
    render(<AppealForm playerID="himass" />);
    type('Lý do kháng cáo', 'Tôi không dùng macro trong trận đấu.');
    type('Link bằng chứng', 'https://youtu.be/abc');
    type('Email', 'himass@example.com');
    fireEvent.click(screen.getByRole('button', { name: 'Gửi kháng cáo' }));
    expect(screen.getByRole('heading', { name: 'Dữ liệu đã gửi' })).toBeInTheDocument();
    expect(screen.getByText('https://youtu.be/abc')).toBeInTheDocument();
    expect(screen.getByText('himass')).toBeInTheDocument();
  });
});
