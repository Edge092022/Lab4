import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SwipeDeck from './SwipeDeck.jsx';

const PROFILES = [
  { _id: 'p1', name: 'Minh Anh', age: 22, bio: 'Bio 1', photo: '/photos/team.webp' },
  { _id: 'p2', name: 'Quốc Bảo', age: 25, bio: 'Bio 2', photo: '/photos/fans.webp' },
  { _id: 'p3', name: 'Thảo Vy', age: 21, bio: 'Bio 3', photo: '/photos/referee.webp' },
];

// jsdom chưa có pointer capture → stub để kiểm tra được lời gọi.
const proto = Element.prototype;
const original = { set: proto.setPointerCapture, release: proto.releasePointerCapture };
beforeAll(() => {
  proto.setPointerCapture = vi.fn();
  proto.releasePointerCapture = vi.fn();
});
afterAll(() => {
  proto.setPointerCapture = original.set;
  proto.releasePointerCapture = original.release;
});

const setup = () => render(<SwipeDeck profiles={PROFILES} />);
const deck = () => screen.getByRole('region', { name: 'Bộ thẻ' });
const current = () => screen.queryByRole('heading', { level: 3 })?.textContent;
const scoreText = () => screen.getByRole('status').textContent;
const key = (k) => fireEvent.keyDown(deck(), { key: k });

function drag(dx, dy) {
  const card = screen.getByTestId('swipe-card');
  fireEvent.pointerDown(card, { pointerId: 1, clientX: 100, clientY: 100 });
  fireEvent.pointerMove(card, { pointerId: 1, clientX: 100 + dx, clientY: 100 + dy });
  fireEvent.pointerUp(card, { pointerId: 1, clientX: 100 + dx, clientY: 100 + dy });
}

describe('SwipeDeck — hiển thị', () => {
  it('thẻ đầu tiên, điểm 0, 4 nút đều có aria-label', () => {
    setup();
    expect(current()).toMatch('Minh Anh');
    expect(scoreText()).toMatch('Điểm: 0');
    for (const label of ['Bỏ qua', 'Thích', 'Siêu thích', 'Hoàn tác']) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
    }
  });

  it('vùng swipe nhận focus bàn phím (tabIndex 0)', () => {
    setup();
    expect(deck()).toHaveAttribute('tabindex', '0');
  });
});

describe('SwipeDeck — bàn phím', () => {
  it('→ like +10, ↑ super +20, ← nope −5; thẻ chuyển tiếp', () => {
    setup();
    key('ArrowRight');
    expect(current()).toMatch('Quốc Bảo');
    expect(scoreText()).toMatch('Điểm: 10');
    key('ArrowUp');
    expect(current()).toMatch('Thảo Vy');
    expect(scoreText()).toMatch('Điểm: 30');
    key('ArrowLeft');
    expect(scoreText()).toMatch('Điểm: 25');
  });

  it('phím khác không làm gì', () => {
    setup();
    key('Enter');
    key('a');
    expect(current()).toMatch('Minh Anh');
    expect(scoreText()).toMatch('Điểm: 0');
  });
});

describe('SwipeDeck — undo LIFO', () => {
  it('Backspace hoàn tác swipe CUỐI CÙNG trước', () => {
    setup();
    key('ArrowRight'); // p1 +10
    key('ArrowUp'); // p2 +20
    key('Backspace'); // bỏ p2
    expect(current()).toMatch('Quốc Bảo');
    expect(scoreText()).toMatch('Điểm: 10');
    key('Backspace'); // bỏ p1
    expect(current()).toMatch('Minh Anh');
    expect(scoreText()).toMatch('Điểm: 0');
  });

  it('history rỗng → undo không làm gì, nút Hoàn tác disabled', () => {
    setup();
    expect(screen.getByRole('button', { name: 'Hoàn tác' })).toBeDisabled();
    key('Backspace');
    expect(current()).toMatch('Minh Anh');
  });

  it('nút bấm tương đương phím', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Siêu thích' }));
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    expect(scoreText()).toMatch('Điểm: 15');
    fireEvent.click(screen.getByRole('button', { name: 'Hoàn tác' }));
    expect(scoreText()).toMatch('Điểm: 20');
  });

  it('hết deck → không swipe nữa, vẫn undo được', () => {
    setup();
    key('ArrowRight');
    key('ArrowRight');
    key('ArrowRight');
    expect(current()).toBeUndefined();
    expect(screen.getByText(/Hết hồ sơ/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Thích' })).toBeDisabled();
    key('ArrowLeft');
    expect(scoreText()).toMatch('Điểm: 30');
    key('Backspace');
    expect(current()).toMatch('Thảo Vy');
  });
});

describe('SwipeDeck — pointer', () => {
  it('pointerdown gọi setPointerCapture', () => {
    setup();
    fireEvent.pointerDown(screen.getByTestId('swipe-card'), { pointerId: 7, clientX: 0, clientY: 0 });
    expect(proto.setPointerCapture).toHaveBeenCalledWith(7);
  });

  it.each([
    [80, 0, 'Điểm: 10'],
    [-80, 0, 'Điểm: -5'],
    [0, -80, 'Điểm: 20'],
    [10, -90, 'Điểm: 20'], // trục dọc lệch nhiều hơn → up
  ])('kéo dx=%i dy=%i → %s', (dx, dy, expected) => {
    setup();
    drag(dx, dy);
    expect(scoreText()).toMatch(expected);
    expect(current()).toMatch('Quốc Bảo');
  });

  it.each([
    [30, 0],
    [0, 40],
    [0, 80], // kéo xuống không có hành động
  ])('kéo dx=%i dy=%i dưới ngưỡng / sai hướng → không swipe', (dx, dy) => {
    setup();
    drag(dx, dy);
    expect(current()).toMatch('Minh Anh');
    expect(scoreText()).toMatch('Điểm: 0');
  });
});
