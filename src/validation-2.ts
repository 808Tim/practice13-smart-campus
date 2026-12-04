// Layer 1 — input validation (AC1, AC2, AC6). No booking data is used here.
import {
  DAY_END,
  MAX_DURATION,
  MESSAGES,
  durationTooLongMessage,
  type CheckForm,
  type CheckRequest,
  type CheckResult,
  type ValidationCode,
} from './contract';

export type ValidationOutcome = { ok: true; request: CheckRequest } | { ok: false; result: CheckResult };

const fail = (reasonCode: ValidationCode): ValidationOutcome => ({
  ok: false,
  result: { available: false, reasonCode, message: MESSAGES[reasonCode] },
});

const isWholeNumber = (s: string) => /^-?\d+$/.test(s.trim());

/** Checks run in a fixed order; the first failing check decides the code. */
export function validateForm(form: CheckForm): ValidationOutcome {
  const fields = [form.currentTime, form.start, form.duration];
  if (fields.some((f) => f.trim() === '')) return fail('MISSING_INPUT');
  if (!fields.every(isWholeNumber)) return fail('INVALID_NUMBER');

  const currentTime = Number(form.currentTime);
  const start = Number(form.start);
  const duration = Number(form.duration);

  if (duration <= 0) return fail('INVALID_DURATION'); // AC2
  if (duration > MAX_DURATION) {
    // AC2, AC6 (Issue #1): same reason code, but the message names the entered value and the limit.
    return { ok: false, result: { available: false, reasonCode: 'INVALID_DURATION', message: durationTooLongMessage(duration) } };
  }
  if (currentTime < 0 || currentTime > DAY_END || start < 0 || start + duration > DAY_END) return fail('OUT_OF_RANGE');
  if (start <= currentTime) return fail('PAST_START'); // AC1

  return { ok: true, request: { currentTime, start, duration, blocked: form.blocked } };
}
