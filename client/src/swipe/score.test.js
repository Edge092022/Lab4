import { describe, it, expect } from 'vitest';
import { score, remainingDeck, SWIPE_POINTS } from './score.js';

const s = (profileId, direction) => ({ _id: `${profileId}-${direction}`, profileId, direction });

describe('score(history)', () => {
  it('bảng điểm: right +10, up +20, left −5', () => {
    expect(SWIPE_POINTS).toEqual({ right: 10, up: 20, left: -5 });
  });

  it('[] → 0', () => {
    expect(score([])).toBe(0);
  });

  it('cộng dồn, có thể âm', () => {
    expect(score([s('a', 'right'), s('b', 'up'), s('c', 'left')])).toBe(25);
    expect(score([s('a', 'left'), s('b', 'left')])).toBe(-10);
  });
});

describe('remainingDeck(profiles, history)', () => {
  const profiles = [{ _id: 'a' }, { _id: 'b' }, { _id: 'c' }];

  it('history rỗng → đủ deck, giữ thứ tự', () => {
    expect(remainingDeck(profiles, [])).toEqual(profiles);
  });

  it('loại profile đã swipe, không mutate input', () => {
    const history = [s('b', 'left')];
    expect(remainingDeck(profiles, history).map((p) => p._id)).toEqual(['a', 'c']);
    expect(profiles).toHaveLength(3);
  });

  it('swipe hết → []', () => {
    expect(remainingDeck(profiles, profiles.map((p) => s(p._id, 'right')))).toEqual([]);
  });
});
