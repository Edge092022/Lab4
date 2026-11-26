import { Link, useSearchParams } from 'react-router';
import { photos, CATEGORIES, CATEGORY_IDS } from './photos.js';
import Lightbox from './Lightbox.jsx';

// URL là nguồn sự thật: category và photoId chỉ đọc từ useSearchParams, không copy vào useState.
export default function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCategory = searchParams.get('category');
  const category = CATEGORY_IDS.includes(rawCategory) ? rawCategory : null; // sai → tất cả
  const visible = category ? photos.filter((p) => p.category === category) : photos;

  function openPhoto(id) {
    // Giữ category; push (không replace) để nút Back đóng được ảnh.
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('photoId', id);
      return next;
    });
  }

  // photoId sai → undefined → không render dialog.
  const photoId = searchParams.get('photoId');
  const activePhoto = photos.find((p) => p.id === photoId);

  function closePhoto() {
    // replace: đóng không tạo thêm mục lịch sử. Giữ category.
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('photoId');
        return next;
      },
      { replace: true },
    );
    // Trả focus theo photoId (đúng cả khi mở bằng deep link, không có thumbnail nào được bấm).
    // Thumbnail có thể không hiện nếu ảnh khác category đang lọc → optional chaining.
    document.querySelector(`[data-photo-id="${CSS.escape(photoId)}"]`)?.focus();
  }

  const filters = [{ id: null, label: 'Tất cả' }, ...CATEGORIES];

  return (
    <section className="gallery" aria-labelledby="gallery-heading">
      <h2 id="gallery-heading">Photo &amp; Evidence Gallery</h2>

      <nav aria-label="Danh mục" className="gallery-filters">
        <ul>
          {filters.map((f) => (
            <li key={f.id ?? 'all'}>
              {/* Đổi category → URL mới chỉ có category, photoId bị xoá */}
              <Link
                to={f.id ? `?category=${f.id}` : '.'}
                aria-current={f.id === category ? 'page' : undefined}
              >
                {f.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <ul className="gallery-grid" aria-label="Ảnh">
        {visible.map((p, i) => (
          <li key={p.id}>
            <button type="button" className="thumb" data-photo-id={p.id} onClick={() => openPhoto(p.id)}>
              <img
                src={p.src}
                alt={p.alt}
                width={p.width}
                height={p.height}
                // Ảnh đầu (LCP) tải ngay; còn lại lazy.
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </button>
          </li>
        ))}
      </ul>

      {activePhoto && <Lightbox photo={activePhoto} onClose={closePhoto} />}
    </section>
  );
}
