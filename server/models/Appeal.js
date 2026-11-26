import mongoose from 'mongoose';

// Danh sách player hợp lệ ở server — hằng số riêng, KHÔNG import file của client.
export const PLAYER_IDS = ['himass', 'tanvuu'];

const appealSchema = new mongoose.Schema(
  {
    playerID: { type: String, required: true, enum: PLAYER_IDS, index: true },
    reason: { type: String, required: true },
    evidenceUrl: { type: String, required: true },
    email: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

export const Appeal = mongoose.models.Appeal ?? mongoose.model('Appeal', appealSchema);
