const STORAGE_KEY = "bloodPressureRecords";
const THEME_STORAGE_KEY = "bloodPressureTheme";

const form = document.querySelector("#blood-pressure-form");
const themeToggle = document.querySelector("#theme-toggle");
const systolicInput = document.querySelector("#systolic");
const diastolicInput = document.querySelector("#diastolic");
const pulseInput = document.querySelector("#pulse");
const medicationInput = document.querySelector("#medication");
const noteInput = document.querySelector("#note");
const errorElement = document.querySelector("#form-error");
const recordsList = document.querySelector("#records-list");
const recordCount = document.querySelector("#record-count");

let records = loadRecords();

function getStoredTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.textContent = isDark ? "淺色主題" : "深色主題";
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "切換至淺色主題" : "切換至深色主題"
  );
  themeToggle.setAttribute("aria-pressed", String(isDark));
}

let currentTheme = getStoredTheme();
applyTheme(currentTheme);

themeToggle.addEventListener("click", () => {
  currentTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(currentTheme);

  try {
    localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
  } catch {
    // The theme still applies for the current page when storage is unavailable.
  }
});

function loadRecords() {
  try {
    const savedRecords = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedRecords) ? savedRecords : [];
  } catch {
    return [];
  }
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function isPositiveInteger(value) {
  return /^\d+$/.test(value) && Number(value) > 0;
}

function formatDateTime(timestamp) {
  const date = new Date(timestamp);
  const dateText = new Intl.DateTimeFormat("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  const timeText = new Intl.DateTimeFormat("zh-TW", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  return { dateText, timeText };
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function renderRecords() {
  recordCount.textContent = `${records.length} 筆`;

  if (records.length === 0) {
    recordsList.innerHTML = '<p class="empty-state">目前沒有血壓紀錄</p>';
    return;
  }

  recordsList.innerHTML = records
    .map((record) => {
      const { dateText, timeText } = formatDateTime(record.timestamp);
      const note = record.note ? `<p class="record-note">備註：${escapeHtml(record.note)}</p>` : "";

      return `
        <article class="record">
          <div class="record-time">${dateText}<br>${timeText}</div>
          <div class="record-values">${record.systolic}/${record.diastolic} <small>mmHg</small></div>
          <div class="record-pulse">脈搏<strong>${record.pulse} 次/分</strong></div>
          <div class="record-medication">用藥<strong>${escapeHtml(record.medication)}</strong></div>
          ${note}
        </article>
      `;
    })
    .join("");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const systolic = systolicInput.value.trim();
  const diastolic = diastolicInput.value.trim();
  const pulse = pulseInput.value.trim();

  if (!isPositiveInteger(systolic) || !isPositiveInteger(diastolic) || !isPositiveInteger(pulse)) {
    errorElement.textContent = "請輸入收縮壓、舒張壓及脈搏的正整數。";
    return;
  }

  errorElement.textContent = "";

  const record = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    systolic: Number(systolic),
    diastolic: Number(diastolic),
    pulse: Number(pulse),
    medication: medicationInput.value,
    note: noteInput.value.trim(),
    timestamp: new Date().toISOString(),
  };

  records = [record, ...records];
  saveRecords();
  renderRecords();
  form.reset();
  medicationInput.value = "無";
  systolicInput.focus();
});

renderRecords();
