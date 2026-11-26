import { Fragment } from 'react';
import { useParams } from 'react-router';
import { findDossier } from './dossiers.js';
import NotFound from '../NotFound.jsx';
import AppealForm from './AppealForm.jsx';
import { useAppealSlaTimer } from './useAppealSlaTimer.js';

const dateFormat = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Asia/Ho_Chi_Minh',
});

const FIELDS = [
  { key: 'name', label: 'Tuyển thủ' },
  { key: 'team', label: 'Đội' },
  { key: 'violation', label: 'Vi phạm' },
  { key: 'violationSeverity', label: 'Mức vi phạm (1–5)' },
  { key: 'penalty', label: 'Hình phạt' },
  { key: 'penaltySeverity', label: 'Mức phạt (1–5)' },
  { key: 'penaltyDate', label: 'Ngày phạt', format: (iso) => dateFormat.format(new Date(iso)) },
];

const APPEAL_WINDOW_MS = 48 * 60 * 60 * 1000;
const appealDeadline = (penaltyISO) =>
  new Date(Date.parse(penaltyISO) + APPEAL_WINDOW_MS).toISOString();

// Component riêng để hook không bị gọi sau early return 404 (rules of hooks).
function SlaCountdown({ deadlineISO }) {
  const { expired, label } = useAppealSlaTimer(deadlineISO);
  return (
    <p className="sla-timer" aria-live="polite">
      {expired ? 'Đã hết hạn kháng cáo (48 giờ).' : `Thời hạn kháng cáo còn: ${label}`}
    </p>
  );
}

export default function DossierView() {
  const { playerID } = useParams();
  const dossier = findDossier(playerID);

  if (!dossier) {
    return <NotFound message={`Không tìm thấy hồ sơ "${playerID}".`} />;
  }

  return (
    <section className="person-card" aria-label={`Hồ sơ ${dossier.name}`}>
      <dl className="person-detail">
        {FIELDS.map(({ key, label, format }) => (
          <Fragment key={key}>
            <dt>{label}</dt>
            <dd>{format ? format(dossier[key]) : dossier[key]}</dd>
          </Fragment>
        ))}
      </dl>
      <SlaCountdown deadlineISO={appealDeadline(dossier.penaltyDate)} />
      {/* key: đổi tuyển thủ → form mới, không mang dữ liệu đơn cũ sang */}
      <AppealForm key={dossier.playerID} playerID={dossier.playerID} />
    </section>
  );
}
