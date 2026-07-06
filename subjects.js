/**
 * subjects.js — powers subjects.html:
 * Shows the subject cards for the class + section passed in the query
 * string, each linking through to chapters.html.
 */
import { getSubjects, CLASS_DATA, requireSession, qs, icon, applySavedTheme } from "./utils.js";
import { initChrome } from "./chrome.js";

const student = requireSession();
if (student) {
  applySavedTheme();

  const classId = qs("class");
  const section = qs("section");
  const cls = CLASS_DATA[classId];

  if (!cls || !section) {
    window.location.href = "classes.html";
  } else {
    initChrome(student, [
      { label: cls.label },
      { label: section },
    ]);
    renderHeader(cls, section);
    renderSubjects(classId, section);
    wireSearch(classId, section);
  }
}

function renderHeader(cls, section) {
  document.getElementById("subjects-title").textContent = `${cls.label} · ${section}`;
  document.getElementById("subjects-subtitle").textContent =
    "Pick a subject to see its chapter-wise notes.";
}

function renderSubjects(classId, section, filter = "") {
  const grid = document.getElementById("subject-grid");
  const subjects = getSubjects(classId, section).filter((s) =>
    s.name.toLowerCase().includes(filter.toLowerCase())
  );

  if (subjects.length === 0) {
    grid.innerHTML = emptyState("No subjects match your search.");
    return;
  }

  grid.innerHTML = subjects
    .map(
      (s) => `
      <a class="subject-card" href="chapters.html?class=${classId}&section=${encodeURIComponent(section)}&subject=${s.id}&subjectName=${encodeURIComponent(s.name)}">
        <span class="subject-card__icon">${icon(s.icon)}</span>
        <span class="subject-card__name">${s.name}</span>
      </a>`
    )
    .join("");
}

function wireSearch(classId, section) {
  const input = document.getElementById("subject-search");
  input?.addEventListener("input", () => renderSubjects(classId, section, input.value));
}

function emptyState(message) {
  return `<div class="empty-state">${icon("empty", "empty-state__icon")}<p>${message}</p></div>`;
}
