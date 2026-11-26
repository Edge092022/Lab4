import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { Profile } from './models/Profile.js';
import { Swipe } from './models/Swipe.js';
import { useTestDb } from './test/mongo.js';

useTestDb([Profile, Swipe]);

const app = createApp({ clientOrigin: 'http://localhost:5173' });
const newId = () => new mongoose.Types.ObjectId().toString();

let profiles;
beforeEach(async () => {
  profiles = await Profile.insertMany([
    { name: 'Minh Anh', age: 22, bio: 'Bio 1', photo: '/photos/team.webp' },
    { name: 'Quốc Bảo', age: 25, bio: 'Bio 2', photo: '/photos/fans.webp' },
  ]);
});

describe('GET /api/profiles', () => {
  it('200 Profile[] theo thứ tự seed, _id là string', async () => {
    const res = await request(app).get('/api/profiles');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      { _id: profiles[0].id, name: 'Minh Anh', age: 22, bio: 'Bio 1', photo: '/photos/team.webp' },
      { _id: profiles[1].id, name: 'Quốc Bảo', age: 25, bio: 'Bio 2', photo: '/photos/fans.webp' },
    ]);
  });
});

describe('POST /api/swipe', () => {
  it.each(['left', 'right', 'up'])('direction %s → 201 Swipe', async (direction) => {
    const res = await request(app).post('/api/swipe').send({ profileId: profiles[0].id, direction });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      _id: expect.any(String),
      profileId: profiles[0].id,
      direction,
      createdAt: expect.any(String),
    });
    expect(await Swipe.countDocuments()).toBe(1);
  });

  it.each([
    [{}, 'thiếu cả 2 field'],
    [{ direction: 'right' }, 'thiếu profileId'],
    [{ profileId: 'PROFILE' }, 'thiếu direction'],
    [{ profileId: 'PROFILE', direction: 'down' }, 'direction lạ'],
    [{ profileId: 'PROFILE', direction: 5 }, 'direction không phải string'],
    [{ profileId: 'khong-phai-objectid', direction: 'left' }, 'profileId sai định dạng'],
  ])('%j (%s) → 400 { error }', async (body) => {
    const payload = { ...body };
    if (payload.profileId === 'PROFILE') payload.profileId = profiles[0].id;
    const res = await request(app).post('/api/swipe').send(payload);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: expect.any(String) });
    expect(await Swipe.countDocuments()).toBe(0);
  });

  it('profileId hợp lệ nhưng không tồn tại → 404 Unknown profile', async () => {
    const res = await request(app).post('/api/swipe').send({ profileId: newId(), direction: 'left' });
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Unknown profile' });
  });
});

describe('DELETE /api/swipe/:id', () => {
  it('tồn tại → 204 không body, bản ghi bị xoá', async () => {
    const created = await request(app).post('/api/swipe').send({ profileId: profiles[1].id, direction: 'up' });
    const res = await request(app).delete(`/api/swipe/${created.body._id}`);
    expect(res.status).toBe(204);
    expect(res.text).toBe('');
    expect(await Swipe.countDocuments()).toBe(0);
  });

  it('xoá lần 2 → 404', async () => {
    const created = await request(app).post('/api/swipe').send({ profileId: profiles[1].id, direction: 'up' });
    await request(app).delete(`/api/swipe/${created.body._id}`);
    const res = await request(app).delete(`/api/swipe/${created.body._id}`);
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Swipe not found' });
  });

  it('id không tồn tại → 404', async () => {
    const res = await request(app).delete(`/api/swipe/${newId()}`);
    expect(res.status).toBe(404);
  });

  it('id sai định dạng (CastError) → 404, KHÔNG 500', async () => {
    const res = await request(app).delete('/api/swipe/abc');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Swipe not found' });
  });
});
