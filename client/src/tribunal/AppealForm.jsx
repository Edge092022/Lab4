import { useState } from 'react';
import { FormContext } from '../form/FormContext.js';
import { validateAppeal } from '../form/validate.js';
import InputField from '../form/InputField.jsx';
import ShowData from '../form/ShowData.jsx';

const INITIAL_VALUES = { reason: '', evidenceUrl: '', email: '' };

// Cùng engine với Sprint 2 (SimpleForm): 1 state `values`, errors DERIVED trong render, 0 useEffect.
// Submit hợp lệ → POST /api/appeals (H1.6); server validate lại cùng luật (parity).
export default function AppealForm({ playerID }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState(null);

  const errors = validateAppeal(values);
  const isValid = Object.keys(errors).length === 0;

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitAttempted(true);
    if (!isValid) {
      event.currentTarget.elements.namedItem(Object.keys(errors)[0])?.focus();
      return;
    }
    if (sending) return; // chống gửi trùng khi đang chờ server
    void sendAppeal({ playerID, ...values });
  }

  // Side effect do người dùng bấm → làm trong handler, không cần effect.
  // Bắt mọi lỗi → không unhandled rejection.
  async function sendAppeal(payload) {
    setSending(true);
    setServerError(null);
    try {
      const res = await fetch('/api/appeals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
      setSubmitted(body); // hiển thị bản server đã lưu (có _id, createdAt, giá trị đã trim)
    } catch (err) {
      setSubmitted(null);
      setServerError(`Không gửi được kháng cáo: ${err.message}`);
    } finally {
      setSending(false);
    }
  }

  return (
    <FormContext value={{ values, errors, touched, submitAttempted, handleChange, handleBlur }}>
      <form
        className="simple-form"
        noValidate
        onSubmit={handleSubmit}
        aria-label="Đơn kháng cáo"
        aria-busy={sending}
      >
        <InputField name="reason" label="Lý do kháng cáo" />
        <InputField name="evidenceUrl" label="Link bằng chứng" type="url" inputMode="url" />
        <InputField name="email" label="Email" type="email" autoComplete="email" />
        <button type="submit" disabled={sending}>
          {sending ? 'Đang gửi…' : 'Gửi kháng cáo'}
        </button>
        {serverError && (
          <p role="alert" className="field-error">
            {serverError}
          </p>
        )}
      </form>
      {submitted && <ShowData data={submitted} />}
    </FormContext>
  );
}
