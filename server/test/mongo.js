// Helper cho test cần MongoDB: kết nối MONGODB_URI_TEST (DB riêng, KHÔNG phải DB dev).
// Mỗi file test chỉ xoá collection CỦA MÌNH (các file test chạy song song trên cùng DB test).
import { existsSync } from 'node:fs';
import { afterAll, afterEach, beforeAll } from 'vitest';
import mongoose from 'mongoose';

const ENV_FILE = new URL('../../.env', import.meta.url);
if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

export function useTestDb(models) {
  beforeAll(async () => {
    const uri = process.env.MONGODB_URI_TEST;
    if (!uri) throw new Error('Thiếu MONGODB_URI_TEST trong .env (xem .env.example)');
    if (uri === process.env.MONGODB_URI) throw new Error('MONGODB_URI_TEST trùng MONGODB_URI — từ chối xoá dữ liệu dev');
    if (mongoose.connection.readyState === 0) await mongoose.connect(uri);
    await Promise.all(models.map((m) => m.init())); // build index trước khi test
  });

  afterEach(async () => {
    await Promise.all(models.map((m) => m.deleteMany({})));
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });
}
