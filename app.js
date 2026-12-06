"use strict";

const byId = (id) => document.getElementById(id);
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
const weekdays = {
  Seg: "segunda-feira",
  Ter: "terça-feira",
  Qua: "quarta-feira",
  Qui: "quinta-feira",
  Sex: "sexta-feira",
  Sáb: "sábado",
};

const tabs = byId("day-tabs");
const workoutPanel = byId("workout-day");
const exerciseList = byId("exercise-list");
const mobilityList = byId("mobility-list");
const frequencyButtons = [...document.querySelectorAll("[data-frequency]")];
const filterButtons = [...document.querySelectorAll("[data-category]")];
const machineGrid = byId("machine-grid");
const machineDialog = byId("machine-dialog");
const demoGrid = byId("demo-grid");
const demoDialog = byId("demo-dialog");
const demoFilters = [...document.querySelectorAll("[data-demo-filter]")];
const dateLabel = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" });
const fullDateLabel = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const monthLabel = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
const weekNames = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const attendanceLabels = { present: "Fui à academia", absent: "Não fui à academia" };
const calendarGrid = byId("calendar-grid");
const exercisePicker = byId("exercise-picker");
const addExerciseButton = byId("add-exercise");
const finishWorkoutButton = byId("finish-workout");
const workoutDateInput = byId("workout-date");
const previousWorkoutButton = byId("previous-workout");
const legacyRecords = legacyWeeks();

const initialFrequency = savedFrequency();
let frequency = initialFrequency;
let selectedDay = savedDay();
let selectedDate = dateKey();
let displayedMonth = monthStart(selectedDate);
let pickerContext = null;
let savingWorkout = false;
let filter = "Todas";

function savedFrequency() {
  const value = Number(read("frequency"));
  return Object.hasOwn(schedules, value) ? value : 3;
}

function savedDay() {
  const value = Number(read(`day:${frequency}`));
  return Number.isInteger(value) && value >= 0 && value < schedules[frequency].length ? value : 0;
}

function machinePhoto(id, lazy = true) {
  return `<img src="./assets/machines/${id}.webp" width="140" height="140" alt="" ${lazy ? 'loading="lazy"' : ""}>`;
}

function demoPhoto(id, index) {
  const demo = demonstrations[id];
  if (!demo.photo) {
    const shape = id === "reverse-lunge" ? "pose-tall" : "pose-wide";
    return `<span class="pose-image ${shape}"><img src="./assets/demos/${id}-${index + 1}.webp" alt="" decoding="async" loading="lazy"></span>`;
  }
  const position = demo.reversePhotos ? 1 - index : index;
  const shape = demo.stackedPhotos ? "pose-stacked" : "pose-split";
  return `<span class="pose-image ${shape}" data-position="${position}"><img src="${machinePhotoBase}${demo.photo}" alt="" decoding="async" loading="lazy" referrerpolicy="no-referrer"></span>`;
}

function renderDemonstration(id, context) {
  const demo = demonstrations[id];
  const photoCredit = demo.photo
    ? `Fotos do aparelho · <a href="${machinePhotoSource}" target="_blank" rel="noopener noreferrer">chocoZAP</a>`
    : "Fotos ilustrativas";

  return `
    <div class="demonstration">
      <div class="pose-grid ${demo.photo ? "machine-poses" : "floor-poses"}">
        ${demo.poses.map((caption, index) => `
          <figure class="pose">
            ${demoPhoto(id, index)}
            <figcaption>${caption}</figcaption>
          </figure>`).join("")}
      </div>
      ${renderVideoControls(id, context, exercises[id].name, demo, photoCredit)}
    </div>`;
}

function renderVideoControls(id, context, name, demo, photoCredit = "") {
  const playerId = `${context}-${id}-video`;
  return `
    <div class="demo-actions">
      <button class="demo-video-button" type="button" data-demo-video="${id}" aria-label="Assistir vídeo de ${name}" aria-controls="${playerId}" aria-expanded="false">${icon("play")}<span>Assistir vídeo</span></button>
      ${photoCredit ? `<small class="photo-credit">${photoCredit}</small>` : ""}
    </div>
    <div class="demo-video" id="${playerId}" hidden>
      <div class="demo-player"></div>
      <div class="video-caption">
        <span>Vídeo · <a href="${demo.video.page}" target="_blank" rel="noopener noreferrer">${demo.video.source}</a></span>
        ${demo.gymVideo ? `<a href="https://www.youtube.com/watch?v=${demo.gymVideo}" target="_blank" rel="noopener noreferrer">Vídeo da chocoZAP ${icon("arrow-up-right")}</a>` : ""}
      </div>
      ${demo.videoNote ? `<p class="video-note">${demo.videoNote}</p>` : ""}
    </div>`;
}

function toggleDemonstrationVideo(button, show) {
  const id = button.dataset.demoVideo;
  const { name } = exercises[id] ?? mobilityMoves[id];
  const { video: source } = demonstrations[id] ?? mobilityMoves[id];
  const region = byId(button.getAttribute("aria-controls"));
  const player = region.querySelector(".demo-player");
  const action = show ? "Ocultar vídeo" : "Assistir vídeo";
  button.setAttribute("aria-expanded", show);
  button.setAttribute("aria-label", `${action} de ${name}`);
  button.querySelector("span").textContent = action;
  region.hidden = !show;
  player.querySelector("video")?.pause();
  player.replaceChildren();
  if (show) {
    const video = document.createElement("video");
    video.setAttribute("aria-label", `Demonstração de ${name}`);
    video.controls = true;
    video.playsInline = true;
    video.muted = true;
    video.autoplay = true;
    video.src = source.src;
    video.addEventListener("error", () => {
      if (!player.contains(video)) return;
      const message = document.createElement("p");
      message.textContent = "O vídeo está indisponível aqui. Use o link da fonte abaixo.";
      message.setAttribute("role", "status");
      player.replaceChildren(message);
    }, { once: true });
    player.append(video);
  }
}

function renderProgram() {
  const days = schedules[frequency];
  frequencyButtons.forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.frequency === String(frequency));
  });
  tabs.dataset.days = days.length;
  tabs.style.setProperty("--days", days.length);
  tabs.innerHTML = days.map(({ day, letter }, index) => `
    <button class="day-tab" id="day-tab-${index}" type="button" role="tab" aria-controls="workout-day" data-day="${index}">
      <span class="day-top"><span class="day-weekday">${day}</span><span class="day-icon" aria-hidden="true"></span></span>
      <strong>Treino ${letter}</strong>
      <span class="day-focus">${workoutTemplates[letter].title}</span>
    </button>`).join("");
  renderWorkout();
}

function activeWorkoutLetter() {
  return workoutLetters[selectedDay];
}

function workoutSession(day, letter) {
  return day.workouts[letter] ?? newSession(savedMovements(letter));
}

function renderExercise({ id, sets, target, unit }, record, earlierLoads) {
  const exercise = exercises[id];
  const label = { reps: "repetições", "por lado": "reps por lado", s: "segundos" }[unit];
  const detailId = `details-${id}`;
  const loadId = `load-${id}`;
  const load = record.loads[id] ?? "";
  const previous = earlierLoads[id];
  const checked = record.checked.includes(id) ? "checked" : "";

  return `
    <li class="exercise-item" data-movement="${id}">
      <div class="exercise-row ${exercise.machine ? "has-load" : ""}">
        <span class="exercise-thumbnail" aria-hidden="true">${exercise.machine ? machinePhoto(exercise.machine, false) : icon("activity")}</span>
        <div class="exercise-title">${exercise.name}<small>${exercise.muscles}</small></div>
        <span class="exercise-prescription">${sets} × ${target}<small>${label}</small></span>
        ${exercise.machine ? `
          <div class="load-field">
            <label for="${loadId}">Carga (kg)<span class="visually-hidden"> de ${exercise.name}</span></label>
            <input id="${loadId}" type="text" inputmode="decimal" autocomplete="off" maxlength="10" data-load="${id}"
              value="${displayedLoad(load)}" placeholder="—" aria-describedby="${loadId}-message${previous ? ` ${loadId}-previous` : ""}">
            ${previous ? `<small class="previous-load" id="${loadId}-previous">Última ${displayedLoad(previous)} kg</small>` : ""}
            <small id="${loadId}-message" class="load-message" aria-live="polite"></small>
          </div>` : ""}
        <div class="exercise-actions">
          <button class="exercise-details-button" type="button" aria-expanded="false" aria-controls="${detailId}" aria-label="Como fazer ${exercise.name}">${icon("play")}<span>Como fazer</span></button>
          <button class="exercise-edit-button" type="button" data-swap="${id}" aria-haspopup="dialog" aria-label="Trocar ${exercise.name}">${icon("swap")}Trocar</button>
          <button class="exercise-edit-button remove-exercise" type="button" data-remove="${id}" aria-label="Remover ${exercise.name}">${icon("minus")}Remover</button>
        </div>
        <label class="exercise-check">
          <input type="checkbox" data-exercise="${id}" aria-label="Marcar ${exercise.name} como concluído" ${checked}>
          <span class="exercise-check-mark" aria-hidden="true">${icon("check")}</span>
        </label>
      </div>
      <div class="exercise-details" id="${detailId}" hidden>
        <p>${exercise.cue}</p>
        <p>Descanse <strong>${exercise.rest}</strong>.</p>
        ${renderDemonstration(id, "workout")}
      </div>
    </li>`;
}

function renderMobility(letter) {
  if (mobilityList.dataset.letter === letter) return;
  mobilityList.querySelector("video")?.pause();
  const { focus, minutes, steps } = mobilityRoutines[letter];
  byId("mobility-focus").textContent = focus;
  byId("mobility-time").textContent = minutes;
  mobilityList.dataset.letter = letter;
  mobilityList.innerHTML = steps.map(([id, dose]) => {
    const move = mobilityMoves[id];
    return `
      <li>
        <details class="mobility-step">
          <summary>
            <span><strong>${move.name}</strong><small>${dose}</small></span>
            ${icon("chevron")}
          </summary>
          <div class="mobility-instructions">
            <p>${move.cue}</p>
            <figure class="pose mobility-photo">
              <img src="./assets/demos/mobility-${id}.webp" width="640" height="360" alt="${move.photoAlt}" loading="lazy" decoding="async">
              <figcaption class="photo-credit">Imagem da demonstração · <a href="${move.video.page}" target="_blank" rel="noopener noreferrer">${move.video.source}</a></figcaption>
            </figure>
            ${renderVideoControls(id, "mobility", move.name, move)}
          </div>
        </details>
      </li>`;
  }).join("");
}

mobilityList.addEventListener("toggle", (event) => {
  if (event.target.open) return;
  const playing = event.target.querySelector('.demo-video-button[aria-expanded="true"]');
  if (playing) toggleDemonstrationVideo(playing, false);
}, true);

function renderWorkout() {
  const letter = activeWorkoutLetter();
  const workout = workoutTemplates[letter];
  const record = workoutSession(journalFor(selectedDate), letter);
  for (const tab of tabs.querySelectorAll("[role=tab]")) {
    const active = Number(tab.dataset.day) === selectedDay;
    tab.setAttribute("aria-selected", active);
    tab.tabIndex = active ? 0 : -1;
  }
  workoutPanel.setAttribute("aria-labelledby", `day-tab-${selectedDay}`);
  byId("workout-letter").textContent = `Treino ${letter}`;
  const level = byId("workout-level");
  level.textContent = workout.effort;
  level.classList.toggle("is-light", workout.effort === "leve");
  byId("workout-title").textContent = workout.title;
  const time = byId("workout-time");
  time.textContent = `${workout.minutes} min`;
  time.parentElement.hidden = JSON.stringify(record.movements) !== JSON.stringify(workout.movements);
  const count = record.movements.length;
  byId("workout-count").textContent = `${count} ${count === 1 ? "exercício" : "exercícios"}`;
  workoutDateInput.value = selectedDate;
  addExerciseButton.disabled = count === Object.keys(exercises).length;
  byId("workout-feedback").textContent = "";

  const earlierLoads = recentLoadsBefore(selectedDate, letter, record.movements);
  exerciseList.innerHTML = count
    ? record.movements.map((movement) => renderExercise(movement, record, earlierLoads)).join("")
    : '<li class="empty-workout">Este treino está vazio. Use o botão Adicionar exercício para montar a lista.</li>';
  renderMobility(letter);
  renderProgress();
}

function renderProgress() {
  const record = journalFor(selectedDate);
  const monday = weekStart(selectedDate);
  const week = weekNames.map((name, offset) => {
    const date = shiftDate(monday, offset);
    return { name, date, record: date === selectedDate ? record : journalFor(date) };
  });
  const otherDates = week.filter(({ date }) => date !== selectedDate).reverse();
  const activeLetter = activeWorkoutLetter();
  const active = workoutSession(record, activeLetter);
  let previousDate;
  for (const tab of tabs.querySelectorAll("[role=tab]")) {
    const index = Number(tab.dataset.day);
    const { day, letter } = schedules[frequency][index];
    const { title } = workoutTemplates[letter];
    const session = record.workouts[letter];
    const complete = session && sessionStats(session).complete;
    const previous = complete ? null : otherDates.find(({ record: dayRecord }) => {
      const logged = dayRecord.workouts[letter];
      return logged && sessionStats(logged).complete;
    });
    if (letter === activeLetter) previousDate = previous?.date;
    const completedOn = complete ? selectedDate : previous?.date;
    const status = completedOn ? `, concluído em ${dateLabel.format(localDate(completedOn))}` : "";
    tab.setAttribute("aria-label", `Treino ${letter}, ${weekdays[day]}, ${title}${status}`);
    const marker = tab.querySelector(".day-icon");
    marker.classList.toggle("is-done", Boolean(completedOn));
    marker.innerHTML = completedOn ? icon("check") : "";
  }

  const stats = sessionStats(active);
  const progress = byId("exercise-progress");
  const summary = `${stats.checked} de ${stats.total} concluídos`;
  progress.classList.toggle("is-complete", stats.complete);
  if (progress.textContent !== summary) progress.textContent = summary;
  finishWorkoutButton.disabled = savingWorkout || (!stats.total && !active.finished);
  finishWorkoutButton.querySelector("span").textContent = active.finished ? "Reabrir treino" : "Concluir treino";

  const workoutStatus = byId("workout-status");
  workoutStatus.hidden = !stats.complete;

  previousWorkoutButton.hidden = !previousDate;
  if (previousDate) {
    previousWorkoutButton.dataset.previousDate = previousDate;
    previousWorkoutButton.textContent = `Concluído em ${dateLabel.format(localDate(previousDate))} · Ver registro`;
  }

  renderWeek(week);
  renderCalendar(record);
}

function renderWeek(week) {
  const entries = week.map(({ name, record }) => {
    const statuses = Object.values(record.workouts).map(sessionStats);
    return {
      name,
      attendance: record.attendance,
      complete: statuses.filter((status) => status.complete).length,
      started: statuses.some((status) => status.started),
    };
  });
  const completed = entries.reduce((sum, entry) => sum + entry.complete, 0);
  byId("week-range").textContent = `${dateLabel.format(localDate(week[0].date))} a ${dateLabel.format(localDate(week[6].date))}`;
  byId("week-completed").textContent = completed;
  byId("week-total").textContent = `/${frequency}`;
  byId("week-description").textContent = completed >= frequency
    ? "Você atingiu a meta da semana."
    : "Os treinos concluídos no calendário contam aqui.";
  const ring = byId("week-ring");
  ring.setAttribute("aria-valuemax", Math.max(frequency, completed));
  ring.setAttribute("aria-valuenow", completed);
  ring.setAttribute("aria-valuetext", `${completed} treinos concluídos de ${frequency} planejados`);
  ring.style.setProperty("--progress", `${Math.min(completed / frequency, 1) * 100}%`);

  byId("week-days").innerHTML = entries.map(({ name, attendance, complete, started }) => {
    const status = complete ? "Treino concluído" : started ? "Treino registrado" : attendanceLabels[attendance] || "Sem registro";
    const className = complete || attendance === "present" ? "is-done" : started ? "is-partial" : attendance === "absent" ? "is-absent" : "";
    return `<li class="${className}"><span class="visually-hidden">${status}, </span>${name}</li>`;
  }).join("");
}

function selectDay(day) {
  selectedDay = day;
  write(`day:${frequency}`, String(day));
  renderWorkout();
}

function showRecordedWorkout(letter) {
  selectedDay = workoutLetters.indexOf(letter);
  frequency = Math.max(frequency, selectedDay + 1);
}

function selectDate(date) {
  if (!isDateKey(date)) return;
  selectedDate = date;
  displayedMonth = monthStart(date);
  const { workouts } = journalFor(date);
  const recorded = Object.keys(workouts).filter((letter) => sessionStats(workouts[letter]).started);
  if (recorded.length && !recorded.includes(activeWorkoutLetter())) {
    const visible = schedules[frequency].find(({ letter }) => recorded.includes(letter));
    showRecordedWorkout(visible?.letter ?? recorded[0]);
  }
  renderProgram();
}

function renderCalendar(selectedRecord) {
  const today = dateKey();
  const first = localDate(displayedMonth);
  const firstColumn = (first.getDay() + 6) % 7;
  const last = localDate(monthStart(displayedMonth, 1));
  last.setDate(0);
  const sameMonth = monthStart(selectedDate) === displayedMonth;
  const tabStop = sameMonth ? selectedDate : displayedMonth;

  byId("calendar-month").textContent = monthLabel.format(first);
  byId("calendar-date").textContent = fullDateLabel.format(localDate(selectedDate));
  calendarGrid.innerHTML = '<span aria-hidden="true"></span>'.repeat(firstColumn)
    + Array.from({ length: last.getDate() }, (_, index) => {
      const day = shiftDate(displayedMonth, index);
      const record = day === selectedDate ? selectedRecord : journalFor(day);
      const hasWorkout = Object.values(record.workouts).some((session) => sessionStats(session).started);
      const presence = attendanceLabels[record.attendance];
      const label = [fullDateLabel.format(localDate(day)), presence, hasWorkout ? "Treino registrado" : ""].filter(Boolean).join(", ");
      const marks = (record.attendance === "present" ? icon("check") : record.attendance === "absent" ? icon("minus") : "")
        + (hasWorkout ? icon("dumbbell") : "");
      return `
        <button type="button" class="calendar-day ${record.attendance}" data-date="${day}"
          tabindex="${day === tabStop ? 0 : -1}" aria-pressed="${day === selectedDate}"
          ${day === today ? 'aria-current="date"' : ""} aria-label="${label}">
          <span>${index + 1}</span><span class="calendar-marks" aria-hidden="true">${marks}</span>
        </button>`;
    }).join("");

  for (const button of document.querySelectorAll("[data-attendance]")) {
    button.setAttribute("aria-pressed", selectedRecord.attendance === button.dataset.attendance);
  }
  byId("attendance-status").textContent = attendanceLabels[selectedRecord.attendance] ?? "Presença sem registro";
  const sessions = Object.entries(selectedRecord.workouts).filter(([, session]) => sessionStats(session).started);
  byId("calendar-sessions").innerHTML = sessions.length
    ? sessions.map(([letter, session]) => {
      const { complete, checked, total } = sessionStats(session);
      const state = complete ? "Concluído" : `${checked} de ${total} exercícios`;
      return `
        <button type="button" class="calendar-session" data-logged-workout="${letter}">
          <span><strong>Treino ${letter}</strong><small>${workoutTemplates[letter].title} · ${state}</small></span>
          ${icon("arrow-up-right")}
        </button>`;
    }).join("")
    : '<p class="calendar-empty">Nenhum treino registrado nesta data.</p>';
  renderLegacyRecords();
}

function renderLegacyRecords() {
  if (!legacyRecords.length) return;
  byId("legacy-journal").hidden = false;
  const linkedDates = mappedLegacyDates();
  byId("legacy-records").innerHTML = legacyRecords.map(({ id, monday, letter, frequency: plan, session }) => {
    const { checked, total } = sessionStats(session);
    const date = linkedDates.get(id);
    const loads = Object.entries(session.loads).map(([exercise, load]) => `${exercises[exercise].name} ${displayedLoad(load)} kg`).join(" · ");
    return `
      <div class="legacy-entry">
        <strong>${dateLabel.format(localDate(monday))} a ${dateLabel.format(localDate(shiftDate(monday, 6)))} · Treino ${letter} (${plan}×)</strong>
        <small>${checked} de ${total} exercícios concluídos${loads ? ` · ${loads}` : ""}</small>
        ${date
          ? `<small>Vinculado a ${dateLabel.format(localDate(date))}</small>`
          : `<button type="button" data-link-legacy="${id}">Vincular a ${dateLabel.format(localDate(selectedDate))}</button>`}
      </div>`;
  }).join("");
}

function showFrequency(plan) {
  frequency = plan;
  if (selectedDay >= plan) selectedDay = savedDay();
  renderProgram();
}

for (const button of frequencyButtons) {
  button.addEventListener("click", () => {
    const plan = Number(button.dataset.frequency);
    if (frequency === plan) return;
    showFrequency(plan);
    write("frequency", String(frequency));
    write(`day:${frequency}`, String(selectedDay));
  });
}

tabs.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-day]");
  if (tab) selectDay(Number(tab.dataset.day));
});

tabs.addEventListener("keydown", (event) => {
  const day = Number(event.target.dataset.day);
  const total = schedules[frequency].length;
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

function currentContext() {
  return { date: selectedDate, letter: activeWorkoutLetter() };
}

function contextIsVisible({ date, letter }) {
  return date === selectedDate && letter === activeWorkoutLetter();
}

function updateWorkoutLog({ date, letter }, update) {
  return withJournalLock(() => {
    const day = journalFor(date);
    const session = workoutSession(day, letter);
    if (update(session, day) === false) return false;
    day.workouts[letter] = session;
    saveJournal(date, day);
    return true;
  });
}

function movementPreset(letter, id) {
  const workout = workoutTemplates[letter];
  const templates = Object.values(workoutTemplates);
  const sameEffort = templates.filter(({ effort }) => effort === workout.effort);
  const groups = [workout, ...sameEffort, ...templates];
  return groups.flatMap(({ movements }) => movements).find((movement) => movement.id === id);
}

function editMovements({ date, letter }, modify) {
  return withJournalLock(() => {
    const day = journalFor(date);
    const session = workoutSession(day, letter);
    const next = modify(session.movements);
    if (!next) return false;
    const editsTemplate = date >= dateKey();
    if (editsTemplate) write(`plan:${letter}`, JSON.stringify(next));
    if (!editsTemplate || day.workouts[letter]) {
      session.movements = next;
      day.workouts[letter] = session;
      saveJournal(date, day);
    }
    return true;
  });
}

function applyWorkoutEdit(context, message, focusId) {
  if (!contextIsVisible(context)) {
    renderProgress();
    return;
  }
  renderWorkout();
  byId("workout-feedback").textContent = message;
  (focusId ? exerciseList.querySelector(`[data-swap="${focusId}"]`) : addExerciseButton)?.focus({ preventScroll: true });
}

function openExercisePicker(replaceId = "") {
  const context = currentContext();
  const session = workoutSession(journalFor(context.date), context.letter);
  const used = new Set(session.movements.map(({ id }) => id));
  const options = Object.keys(exercises).filter((id) => !used.has(id));
  pickerContext = { ...context, replaceId };
  byId("exercise-picker-title").textContent = replaceId ? "Trocar exercício" : "Adicionar exercício";
  const scope = context.date >= dateKey()
    ? `A alteração vale para o Treino ${context.letter} em todos os planos que o incluem.`
    : `A alteração vale para ${fullDateLabel.format(localDate(context.date))}.`;
  const introduction = replaceId ? `Escolha o substituto de ${exercises[replaceId].name}. ` : "";
  byId("exercise-picker-description").textContent = introduction + scope;
  byId("exercise-options").innerHTML = options.length
    ? options.map((id) => {
      const exercise = exercises[id];
      const { sets, target, unit } = movementPreset(context.letter, id);
      const label = { reps: "reps", "por lado": "por lado", s: "s" }[unit];
      return `
        <button type="button" class="exercise-option" data-pick-exercise="${id}">
          <span class="exercise-thumbnail" aria-hidden="true">${exercise.machine ? machinePhoto(exercise.machine, false) : icon("activity")}</span>
          <span><strong>${exercise.name}</strong><small>${exercise.muscles}</small></span>
          <span class="option-prescription">${sets} × ${target}<small>${label}</small></span>
          ${icon(replaceId ? "swap" : "plus")}
        </button>`;
    }).join("")
    : '<p class="empty-workout">Todos os exercícios do guia já estão neste treino.</p>';
  exercisePicker.showModal();
}

addExerciseButton.addEventListener("click", () => openExercisePicker());
exercisePicker.addEventListener("click", (event) => {
  if (event.target === exercisePicker) exercisePicker.close();
});

byId("exercise-options").addEventListener("click", async (event) => {
  const option = event.target.closest("[data-pick-exercise]");
  if (!option || !pickerContext) return;
  const context = pickerContext;
  const { letter, replaceId } = context;
  const id = option.dataset.pickExercise;
  const choice = movementPreset(letter, id);
  option.disabled = true;
  const changed = await editMovements(context, (movements) => {
    if (movements.some((movement) => movement.id === id)) return null;
    if (!replaceId) return [...movements, choice];
    if (!movements.some((movement) => movement.id === replaceId)) return null;
    return movements.map((movement) => movement.id === replaceId ? choice : movement);
  });
  exercisePicker.close();
  if (changed) applyWorkoutEdit(context, replaceId ? "Exercício trocado." : "Exercício adicionado.", replaceId ? id : "");
});

exerciseList.addEventListener("click", async (event) => {
  const swap = event.target.closest("[data-swap]");
  if (swap) {
    openExercisePicker(swap.dataset.swap);
    return;
  }
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    const context = currentContext();
    const neighbor = remove.closest("[data-movement]").nextElementSibling?.dataset.movement;
    remove.disabled = true;
    const changed = await editMovements(context, (movements) => movements.filter(({ id }) => id !== remove.dataset.remove));
    if (changed) applyWorkoutEdit(context, "Exercício removido.", neighbor);
    return;
  }
  const button = event.target.closest(".exercise-details-button");
  if (!button) return;
  const details = byId(button.getAttribute("aria-controls"));
  const expanded = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", !expanded);
  details.hidden = expanded;
  const playing = details.querySelector('.demo-video-button[aria-expanded="true"]');
  if (expanded && playing) toggleDemonstrationVideo(playing, false);
});

exerciseList.addEventListener("input", async (event) => {
  const input = event.target;
  if (!input.matches("[data-load]")) return;
  const context = currentContext();
  const id = input.dataset.load;
  const load = loadValue(input.value);
  input.setAttribute("aria-invalid", String(load === null));
  byId(`${input.id}-message`).textContent = load === null ? "Use um valor como 22,5." : "";
  if (load === null) return;

  await updateWorkoutLog(context, (session) => {
    if (!session.movements.some((movement) => movement.id === id)) return false;
    if (load) session.loads[id] = load;
    else delete session.loads[id];
  });
  refreshWorkout();
});

exerciseList.addEventListener("change", async (event) => {
  const input = event.target;
  if (!input.matches("[data-exercise]")) return;
  const context = currentContext();
  const id = input.dataset.exercise;
  const checked = input.checked;
  await updateWorkoutLog(context, (session, day) => {
    if (!session.movements.some((movement) => movement.id === id)) return false;
    const checkedIds = new Set(session.checked);
    if (checked) {
      checkedIds.add(id);
      if (!day.attendance) day.attendance = "present";
    } else {
      checkedIds.delete(id);
    }
    session.checked = [...checkedIds];
  });
  refreshWorkout();
});

finishWorkoutButton.addEventListener("click", async () => {
  if (savingWorkout) return;
  const context = currentContext();
  const finish = !workoutSession(journalFor(context.date), context.letter).finished;
  savingWorkout = true;
  finishWorkoutButton.disabled = true;
  const feedback = byId("workout-feedback");
  feedback.textContent = "Salvando treino…";
  try {
    const saved = await updateWorkoutLog(context, (session, day) => {
      if (finish && !session.movements.length) return false;
      session.finished = finish;
      session.reopened = !finish;
      if (finish && !day.attendance) day.attendance = "present";
    });
    if (contextIsVisible(context)) {
      if (!saved) feedback.textContent = "Adicione um exercício para concluir o treino.";
      else if (!finish) feedback.textContent = "Treino reaberto.";
      else feedback.textContent = persistentStorage ? "Treino salvo no calendário." : "Treino concluído nesta sessão.";
    }
  } catch {
    if (contextIsVisible(context)) feedback.textContent = "Falha ao salvar. Toque novamente para tentar.";
  } finally {
    savingWorkout = false;
    renderProgress();
  }
});

workoutDateInput.addEventListener("change", () => {
  if (isDateKey(workoutDateInput.value)) selectDate(workoutDateInput.value);
  else workoutDateInput.value = selectedDate;
});

previousWorkoutButton.addEventListener("click", () => {
  selectDate(previousWorkoutButton.dataset.previousDate);
  workoutDateInput.focus({ preventScroll: true });
});

byId("calendar-today").addEventListener("click", () => selectDate(dateKey()));

for (const button of document.querySelectorAll("[data-month]")) {
  button.addEventListener("click", () => {
    displayedMonth = monthStart(displayedMonth, Number(button.dataset.month));
    renderCalendar(journalFor(selectedDate));
  });
}

function selectCalendarDay(date) {
  selectDate(date);
  calendarGrid.querySelector(`[data-date="${date}"]`)?.focus({ preventScroll: true });
}

calendarGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-date]");
  if (button) selectCalendarDay(button.dataset.date);
});

calendarGrid.addEventListener("keydown", (event) => {
  const date = event.target.dataset.date;
  const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  if (!date || !Object.hasOwn(offsets, event.key)) return;
  event.preventDefault();
  selectCalendarDay(shiftDate(date, offsets[event.key]));
});

for (const button of document.querySelectorAll("[data-attendance]")) {
  button.addEventListener("click", async () => {
    const date = selectedDate;
    await withJournalLock(() => {
      const day = journalFor(date);
      const presence = button.dataset.attendance;
      day.attendance = day.attendance === presence ? "" : presence;
      saveJournal(date, day);
    });
    renderProgress();
  });
}

byId("calendar-sessions").addEventListener("click", (event) => {
  const button = event.target.closest("[data-logged-workout]");
  if (!button) return;
  showRecordedWorkout(button.dataset.loggedWorkout);
  renderProgram();
  workoutPanel.scrollIntoView({ block: "start" });
  workoutPanel.focus({ preventScroll: true });
});

byId("legacy-records").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-link-legacy]");
  if (!button) return;
  const entry = legacyRecords.find(({ id }) => id === button.dataset.linkLegacy);
  const date = selectedDate;
  button.disabled = true;
  await withJournalLock(() => {
    if (mappedLegacyDates().has(entry.id)) return;
    const day = journalFor(date);
    const session = day.workouts[entry.letter] ?? newSession(entry.session.movements);
    const present = new Set(session.movements.map(({ id }) => id));
    const imported = new Set([...entry.session.checked, ...Object.keys(entry.session.loads)]);
    session.movements = [
      ...session.movements,
      ...entry.session.movements.filter(({ id }) => imported.has(id) && !present.has(id)),
    ];
    session.checked = [...new Set([...session.checked, ...entry.session.checked])];
    session.loads = { ...entry.session.loads, ...session.loads };
    session.linkedLegacy.push(entry.id);
    day.workouts[entry.letter] = session;
    if (entry.session.checked.length && !day.attendance) day.attendance = "present";
    saveJournal(date, day);
  });
  if (date === selectedDate) {
    showRecordedWorkout(entry.letter);
    renderProgram();
    byId("attendance-status").textContent = "Registro vinculado à data.";
  } else {
    renderProgress();
  }
});

function renderDemoGuide(category) {
  for (const button of demoFilters) {
    button.setAttribute("aria-pressed", button.dataset.demoFilter === category);
  }
  demoGrid.dataset.category = category;
  demoGrid.innerHTML = Object.keys(demonstrations)
    .filter((id) => Boolean(exercises[id].machine) === (category === "machine"))
    .map((id) => {
      const { name, muscles, machine } = exercises[id];
      return `
        <button class="demo-card" type="button" data-demonstration="${id}" aria-haspopup="dialog">
          <span class="demo-card-photo">${demoPhoto(id, machine ? 0 : id === "plank" ? 0 : 1)}</span>
          <span class="demo-card-info">
            <strong>${name}</strong>
            <small>${muscles}</small>
            ${icon("arrow-up-right")}
          </span>
        </button>`;
    }).join("");
}

for (const button of demoFilters) {
  button.addEventListener("click", () => renderDemoGuide(button.dataset.demoFilter));
}

demoGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-demonstration]");
  if (!button) return;
  const id = button.dataset.demonstration;
  const { name, cue, machine } = exercises[id];
  byId("demo-dialog-content").innerHTML = `
    <header class="demo-dialog-header">
      <p class="workout-label">${machine ? "Com máquina" : "Peso corporal"}</p>
      <h2 id="demo-dialog-title">${name}</h2>
      <p>${cue}</p>
    </header>
    ${renderDemonstration(id, "guide")}`;
  demoDialog.showModal();
});

demoDialog.addEventListener("click", (event) => {
  if (event.target === demoDialog) demoDialog.close();
});

demoDialog.addEventListener("close", () => {
  if (!demoDialog.open) byId("demo-dialog-content").replaceChildren();
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-demo-video]");
  if (!button) return;
  const show = button.getAttribute("aria-expanded") === "false";
  for (const other of document.querySelectorAll('.demo-video-button[aria-expanded="true"]')) {
    if (other !== button) toggleDemonstrationVideo(other, false);
  }
  toggleDemonstrationVideo(button, show);
  if (show) byId(button.getAttribute("aria-controls")).scrollIntoView({ block: "nearest" });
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
let knownToday = dateKey();
window.addEventListener("focus", () => {
  const today = dateKey();
  if (today === knownToday) return;
  const followToday = selectedDate === knownToday;
  knownToday = today;
  if (followToday) selectDate(today);
  else renderProgress();
});

function refreshWorkout() {
  const session = workoutSession(journalFor(selectedDate), activeWorkoutLetter());
  const shown = [...exerciseList.querySelectorAll("[data-movement]")].map((row) => row.dataset.movement);
  if (shown.join() !== session.movements.map(({ id }) => id).join()) {
    renderWorkout();
    return;
  }
  for (const input of exerciseList.querySelectorAll("[data-exercise]")) {
    input.checked = session.checked.includes(input.dataset.exercise);
  }
  for (const input of exerciseList.querySelectorAll("[data-load]")) {
    if (input !== document.activeElement) input.value = displayedLoad(session.loads[input.dataset.load] ?? "");
  }
  renderProgress();
}

window.addEventListener("storage", (event) => {
  if (event.key !== null && !event.key.startsWith(namespace)) return;
  if (event.key === `${namespace}frequency`) {
    const nextFrequency = savedFrequency();
    if (nextFrequency !== frequency) {
      showFrequency(nextFrequency);
      return;
    }
  }
  refreshWorkout();
});

withJournalLock(() => importWorkoutTemplates(initialFrequency)).then(() => {
  renderProgram();
  if (location.hash === "#mobilidade") byId("mobilidade").scrollIntoView({ behavior: "instant" });
});
renderDemoGuide("bodyweight");
renderMachines();
updateNavigation();
