// Hàm thuần: cùng input → cùng output, không side effect, không mutate.
// Gọi trực tiếp trong render (derived state) — KHÔNG gọi trong effect.
// Contract: TASK_DECOMPOSITION.md §1.5.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INTEGER_RE = /^-?\d+$/;
export const AGE_MIN = 18;
export const AGE_MAX = 100;

function validateName(raw) {
  const value = raw.trim();
  if (!value) return 'Vui lòng nhập họ tên.';
  if (value.length < 2) return 'Họ tên phải có ít nhất 2 ký tự.';
  return null;
}

function validateEmail(raw) {
  const value = raw.trim();
  if (!value) return 'Vui lòng nhập email.';
  if (!EMAIL_RE.test(value)) return 'Email không đúng định dạng.';
  return null;
}

function validateAge(raw) {
  const value = raw.trim();
  if (!value) return 'Vui lòng nhập tuổi.';
  if (!INTEGER_RE.test(value)) return 'Tuổi phải là số nguyên.';
  const age = Number(value);
  if (age < AGE_MIN || age > AGE_MAX) return `Tuổi phải từ ${AGE_MIN} đến ${AGE_MAX}.`;
  return null;
}

const RULES = {
  name: validateName,
  email: validateEmail,
  age: validateAge,
};

// ---------- Tin nhắn forum: CÙNG LUẬT với server/validate.js (parity — test ở parity.test.js) ----------
export const MESSAGE_LIMITS = { author: 50, text: 500 };

/**
 * @param {{ author: string, text: string }} values
 * @returns {Partial<Record<'author'|'text', string>>} chỉ chứa field lỗi; hợp lệ → {}
 */
export function validateMessage({ author = '', text = '' }) {
  const errors = {};
  const a = author.trim();
  const t = text.trim();
  if (!a) errors.author = 'Vui lòng nhập tên.';
  else if (a.length > MESSAGE_LIMITS.author) errors.author = `Tên tối đa ${MESSAGE_LIMITS.author} ký tự.`;
  if (!t) errors.text = 'Vui lòng nhập nội dung.';
  else if (t.length > MESSAGE_LIMITS.text) errors.text = `Nội dung tối đa ${MESSAGE_LIMITS.text} ký tự.`;
  return errors;
}

/**
 * @param {{ name: string, email: string, age: string }} values
 * @returns {Partial<Record<'name'|'email'|'age', string>>} chỉ chứa field lỗi; hợp lệ → {}
 */
export function validateForm(values) {
  const errors = {};
  for (const [field, rule] of Object.entries(RULES)) {
    const message = rule(values[field] ?? '');
    if (message) errors[field] = message;
  }
  return errors;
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
