import { useEffect, useState } from "react";
import {
  POMODORO_MODES,
  createTimer,
  formatTime,
  getDuration,
  pauseTimer,
  startTimer,
  updateTimer,
} from "../modules/pomodoro";

function PomodoroTimer() {
  const [timer, setTimer] = useState(() => createTimer());
  const isRunning = timer.endTime !== null;
  const duration = getDuration(timer.mode);
  const progress = ((duration - timer.remaining) / duration) * 100;

  useEffect(() => {
    if (timer.endTime === null) return;

    const endTime = timer.endTime;

    function tick() {
      const now = Date.now();
      setTimer((current) =>
        current.endTime === endTime ? updateTimer(current, now) : current
      );
    }

    const interval = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [timer.endTime]);

  function selectMode(mode) {
    setTimer((current) =>
      current.endTime !== null || current.mode === mode
        ? current
        : createTimer(mode, current.completedSessions)
    );
  }

  function handleStartPause() {
    const now = Date.now();
    setTimer((current) =>
      current.endTime !== null
        ? pauseTimer(current, now)
        : startTimer(current, now)
    );
  }

  function resetTimer() {
    setTimer((current) => createTimer(current.mode, current.completedSessions));
  }

  return (
    <section className="pomodoro-section" id="pomodoro" aria-labelledby="pomodoro-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">MAKE TIME TO FOCUS</p>
          <h2 id="pomodoro-heading">Pomodoro timer</h2>
        </div>
      </div>

      <div className="pomodoro-grid">
        <div className="pomodoro-card">
          <div className="pomodoro-modes" role="group" aria-label="Timer mode">
            {Object.entries(POMODORO_MODES).map(([mode, details]) => (
              <button
                key={mode}
                type="button"
                className={`pomodoro-mode ${timer.mode === mode ? "active" : ""}`}
                aria-pressed={timer.mode === mode}
                disabled={isRunning}
                onClick={() => selectMode(mode)}
              >
                {details.label}
              </button>
            ))}
          </div>

          <div className="pomodoro-clock">
            <p className="pomodoro-clock-label">{POMODORO_MODES[timer.mode].label} session</p>
            <div className="pomodoro-time" role="timer" aria-label="Time remaining">
              {formatTime(timer.remaining)}
            </div>
            <progress className="pomodoro-progress" value={progress} max="100" aria-label="Session progress" />
            <p className="pomodoro-message" role="status">
              {timer.message || (isRunning
                ? (timer.mode === "focus" ? "Stay focused. One task at a time." : "Take a moment to recharge.")
                : timer.remaining < duration ? "Timer paused." : "Ready when you are.")}
            </p>
          </div>

          <div className="pomodoro-actions">
            <button type="button" className="primary-button" onClick={handleStartPause}>
              {isRunning ? "Pause" : timer.remaining < duration ? "Resume" : "Start"}
            </button>
            <button type="button" className="clear-filters-button" onClick={resetTimer}>
              Reset
            </button>
          </div>
          <p className="pomodoro-hint">Pause the timer to switch modes. Switching modes starts a fresh timer.</p>
        </div>

        <aside className="pomodoro-details">
          <div className="stat-card">
            <span className="stat-label">Completed focus sessions</span>
            <strong>{timer.completedSessions}</strong>
            <span className="stat-note">During this visit</span>
          </div>
          <div className="pomodoro-guide">
            <h3>How it works</h3>
            <ol>
              <li>Choose a task and focus for 25 minutes.</li>
              <li>Take a 5-minute short break.</li>
              <li>Repeat. After four focus sessions, take a 15-minute long break.</li>
            </ol>
            <p>The next session is prepared automatically. Press Start when you are ready.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default PomodoroTimer;
