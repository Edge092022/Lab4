import { useState } from 'react';
import { FormContext } from '../form/FormContext.js';
import { validateAppeal } from '../form/validate.js';
import InputField from '../form/InputField.jsx';
import ShowData from '../form/ShowData.jsx';

const INITIAL_VALUES = { reason: '', evidenceUrl: '', email: '' };

// Cùng engine với Sprint 2 (SimpleForm): 1 state `values`, errors DERIVED trong render, 0 useEffect.
// H1.6 sẽ thay setSubmitted bằng POST /api/appeals.
export default function AppealForm({ playerID }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(null);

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
    setSubmitted({ playerID, ...values });
  }

  return (
    <FormContext value={{ values, errors, touched, submitAttempted, handleChange, handleBlur }}>
      <form className="simple-form" noValidate onSubmit={handleSubmit} aria-label="Đơn kháng cáo">
        <InputField name="reason" label="Lý do kháng cáo" />
        <InputField name="evidenceUrl" label="Link bằng chứng" type="url" inputMode="url" />
        <InputField name="email" label="Email" type="email" autoComplete="email" />
        <button type="submit">Gửi kháng cáo</button>
      </form>
      {submitted && <ShowData data={submitted} />}
    </FormContext>
  );
}
