// Practice #12 common contract — identical for the code-based and the low-code solution.
// Times are minutes from midnight (0 = 00:00, 1440 = 24:00), as in the baseline checker.

export const MAX_DURATION = 120;
export const DAY_END = 1440;

/** Form values exactly as typed by the student (strings) plus the room-status switch. */
export interface CheckForm {
  currentTime: string; // reference clock "now", entered so that tests are reproducible
  start: string;
  duration: string;
  blocked: boolean;
}

/** Validated numeric request. */
export interface CheckRequest {
  currentTime: number;
  start: number;
  duration: number;
  blocked: boolean;
}

export type ValidationCode =
  | 'MISSING_INPUT'
  | 'INVALID_NUMBER'
  | 'INVALID_DURATION'
  | 'OUT_OF_RANGE'
  | 'PAST_START';

export type DecisionCode = 'AVAILABLE' | 'ROOM_BLOCKED' | 'OVERLAP';

export type ReasonCode = ValidationCode | DecisionCode;

/** Output of one check: availability boolean, reason code and visible message. */
export interface CheckResult {
  available: boolean;
  reasonCode: ReasonCode;
  message: string;
}

export const MESSAGES: Record<ValidationCode | 'AVAILABLE', string> = {
  MISSING_INPUT: 'Please fill in current time, start time and duration.',
  INVALID_NUMBER: 'Times and duration must be whole numbers of minutes.',
  INVALID_DURATION: `Duration must be greater than 0 and at most ${MAX_DURATION} minutes.`,
  OUT_OF_RANGE: `Times must be within 0–${DAY_END} minutes and the booking must end by ${DAY_END} (24:00).`,
  PAST_START: 'Start time must be after the current time.',
  AVAILABLE: 'The room is available for the requested time slot.',
};

/** Issue #1: specific feedback for a duration above the limit (reason code stays INVALID_DURATION). */
export const durationTooLongMessage = (entered: number): string =>
  `Duration is too long: ${entered} minutes requested, maximum is ${MAX_DURATION} minutes.`;
