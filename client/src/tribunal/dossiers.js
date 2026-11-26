// Dữ liệu tĩnh (contract: docs/contracts.md §H1). penaltyDate lưu ISO UTC.
export const dossiers = [
  {
    playerID: 'himass',
    name: 'Himass',
    team: 'S3T Phoenix',
    violation: 'Dùng macro trong trận',
    violationSeverity: 4,
    penalty: 'Cấm thi đấu 2 tuần',
    penaltySeverity: 4,
    penaltyDate: '2026-11-26T02:00:00.000Z', // 26/11/2026 09:00 giờ VN
  },
  {
    playerID: 'tanvuu',
    name: 'TanVuu',
    team: 'S3T Phoenix',
    violation: 'Trễ giờ check-in',
    violationSeverity: 1,
    penalty: 'Cấm thi đấu 1 mùa',
    penaltySeverity: 5,
    penaltyDate: '2026-11-25T13:00:00.000Z', // 25/11/2026 20:00 giờ VN
  },
];

export const findDossier = (playerID) => dossiers.find((d) => d.playerID === playerID);
