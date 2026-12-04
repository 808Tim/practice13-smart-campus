// @vitest-environment jsdom
// Practice #13, Issue #2: regression tests for the duration feedback change (Issue #1).
// Fixed clock 540 (09:00); room A101 has one fictional booking 600–660.
import { describe, test, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import App from '../src/App';
import { checkRoom } from '../src/availability';
import { SAMPLE_ROOMS } from '../src/data';
import type { CheckForm } from '../src/contract';

afterEach(cleanup);

const ROOM = SAMPLE_ROOMS[0];
const form = (start: string, duration: string, blocked = false): CheckForm => ({ currentTime: '540', start, duration, blocked });

describe('Issue #1/#2: feedback for a duration over 120 minutes', () => {
  test('DF-01 121 minutes → INVALID_DURATION, message names the limit and the entered value', () => {
    expect(checkRoom(ROOM, form('720', '121'))).toEqual({
      available: false,
      reasonCode: 'INVALID_DURATION',
      message: 'Duration is too long: 121 minutes requested, maximum is 120 minutes.',
    });
  });

  test('DF-02 a much larger value is reported the same way', () => {
    expect(checkRoom(ROOM, form('720', '500')).message).toBe('Duration is too long: 500 minutes requested, maximum is 120 minutes.');
  });

  test('DF-03 boundary 120 minutes is still available', () => {
    expect(checkRoom(ROOM, form('720', '120')).reasonCode).toBe('AVAILABLE');
  });

  test('DF-04 duration 0 keeps its existing message', () => {
    expect(checkRoom(ROOM, form('720', '0')).message).toBe('Duration must be greater than 0 and at most 120 minutes.');
  });

  test('DF-08 negative duration keeps its existing message (review follow-up)', () => {
    expect(checkRoom(ROOM, form('720', '-30')).message).toBe('Duration must be greater than 0 and at most 120 minutes.');
  });

  test('DF-09 leading zeros and spaces are reported as the number (review follow-up)', () => {
    expect(checkRoom(ROOM, form('720', '0121')).message).toBe('Duration is too long: 121 minutes requested, maximum is 120 minutes.');
    expect(checkRoom(ROOM, form('720', ' 121 ')).message).toBe('Duration is too long: 121 minutes requested, maximum is 120 minutes.');
  });

  test('DF-05 the page shows the new message for 121 minutes (AC6)', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Current time'), { target: { value: '540' } });
    fireEvent.change(screen.getByLabelText('Start time'), { target: { value: '720' } });
    fireEvent.change(screen.getByLabelText('Duration (minutes)'), { target: { value: '121' } });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));
    const result = screen.getByTestId('result');
    expect(within(result).getByText('Invalid input')).toBeTruthy();
    expect(result.textContent).toContain('Duration is too long: 121 minutes requested, maximum is 120 minutes.');
    expect(result.textContent).toContain('reason code: INVALID_DURATION');
  });
});

describe('Issue #1/#2: booking decisions and data are unchanged', () => {
  test('DF-06 overlap, blocked room and adjacent interval give the same codes as before', () => {
    expect(checkRoom(ROOM, form('630', '60')).reasonCode).toBe('OVERLAP');
    expect(checkRoom(ROOM, form('720', '60', true)).reasonCode).toBe('ROOM_BLOCKED');
    expect(checkRoom(ROOM, form('660', '60')).reasonCode).toBe('AVAILABLE');
  });

  test('DF-07 existing bookings are not changed by these checks', () => {
    const before = JSON.stringify(SAMPLE_ROOMS);
    for (const [s, d] of [['720', '121'], ['720', '0'], ['720', '120'], ['630', '60'], ['660', '60']]) checkRoom(ROOM, form(s, d));
    expect(JSON.stringify(SAMPLE_ROOMS)).toBe(before);
  });
});
