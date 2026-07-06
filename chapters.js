/**
 * chapters.js — powers chapters.html:
 * Loads the chapter list for a subject and renders it as a
 * table-of-contents, each row opening viewer.html for that note.
 */
import { requireSession, qs, icon, formatDate, applySavedTheme, showLoader, hideLoader, toast } from "./utils.js";
import { getNotes } from "./firebase.js";
import { initChrome } from "./chrome.js";

const student = requireSession();
let allChapters = [];

if (student) {
  applySavedTheme();

  const classId = qs("class");
  const section = qs("section");
  const subject = qs("subject");
  const subjectName = qs("subjectName") || "Subject";

  if (!classId || !section || !subject) {
    window.location.href = "classes.html";
  } else {
    initChrome(student, [
      { label: `Class ${classId}`, href: `subjects.html?class=${classId}&section=${encodeURIComponent(section)}` },
      { label: section, href: `subjects.html?class=${classId}&section=${encodeURIComponent(section)}` },
      { label: subjectName },
    ]);

    document.getElementById("chapters-title").textContent = subjectName;
    document.getElementById("chapters-subtitle").textContent = `${section} · Class ${classId}`;

    loadChapters(classId, section, subject, subjectName, classId, section);
    wireSearch();
  }
}

async function loadChapters(classId, section, subject, subjectName) {
  const list = document.getElementById("chapter-list");
  list.innerHTML = skeletons(3);
  showLoader("Fetching chapters");
  try {
    allChapters = await getNotes({ classId, section, subject });
    renderChapters(allChapters, { classId, section, subject, subjectName });
  } catch (err) {
    console.error(err);
    toast("Could not load chapters. Please try again.", "error");
    list.innerHTML = `<div class="empty-state">${icon("empty", "empty-state__icon")}<p>Something went wrong loading this subject.</p></div>`;
  } finally {
    hideLoader();
  }
}

function renderChapters(chapters, ctx) {
  const list = document.getElementById("chapter-list");

  if (chapters.length === 0) {
    list.innerHTML = `<div class="empty-state">${icon("empty", "empty-state__icon")}<p>No notes uploaded yet for this subject. Check back soon.</p></div>`;
    return;
  }

  list.innerHTML = chapters
    .map((ch) => {
      const params = new URLSearchParams({
        class: ctx.classId, section: ctx.section, subject: ctx.subject,
        subjectName: ctx.subjectName, note: ch.id,
      });
      return `
      <a class="toc-row" href="viewer.html?${params.toString()}">
        <span class="toc-row__num">${String(ch.chapter).padStart(2, "0")}</span>
        <span class="toc-row__title">${ch.title}</span>
        <span class="toc-row__leader" aria-hidden="true"></span>
        <span class="toc-row__meta">${ch.teacher}</span>
        <span class="toc-row__date">${formatDate(ch.uploadDate)}</span>
        <span class="toc-row__go">${icon("pdf")}</span>
      </a>`;
    })
    .join("");
}

function wireSearch() {
  const input = document.getElementById("chapter-search");
  input?.addEventListener("input", () => {
    const term = input.value.toLowerCase();
    const filtered = allChapters.filter(
      (ch) =>
        String(ch.title).toLowerCase().includes(term) ||
        String(ch.teacher).toLowerCase().includes(term) ||
        String(ch.chapter).includes(term)
    );
    const classId = qs("class"), section = qs("section"), subject = qs("subject"), subjectName = qs("subjectName");
    renderChapters(filtered, { classId, section, subject, subjectName });
  });
}

function skeletons(n) {
  return Array.from({ length: n })
    .map(() => `<div class="toc-row toc-row--skeleton"><span class="skeleton-bar"></span></div>`)
    .join("");
}
