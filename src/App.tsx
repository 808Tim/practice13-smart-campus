// Layer 3 — UI display. All decisions come from checkRoom() (validation + availability calculation).
import { useState, type ChangeEvent } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Clock, MapPin, CalendarClock } from 'lucide-react';
import { SAMPLE_ROOMS } from './data';
import { checkRoom } from './availability';
import { formatTime } from './bookingInput';
import type { CheckResult } from './contract';

const ROOM = SAMPLE_ROOMS[0]; // one fictional room (Room A101) with fixed bookings

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20';

function App() {
  const [currentTime, setCurrentTime] = useState('');
  const [start, setStart] = useState('');
  const [duration, setDuration] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);

  const change = (setter: (v: string) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
    setResult(null);
  };

  function handleCheck() {
    setResult(checkRoom(ROOM, { currentTime, start, duration, blocked }));
  }

  const isValidationError = result !== null && !['AVAILABLE', 'ROOM_BLOCKED', 'OVERLAP'].includes(result.reasonCode);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 text-slate-800">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <header className="mb-8 text-center">
          <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <MapPin className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Smart Campus Room Availability</h1>
          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Check whether {ROOM.name} is available for your requested time slot.
          </p>
        </header>

        {/* Fixed fictional bookings (read-only) */}
        <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4" data-testid="bookings">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-600">
            <CalendarClock className="h-4 w-4 text-blue-600" />
            Existing bookings for {ROOM.name}
          </div>
          <div className="flex flex-wrap gap-2">
            {ROOM.bookings.map((b, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-3 py-1 text-sm text-slate-600">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {formatTime(b.start)} – {formatTime(b.end)}
                <span className="text-slate-400">({b.start}–{b.end})</span>
              </span>
            ))}
          </div>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Enter time details (minutes from midnight)
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="current-time" className="mb-1.5 block text-sm font-medium text-slate-700">Current time</label>
              <input id="current-time" type="number" inputMode="numeric" placeholder="e.g. 540" value={currentTime} onChange={change(setCurrentTime)} className={inputClass} />
              <p className="mt-1 text-xs text-slate-400">0 = 00:00, 1440 = 24:00</p>
            </div>
            <div>
              <label htmlFor="start-time" className="mb-1.5 block text-sm font-medium text-slate-700">Start time</label>
              <input id="start-time" type="number" inputMode="numeric" placeholder="e.g. 720" value={start} onChange={change(setStart)} className={inputClass} />
              <p className="mt-1 text-xs text-slate-400">Must be after current time</p>
            </div>
            <div>
              <label htmlFor="duration" className="mb-1.5 block text-sm font-medium text-slate-700">Duration (minutes)</label>
              <input id="duration" type="number" inputMode="numeric" placeholder="e.g. 60" value={duration} onChange={change(setDuration)} className={inputClass} />
              <p className="mt-1 text-xs text-slate-400">1–120 minutes</p>
            </div>
          </div>

          <label htmlFor="room-blocked" className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              id="room-blocked"
              type="checkbox"
              checked={blocked}
              onChange={(e) => { setBlocked(e.target.checked); setResult(null); }}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            Room blocked
          </label>

          <button
            onClick={handleCheck}
            className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.99] sm:w-auto sm:px-8"
          >
            Check availability
          </button>
        </section>

        {result && (
          <section className="mt-5" data-testid="result" aria-live="polite">
            <div
              className={`flex items-start gap-3 rounded-xl border p-5 ${
                result.available
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : isValidationError
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {result.available ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 flex-shrink-0 text-emerald-600" />
              ) : isValidationError ? (
                <AlertTriangle className="mt-0.5 h-6 w-6 flex-shrink-0 text-amber-600" />
              ) : (
                <XCircle className="mt-0.5 h-6 w-6 flex-shrink-0 text-red-600" />
              )}
              <div className="min-w-0">
                <p className="text-base font-semibold">
                  {result.available ? 'Available' : isValidationError ? 'Invalid input' : 'Unavailable'}
                </p>
                <p className="mt-1 text-sm">{result.message}</p>
                <p className="mt-2 text-xs opacity-70">
                  available = {String(result.available)} · reason code: {result.reasonCode}
                </p>
              </div>
            </div>
          </section>
        )}

        <footer className="mt-8 text-center text-xs text-slate-400">
          Checker only — no bookings are saved or changed. Fictional sample data.
        </footer>
      </div>
    </div>
  );
}

export default App;
