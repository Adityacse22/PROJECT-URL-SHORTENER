import { api } from "./api.js";
import { extractToken, isAuthenticated, redirectToDashboard, setToken } from "./auth.js";
import { $, $all, formatError, setButtonLoading, setMessage } from "./ui.js";

const authMessage = $("#auth-message");
const authTitle = $("#auth-title");
const authSubtitle = $("#auth-subtitle");
const loginForm = $("#login-form");
const signupForm = $("#signup-form");
const tabs = $all("[data-auth-tab]");

if (isAuthenticated()) {
  redirectToDashboard();
}

function getFormData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function activateTab(mode) {
  const isLogin = mode === "login";

  loginForm.hidden = !isLogin;
  signupForm.hidden = isLogin;
  authTitle.textContent = isLogin ? "Welcome back" : "Create your account";
  authSubtitle.textContent = isLogin
    ? "Sign in to manage your shortened links."
    : "Sign up, then start saving clean short links.";

  tabs.forEach((tab) => {
    const isActive = tab.dataset.authTab === mode;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  setMessage(authMessage);
}

function validateLogin(values) {
  if (!isValidEmail(values.email || "")) return "Enter a valid email address.";
  if (!values.password || values.password.length < 3) {
    return "Password must be at least 3 characters.";
  }

  return "";
}

function validateSignup(values) {
  if (!values.firstname?.trim()) return "First name is required.";
  if (!isValidEmail(values.email || "")) return "Enter a valid email address.";
  if (!values.password || values.password.length < 3) {
    return "Password must be at least 3 characters.";
  }
  if (values.password !== values.confirmPassword) return "Passwords do not match.";

  return "";
}

async function finishAuthenticated(response) {
  const token = extractToken(response);

  if (!token) {
    throw new Error("Login succeeded, but no token was returned.");
  }

  setToken(token);
  redirectToDashboard();
}

async function handleLogin(event) {
  event.preventDefault();

  const button = loginForm.querySelector("[data-submit-button]");
  const values = getFormData(loginForm);
  const validationError = validateLogin(values);

  if (validationError) {
    setMessage(authMessage, validationError, "error");
    return;
  }

  setMessage(authMessage);
  setButtonLoading(button, true, "Signing in...");

  try {
    const response = await api.login({
      email: values.email.trim(),
      password: values.password,
    });

    await finishAuthenticated(response);
  } catch (error) {
    setMessage(authMessage, formatError(error), "error");
  } finally {
    setButtonLoading(button, false);
  }
}

async function handleSignup(event) {
  event.preventDefault();

  const button = signupForm.querySelector("[data-submit-button]");
  const values = getFormData(signupForm);
  const validationError = validateSignup(values);

  if (validationError) {
    setMessage(authMessage, validationError, "error");
    return;
  }

  const payload = {
    firstname: values.firstname.trim(),
    email: values.email.trim(),
    password: values.password,
  };

  if (values.lastname?.trim()) {
    payload.lastname = values.lastname.trim();
  }

  setMessage(authMessage);
  setButtonLoading(button, true, "Creating account...");

  try {
    const signupResponse = await api.signup(payload);
    const signupToken = extractToken(signupResponse);

    if (signupToken) {
      setToken(signupToken);
      redirectToDashboard();
      return;
    }

    const loginResponse = await api.login({
      email: payload.email,
      password: payload.password,
    });

    await finishAuthenticated(loginResponse);
  } catch (error) {
    setMessage(authMessage, formatError(error), "error");
  } finally {
    setButtonLoading(button, false);
  }
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => activateTab(tab.dataset.authTab));
});

loginForm.addEventListener("submit", handleLogin);
signupForm.addEventListener("submit", handleSignup);
