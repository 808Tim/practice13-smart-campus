// Practice #12 — common test set T1–T8 on the pure layers (validation + availability calculation).
// Fixed reference clock: current time 540 (09:00). Room A101 has one fixed booking 600–660 (10:00–11:00).
import { describe, test, expect } from 'vitest';
import { checkRoom } from '../src/availability';
import { validateForm } from '../src/validation';
import { SAMPLE_ROOMS } from '../src/data';
import type { CheckForm } from '../src/contract';

const ROOM = SAMPLE_ROOMS[0];
const form = (start: string, duration: string, blocked = false, currentTime = '540'): CheckForm => ({
  currentTime,
  start,
  duration,
  blocked,
});

describe('Practice #12 common tests T1–T8', () => {
  test('T1: valid free interval 720 + 60 → Available', () => {
    expect(checkRoom(ROOM, form('720', '60'))).toEqual({
      available: true,
      reasonCode: 'AVAILABLE',
      message: 'The room is available for the requested time slot.',
    });
  });

  test('T2: 630 + 60 overlaps booking 600–660 → Unavailable', () => {
    expect(checkRoom(ROOM, form('630', '60'))).toEqual({
      available: false,
      reasonCode: 'OVERLAP',
      message: 'Overlaps existing booking 600–660.',
    });
  });

  test('T3: blocked room, 720 + 60 → Unavailable', () => {
    expect(checkRoom(ROOM, form('720', '60', true))).toEqual({
      available: false,
      reasonCode: 'ROOM_BLOCKED',
      message: 'This room is currently blocked and cannot be booked.',
    });
  });

  test('T4: duration 0 → validation error', () => {
    expect(checkRoom(ROOM, form('720', '0'))).toEqual({
      available: false,
      reasonCode: 'INVALID_DURATION',
      message: 'Duration must be greater than 0 and at most 120 minutes.',
    });
  });

  test('T5: duration 121 → validation error', () => {
    expect(checkRoom(ROOM, form('720', '121')).reasonCode).toBe('INVALID_DURATION');
  });

  test('T6: past start 500 (now 540) → validation error', () => {
    expect(checkRoom(ROOM, form('500', '30'))).toEqual({
      available: false,
      reasonCode: 'PAST_START',
      message: 'Start time must be after the current time.',
    });
  });

  test('T7: adjacent intervals 660 + 60 and 570 + 30 (touch 600–660) → Available', () => {
    expect(checkRoom(ROOM, form('660', '60')).reasonCode).toBe('AVAILABLE');
    expect(checkRoom(ROOM, form('570', '30')).reasonCode).toBe('AVAILABLE');
  });

  test('T8: booking data unchanged after all checks', () => {
    const before = structuredClone(SAMPLE_ROOMS);
    for (const f of [form('720', '60'), form('630', '60'), form('720', '60', true), form('720', '0'),
      form('720', '121'), form('500', '30'), form('660', '60')]) {
      checkRoom(ROOM, f);
    }
    expect(SAMPLE_ROOMS).toEqual(before);
    expect(ROOM.blocked).toBe(false);
    expect(ROOM.bookings).toEqual([{ start: 600, end: 660 }]);
  });
});

describe('Validation details (AC1, AC2, AC6)', () => {
  test('boundaries: duration 1 and 120 are accepted', () => {
    expect(validateForm(form('720', '1')).ok).toBe(true);
    expect(validateForm(form('720', '120')).ok).toBe(true);
  });

  test('start equal to current time is not in the future', () => {
    expect(checkRoom(ROOM, form('540', '30')).reasonCode).toBe('PAST_START');
  });

  test('empty field → MISSING_INPUT', () => {
    expect(checkRoom(ROOM, form('720', '')).reasonCode).toBe('MISSING_INPUT');
    expect(checkRoom(ROOM, form('720', '60', false, ' ')).reasonCode).toBe('MISSING_INPUT');
  });

  test('non-whole or non-numeric input → INVALID_NUMBER', () => {
    for (const bad of ['60.5', '1e2', 'abc', '<script>']) {
      expect(checkRoom(ROOM, form('720', bad)).reasonCode).toBe('INVALID_NUMBER');
    }
  });

  test('outside the day → OUT_OF_RANGE', () => {
    expect(checkRoom(ROOM, form('1400', '60')).reasonCode).toBe('OUT_OF_RANGE');
    expect(checkRoom(ROOM, form('720', '60', false, '1500')).reasonCode).toBe('OUT_OF_RANGE');
    expect(checkRoom(ROOM, form('1380', '60')).reasonCode).toBe('AVAILABLE'); // ends exactly at 1440
  });

  test('negative duration → INVALID_DURATION', () => {
    expect(checkRoom(ROOM, form('720', '-30')).reasonCode).toBe('INVALID_DURATION');
  });
});
