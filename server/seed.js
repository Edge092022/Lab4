// npm run seed → xoá và tạo lại 10 profile mẫu. Idempotent: chạy nhiều lần vẫn đúng 10.
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';
import { Swipe } from './models/Swipe.js';

const PHOTOS = ['/photos/team.webp', '/photos/fans.webp', '/photos/referee.webp'];

const PROFILES = [
  { name: 'Minh Anh', age: 22, bio: 'Thích cà phê muối, ghét trả lời tin nhắn trước 10 giờ.' },
  { name: 'Quốc Bảo', age: 25, bio: 'Main support, chỉ hẹn hò sau khi leo rank xong.' },
  { name: 'Thảo Vy', age: 21, bio: 'Đi Đà Lạt 7 lần, lần nào cũng quên áo khoác.' },
  { name: 'Đức Huy', age: 27, bio: 'Biết nấu đúng một món: mì gói có trứng.' },
  { name: 'Khánh Linh', age: 23, bio: 'Nuôi 2 con mèo, cả 2 đều không thích người lạ.' },
  { name: 'Gia Hân', age: 24, bio: 'Chạy bộ mỗi sáng, chủ yếu là chạy deadline.' },
  { name: 'Tuấn Kiệt', age: 26, bio: 'Hay nói "để anh xem" rồi không bao giờ xem.' },
  { name: 'Ngọc Trâm', age: 22, bio: 'Playlist toàn nhạc buồn nhưng tính rất vui.' },
  { name: 'Hoàng Nam', age: 28, bio: 'Tìm người cùng ăn lẩu, không tìm người yêu.' },
  { name: 'Bảo Ngọc', age: 20, bio: 'Sinh viên năm 2, đang tìm bạn chung nhóm đồ án.' },
].map((p, i) => ({ ...p, photo: PHOTOS[i % PHOTOS.length] }));

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Thiếu MONGODB_URI (xem .env.example)');

await mongoose.connect(uri);
try {
  await Swipe.deleteMany({}); // swipe cũ trỏ tới profile sắp bị xoá
  await Profile.deleteMany({});
  const docs = await Profile.insertMany(PROFILES);
  console.log(`Seeded ${docs.length} profiles vào ${mongoose.connection.name}`);
} finally {
  await mongoose.disconnect();
}
