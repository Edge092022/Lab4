import { describe, it, expect } from 'vitest';
import { computeMatrix } from './matrix.js';

const d = (playerID, violationSeverity, penaltySeverity) => ({
  playerID,
  violationSeverity,
  penaltySeverity,
});

describe('computeMatrix', () => {
  it('tính ratio = penalty / violation và verdict', () => {
    expect(computeMatrix([d('himass', 4, 4), d('tanvuu', 1, 5)])).toEqual([
      { playerID: 'himass', violationSeverity: 4, penaltySeverity: 4, ratio: 1, verdict: 'Cân xứng' },
      { playerID: 'tanvuu', violationSeverity: 1, penaltySeverity: 5, ratio: 5, verdict: 'Quá tay' },
    ]);
  });

  it('biên ratio === 1.5 → "Cân xứng" (điều kiện > chặt)', () => {
    expect(computeMatrix([d('x', 2, 3)])[0]).toMatchObject({ ratio: 1.5, verdict: 'Cân xứng' });
  });

  it('ratio vừa vượt 1.5 → "Quá tay"', () => {
    expect(computeMatrix([d('x', 3, 5)])[0].verdict).toBe('Quá tay');
  });

  it('giữ thứ tự, không mutate input, mảng rỗng → []', () => {
    const input = [d('b', 1, 1), d('a', 2, 2)];
    const snapshot = structuredClone(input);
    expect(computeMatrix(input).map((r) => r.playerID)).toEqual(['b', 'a']);
    expect(input).toEqual(snapshot);
    expect(computeMatrix([])).toEqual([]);
  });
});
