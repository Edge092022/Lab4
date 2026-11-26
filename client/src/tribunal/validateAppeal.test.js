import { describe, it, expect } from 'vitest';
import { validateAppeal as clientValidate } from '../form/validate.js';
import { validateAppeal as serverValidate } from '../../../server/validate.js';

const VALID = {
  reason: 'Tôi không dùng macro, đó là bàn phím gaming.',
  evidenceUrl: 'https://youtu.be/abc123',
  email: 'himass@example.com',
};

describe('validateAppeal (client)', () => {
  it('hợp lệ → {}', () => {
    expect(clientValidate(VALID)).toEqual({});
  });

  it('rỗng / toàn khoảng trắng → lỗi "bắt buộc" cả 3 field', () => {
    expect(clientValidate({ reason: '   ', evidenceUrl: '', email: ' ' })).toEqual({
      reason: 'Vui lòng nhập lý do kháng cáo.',
      evidenceUrl: 'Vui lòng nhập link bằng chứng.',
      email: 'Vui lòng nhập email.',
    });
  });

  it('thiếu key / không phải string → coi như rỗng', () => {
    expect(clientValidate({ reason: 123 })).toEqual({
      reason: 'Vui lòng nhập lý do kháng cáo.',
      evidenceUrl: 'Vui lòng nhập link bằng chứng.',
      email: 'Vui lòng nhập email.',
    });
  });

  it('reason: 19 ký tự sau trim → lỗi; 20 ký tự → hợp lệ', () => {
    expect(clientValidate({ ...VALID, reason: `  ${'a'.repeat(19)}  ` }).reason).toBe(
      'Lý do phải có ít nhất 20 ký tự.',
    );
    expect(clientValidate({ ...VALID, reason: 'a'.repeat(20) })).toEqual({});
  });

  it.each(['http://youtu.be/x', 'youtu.be/x', 'ftp://x.com', 'https://', 'https:// có space'])(
    'evidenceUrl "%s" → lỗi https',
    (evidenceUrl) => {
      expect(clientValidate({ ...VALID, evidenceUrl }).evidenceUrl).toBe(
        'Link bằng chứng phải là URL https://.',
      );
    },
  );

  it('evidenceUrl có khoảng trắng 2 đầu vẫn hợp lệ (trim)', () => {
    expect(clientValidate({ ...VALID, evidenceUrl: '  https://x.com/a  ' })).toEqual({});
  });

  it('email sai định dạng', () => {
    expect(clientValidate({ ...VALID, email: 'a@b' }).email).toBe('Email không đúng định dạng.');
  });
});

describe('parity validateAppeal client ↔ server', () => {
  const CASES = [
    VALID,
    { ...VALID, reason: '' },
    { ...VALID, reason: 'a'.repeat(19) },
    { ...VALID, reason: ` ${'a'.repeat(20)} ` },
    { ...VALID, evidenceUrl: 'http://x.com' },
    { ...VALID, evidenceUrl: 'https://' },
    { ...VALID, email: 'bad' },
    { reason: '', evidenceUrl: '', email: '' },
    {},
  ];

  it.each(CASES)('cùng kết quả cho %j', (input) => {
    expect(serverValidate(input)).toEqual(clientValidate(input));
  });
});
