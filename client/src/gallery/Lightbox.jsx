import { useEffect, useId, useRef } from 'react';

/**
 * Lightbox bằng <dialog> gốc. Chỉ được render khi URL có photoId hợp lệ → URL là nguồn sự thật.
 * Mọi cách đóng (nút ✕, Esc, click nền) đều đi qua dialog.close() → sự kiện "close" → onClose
 * (một đường duy nhất để xoá photoId).
 */
export default function Lightbox({ photo, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  // showModal() là DOM API → effect hợp lệ. Chạy khi mount; đổi ảnh thì dialog vẫn mở.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  function handleClick(event) {
    // Click trúng chính <dialog> (vùng nền ::backdrop), không phải nội dung bên trong.
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <dialog ref={dialogRef} className="lightbox" aria-labelledby={titleId} onClose={onClose} onClick={handleClick}>
      <div className="lightbox-body">
        <h2 id={titleId}>{photo.title}</h2>
        <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
        <button
          type="button"
          className="lightbox-close"
          aria-label="Đóng"
          onClick={() => dialogRef.current.close()}
        >
          ✕
        </button>
      </div>
    </dialog>
  );
}
