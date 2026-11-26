import mongoose from 'mongoose';

// Contract: docs/contracts.md §H3. Dữ liệu tạo bằng `npm run seed`.
const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 18, max: 100 },
    bio: { type: String, required: true, trim: true },
    photo: { type: String, required: true }, // đường dẫn ảnh phía client, vd "/photos/team.webp"
  },
  { versionKey: false },
);

export const Profile = mongoose.models.Profile ?? mongoose.model('Profile', profileSchema);
