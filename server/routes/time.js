import { Router } from 'express';

// Đồng hồ server cho useAppealSlaTimer tính offset (client không tin đồng hồ máy mình).
export const timeRouter = Router();

timeRouter.get('/', (_req, res) => {
  res.json({ now: new Date().toISOString() });
});
