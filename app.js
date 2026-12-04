"use strict";

const STORAGE_KEY = "habit-tracker:v1";
const form = document.querySelector("#habit-form");
const nameInput = document.querySelector("#habit-name");
const habitList = document.querySelector("#habit-list");
const emptyState = document.querySelector("#empty-state");
const weekHeading = document.querySelector("#week-heading");
const calendarHeading = document.querySelector("#calendar-heading");
const storageMessage = document.querySelector("#storage-message");
const previousWeek = document.querySelector("#previous-week");
const nextWeek = document.querySelector("#next-week");
const thisWeek = document.querySelector("#this-week");

let habits = [];
let canSave = true;
let weekStart = getWeekStart(new Date());

function getWeekStart(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  return start;
}

function addDays(date, days) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() + days);
  return result;
}

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function showStorageError(message) {
  storageMessage.textContent = message;
  storageMessage.hidden = false;
}

function loadHabits() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return;

    const data = JSON.parse(saved);
    if (!data || !Array.isArray(data.habits) || !data.habits.every(habit =>
      habit && typeof habit.name === "string" && Array.isArray(habit.completedDates) &&
      habit.completedDates.every(date => typeof date === "string")
    )) {
      throw new Error("Invalid saved habits");
    }
    habits = data.habits;
  } catch (error) {
    console.error("Could not load saved habits:", error);
    canSave = false;
    nameInput.disabled = true;
    form.querySelector("button").disabled = true;
    showStorageError("Your saved habits could not be loaded. Adding habits is disabled to avoid overwriting your data.");
  }
}

function saveHabits() {
  if (!canSave) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ habits }));
    storageMessage.hidden = true;
  } catch (error) {
    console.error("Could not save habits:", error);
    showStorageError("Your changes could not be saved. They may be lost when you close or refresh this page.");
  }
}

function render() {
  const end = addDays(weekStart, 6);
  const formatDate = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });
  weekHeading.textContent = `${formatDate.format(weekStart)} – ${formatDate.format(end)}`;
  const onCurrentWeek = dateKey(weekStart) === dateKey(getWeekStart(new Date()));
  thisWeek.classList.toggle("is-hidden", onCurrentWeek);
  emptyState.hidden = habits.length > 0 || !canSave;
  calendarHeading.replaceChildren();
  habitList.replaceChildren();

  const headingLabel = document.createElement("span");
  headingLabel.textContent = "Habits";
  calendarHeading.append(headingLabel);

  for (let offset = 0; offset < 7; offset++) {
    const date = addDays(weekStart, offset);
    const day = document.createElement("div");
    day.className = "calendar-day";
    const weekday = document.createElement("span");
    weekday.textContent = new Intl.DateTimeFormat("en", { weekday: "short" }).format(date);
    const number = document.createElement("span");
    number.className = "day-number";
    number.textContent = date.getDate();
    day.append(weekday, number);
    calendarHeading.append(day);
  }

  habits.forEach((habit, index) => {
    const item = document.createElement("li");
    item.className = "habit";

    const heading = document.createElement("div");
    heading.className = "habit-heading";
    const name = document.createElement("p");
    name.className = "habit-name";
    name.textContent = habit.name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${habit.name}`);
    remove.addEventListener("click", () => {
      habits.splice(index, 1);
      saveHabits();
      render();
    });
    heading.append(name, remove);

    item.append(heading);
    for (let offset = 0; offset < 7; offset++) {
      const date = addDays(weekStart, offset);
      const key = dateKey(date);
      const day = document.createElement("label");
      day.className = "day";
      day.classList.toggle("completed", habit.completedDates.includes(key));

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = habit.completedDates.includes(key);
      checkbox.setAttribute("aria-label", `${habit.name}, ${formatDate.format(date)}`);
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          habit.completedDates.push(key);
        } else {
          habit.completedDates = habit.completedDates.filter(completed => completed !== key);
        }
        day.classList.toggle("completed", checkbox.checked);
        saveHabits();
      });
      day.append(checkbox);
      item.append(day);
    }

    habitList.append(item);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.setCustomValidity("Enter a habit name.");
    nameInput.reportValidity();
    return;
  }
  habits.push({ name, completedDates: [] });
  saveHabits();
  nameInput.value = "";
  render();
  nameInput.focus();
});

nameInput.addEventListener("input", () => {
  nameInput.setCustomValidity("");
});

previousWeek.addEventListener("click", () => {
  weekStart = addDays(weekStart, -7);
  render();
});

nextWeek.addEventListener("click", () => {
  weekStart = addDays(weekStart, 7);
  render();
});

thisWeek.addEventListener("click", () => {
  weekStart = getWeekStart(new Date());
  render();
  // The button hides itself, so move focus to the week heading instead of losing it.
  weekHeading.focus();
});

loadHabits();
render();
