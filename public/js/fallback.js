import { isAuthenticated } from "./auth.js";
import { $, hide } from "./ui.js";

const copy = $("#fallback-copy");
const signinLink = document.querySelector('.fallback-actions a[href="./auth.html"]');

if (isAuthenticated()) {
  if (copy) {
    copy.textContent = "Head back to your dashboard to keep working with your links.";
  }
} else if (signinLink?.previousElementSibling) {
  hide(signinLink.previousElementSibling);
}
