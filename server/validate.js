// Luật validate tin nhắn forum — PHẢI giống client (parity, TASK_DECOMPOSITION §1.4).
export const AUTHOR_MAX = 50;
export const TEXT_MAX = 500;

export const MISSING_FIELDS = 'Missing required fields';

/**
 * @returns {{ error: string } | { value: { author: string, text: string } }}
 */
export function validateMessage(body) {
  const { author, text } = body ?? {};
  if (typeof author !== 'string' || typeof text !== 'string') return { error: MISSING_FIELDS };

  const a = author.trim();
  const t = text.trim();
  if (!a || !t) return { error: MISSING_FIELDS };
  if (a.length > AUTHOR_MAX) return { error: `author must be at most ${AUTHOR_MAX} characters` };
  if (t.length > TEXT_MAX) return { error: `text must be at most ${TEXT_MAX} characters` };

  return { value: { author: a, text: t } };
}

/**
 * Luật kháng cáo H1 — client và server PHẢI giống hệt (parity, test ở tribunal/validateAppeal.test.js).
 * @param {{ reason?: unknown, evidenceUrl?: unknown, email?: unknown }} values
 * @returns {Partial<Record<'reason'|'evidenceUrl'|'email', string>>} hợp lệ → {}
 */
export function validateAppeal(values = {}) {
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const reason = str(values.reason);
  const evidenceUrl = str(values.evidenceUrl);
  const email = str(values.email);
  const errors = {};

  if (!reason) errors.reason = 'Vui lòng nhập lý do kháng cáo.';
  else if (reason.length < APPEAL_REASON_MIN) errors.reason = `Lý do phải có ít nhất ${APPEAL_REASON_MIN} ký tự.`;

  if (!evidenceUrl) errors.evidenceUrl = 'Vui lòng nhập link bằng chứng.';
  else if (!isHttpsUrl(evidenceUrl)) errors.evidenceUrl = 'Link bằng chứng phải là URL https://.';

  if (!email) errors.email = 'Vui lòng nhập email.';
  else if (!APPEAL_EMAIL_RE.test(email)) errors.email = 'Email không đúng định dạng.';

  return errors;
}

export const APPEAL_REASON_MIN = 20;
const APPEAL_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isHttpsUrl(value) {
  if (!value.startsWith('https://')) return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}
