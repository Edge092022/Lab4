// Hàm thuần: tỉ lệ mức phạt / mức vi phạm. ratio > 1.5 (chặt) → "Quá tay".
export const DISPROPORTION_THRESHOLD = 1.5;

export function computeMatrix(dossiers) {
  return dossiers.map(({ playerID, violationSeverity, penaltySeverity }) => {
    const ratio = penaltySeverity / violationSeverity;
    return {
      playerID,
      violationSeverity,
      penaltySeverity,
      ratio,
      verdict: ratio > DISPROPORTION_THRESHOLD ? 'Quá tay' : 'Cân xứng',
    };
  });
}
