import mongoose from 'mongoose';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 3001;
const { MONGODB_URI } = process.env;

// Không có URI mặc định ẩn: thiếu cấu hình → dừng ngay khi khởi động.
if (!MONGODB_URI) throw new Error('Thiếu MONGODB_URI (copy .env.example thành .env ở root repo)');

await mongoose.connect(MONGODB_URI); // Mongoose 8: không cần useNewUrlParser/useUnifiedTopology
console.log(`MongoDB connected: ${mongoose.connection.name}`);

createApp().listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
