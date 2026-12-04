// Layer 2 — availability calculation (AC3, AC4, AC5).
// Reuses the unchanged baseline rule engine `checkAvailability`; only adapts the contract to it.
import { checkAvailability } from './checkAvailability';
import { MESSAGES, type CheckForm, type CheckRequest, type CheckResult } from './contract';
import { validateForm } from './validation';
import type { Room } from './types';

/** Decision for an already validated request. The room object is never modified (AC5). */
export function calculateAvailability(room: Room, request: CheckRequest): CheckResult {
  const roomWithStatus: Room = { ...room, blocked: request.blocked }; // copy; fixture stays as it is
  const end = request.start + request.duration;
  const decision = checkAvailability(roomWithStatus, request.start, end, request.currentTime);

  if (decision.status === 'available') {
    return { available: true, reasonCode: 'AVAILABLE', message: MESSAGES.AVAILABLE };
  }
  // After validation only two rules can reject: the blocked room (checked first by the engine) or an overlap.
  return {
    available: false,
    reasonCode: request.blocked ? 'ROOM_BLOCKED' : 'OVERLAP',
    message: decision.reason,
  };
}

/** Full check used by the UI: validate first, then calculate. */
export function checkRoom(room: Room, form: CheckForm): CheckResult {
  const validated = validateForm(form);
  return validated.ok ? calculateAvailability(room, validated.request) : validated.result;
}
