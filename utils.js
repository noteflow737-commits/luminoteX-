/**
 * utils.js
 * Shared constants and small reusable helpers used across LuminoteX pages.
 */

/* ---------------------------------------------------------------
 * Static curriculum data (classes -> sections -> subjects)
 * ------------------------------------------------------------- */
export const CLASS_DATA = {
  "8": {
    label: "Class 8",
    tagline: "Foundations for the years ahead",
    sections: ["A1", "A2", "A3"],
  },
  "9": {
    label: "Class 9",
    tagline: "Building depth, stream by stream",
    sections: ["Science 1", "Science 2", "Commerce"],
  },
  "10": {
    label: "Class 10",
    tagline: "The board-exam year",
    sections: ["Science 1", "Science 2", "Commerce"],
  },
};

const SCIENCE_SUBJECTS = [
  { id: "english-literature", name: "English Literature", icon: "book-open" },
  { id: "english-language", name: "English Language", icon: "pen" },
  { id: "hindi-literature", name: "Hindi Literature", icon: "book" },
  { id: "computer", name: "Computer", icon: "cpu" },
  { id: "physics", name: "Physics", icon: "atom" },
  { id: "chemistry", name: "Chemistry", icon: "flask" },
  { id: "biology", name: "Biology", icon: "leaf" },
  { id: "geography", name: "Geography", icon: "globe" },
  { id: "history-civics", name: "History & Civics", icon: "scroll" },
  { id: "maths", name: "Maths", icon: "compass" },
];

const CLASS8_SUBJECTS = [
  ...SCIENCE_SUBJECTS,
  { id: "moral-science", name: "Moral Science", icon: "heart" },
  { id: "sanskrit", name: "Sanskrit", icon: "feather" },
];

const CLASS9_10_SCIENCE_SUBJECTS = [
  { id: "english-literature", name: "English Literature", icon: "book-open" },
  { id: "english-language", name: "English Language", icon: "pen" },
  { id: "hindi-literature", name: "Hindi Literature", icon: "book" },
  { id: "computer", name: "Computer", icon: "cpu" },
  { id: "eva", name: "EVA", icon: "sprout" },
  { id: "physics", name: "Physics", icon: "atom" },
  { id: "chemistry", name: "Chemistry", icon: "flask" },
  { id: "biology", name: "Biology", icon: "leaf" },
  { id: "geography", name: "Geography", icon: "globe" },
  { id: "history-civics", name: "History & Civics", icon: "scroll" },
  { id: "maths", name: "Maths", icon: "compass" },
];

const COMMERCE_SUBJECTS = [
  { id: "english-literature", name: "English Literature", icon: "book-open" },
  { id: "english-language", name: "English Language", icon: "pen" },
  { id: "hindi-literature", name: "Hindi Literature", icon: "book" },
  { id: "computer", name: "Computer", icon: "cpu" },
  { id: "eva", name: "EVA", icon: "sprout" },
  { id: "accounts", name: "Accounts", icon: "ledger" },
  { id: "economics", name: "Economics", icon: "trend" },
  { id: "commercial-studies", name: "Commercial Studies", icon: "briefcase" },
  { id: "geography", name: "Geography", icon: "globe" },
  { id: "history-civics", name: "History & Civics", icon: "scroll" },
  { id: "maths", name: "Maths", icon: "compass" },
];

/** Resolve the subject list for a given class + section combination. */
export function getSubjects(classId, section) {
  if (classId === "8") return CLASS8_SUBJECTS;
  if (section && section.toLowerCase().includes("commerce")) return COMMERCE_SUBJECTS;
  return CLASS9_10_SCIENCE_SUBJECTS;
}

const ALL_SUBJECTS_MAP = new Map();
[...CLASS8_SUBJECTS, ...CLASS9_10_SCIENCE_SUBJECTS, ...COMMERCE_SUBJECTS].forEach((s) => {
  if (!ALL_SUBJECTS_MAP.has(s.id)) ALL_SUBJECTS_MAP.set(s.id, s.name);
});

/** Look up a human-readable subject name from its id, wherever it appears. */
export function subjectNameById(id) {
  return ALL_SUBJECTS_MAP.get(id) || id;
}

/* ---------------------------------------------------------------
 * Tiny inline icon set (kept local so the app has zero image deps)
 * ------------------------------------------------------------- */
const ICONS = {
  "book-open": '<path d="M3 5.5C5 4.5 8 4 12 5.5C16 4 19 4.5 21 5.5V19C19 18 16 17.5 12 19C8 17.5 5 18 3 19V5.5Z"/><path d="M12 5.5V19"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19l-4 1z"/><path d="M14 7l3 3"/>',
  book: '<path d="M4 4.5A2 2 0 0 1 6 3h12a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2z"/><path d="M4 4.5V20"/>',
  cpu: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(120 12 12)"/>',
  flask: '<path d="M9 3h6M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7.5 15h9"/>',
  leaf: '<path d="M20 4C10 4 4 10 4 20c10 0 16-6 16-16z"/><path d="M4 20L14 10"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v11a2 2 0 0 0 2 2M6 4a2 2 0 0 0-2 2v1h2M6 4v15a2 2 0 0 0 2 2h12"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15 9l-2 6-6 2 2-6z"/>',
  heart: '<path d="M12 20s-7-4.4-9.5-8.8C.6 7.6 2.4 4 6 4c2 0 3.4 1.1 4 2.2C10.6 5.1 12 4 14 4c3.6 0 5.4 3.6 3.5 7.2C19 15.6 12 20 12 20z"/>',
  feather: '<path d="M20 4c-8 0-16 4-16 14 3-1 6-2 8-4M20 4c0 8-4 12-8 14M14 10l-4 4"/>',
  sprout: '<path d="M12 21V10"/><path d="M12 10C12 6 9 4 5 4c0 4 2 7 7 6z"/><path d="M12 13c0-4 3-6 7-6 0 4-2 7-7 6z"/>',
  ledger: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>',
  pdf: '<path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/><path d="M8.5 17v-4h1.2a1.4 1.4 0 1 1 0 2.8H8.5M12.5 17v-4h1a1.6 1.6 0 0 1 0 4h-1zM17 13v4M17 15h1.5"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="1.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4.3-4.3"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
  logout: '<path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4.5 5-6 8-6s6.5 1.5 8 6"/>',
  empty: '<path d="M4 19h16"/><path d="M7 19V9l5-4 5 4v10"/><path d="M10 19v-5h4v5"/>',
};

/** Return an inline SVG string for a named icon. */
export function icon(name, cls = "") {
  const path = ICONS[name] || ICONS.book;
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

/* ---------------------------------------------------------------
 * Toasts
 * ------------------------------------------------------------- */
export function toast(message, type = "info", timeout = 3600) {
  let host = document.querySelector(".toast-host");
  if (!host) {
    host = document.createElement("div");
    host.className = "toast-host";
    document.body.appendChild(host);
  }
  const el = document.createElement("div");
  el.className = `toast toast--${type}`;
  el.textContent = message;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add("is-visible"));
  setTimeout(() => {
    el.classList.remove("is-visible");
    setTimeout(() => el.remove(), 250);
  }, timeout);
}

/* ---------------------------------------------------------------
 * Loading spinner overlay
 * ------------------------------------------------------------- */
export function showLoader(text = "Loading") {
  let el = document.querySelector(".loader-overlay");
  if (!el) {
    el = document.createElement("div");
    el.className = "loader-overlay";
    el.innerHTML = `<div class="loader-card"><span class="spinner" aria-hidden="true"></span><p></p></div>`;
    document.body.appendChild(el);
  }
  el.querySelector("p").textContent = text;
  el.classList.add("is-visible");
}
export function hideLoader() {
  document.querySelector(".loader-overlay")?.classList.remove("is-visible");
}

/* ---------------------------------------------------------------
 * Device identity (for the one-device login rule)
 * ------------------------------------------------------------- */
export function getDeviceId() {
  const KEY = "luminotex_device_id";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = "dev-" + crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

/* ---------------------------------------------------------------
 * Misc helpers
 * ------------------------------------------------------------- */
export function escapeHtml(str = "") {
  return str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function qs(name) {
  return new URLSearchParams(window.location.search).get(name);
}

export function requireSession() {
  const raw = sessionStorage.getItem("luminotex_student");
  if (!raw) {
    window.location.href = "index.html";
    return null;
  }
  return JSON.parse(raw);
}

export function slugify(str = "") {
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function formatDate(value) {
  if (!value) return "—";
  const d = value?.toDate ? value.toDate() : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** Apply the saved theme preference (light/dark) as early as possible. */
export function applySavedTheme() {
  const theme = localStorage.getItem("luminotex_theme") || "light";
  document.documentElement.setAttribute("data-theme", theme);
  return theme;
}

export function toggleTheme() {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("luminotex_theme", next);
  return next;
}
