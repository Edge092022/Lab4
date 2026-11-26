// Contract: docs/contracts.md §H2. Ảnh WebP ≤ 100KB trong client/public/photos/ (tạo bằng `npm run photos`).
// width/height = kích thước thật của file → trình duyệt giữ chỗ trước, CLS = 0.
export const CATEGORIES = [
  { id: 'nature', label: 'Thiên nhiên' },
  { id: 'city', label: 'Thành phố' },
  { id: 'people', label: 'Con người' },
];

const W = 800;
const H = 600;

const photo = (id, category, title, alt) => ({
  id,
  title,
  category,
  src: `/photos/${id}.webp`,
  alt,
  width: W,
  height: H,
});

export const photos = [
  photo('forest', 'nature', 'Rừng thông', 'Rừng thông xanh thẫm dưới nắng sớm'),
  photo('lake', 'nature', 'Hồ trên núi', 'Mặt hồ phẳng lặng phản chiếu dãy núi'),
  photo('desert', 'nature', 'Đồi cát', 'Đồi cát vàng lúc hoàng hôn'),
  photo('skyline', 'city', 'Đường chân trời', 'Toà nhà cao tầng lên đèn về đêm'),
  photo('street', 'city', 'Phố đêm', 'Con phố hẹp đầy biển hiệu neon'),
  photo('bridge', 'city', 'Cây cầu', 'Cây cầu dây văng bắc qua sông'),
  photo('team', 'people', 'Đội tuyển', 'Năm tuyển thủ đứng cạnh nhau trên sân khấu'),
  photo('fans', 'people', 'Khán giả', 'Khán giả giơ bảng cổ vũ trong khán đài'),
  photo('referee', 'people', 'Trọng tài', 'Trọng tài ngồi trước màn hình theo dõi trận đấu'),
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
