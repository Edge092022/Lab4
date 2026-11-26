import { Router } from 'express';
import { Profile } from '../models/Profile.js';
import { Swipe, SWIPE_DIRECTIONS } from '../models/Swipe.js';

const SWIPE_NOT_FOUND = { error: 'Swipe not found' };
// Kiểm tra trước khi query → id sai không bao giờ thành CastError/500.
const isObjectId = (id) => typeof id === 'string' && /^[0-9a-f]{24}$/i.test(id);

export const profilesRouter = Router();

profilesRouter.get('/', async (_req, res) => {
  const profiles = await Profile.find().sort({ _id: 1 }).lean(); // _id tăng theo thứ tự insert của seed
  res.json(profiles);
});

export const swipeRouter = Router();

swipeRouter.post('/', async (req, res) => {
  const { profileId, direction } = req.body ?? {};
  if (!profileId || !direction) return res.status(400).json({ error: 'Missing required fields' });
  if (!SWIPE_DIRECTIONS.includes(direction)) {
    return res.status(400).json({ error: `direction must be one of: ${SWIPE_DIRECTIONS.join(', ')}` });
  }
  if (!isObjectId(profileId)) return res.status(400).json({ error: 'profileId must be an ObjectId' });

  if (!(await Profile.exists({ _id: profileId }))) return res.status(404).json({ error: 'Unknown profile' });

  const swipe = await Swipe.create({ profileId, direction });
  res.status(201).json(swipe.toJSON());
});

swipeRouter.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) return res.status(404).json(SWIPE_NOT_FOUND);
  const deleted = await Swipe.findByIdAndDelete(id).lean();
  if (!deleted) return res.status(404).json(SWIPE_NOT_FOUND);
  res.status(204).end();
});
