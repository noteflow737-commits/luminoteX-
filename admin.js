/**
 * admin.js — powers admin.html:
 * Password gate, then CRUD over students and notes (chapters).
 * Never linked from student-facing pages; admin controls are only
 * ever rendered after a correct password is supplied.
 */
import {
  ADMIN_PASSWORD, DEMO_MODE,
  getAllStudents, addStudent, updateStudent, deleteStudent,
  getAllNotes, addNote, updateNote, deleteNote,
} from "./firebase.js";
import { CLASS_DATA, getSubjects, subjectNameById, icon, toast, showLoader, hideLoader, formatDate, applySavedTheme, toggleTheme } from "./utils.js";

applySavedTheme();

const gate = document.getElementById("admin-gate");
const panel = document.getElementById("admin-panel");
const demoNote = document.getElementById("admin-demo-note");
if (DEMO_MODE) demoNote.hidden = false;

document.getElementById("theme-toggle-admin")?.addEventListener("click", toggleTheme);

document.getElementById("admin-gate-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const value = document.getElementById("admin-password").value;
  if (value === ADMIN_PASSWORD) {
    gate.hidden = true;
    panel.hidden = false;
    boot();
  } else {
    const err = document.getElementById("admin-gate-error");
    err.hidden = false;
    err.textContent = "Incorrect password.";
  }
});

let students = [];
let notes = [];
let activeTab = "notes";

async function boot() {
  wireTabs();
  wireForms();
  await refreshAll();
}

function wireTabs() {
  document.querySelectorAll(".admin-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeTab = tab.dataset.tab;
      document.querySelectorAll(".admin-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
      document.querySelectorAll(".admin-panel-section").forEach((s) => (s.hidden = s.dataset.section !== activeTab));
    });
  });
}

async function refreshAll() {
  showLoader("Loading admin data");
  try {
    [students, notes] = await Promise.all([getAllStudents(), getAllNotes()]);
    renderStudents();
    renderNotes();
    populateNoteSubjectOptions();
  } catch (err) {
    console.error(err);
    toast("Could not load admin data.", "error");
  } finally {
    hideLoader();
  }
}

/* ---------------- Students tab ---------------- */

function renderStudents() {
  const body = document.getElementById("students-table-body");
  if (students.length === 0) {
    body.innerHTML = `<tr><td colspan="6" class="empty-cell">No students yet. Add the first one above.</td></tr>`;
    return;
  }
  body.innerHTML = students
    .map(
      (s) => `
    <tr>
      <td>${s.username}</td>
      <td><code>${s.accessCode}</code></td>
      <td>${s.blocked ? '<span class="pill pill--danger">Blocked</span>' : '<span class="pill pill--ok">Active</span>'}</td>
      <td>${s.deviceId ? '<span class="pill">Bound</span>' : '<span class="pill pill--muted">None</span>'}</td>
      <td class="actions-cell">
        <button data-action="toggle-block" data-id="${s.id}">${s.blocked ? "Unblock" : "Block"}</button>
        <button data-action="reset-device" data-id="${s.id}" ${!s.deviceId ? "disabled" : ""}>Reset device</button>
        <button data-action="edit-code" data-id="${s.id}">Edit code</button>
        <button data-action="delete-student" data-id="${s.id}" class="btn-danger-text">Delete</button>
      </td>
    </tr>`
    )
    .join("");

  body.querySelectorAll("button").forEach((btn) => btn.addEventListener("click", () => handleStudentAction(btn)));
}

async function handleStudentAction(btn) {
  const { action, id } = btn.dataset;
  const student = students.find((s) => s.id === id);
  if (!student) return;

  if (action === "toggle-block") {
    await updateStudent(id, { blocked: !student.blocked });
    toast(student.blocked ? "Student unblocked" : "Student blocked", "success");
  } else if (action === "reset-device") {
    await updateStudent(id, { deviceId: "" });
    toast("Device lock reset", "success");
  } else if (action === "edit-code") {
    const next = prompt(`New access code for ${student.username}:`, student.accessCode);
    if (next && next.trim()) {
      await updateStudent(id, { accessCode: next.trim() });
      toast("Access code updated", "success");
    }
  } else if (action === "delete-student") {
    if (confirm(`Remove ${student.username}? This cannot be undone.`)) {
      await deleteStudent(id);
      toast("Student removed", "success");
    }
  }
  await refreshAll();
}

/* ---------------- Notes tab ---------------- */

function populateNoteSubjectOptions() {
  const classSelect = document.getElementById("note-class");
  classSelect.innerHTML = Object.entries(CLASS_DATA).map(([id, c]) => `<option value="${id}">${c.label}</option>`).join("");
  updateSectionOptions();
  classSelect.addEventListener("change", updateSectionOptions);
  document.getElementById("note-section").addEventListener("change", updateSubjectOptions);
  updateSubjectOptions();
}

function updateSectionOptions() {
  const classId = document.getElementById("note-class").value;
  const sectionSelect = document.getElementById("note-section");
  sectionSelect.innerHTML = CLASS_DATA[classId].sections.map((s) => `<option value="${s}">${s}</option>`).join("");
  updateSubjectOptions();
}

function updateSubjectOptions() {
  const classId = document.getElementById("note-class").value;
  const section = document.getElementById("note-section").value;
  const subjectSelect = document.getElementById("note-subject");
  subjectSelect.innerHTML = getSubjects(classId, section).map((s) => `<option value="${s.id}">${s.name}</option>`).join("");
}

function renderNotes() {
  const body = document.getElementById("notes-table-body");
  if (notes.length === 0) {
    body.innerHTML = `<tr><td colspan="7" class="empty-cell">No notes uploaded yet.</td></tr>`;
    return;
  }
  body.innerHTML = notes
    .slice()
    .sort((a, b) => a.class.localeCompare(b.class) || a.chapter - b.chapter)
    .map(
      (n) => `
    <tr>
      <td>Class ${n.class} · ${n.section}</td>
      <td>${subjectNameById(n.subject)}</td>
      <td>Ch. ${n.chapter}: ${n.title}</td>
      <td>${n.teacher}</td>
      <td>${formatDate(n.uploadDate)}</td>
      <td class="actions-cell">
        <button data-action="edit-note" data-id="${n.id}">Edit</button>
        <button data-action="delete-note" data-id="${n.id}" class="btn-danger-text">Delete</button>
      </td>
    </tr>`
    )
    .join("");

  body.querySelectorAll("button").forEach((btn) => btn.addEventListener("click", () => handleNoteAction(btn)));
}

async function handleNoteAction(btn) {
  const { action, id } = btn.dataset;
  if (action === "delete-note") {
    if (confirm("Delete this chapter note?")) {
      await deleteNote(id);
      toast("Note deleted", "success");
      await refreshAll();
    }
  } else if (action === "edit-note") {
    const note = notes.find((n) => n.id === id);
    fillNoteForm(note);
    document.getElementById("note-form-title").textContent = "Edit chapter note";
    document.getElementById("note-form-submit").textContent = "Save changes";
    document.getElementById("note-form").dataset.editingId = id;
    document.getElementById("note-form").scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function fillNoteForm(note) {
  document.getElementById("note-class").value = note.class;
  updateSectionOptions();
  document.getElementById("note-section").value = note.section;
  updateSubjectOptions();
  document.getElementById("note-subject").value = note.subject;
  document.getElementById("note-chapter").value = note.chapter;
  document.getElementById("note-title").value = note.title;
  document.getElementById("note-teacher").value = note.teacher;
  document.getElementById("note-pdf").value = note.pdfURL;
}

function resetNoteForm() {
  const form = document.getElementById("note-form");
  form.reset();
  delete form.dataset.editingId;
  document.getElementById("note-form-title").textContent = "Upload a chapter note";
  document.getElementById("note-form-submit").textContent = "Add note";
  updateSubjectOptions();
}

function wireForms() {
  document.getElementById("student-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("new-student-name").value.trim();
    const accessCode = document.getElementById("new-student-code").value.trim();
    if (!username || !accessCode) return;
    await addStudent({ username, accessCode });
    toast("Student added", "success");
    e.target.reset();
    await refreshAll();
  });

  document.getElementById("note-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      class: document.getElementById("note-class").value,
      section: document.getElementById("note-section").value,
      subject: document.getElementById("note-subject").value,
      chapter: Number(document.getElementById("note-chapter").value),
      title: document.getElementById("note-title").value.trim(),
      teacher: document.getElementById("note-teacher").value.trim(),
      pdfURL: document.getElementById("note-pdf").value.trim(),
      uploadDate: new Date().toISOString().slice(0, 10),
    };
    if (!payload.title || !payload.teacher || !payload.pdfURL) {
      toast("Please fill in every field.", "error");
      return;
    }

    const editingId = e.target.dataset.editingId;
    if (editingId) {
      await updateNote(editingId, payload);
      toast("Note updated", "success");
    } else {
      await addNote(payload);
      toast("Note added", "success");
    }
    resetNoteForm();
    await refreshAll();
  });

  document.getElementById("note-form-cancel").addEventListener("click", resetNoteForm);
}
