"use strict";

const namespace = "ritmofit:v1:";
const temporaryStorage = new Map();
let persistentStorage = true;

function useTemporaryStorage() {
  persistentStorage = false;
  document.querySelector("#storage-note span").textContent =
    "O navegador bloqueou o armazenamento. Os registros duram até você fechar ou recarregar a página.";
}

function read(key) {
  if (persistentStorage) {
    try {
      const value = localStorage.getItem(namespace + key);
      temporaryStorage.set(key, value);
      return value;
    } catch {
      useTemporaryStorage();
    }
  }
  return temporaryStorage.get(key) ?? null;
}

function write(key, value) {
  temporaryStorage.set(key, value);
  if (persistentStorage) {
    try {
      localStorage.setItem(namespace + key, value);
    } catch {
      useTemporaryStorage();
    }
  }
}

function keysWithPrefix(prefix) {
  let keys = temporaryStorage.keys();
  if (persistentStorage) {
    try {
      keys = Object.keys(localStorage)
        .filter((key) => key.startsWith(namespace))
        .map((key) => key.slice(namespace.length));
    } catch {
      useTemporaryStorage();
    }
  }
  return Array.from(keys).filter((key) => key.startsWith(prefix));
}

function readJSON(key) {
  try {
    return JSON.parse(read(key));
  } catch {
    return null;
  }
}

async function withJournalLock(mutation) {
  let acquired = false;
  try {
    const locks = navigator.locks;
    if (locks?.request) {
      return await locks.request(namespace + "edit", () => {
        acquired = true;
        return mutation();
      });
    }
  } catch (error) {
    if (acquired) throw error;
  }
  return mutation();
}

function dateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${String(date.getFullYear()).padStart(4, "0")}-${month}-${day}`;
}

function localDate(key) {
  return new Date(`${key}T12:00:00`);
}

function isDateKey(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateKey(localDate(value)) === value;
}

function shiftDate(key, days) {
  const date = localDate(key);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

function weekStart(key) {
  return shiftDate(key, -((localDate(key).getDay() + 6) % 7));
}

function monthStart(key, offset = 0) {
  const date = localDate(key);
  date.setDate(1);
  date.setMonth(date.getMonth() + offset);
  return dateKey(date);
}

function workoutKey(frequency, index) {
  return `${frequency}:${index}`;
}

function workoutFor(key) {
  const [frequency, index] = key.split(":");
  return programs[frequency]?.[index];
}

const activityUnits = ["reps", "por lado", "s"];

function validMovements(movements) {
  if (!Array.isArray(movements)) return null;
  const seen = new Set();
  return movements.filter((movement) => {
    if (!movement || !Object.hasOwn(exercises, movement.id) || seen.has(movement.id)) return false;
    if (!Number.isInteger(movement.sets) || movement.sets < 1) return false;
    if (typeof movement.target !== "string" || !/^\d+(?:[–-]\d+)?$/.test(movement.target)) return false;
    if (!activityUnits.includes(movement.unit)) return false;
    seen.add(movement.id);
    return true;
  });
}

function savedMovements(key) {
  return validMovements(readJSON(`plan:${key}`)) ?? workoutFor(key).movements;
}

function sameMovements(first, second) {
  return first.length === second.length && first.every(({ id, sets, target, unit }) => {
    const movement = second.find((entry) => entry.id === id);
    return movement?.sets === sets && movement.unit === unit
      && movement.target.replace("-", "–") === target.replace("-", "–");
  });
}

function workoutsMatch(key, movements, otherKey, otherMovements) {
  if (key[0] === otherKey[0] || !movements.length || !otherMovements.length) return false;
  if (sameMovements(movements, otherMovements)) return true;
  const workout = workoutFor(key);
  const other = workoutFor(otherKey);
  return Boolean(workout.sharedWorkout && workout.sharedWorkout === other.sharedWorkout
    && sameMovements(movements, workout.movements) && sameMovements(otherMovements, other.movements));
}

function matchingWorkout(key, movements, workouts, matchesStatus) {
  if (workouts[key] && matchesStatus(sessionStats(workouts[key]))) return key;
  return Object.keys(workouts).find((otherKey) => matchesStatus(sessionStats(workouts[otherKey]))
    && workoutsMatch(key, movements, otherKey, workouts[otherKey].movements));
}

function loadValue(value) {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) return "";
  if (trimmed.length > 10 || !/^\d+(?:[,.]\d+)?$/.test(trimmed)) return null;
  return String(Number(trimmed.replace(",", ".")));
}

function displayedLoad(value) {
  return value.replace(".", ",");
}

function newSession(movements) {
  return { movements, checked: [], loads: {}, finished: false, reopened: false, linkedLegacy: [] };
}

function normalizeSession(data) {
  const movements = validMovements(data?.movements);
  if (!movements) return null;
  const session = newSession(movements);
  if (Array.isArray(data.checked)) {
    session.checked = [...new Set(data.checked.filter((id) => Object.hasOwn(exercises, id)))];
  }
  for (const [id, value] of Object.entries(data.loads ?? {})) {
    const load = loadValue(value);
    if (exercises[id]?.machine && load) session.loads[id] = load;
  }
  session.finished = data.finished === true;
  session.reopened = data.reopened === true && !session.finished;
  if (Array.isArray(data.linkedLegacy)) {
    session.linkedLegacy = data.linkedLegacy.filter((entry) => typeof entry === "string");
  }
  return session;
}

function journalFor(date) {
  const data = readJSON(`journal:${date}`);
  const attendance = ["present", "absent"].includes(data?.attendance) ? data.attendance : "";
  const workouts = {};
  for (const [key, content] of Object.entries(data?.workouts ?? {})) {
    if (!/^[345]:[0-4]$/.test(key) || !workoutFor(key)) continue;
    const session = normalizeSession(content);
    if (session) workouts[key] = session;
  }
  return { attendance, workouts };
}

function saveJournal(date, record) {
  write(`journal:${date}`, JSON.stringify(record));
}

function sessionStats(session) {
  const total = session.movements.length;
  const checked = session.movements.filter(({ id }) => session.checked.includes(id)).length;
  const complete = session.finished || (!session.reopened && total > 0 && checked === total);
  const started = complete || session.reopened || checked > 0 || session.movements.some(({ id }) => Boolean(session.loads[id]));
  return { total, checked, complete, started };
}

function historyDates() {
  return keysWithPrefix("journal:").map((key) => key.slice("journal:".length)).filter(isDateKey).sort().reverse();
}

function recentLoadsBefore(date, movements) {
  const missing = new Set(movements.filter(({ id }) => exercises[id].machine).map(({ id }) => id));
  const loads = {};
  for (const key of historyDates()) {
    if (!missing.size) break;
    if (key >= date) continue;
    for (const session of Object.values(journalFor(key).workouts).reverse()) {
      for (const { id } of session.movements) {
        const load = session.loads[id];
        if (missing.has(id) && load) {
          loads[id] = load;
          missing.delete(id);
        }
      }
    }
  }
  return loads;
}

function legacyWeeks() {
  const groups = new Map();
  for (const key of keysWithPrefix("week:")) {
    const match = key.match(/^week:(\d{4}-\d{2}-\d{2}):([345]):([A-E]):([\w-]+):(done|load)$/);
    if (!match) continue;
    const [, monday, frequency, letter, exercise, field] = match;
    const index = letter.charCodeAt(0) - 65;
    const workout = workoutKey(frequency, index);
    const base = workoutFor(workout);
    if (!isDateKey(monday) || !base?.movements.some(({ id }) => id === exercise)) continue;
    const raw = read(key);
    const value = field === "load" ? loadValue(raw) : raw === "1";
    if (!value) continue;
    const id = `${monday}:${workout}`;
    if (!groups.has(id)) groups.set(id, { id, monday, workout, session: newSession(base.movements) });
    const { session } = groups.get(id);
    if (field === "done") session.checked.push(exercise);
    else session.loads[exercise] = value;
  }
  return [...groups.values()].sort((a, b) => b.monday.localeCompare(a.monday) || a.workout.localeCompare(b.workout));
}

function mappedLegacyDates() {
  const links = new Map();
  for (const date of historyDates()) {
    for (const session of Object.values(journalFor(date).workouts)) {
      for (const id of session.linkedLegacy) links.set(id, date);
    }
  }
  return links;
}
