# LuminoteX

A secure, chapter-wise study notes platform for students in grades 8–10.
Built with plain HTML5, CSS3, and vanilla JavaScript (ES6 modules) —
no frameworks — and designed to run on GitHub Pages with Firebase
Firestore as the backend.

## Try it immediately (demo mode)

Open `index.html` in a browser (or serve the folder with any static
server). With the placeholder Firebase config still in `js/firebase.js`,
the app runs in **demo mode**: all data is stored in your browser's
`localStorage`, pre-seeded with sample students and notes, so you can
explore the full student flow and the admin panel with no setup.

- Student login: **Aarav Sharma** / **AARAV123**
- Admin panel (`admin.html`) password: **admin123**

> Running a local server (rather than opening the file directly) is
> recommended, since ES module imports need `http(s)://`. For example:
> `npx serve .` or `python3 -m http.server`, then visit the printed URL.

## Connecting your own Firebase project

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com), enable **Firestore**.
2. In `js/firebase.js`, replace the placeholder values in `firebaseConfig`
   with your project's config (Project settings → Your apps → SDK setup).
3. Create two Firestore collections:
   - **students** — `username`, `accessCode`, `blocked` (bool), `active` (bool), `deviceId` (string, leave empty)
   - **notes** — `class`, `section`, `subject`, `chapter` (number), `title`, `teacher`, `pdfURL`, `uploadDate`
4. Deploy `firestore.rules` (see file) so students can only read data
   and never write notes or create/delete student records directly.
5. Change `ADMIN_PASSWORD` in `js/firebase.js` before deploying for real,
   and consider moving admin writes behind a Cloud Function that checks
   the password server-side rather than trusting the client.

## Project structure

```
index.html        Student login
classes.html       Class → section picker
subjects.html       Subject grid for a class/section
chapters.html        Chapter table-of-contents for a subject
viewer.html            Protected embedded PDF reader
admin.html               Password-gated admin panel
css/styles.css     Design system (tokens, components, dark mode)
js/firebase.js     Firebase init + unified data-access API (with demo fallback)
js/auth.js         Login validation + one-device lock
js/dashboard.js    Class/section selection
js/subjects.js     Subject grid + search
js/chapters.js     Chapter list + search
js/viewer.js       PDF viewer + copy/right-click guards
js/admin.js        Admin CRUD for students & notes
js/chrome.js       Shared topbar/sidebar/profile/global search
js/utils.js        Shared constants, icons, toasts, helpers
firestore.rules    Firestore security rules
```

## Deploying to GitHub Pages

Push the repository and enable Pages (Settings → Pages → deploy from
branch, root folder). No build step is required — everything is static.
