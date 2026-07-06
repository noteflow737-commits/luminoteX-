/**
 * dashboard.js — powers classes.html:
 * Step 1 — choose a class. Step 2 — choose a section within that class.
 * Then routes to subjects.html with the choice encoded in the query string.
 */
import { CLASS_DATA } from "./utils.js";
import { requireSession, icon, toggleTheme, applySavedTheme } from "./utils.js";
import { initChrome } from "./chrome.js";

const classGrid = document.getElementById("class-grid");
const sectionStep = document.getElementById("section-step");
const sectionGrid = document.getElementById("section-grid");
const sectionBack = document.getElementById("section-back");
const stepClassLabel = document.getElementById("step-class-label");

const student = requireSession();
if (student) {
  applySavedTheme();
  initChrome(student);
  renderClasses();
}

function renderClasses() {
  classGrid.innerHTML = Object.entries(CLASS_DATA)
    .map(
      ([id, c]) => `
      <button class="class-card" data-class="${id}">
        <span class="class-card__num">0${Object.keys(CLASS_DATA).indexOf(id) + 1}</span>
        <h3>${c.label}</h3>
        <p>${c.tagline}</p>
        <span class="class-card__cta">Choose sections ${icon("compass", "class-card__icon")}</span>
      </button>`
    )
    .join("");

  classGrid.querySelectorAll(".class-card").forEach((btn) => {
    btn.addEventListener("click", () => showSections(btn.dataset.class));
  });
}

function showSections(classId) {
  const cls = CLASS_DATA[classId];
  stepClassLabel.textContent = cls.label;
  sectionGrid.innerHTML = cls.sections
    .map(
      (s) => `<button class="section-card" data-class="${classId}" data-section="${s}">
        <span class="section-card__badge">${s}</span>
        <span>Enter section</span>
      </button>`
    )
    .join("");

  sectionGrid.querySelectorAll(".section-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const params = new URLSearchParams({ class: btn.dataset.class, section: btn.dataset.section });
      window.location.href = `subjects.html?${params.toString()}`;
    });
  });

  classGrid.hidden = true;
  sectionStep.hidden = false;
}

sectionBack?.addEventListener("click", () => {
  sectionStep.hidden = true;
  classGrid.hidden = false;
});
