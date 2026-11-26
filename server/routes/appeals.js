import { Router } from 'express';
import { Appeal, PLAYER_IDS } from '../models/Appeal.js';
import { validateAppeal } from '../validate.js';

const UNKNOWN_PLAYER = { error: 'Unknown player' };
const isKnownPlayer = (id) => PLAYER_IDS.includes(id);

// Express 5: promise reject trong async handler tự chuyển tới error middleware → không unhandled.
export const appealsRouter = Router();

appealsRouter.post('/', async (req, res) => {
  const body = req.body ?? {};
  if (!isKnownPlayer(body.playerID)) return res.status(404).json(UNKNOWN_PLAYER);

  const errors = validateAppeal(body); // cùng hàm, cùng message với client (parity)
  const firstError = Object.values(errors)[0];
  if (firstError) return res.status(400).json({ error: firstError });

  const doc = await Appeal.create({
    playerID: body.playerID,
    reason: body.reason.trim(),
    evidenceUrl: body.evidenceUrl.trim(),
    email: body.email.trim(),
  });
  res.status(201).json(doc.toJSON());
});

appealsRouter.get('/:playerID', async (req, res) => {
  const { playerID } = req.params;
  if (!isKnownPlayer(playerID)) return res.status(404).json(UNKNOWN_PLAYER);
  const appeals = await Appeal.find({ playerID }).sort({ createdAt: -1, _id: -1 }).lean();
  res.json(appeals);
});
