import { describe, it, expect } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { Appeal } from './models/Appeal.js';
import { useTestDb } from './test/mongo.js';

useTestDb([Appeal]);

const app = createApp({ clientOrigin: 'http://localhost:5173' });
const VALID = {
  playerID: 'himass',
  reason: 'Tôi không dùng macro, đó là bàn phím gaming.',
  evidenceUrl: 'https://youtu.be/abc123',
  email: 'himass@example.com',
};

describe('GET /api/time', () => {
  it('200 { now: ISO } gần giờ hiện tại', async () => {
    const res = await request(app).get('/api/time');
    expect(res.status).toBe(200);
    expect(new Date(res.body.now).toISOString()).toBe(res.body.now);
    expect(Math.abs(Date.parse(res.body.now) - Date.now())).toBeLessThan(5000);
  });
});

describe('POST /api/appeals', () => {
  it('hợp lệ → 201 Appeal, lưu giá trị đã trim, có _id + createdAt', async () => {
    const res = await request(app)
      .post('/api/appeals')
      .send({ ...VALID, email: '  himass@example.com  ' });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      _id: expect.any(String),
      ...VALID,
      createdAt: expect.any(String),
    });
    expect(mongoose.isValidObjectId(res.body._id)).toBe(true);
    expect(await Appeal.countDocuments()).toBe(1);
  });

  it('playerID không tồn tại → 404 Unknown player (kiểm tra TRƯỚC validate)', async () => {
    const res = await request(app).post('/api/appeals').send({ playerID: 'abc', reason: '' });
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Unknown player' });
  });

  it.each([
    [{ reason: 'ngắn quá' }, 'Lý do phải có ít nhất 20 ký tự.'],
    [{ evidenceUrl: 'http://x.com' }, 'Link bằng chứng phải là URL https://.'],
    [{ email: 'bad' }, 'Email không đúng định dạng.'],
    [{ reason: undefined }, 'Vui lòng nhập lý do kháng cáo.'],
  ])('vi phạm validateAppeal %j → 400 { error }', async (patch, error) => {
    const res = await request(app).post('/api/appeals').send({ ...VALID, ...patch });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error });
    expect(await Appeal.countDocuments()).toBe(0);
  });

  it('JSON hỏng → 400, không crash', async () => {
    const res = await request(app)
      .post('/api/appeals')
      .set('Content-Type', 'application/json')
      .send('{"playerID":');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('GET /api/appeals/:playerID', () => {
  it('200 Appeal[] của đúng player, mới nhất trước', async () => {
    await request(app).post('/api/appeals').send({ ...VALID, reason: 'Đơn thứ nhất, đủ hai mươi ký tự.' });
    await request(app).post('/api/appeals').send({ ...VALID, reason: 'Đơn thứ hai, cũng đủ hai mươi ký tự.' });
    await request(app).post('/api/appeals').send({ ...VALID, playerID: 'tanvuu' });

    const res = await request(app).get('/api/appeals/himass');
    expect(res.status).toBe(200);
    expect(res.body.map((a) => a.reason)).toEqual([
      'Đơn thứ hai, cũng đủ hai mươi ký tự.',
      'Đơn thứ nhất, đủ hai mươi ký tự.',
    ]);
    expect(res.body[0]).not.toHaveProperty('__v');
  });

  it('player chưa có đơn → []', async () => {
    const res = await request(app).get('/api/appeals/tanvuu');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('player lạ → 404', async () => {
    const res = await request(app).get('/api/appeals/abc');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Unknown player' });
  });
});
