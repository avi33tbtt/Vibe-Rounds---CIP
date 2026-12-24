// Which assigned task is due now. Days are the server's local days (set TZ to the clinic's time zone).
const EVERY_DAYS = { daily: 1, weekly: 7, monthly: 30 };

const localDay = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const daysBetween = (from, to) => (Date.parse(to) - Date.parse(from)) / 86400000;

// history entries struck out by the clinic do not count as done
function isDue(task, history, now) {
  const today = localDay(now);
  if (task.start > today || (task.end && task.end < today)) return false;
  const sent = history.filter((e) => e.assignmentId === task.assignmentId && !e.enteredInError);
  if (task.frequency === 'once') return sent.length === 0;
  return sent.every((e) => daysBetween(localDay(new Date(e.effective)), today) >= EVERY_DAYS[task.frequency]);
}

const dueTask = (tasks, history, now = new Date()) => tasks.find((task) => isDue(task, history, now));

module.exports = { dueTask, localDay };
