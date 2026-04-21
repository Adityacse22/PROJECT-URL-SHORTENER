import { ROUTES, STORAGE_KEYS } from "./config.js";

function storageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    window.sessionStorage.setItem(key, value);
  }
}

function storageRemove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    window.sessionStorage.removeItem(key);
  }
}

export function getToken() {
  return storageGet(STORAGE_KEYS.token) || window.sessionStorage.getItem(STORAGE_KEYS.token);
}

export function setToken(token) {
  storageSet(STORAGE_KEYS.token, token);
}

export function clearToken() {
  storageRemove(STORAGE_KEYS.token);
  window.sessionStorage.removeItem(STORAGE_KEYS.token);
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function extractToken(payload) {
  if (typeof payload === "string") return payload;

  return (
    payload?.token ||
    payload?.jwt ||
    payload?.accessToken ||
    payload?.data?.token ||
    payload?.data?.jwt ||
    payload?.data?.accessToken ||
    ""
  );
}

export function redirectToAuth() {
  window.location.assign(ROUTES.auth);
}

export function redirectToDashboard() {
  window.location.assign(ROUTES.dashboard);
}

export function requireAuth() {
  if (isAuthenticated()) return true;

  redirectToAuth();
  return false;
}

export function logout() {
  clearToken();
  redirectToAuth();
}
