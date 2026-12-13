export const POMODORO_MODES = {
  focus: { label: "Focus", minutes: 25 },
  shortBreak: { label: "Short break", minutes: 5 },
  longBreak: { label: "Long break", minutes: 15 },
};

export function getDuration(mode) {
  return POMODORO_MODES[mode].minutes * 60 * 1000;
}

export function createTimer(mode = "focus", completedSessions = 0, message = "") {
  return {
    mode,
    remaining: getDuration(mode),
    endTime: null,
    completedSessions,
    message,
  };
}

export function formatTime(remaining) {
  const seconds = Math.max(0, Math.ceil(remaining / 1000));
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export function updateTimer(timer, now) {
  if (timer.endTime === null) return timer;

  const remaining = Math.max(0, timer.endTime - now);
  if (remaining > 0) return { ...timer, remaining };

  if (timer.mode === "focus") {
    const completedSessions = timer.completedSessions + 1;
    const mode = completedSessions % 4 === 0 ? "longBreak" : "shortBreak";
    const message = mode === "longBreak"
      ? "Four focus sessions completed. Time for a long break!"
      : "Focus session completed. Time for a short break!";

    return createTimer(mode, completedSessions, message);
  }

  return createTimer("focus", timer.completedSessions, "Break completed. Ready to focus again?");
}

export function startTimer(timer, now) {
  if (timer.endTime !== null) return timer;
  return { ...timer, endTime: now + timer.remaining, message: "" };
}

export function pauseTimer(timer, now) {
  return { ...updateTimer(timer, now), endTime: null };
}