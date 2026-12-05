"use strict";

const byId = (id) => document.getElementById(id);
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
const letters = "ABCDE";
const weekdays = {
  Seg: "segunda-feira",
  Ter: "terça-feira",
  Qua: "quarta-feira",
  Qui: "quinta-feira",
  Sex: "sexta-feira",
  Sáb: "sábado",
};

const namespace = "ritmofit:v1:";
const temporaryStorage = new Map();
let persistentStorage = true;

function useTemporaryStorage() {
  persistentStorage = false;
  byId("storage-note").querySelector("span").textContent =
    "O navegador bloqueou o armazenamento. O progresso dura até você fechar ou recarregar a página.";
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

const tabs = byId("day-tabs");
const workoutPanel = byId("workout-day");
const exerciseList = byId("exercise-list");
const frequencyButtons = [...document.querySelectorAll("[data-frequency]")];
const filterButtons = [...document.querySelectorAll("[data-category]")];
const machineGrid = byId("machine-grid");
const machineDialog = byId("machine-dialog");
const dateLabel = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" });

let frequency = savedFrequency();
let selectedDay = savedDay();
let week = localWeek();
let filter = "Todas";

function savedFrequency() {
  const value = Number(read("frequency"));
  return Object.hasOwn(programs, value) ? value : 3;
}

function savedDay() {
  const value = Number(read(`day:${frequency}`));
  return Number.isInteger(value) && value >= 0 && value < programs[frequency].length ? value : 0;
}

function localWeek() {
  const monday = new Date();
  monday.setHours(12, 0, 0, 0);
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  const year = monday.getFullYear();
  const month = String(monday.getMonth() + 1).padStart(2, "0");
  const day = String(monday.getDate()).padStart(2, "0");
  return { key: `${year}-${month}-${day}`, monday, sunday };
}

function entryKey(dayIndex, id, field) {
  return `week:${week.key}:${frequency}:${letters[dayIndex]}:${id}:${field}`;
}

function progressFor(day, index) {
  const total = day.movements.length;
  const checked = day.movements.filter(({ id }) => read(entryKey(index, id, "done")) === "1").length;
  return { checked, total, done: checked === total };
}

function machinePhoto(id, lazy = true) {
  return `<img src="./assets/machines/${id}.webp" width="140" height="140" alt="" ${lazy ? 'loading="lazy"' : ""}>`;
}

function renderProgram() {
  const days = programs[frequency];
  frequencyButtons.forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.frequency === String(frequency));
  });
  tabs.dataset.days = days.length;
  tabs.style.setProperty("--days", days.length);
  tabs.innerHTML = days.map(({ day, title }, index) => `
    <button class="day-tab" id="day-tab-${index}" type="button" role="tab" aria-controls="workout-day" data-day="${index}">
      <span class="day-top"><span class="day-weekday">${day}</span><span class="day-icon" aria-hidden="true"></span></span>
      <strong>Treino ${letters[index]}</strong>
      <span class="day-focus">${title}</span>
    </button>`).join("");
  renderWorkout();
}

function renderExercise({ id, sets, target, unit }) {
  const exercise = exercises[id];
  const label = { reps: "repetições", "por lado": "reps por lado", s: "segundos" }[unit];
  const detailId = `details-${id}`;
  const loadId = `load-${id}`;

  return `
    <li class="exercise-item">
      <div class="exercise-row">
        <span class="exercise-thumbnail" aria-hidden="true">${exercise.machine ? machinePhoto(exercise.machine, false) : icon("activity")}</span>
        <div class="exercise-title">${exercise.name}<small>${exercise.muscles}</small></div>
        <span class="exercise-prescription">${sets} × ${target}<small>${label}</small></span>
        <button class="exercise-details-button" type="button" aria-expanded="false" aria-controls="${detailId}" aria-label="Ver detalhes de ${exercise.name}">${icon("chevron")}</button>
        <label class="exercise-check">
          <input type="checkbox" data-exercise="${id}" aria-label="Marcar ${exercise.name} como concluído">
          <span class="exercise-check-mark" aria-hidden="true">${icon("check")}</span>
        </label>
      </div>
      <div class="exercise-details" id="${detailId}" hidden>
        <p>${exercise.cue}</p>
        <p>Descanse <strong>${exercise.rest}</strong>.</p>
        ${exercise.machine ? `
          <div class="load-field">
            <label for="${loadId}">Carga usada (kg)</label>
            <input id="${loadId}" type="text" inputmode="decimal" autocomplete="off" maxlength="10" data-load="${id}" placeholder="Ex. 20" aria-describedby="${loadId}-message">
            <span id="${loadId}-message" class="load-message" aria-live="polite"></span>
          </div>` : `<p><strong>Peso corporal</strong></p>`}
      </div>
    </li>`;
}

function renderWorkout() {
  const workout = programs[frequency][selectedDay];
  for (const tab of tabs.querySelectorAll("[role=tab]")) {
    const active = Number(tab.dataset.day) === selectedDay;
    tab.setAttribute("aria-selected", active);
    tab.tabIndex = active ? 0 : -1;
  }
  workoutPanel.setAttribute("aria-labelledby", `day-tab-${selectedDay}`);
  byId("workout-letter").textContent = `Treino ${letters[selectedDay]}`;
  const level = byId("workout-level");
  level.textContent = workout.effort;
  level.classList.toggle("is-light", workout.effort === "leve");
  byId("workout-title").textContent = workout.title;
  byId("workout-time").textContent = `${workout.minutes} min`;
  byId("workout-count").textContent = `${workout.movements.length} exercícios`;
  exerciseList.innerHTML = workout.movements.map(renderExercise).join("");
  syncWorkoutInputs();
  renderProgress();
}

function syncWorkoutInputs() {
  for (const checkbox of exerciseList.querySelectorAll("[data-exercise]")) {
    checkbox.checked = read(entryKey(selectedDay, checkbox.dataset.exercise, "done")) === "1";
  }
  for (const input of exerciseList.querySelectorAll("[data-load]")) {
    const saved = read(entryKey(selectedDay, input.dataset.load, "load"));
    input.value = saved ? saved.replace(".", ",") : "";
    input.removeAttribute("aria-invalid");
    byId(`${input.id}-message`).textContent = "";
  }
}

function renderProgress() {
  const days = programs[frequency];
  const statuses = days.map(progressFor);
  const completed = statuses.filter(({ done }) => done).length;
  for (const tab of tabs.querySelectorAll("[role=tab]")) {
    const index = Number(tab.dataset.day);
    const { day, title } = days[index];
    const { done } = statuses[index];
    const status = done ? ", concluído" : "";
    tab.setAttribute("aria-label", `Treino ${letters[index]}, ${weekdays[day]}, ${title}${status}`);
    const marker = tab.querySelector(".day-icon");
    marker.classList.toggle("is-done", done);
    marker.innerHTML = done ? icon("check") : "";
  }

  const workoutProgress = statuses[selectedDay];
  const exerciseProgress = byId("exercise-progress");
  exerciseProgress.classList.toggle("is-complete", workoutProgress.done);
  exerciseProgress.textContent = `${workoutProgress.checked} de ${workoutProgress.total} concluídos`;

  byId("week-range").textContent = `${dateLabel.format(week.monday)} a ${dateLabel.format(week.sunday)}`;
  byId("week-completed").textContent = completed;
  byId("week-total").textContent = `/${days.length}`;
  byId("week-description").textContent = completed === days.length
    ? "Você completou a meta da semana."
    : "Marque os exercícios para completar um treino.";
  const ring = byId("week-ring");
  ring.setAttribute("aria-valuemax", days.length);
  ring.setAttribute("aria-valuenow", completed);
  ring.style.setProperty("--progress", `${completed / days.length * 100}%`);

  const weekDays = byId("week-days");
  weekDays.style.setProperty("--days", days.length);
  weekDays.innerHTML = days.map(({ day }, index) => {
    const { checked, done } = statuses[index];
    const status = done ? "Concluído" : checked ? "Em andamento" : "Pendente";
    const className = done ? "is-done" : checked ? "is-partial" : "";
    return `<li class="${className}"><span class="visually-hidden">${status}, </span>${done ? icon("check") : ""}${day}</li>`;
  }).join("");
}

function refreshWeek() {
  const nextWeek = localWeek();
  if (nextWeek.key !== week.key) {
    week = nextWeek;
    return true;
  }
  return false;
}

function selectDay(day) {
  refreshWeek();
  selectedDay = day;
  write(`day:${frequency}`, String(day));
  renderWorkout();
}

for (const button of frequencyButtons) {
  button.addEventListener("click", () => {
    if (frequency === Number(button.dataset.frequency)) return;
    refreshWeek();
    frequency = Number(button.dataset.frequency);
    write("frequency", String(frequency));
    selectedDay = savedDay();
    renderProgram();
  });
}

tabs.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-day]");
  if (tab) selectDay(Number(tab.dataset.day));
});

tabs.addEventListener("keydown", (event) => {
  const day = Number(event.target.dataset.day);
  const total = programs[frequency].length;
  const keys = {
    ArrowRight: (day + 1) % total,
    ArrowLeft: (day + total - 1) % total,
    Home: 0,
    End: total - 1,
  };
  if (!Number.isInteger(day) || !Object.hasOwn(keys, event.key)) return;
  event.preventDefault();
  selectDay(keys[event.key]);
  tabs.querySelector(`[data-day="${selectedDay}"]`).focus();
});

exerciseList.addEventListener("click", (event) => {
  const button = event.target.closest(".exercise-details-button");
  if (!button) return;
  const expanded = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", !expanded);
  byId(button.getAttribute("aria-controls")).hidden = expanded;
});

exerciseList.addEventListener("input", (event) => {
  const input = event.target;
  if (!input.matches("[data-load]")) return;
  const value = input.value.trim();
  const message = byId(`${input.id}-message`);
  const valid = !value || /^\d+(?:[,.]\d+)?$/.test(value);
  input.setAttribute("aria-invalid", String(!valid));
  message.textContent = valid ? "" : "Digite um número como 22,5.";
  if (!valid) return;
  const newWeek = refreshWeek();
  write(entryKey(selectedDay, input.dataset.load, "load"), value ? String(Number(value.replace(",", "."))) : "");
  if (newWeek) {
    syncWorkoutInputs();
    renderProgress();
  }
});

exerciseList.addEventListener("change", (event) => {
  const input = event.target;
  if (!input.matches("[data-exercise]")) return;
  const newWeek = refreshWeek();
  write(entryKey(selectedDay, input.dataset.exercise, "done"), input.checked ? "1" : "0");
  if (newWeek) syncWorkoutInputs();
  renderProgress();
});

function renderMachines() {
  const entries = Object.entries(equipment);
  const machines = entries.filter(([, machine]) => filter === "Todas" || machine.category === filter);
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", button.dataset.category === filter);
  }
  byId("catalog-count").textContent = machines.length === entries.length
    ? `${entries.length} tipos de aparelho`
    : `${machines.length} de ${entries.length} tipos de aparelho`;
  machineGrid.innerHTML = machines.map(([id, machine]) => `
    <button class="machine-card" type="button" data-machine="${id}" aria-haspopup="dialog">
      <span class="machine-visual">${machinePhoto(id)}<span class="machine-quantity">${machine.count} un.</span></span>
      <span class="machine-info">
        <span class="machine-category">${machine.category}</span>
        <strong class="machine-name">${machine.name}</strong>
        <span class="machine-japanese" lang="ja">${machine.japanese}</span>
        ${icon("arrow-up-right")}
      </span>
    </button>`).join("");
}

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    filter = button.dataset.category;
    renderMachines();
  });
}

machineGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-machine]");
  if (!button) return;
  const id = button.dataset.machine;
  const machine = equipment[id];
  const quantity = machine.count === 1 ? "1 unidade" : `${machine.count} unidades`;
  byId("machine-dialog-content").innerHTML = `
    <div class="machine-visual">${machinePhoto(id, false)}</div>
    <div class="machine-dialog-info">
      <span class="machine-category">${machine.category} · ${quantity}</span>
      <h3 id="machine-dialog-title">${machine.name}</h3>
      <p lang="ja">${machine.japanese}</p>
      <p>${machine.note}</p>
    </div>`;
  machineDialog.showModal();
});

machineDialog.addEventListener("click", (event) => {
  if (event.target === machineDialog) machineDialog.close();
});

function updateNavigation() {
  const links = document.querySelectorAll(".main-nav a");
  const active = [...links].find((link) => link.hash === location.hash) ?? links[0];
  for (const link of links) {
    if (link === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

window.addEventListener("hashchange", updateNavigation);
window.addEventListener("focus", () => {
  if (!refreshWeek()) return;
  syncWorkoutInputs();
  renderProgress();
});
window.addEventListener("storage", (event) => {
  if (event.key !== null && !event.key.startsWith(namespace)) return;
  refreshWeek();
  const nextFrequency = savedFrequency();
  if (nextFrequency !== frequency) {
    frequency = nextFrequency;
    selectedDay = savedDay();
    renderProgram();
    return;
  }
  syncWorkoutInputs();
  renderProgress();
});

renderProgram();
renderMachines();
updateNavigation();
