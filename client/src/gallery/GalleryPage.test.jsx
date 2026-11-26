import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { render, screen, within, fireEvent, act } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import App from '../App.jsx';
import { photos } from './photos.js';

// jsdom chưa có showModal/close cho <dialog> → polyfill tối thiểu đúng hành vi trình duyệt:
// showModal() bật thuộc tính open; close() tắt open rồi phát sự kiện "close".
const proto = HTMLDialogElement.prototype;
const original = { showModal: proto.showModal, close: proto.close };
beforeAll(() => {
  proto.showModal = function showModal() {
    this.setAttribute('open', '');
  };
  proto.close = function close() {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});
afterAll(() => {
  proto.showModal = original.showModal;
  proto.close = original.close;
});

function LocationProbe() {
  const { pathname, search } = useLocation();
  return <output data-testid="location">{pathname + search}</output>;
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  );
}

const location = () => screen.getByTestId('location').textContent;
const thumbs = () => screen.getByRole('list', { name: 'Ảnh' });
const thumbImgs = () => within(thumbs()).getAllByRole('img');
const byId = (id) => photos.find((p) => p.id === id);

describe('Gallery — lọc theo ?category', () => {
  it('nav gốc có link "Gallery" tới /gallery', () => {
    renderAt('/');
    const nav = screen.getByRole('navigation', { name: 'Điều hướng chính' });
    expect(within(nav).getByRole('link', { name: 'Gallery' })).toHaveAttribute('href', '/gallery');
  });

  it('không có category → 9 ảnh, filter "Tất cả" là aria-current', () => {
    renderAt('/gallery');
    expect(thumbImgs()).toHaveLength(9);
    const filters = screen.getByRole('navigation', { name: 'Danh mục' });
    expect(within(filters).getByRole('link', { name: 'Tất cả' })).toHaveAttribute('aria-current', 'page');
  });

  it('?category=city → chỉ 3 ảnh city, filter city aria-current', () => {
    renderAt('/gallery?category=city');
    const alts = thumbImgs().map((img) => img.getAttribute('alt'));
    expect(alts).toEqual(photos.filter((p) => p.category === 'city').map((p) => p.alt));
    const filters = screen.getByRole('navigation', { name: 'Danh mục' });
    expect(within(filters).getByRole('link', { name: 'Thành phố' })).toHaveAttribute('aria-current', 'page');
    expect(within(filters).getByRole('link', { name: 'Tất cả' })).not.toHaveAttribute('aria-current');
  });

  it('?category không hợp lệ → hiện tất cả', () => {
    renderAt('/gallery?category=food');
    expect(thumbImgs()).toHaveLength(9);
  });

  it('bấm filter → đổi category và xoá photoId', () => {
    renderAt('/gallery?category=city&photoId=skyline');
    const filters = screen.getByRole('navigation', { name: 'Danh mục' });
    fireEvent.click(within(filters).getByRole('link', { name: 'Thiên nhiên' }));
    expect(location()).toBe('/gallery?category=nature');
  });

  it('ảnh có width/height; ảnh đầu eager, còn lại lazy', () => {
    renderAt('/gallery');
    const imgs = thumbImgs();
    imgs.forEach((img) => {
      expect(img).toHaveAttribute('width', '800');
      expect(img).toHaveAttribute('height', '600');
      expect(img.getAttribute('alt')).toBeTruthy();
    });
    expect(imgs[0]).not.toHaveAttribute('loading', 'lazy');
    imgs.slice(1).forEach((img) => expect(img).toHaveAttribute('loading', 'lazy'));
  });
});

describe('Gallery — lightbox theo ?photoId', () => {
  it('?photoId hợp lệ → dialog mở với đúng ảnh', () => {
    renderAt('/gallery?photoId=lake');
    const dialog = screen.getByRole('dialog', { name: byId('lake').title });
    expect(dialog).toHaveAttribute('open');
    expect(within(dialog).getByRole('img', { name: byId('lake').alt })).toBeInTheDocument();
  });

  it('?photoId không tồn tại → không mở dialog', () => {
    renderAt('/gallery?photoId=nope');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(thumbImgs()).toHaveLength(9);
  });

  it('photoId khác category đang lọc → vẫn mở', () => {
    renderAt('/gallery?category=city&photoId=lake');
    expect(screen.getByRole('dialog', { name: byId('lake').title })).toHaveAttribute('open');
  });

  it('bấm thumbnail → set photoId, giữ category, mở dialog', () => {
    renderAt('/gallery?category=city');
    fireEvent.click(screen.getByRole('button', { name: byId('bridge').alt }));
    expect(location()).toBe('/gallery?category=city&photoId=bridge');
    expect(screen.getByRole('dialog', { name: byId('bridge').title })).toHaveAttribute('open');
  });

  it('nút đóng (aria-label "Đóng") → xoá photoId, giữ category, focus về thumbnail', () => {
    renderAt('/gallery?category=city');
    fireEvent.click(screen.getByRole('button', { name: byId('bridge').alt }));
    fireEvent.click(screen.getByRole('button', { name: 'Đóng' }));
    expect(location()).toBe('/gallery?category=city');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: byId('bridge').alt })).toHaveFocus();
  });

  it('Esc (sự kiện close của dialog) → xoá photoId', () => {
    renderAt('/gallery?photoId=team');
    const dialog = screen.getByRole('dialog');
    act(() => dialog.close()); // trình duyệt gọi close() khi nhấn Esc; ngoài fireEvent nên phải tự bọc act
    expect(location()).toBe('/gallery');
    expect(screen.getByRole('button', { name: byId('team').alt })).toHaveFocus();
  });

  it('click nền (chính phần tử dialog) → đóng; click nội dung → không đóng', () => {
    renderAt('/gallery?photoId=fans');
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('img'));
    expect(location()).toBe('/gallery?photoId=fans');
    fireEvent.click(dialog);
    expect(location()).toBe('/gallery');
  });
});
