/**
 * auth.js — handles the login page (index.html):
 * validates student credentials, enforces the one-device rule,
 * and starts the session.
 */
import { findStudentByUsername, setStudentDevice, DEMO_MODE } from "./firebase.js";
import { getDeviceId, toast, showLoader, hideLoader } from "./utils.js";

const form = document.getElementById("login-form");
const errorBox = document.getElementById("login-error");
const demoBadge = document.getElementById("demo-badge");
const submitBtn = document.getElementById("login-submit");

if (DEMO_MODE && demoBadge) {
  demoBadge.hidden = false;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  errorBox.classList.remove("shake");
  void errorBox.offsetWidth; // restart animation
  errorBox.classList.add("shake");
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = "";
}

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearError();

  const username = document.getElementById("username").value.trim();
  const accessCode = document.getElementById("access-code").value.trim();

  if (!username || !accessCode) {
    showError("Please enter both your name and access code.");
    return;
  }

  submitBtn.disabled = true;
  showLoader("Checking your details");

  try {
    const student = await findStudentByUsername(username);

    if (!student || student.accessCode !== accessCode) {
      showError("Invalid Name or Access Code");
      return;
    }

    if (student.blocked) {
      showError("Your account has been blocked. Please contact your teacher.");
      return;
    }

    if (student.active === false) {
      showError("Your account is not active yet. Please contact your teacher.");
      return;
    }

    const deviceId = getDeviceId();

    if (!student.deviceId) {
      // First login ever — bind this device to the account.
      await setStudentDevice(student.id, deviceId);
    } else if (student.deviceId !== deviceId) {
      showError("This account is already active on another device.");
      return;
    }

    sessionStorage.setItem(
      "luminotex_student",
      JSON.stringify({ id: student.id, username: student.username })
    );
    toast(`Welcome back, ${student.username}!`, "success");
    window.location.href = "classes.html";
  } catch (err) {
    console.error(err);
    showError("Something went wrong. Please try again.");
  } finally {
    submitBtn.disabled = false;
    hideLoader();
  }
});
