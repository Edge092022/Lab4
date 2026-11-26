// Hàm thuần — điểm và deck còn lại đều DERIVED từ history, không lưu state riêng.
export const SWIPE_POINTS = { right: 10, up: 20, left: -5 };

export function score(history) {
  return history.reduce((sum, s) => sum + SWIPE_POINTS[s.direction], 0);
}

export function remainingDeck(profiles, history) {
  const swiped = new Set(history.map((s) => s.profileId));
  return profiles.filter((p) => !swiped.has(p._id));
}
