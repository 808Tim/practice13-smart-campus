// @vitest-environment jsdom
// Practice #12 — T1–T8 through the real page (App → checkRoom → checkAvailability → SAMPLE_ROOMS).
import { describe, test, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import App from '../src/App';
import { SAMPLE_ROOMS } from '../src/data';

afterEach(cleanup);

function check(start: string, duration: string, blocked = false, current = '540') {
  fireEvent.change(screen.getByLabelText('Current time'), { target: { value: current } });
  fireEvent.change(screen.getByLabelText('Start time'), { target: { value: start } });
  fireEvent.change(screen.getByLabelText('Duration (minutes)'), { target: { value: duration } });
  const box = screen.getByLabelText('Room blocked') as HTMLInputElement;
  if (box.checked !== blocked) fireEvent.click(box);
  fireEvent.click(screen.getByRole('button', { name: /check availability/i }));
  return screen.getByTestId('result');
}

describe('App integration (T1–T8)', () => {
  test('T1: 720 + 60 → Available', () => {
    render(<App />);
    const r = check('720', '60');
    expect(within(r).getByText('Available')).toBeTruthy();
    expect(r.textContent).toContain('reason code: AVAILABLE');
  });

  test('T2: overlap → Unavailable with the conflicting booking', () => {
    render(<App />);
    const r = check('630', '60');
    expect(within(r).getByText('Unavailable')).toBeTruthy();
    expect(r.textContent).toContain('Overlaps existing booking 600–660.');
    expect(r.textContent).toContain('OVERLAP');
  });

  test('T3: blocked room → Unavailable', () => {
    render(<App />);
    const r = check('720', '60', true);
    expect(within(r).getByText('Unavailable')).toBeTruthy();
    expect(r.textContent).toContain('ROOM_BLOCKED');
  });

  test('T4/T5/T6: validation errors are shown as "Invalid input" with a clear message (AC6)', () => {
    render(<App />);
    let r = check('720', '0');
    expect(within(r).getByText('Invalid input')).toBeTruthy();
    expect(r.textContent).toContain('Duration must be greater than 0 and at most 120 minutes.');
    r = check('720', '121');
    expect(r.textContent).toContain('INVALID_DURATION');
    r = check('500', '30');
    expect(r.textContent).toContain('Start time must be after the current time.');
  });

  test('T7: adjacent interval 660 + 60 → Available', () => {
    render(<App />);
    expect(within(check('660', '60')).getByText('Available')).toBeTruthy();
  });

  test('T8: after all checks the shown and stored bookings are unchanged (AC5)', () => {
    render(<App />);
    const before = screen.getByTestId('bookings').textContent;
    for (const [s, d, b] of [['720', '60', false], ['630', '60', false], ['720', '60', true], ['720', '0', false],
      ['720', '121', false], ['500', '30', false], ['660', '60', false]] as const) {
      check(s, d, b);
    }
    expect(screen.getByTestId('bookings').textContent).toBe(before);
    expect(SAMPLE_ROOMS[0].bookings).toEqual([{ start: 600, end: 660 }]);
    expect(SAMPLE_ROOMS[0].blocked).toBe(false);
  });

  test('changing an input hides the old result', () => {
    render(<App />);
    check('720', '60');
    fireEvent.change(screen.getByLabelText('Start time'), { target: { value: '630' } });
    expect(screen.queryByTestId('result')).toBeNull();
  });
});
