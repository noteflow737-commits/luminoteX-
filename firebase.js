/**
 * firebase.js
 * -----------------------------------------------------------------------
 * Initializes Firebase and exposes a small, unified data-access API that
 * the rest of the app calls into (getStudent, getNotes, addNote, ...).
 *
 * >>> TO CONNECT YOUR OWN FIREBASE PROJECT <<<
 * Replace the values in `firebaseConfig` below with your project's config
 * (Firebase Console -> Project settings -> Your apps -> SDK setup).
 * As long as the placeholder values are still in place, LuminoteX runs in
 * DEMO MODE: all data lives in localStorage so the whole app can be
 * explored (including the admin panel) without any backend set up.
 * -------------------------------------------------------------------- */

const firebaseConfig = {
  apiKey: "AIzaSyAM8zmBFYHixjn6mF8Sdr98Bz-pZruoZpo",
  authDomain: "noteflow-9aa06.firebaseapp.com",
  projectId: "noteflow-9aa06",
  storageBucket: "noteflow-9aa06.firebasestorage.app",
  messagingSenderId: "459942250903",
  appId: "1:459942250903:web:46036bf79f951f1ca91cd2",
};

const isConfigured = !Object.values(firebaseConfig).some((v) => String(v).startsWith("YOUR_"));

export const DEMO_MODE = !isConfigured;
export const ADMIN_PASSWORD = "admin123"; // change this before deploying for real

let app, auth, db, storage;
let fs = {}; // firestore function bag, populated only in live mode

if (!DEMO_MODE) {
  const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
  const authMod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
  const fsMod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
  const storageMod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js");

  app = initializeApp(firebaseConfig);
  auth = authMod.getAuth(app);
  db = fsMod.getFirestore(app);
  storage = storageMod.getStorage(app);
  fs = fsMod;
}

/* ---------------------------------------------------------------
 * DEMO STORE — a small localStorage-backed stand-in for Firestore.
 * Shape mirrors the real collections: students[], notes[].
 * ------------------------------------------------------------- */
const DEMO_KEY = "luminotex_demo_db_v1";

function seedDemoData() {
  return {
    students: [
      { id: "s1", username: "Aarav Sharma", accessCode: "AARAV123", blocked: false, active: true, deviceId: "" },
      { id: "s2", username: "Ishita Verma", accessCode: "ISHITA456", blocked: false, active: true, deviceId: "" },
      { id: "s3", username: "Rohan Gupta", accessCode: "ROHAN789", blocked: true, active: true, deviceId: "" },
    ],
    notes: [
      {
        id: "n1", class: "9", section: "Science 1", subject: "physics",
        chapter: 1, title: "Motion", teacher: "Mr. Kapoor",
        pdfURL: "https://arxiv.org/pdf/1102.0007.pdf", uploadDate: "2026-05-02",
      },
      {
        id: "n2", class: "9", section: "Science 1", subject: "physics",
        chapter: 2, title: "Force and Laws of Motion", teacher: "Mr. Kapoor",
        pdfURL: "https://arxiv.org/pdf/1102.0007.pdf", uploadDate: "2026-05-10",
      },
      {
        id: "n3", class: "9", section: "Science 1", subject: "maths",
        chapter: 1, title: "Number Systems", teacher: "Mrs. Iyer",
        pdfURL: "https://arxiv.org/pdf/1102.0007.pdf", uploadDate: "2026-04-28",
      },
      {
        id: "n4", class: "10", section: "Commerce", subject: "accounts",
        chapter: 1, title: "Introduction to Accounting", teacher: "Ms. Fernandes",
        pdfURL: "https://arxiv.org/pdf/1102.0007.pdf", uploadDate: "2026-06-01",
      },
      {
        id: "n5", class: "8", section: "A1", subject: "biology",
        chapter: 3, title: "Cell Structure and Functions", teacher: "Dr. Menon",
        pdfURL: "https://arxiv.org/pdf/1102.0007.pdf", uploadDate: "2026-05-20",
      },
    ],
  };
}

function loadDemo() {
  const raw = localStorage.getItem(DEMO_KEY);
  if (raw) return JSON.parse(raw);
  const seeded = seedDemoData();
  localStorage.setItem(DEMO_KEY, JSON.stringify(seeded));
  return seeded;
}
function saveDemo(data) {
  localStorage.setItem(DEMO_KEY, JSON.stringify(data));
}
function uid() {
  return "id-" + Math.random().toString(36).slice(2, 10);
}

/* ---------------------------------------------------------------
 * Unified data-access API (used by auth.js, chapters.js, admin.js …)
 * Each function transparently uses Firestore or the demo store.
 * ------------------------------------------------------------- */

export async function findStudentByUsername(username) {
  if (DEMO_MODE) {
    const data = loadDemo();
    return data.students.find((s) => s.username.toLowerCase() === username.toLowerCase()) || null;
  }
  const q = fs.query(fs.collection(db, "students"), fs.where("username", "==", username));
  const snap = await fs.getDocs(q);
  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  return { id: docSnap.id, ...docSnap.data() };
}

export async function setStudentDevice(studentId, deviceId) {
  if (DEMO_MODE) {
    const data = loadDemo();
    const s = data.students.find((s) => s.id === studentId);
    if (s) s.deviceId = deviceId;
    saveDemo(data);
    return;
  }
  await fs.updateDoc(fs.doc(db, "students", studentId), { deviceId });
}

export async function getAllStudents() {
  if (DEMO_MODE) return loadDemo().students;
  const snap = await fs.getDocs(fs.collection(db, "students"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addStudent(student) {
  if (DEMO_MODE) {
    const data = loadDemo();
    data.students.push({ id: uid(), deviceId: "", blocked: false, active: true, ...student });
    saveDemo(data);
    return;
  }
  await fs.addDoc(fs.collection(db, "students"), { deviceId: "", blocked: false, active: true, ...student });
}

export async function updateStudent(studentId, patch) {
  if (DEMO_MODE) {
    const data = loadDemo();
    const s = data.students.find((s) => s.id === studentId);
    if (s) Object.assign(s, patch);
    saveDemo(data);
    return;
  }
  await fs.updateDoc(fs.doc(db, "students", studentId), patch);
}

export async function deleteStudent(studentId) {
  if (DEMO_MODE) {
    const data = loadDemo();
    data.students = data.students.filter((s) => s.id !== studentId);
    saveDemo(data);
    return;
  }
  await fs.deleteDoc(fs.doc(db, "students", studentId));
}

export async function getNotes({ classId, section, subject } = {}) {
  if (DEMO_MODE) {
    let notes = loadDemo().notes;
    if (classId) notes = notes.filter((n) => n.class === classId);
    if (section) notes = notes.filter((n) => n.section === section);
    if (subject) notes = notes.filter((n) => n.subject === subject);
    return notes.sort((a, b) => a.chapter - b.chapter);
  }
  const clauses = [];
  if (classId) clauses.push(fs.where("class", "==", classId));
  if (section) clauses.push(fs.where("section", "==", section));
  if (subject) clauses.push(fs.where("subject", "==", subject));
  const q = fs.query(fs.collection(db, "notes"), ...clauses);
  const snap = await fs.getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.chapter - b.chapter);
}

export async function getAllNotes() {
  if (DEMO_MODE) return loadDemo().notes;
  const snap = await fs.getDocs(fs.collection(db, "notes"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addNote(note) {
  if (DEMO_MODE) {
    const data = loadDemo();
    data.notes.push({ id: uid(), ...note });
    saveDemo(data);
    return;
  }
  await fs.addDoc(fs.collection(db, "notes"), note);
}

export async function updateNote(noteId, patch) {
  if (DEMO_MODE) {
    const data = loadDemo();
    const n = data.notes.find((n) => n.id === noteId);
    if (n) Object.assign(n, patch);
    saveDemo(data);
    return;
  }
  await fs.updateDoc(fs.doc(db, "notes", noteId), patch);
}

export async function deleteNote(noteId) {
  if (DEMO_MODE) {
    const data = loadDemo();
    data.notes = data.notes.filter((n) => n.id !== noteId);
    saveDemo(data);
    return;
  }
  await fs.deleteDoc(fs.doc(db, "notes", noteId));
}

export { app, auth, db, storage };
