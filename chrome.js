/**
 * chrome.js — renders the shared "app shell" (topbar + sidebar) used by
 * every logged-in page, and wires up logout, theme toggle, and the
 * profile dropdown. Kept separate from utils.js because it touches the DOM.
 */
import { icon, toggleTheme, toast, subjectNameById, formatDate } from "./utils.js";
import { getAllNotes } from "./firebase.js";

export function initChrome(student, breadcrumbItems = []) {
  const topbar = document.getElementById("app-topbar");
  if (!topbar) return;

  topbar.innerHTML = `
    <button class="sidebar-toggle" id="sidebar-toggle" aria-label="Toggle menu">${icon("book")}</button>
    <a href="classes.html" class="brand">LuminoteX</a>
    <nav class="breadcrumb" aria-label="Breadcrumb">${renderBreadcrumb(breadcrumbItems)}</nav>
    <div class="topbar-actions">
      <button class="icon-btn" id="global-search-btn" title="Search notes">${icon("search")}</button>
      <button class="icon-btn" id="theme-toggle" title="Toggle dark mode">${icon("moon")}</button>
      <div class="profile-menu">
        <button class="icon-btn profile-trigger" id="profile-trigger">${icon("user")}</button>
        <div class="profile-dropdown" id="profile-dropdown" hidden>
          <p class="profile-name">${student.username}</p>
          <button id="logout-btn">${icon("logout")} Log out</button>
        </div>
      </div>
    </div>
  `;

  wireGlobalSearch();

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const theme = toggleTheme();
    toast(theme === "dark" ? "Dark mode on" : "Dark mode off", "info", 1500);
  });

  const trigger = document.getElementById("profile-trigger");
  const dropdown = document.getElementById("profile-dropdown");
  trigger?.addEventListener("click", () => (dropdown.hidden = !dropdown.hidden));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".profile-menu")) dropdown && (dropdown.hidden = true);
  });

  document.getElementById("logout-btn")?.addEventListener("click", () => {
    sessionStorage.removeItem("luminotex_student");
    window.location.href = "index.html";
  });

  document.getElementById("sidebar-toggle")?.addEventListener("click", () => {
    document.body.classList.toggle("sidebar-open");
  });
}

let allNotesCache = null;

function wireGlobalSearch() {
  const btn = document.getElementById("global-search-btn");
  btn?.addEventListener("click", openSearchModal);
}

async function openSearchModal() {
  let modal = document.getElementById("global-search-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "global-search-modal";
    modal.className = "modal-backdrop";
    modal.innerHTML = `
      <div class="modal search-modal" role="dialog" aria-label="Search notes">
        <div class="search-modal__input-row">
          ${icon("search")}
          <input type="text" id="global-search-input" placeholder="Search by subject, chapter or teacher…" autocomplete="off" />
          <button class="icon-btn" id="global-search-close">&times;</button>
        </div>
        <div class="search-modal__results" id="global-search-results"></div>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeSearchModal();
    });
    document.getElementById("global-search-close").addEventListener("click", closeSearchModal);
    document.getElementById("global-search-input").addEventListener("input", (e) => runSearch(e.target.value));
  }
  modal.classList.add("is-visible");
  document.getElementById("global-search-input").focus();

  if (!allNotesCache) {
    document.getElementById("global-search-results").innerHTML = `<p class="search-modal__hint">Loading notes…</p>`;
    try {
      allNotesCache = await getAllNotes();
    } catch {
      allNotesCache = [];
    }
  }
  runSearch(document.getElementById("global-search-input").value);
}

function closeSearchModal() {
  document.getElementById("global-search-modal")?.classList.remove("is-visible");
}

function runSearch(term) {
  const results = document.getElementById("global-search-results");
  const clean = term.trim().toLowerCase();

  if (!clean) {
    results.innerHTML = `<p class="search-modal__hint">Start typing a subject, chapter title or teacher name.</p>`;
    return;
  }

  const matches = (allNotesCache || []).filter((n) => {
    const subjectName = subjectNameById(n.subject).toLowerCase();
    return (
      subjectName.includes(clean) ||
      String(n.title).toLowerCase().includes(clean) ||
      String(n.teacher).toLowerCase().includes(clean)
    );
  });

  if (matches.length === 0) {
    results.innerHTML = `<p class="search-modal__hint">No notes found for “${term}”.</p>`;
    return;
  }

  results.innerHTML = matches
    .map((n) => {
      const params = new URLSearchParams({
        class: n.class, section: n.section, subject: n.subject,
        subjectName: subjectNameById(n.subject), note: n.id,
      });
      return `
      <a class="search-result" href="viewer.html?${params.toString()}">
        <span class="search-result__chapter">Ch. ${n.chapter}</span>
        <span class="search-result__body">
          <strong>${n.title}</strong>
          <small>${subjectNameById(n.subject)} · Class ${n.class} ${n.section} · ${n.teacher}</small>
        </span>
        <span class="search-result__date">${formatDate(n.uploadDate)}</span>
      </a>`;
    })
    .join("");
}

function renderBreadcrumb(items) {
  const crumbs = [{ label: "Classes", href: "classes.html" }, ...items];
  return crumbs
    .map((c, i) => {
      const isLast = i === crumbs.length - 1;
      const inner = c.href && !isLast ? `<a href="${c.href}">${c.label}</a>` : `<span>${c.label}</span>`;
      return i === 0 ? inner : `<span class="crumb-sep">/</span>${inner}`;
    })
    .join("");
}
