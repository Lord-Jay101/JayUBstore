import { auth } from "../Database/firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { signOutUser } from "./auth.js";

const label = document.getElementById("nav-user-name");
const signInLink = document.getElementById("nav-sign-in");
const signOutBtn = document.getElementById("nav-sign-out");

onAuthStateChanged(auth, (user) => {
  const name = user?.displayName?.trim();
  if (label) {
    if (name) {
      label.textContent = name;
      label.hidden = false;
    } else {
      label.textContent = "";
      label.hidden = true;
    }
  }
  if (signInLink) {
    signInLink.hidden = !!user;
  }
  if (signOutBtn) {
    signOutBtn.hidden = !user;
  }
});

if (signOutBtn) {
  signOutBtn.addEventListener("click", async () => {
    try {
      await signOutUser();
    } catch (e) {
      console.error(e);
    }
  });
}
