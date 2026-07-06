/**
 * viewer.js — powers viewer.html:
 * Loads one note's PDF into an embedded, protected viewer. Students never
 * see the raw source link; right-click, selection and simple copy
 * shortcuts are disabled on this page.
 */
import { requireSession, qs, applySavedTheme, showLoader, hideLoader, toast, icon } from "./utils.js";
import { getNotes } from "./firebase.js";
import { initChrome } from "./chrome.js";

const student = requireSession();

if (student) {
  applySavedTheme();
  guardAgainstCopying();

  const classId = qs("class");
  const section = qs("section");
  const subject = qs("subject");
  const subjectName = qs("subjectName") || "Subject";
  const noteId = qs("note");

  if (!classId || !section || !subject || !noteId) {
    window.location.href = "classes.html";
  } else {
    initChrome(student, [
      { label: `Class ${classId}`, href: `subjects.html?class=${classId}&section=${encodeURIComponent(section)}` },
      { label: section, href: `subjects.html?class=${classId}&section=${encodeURIComponent(section)}` },
      { label: subjectName, href: `chapters.html?class=${classId}&section=${encodeURIComponent(section)}&subject=${subject}&subjectName=${encodeURIComponent(subjectName)}` },
      { label: "Notes" },
    ]);
    loadNote(classId, section, subject, noteId);
  }
}

async function loadNote(classId, section, subject, noteId) {
  showLoader("Opening your notes");
  try {
    const notes = await getNotes({ classId, section, subject });
    const note = notes.find((n) => n.id === noteId);
    if (!note) {
      toast("That note could not be found.", "error");
      return;
    }
    renderNote(note);
  } catch (err) {
    console.error(err);
    toast("Could not open this note.", "error");
  } finally {
    hideLoader();
  }
}

function renderNote(note) {
  document.getElementById("viewer-title").textContent = `Chapter ${note.chapter}: ${note.title}`;
  document.getElementById("viewer-meta").textContent = `${note.teacher} · Uploaded ${note.uploadDate || ""}`;

  const frame = document.getElementById("pdf-frame");
  // #toolbar=0 & #navpanes=0 hide the browser PDF UI's own download/print controls where supported.
  frame.src = `${note.pdfURL}#toolbar=0&navpanes=0&statusbar=0`;

  document.getElementById("viewer-shell").classList.add("is-ready");
}

function guardAgainstCopying() {
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener("selectstart", (e) => e.preventDefault());
  document.addEventListener("copy", (e) => e.preventDefault());
  document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    const blockedCombo = (e.ctrlKey || e.metaKey) && ["c", "s", "p", "u"].includes(key);
    if (blockedCombo || key === "printscreen") {
      e.preventDefault();
      toast("Downloading or copying notes isn't allowed.", "info", 2200);
    }
  });
}
