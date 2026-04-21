import { api } from "./api.js";
import { API_CONFIG } from "./config.js";
import { logout, requireAuth } from "./auth.js";
import {
  $,
  copyText,
  createTextElement,
  formatError,
  hide,
  setButtonLoading,
  setMessage,
  show,
} from "./ui.js";

const state = {
  urls: [],
};

const shortenForm = $("#shorten-form");
const shortenMessage = $("#shorten-message");
const shortenButton = $("#shorten-button");
const logoutButton = $("#logout-button");
const refreshButton = $("#refresh-button");
const loadingState = $("#urls-loading");
const errorState = $("#urls-error");
const emptyState = $("#empty-state");
const tableWrap = $("#urls-table-wrap");
const tableBody = $("#urls-table-body");

if (requireAuth()) {
  loadUrls();
}

function normalizeList(payload) {
  const records =
    (Array.isArray(payload) && payload) ||
    payload?.urls ||
    payload?.codes ||
    payload?.data?.urls ||
    payload?.data?.codes ||
    payload?.data ||
    [];

  return records.map(normalizeUrl).filter((record) => record.id || record.shortCode);
}

function normalizeUrl(item) {
  const shortCode = item.shortCode || item.short_code || item.code || "";
  const originalUrl =
    item.originalUrl || item.originalURL || item.targetURL || item.targetUrl || item.target_url || item.url || "";

  return {
    id: item.id || item.urlId || item.url_id || shortCode,
    shortCode,
    originalUrl,
    shortUrl: item.shortUrl || item.shortURL || buildShortUrl(shortCode),
    createdAt: item.createdAt || item.created_at || "",
  };
}

function buildShortUrl(shortCode) {
  if (!shortCode) return "";
  return new URL(`/${encodeURIComponent(shortCode)}`, API_CONFIG.baseUrl).toString();
}

function isHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function validateShortenForm(values) {
  if (!isHttpUrl(values.url || "")) {
    return "Enter a valid URL that starts with http:// or https://.";
  }

  if (values.code && !/^[a-zA-Z0-9_-]+$/.test(values.code)) {
    return "Custom codes can use letters, numbers, hyphens, and underscores.";
  }

  return "";
}

function setListState({ loading = false, error = "", empty = false } = {}) {
  loading ? show(loadingState) : hide(loadingState);
  error ? show(errorState) : hide(errorState);
  empty ? show(emptyState) : hide(emptyState);
  state.urls.length && !loading && !error ? show(tableWrap) : hide(tableWrap);

  if (error) {
    errorState.textContent = error;
  }
}

async function loadUrls() {
  setListState({ loading: true });

  try {
    const payload = await api.getUrls();
    state.urls = normalizeList(payload);
    renderUrls();
  } catch (error) {
    setListState({ error: formatError(error) });
  }
}

function renderUrls() {
  tableBody.replaceChildren();

  if (!state.urls.length) {
    setListState({ empty: true });
    return;
  }

  setListState();

  const rows = state.urls.map(createUrlRow);
  tableBody.append(...rows);
}

function createUrlRow(item) {
  const row = document.createElement("tr");
  row.dataset.id = item.id;

  const originalCell = document.createElement("td");
  originalCell.dataset.label = "Original";

  const originalWrap = document.createElement("div");
  originalWrap.className = "url-cell";

  const originalLink = document.createElement("a");
  originalLink.href = item.originalUrl || "#";
  originalLink.target = "_blank";
  originalLink.rel = "noopener noreferrer";
  originalLink.textContent = item.originalUrl || "Unknown URL";

  originalWrap.append(originalLink);

  if (item.createdAt) {
    originalWrap.append(createTextElement("span", `Created ${formatDate(item.createdAt)}`, "url-meta"));
  }

  originalCell.append(originalWrap);

  const shortCell = document.createElement("td");
  shortCell.dataset.label = "Short";

  const shortLink = document.createElement("a");
  shortLink.className = "short-url";
  shortLink.href = item.shortUrl || "#";
  shortLink.target = "_blank";
  shortLink.rel = "noopener noreferrer";
  shortLink.textContent = item.shortUrl || item.shortCode || "Unavailable";
  shortCell.append(shortLink);

  const actionsCell = document.createElement("td");
  actionsCell.dataset.label = "Actions";

  const actions = document.createElement("div");
  actions.className = "table-actions";

  const copyButton = document.createElement("button");
  copyButton.className = "button button-secondary";
  copyButton.type = "button";
  copyButton.textContent = "Copy";
  copyButton.dataset.action = "copy";
  copyButton.dataset.shortUrl = item.shortUrl;

  const deleteButton = document.createElement("button");
  deleteButton.className = "button button-danger";
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = item.id;

  actions.append(copyButton, deleteButton);
  actionsCell.append(actions);
  row.append(originalCell, shortCell, actionsCell);

  return row;
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

async function handleShortenSubmit(event) {
  event.preventDefault();

  const values = Object.fromEntries(new FormData(shortenForm).entries());
  values.url = values.url?.trim();
  values.code = values.code?.trim();

  const validationError = validateShortenForm(values);

  if (validationError) {
    setMessage(shortenMessage, validationError, "error");
    return;
  }

  const payload = {
    url: values.url,
  };

  if (values.code) {
    payload.code = values.code;
  }

  setMessage(shortenMessage);
  setButtonLoading(shortenButton, true, "Shortening...");

  try {
    const response = await api.createShortUrl(payload);
    const created = normalizeUrl({ ...response, originalUrl: values.url });

    state.urls = [created, ...state.urls.filter((item) => item.id !== created.id)];
    shortenForm.reset();
    setMessage(shortenMessage, "Short URL created.", "success");
    renderUrls();
  } catch (error) {
    setMessage(shortenMessage, formatError(error), "error");
  } finally {
    setButtonLoading(shortenButton, false);
  }
}

async function handleTableClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action } = button.dataset;

  if (action === "copy") {
    await copyText(button.dataset.shortUrl);
    const originalText = button.textContent;
    button.textContent = "Copied";
    window.setTimeout(() => {
      button.textContent = originalText;
    }, 1400);
    return;
  }

  if (action === "delete") {
    await deleteUrl(button);
  }
}

async function deleteUrl(button) {
  const id = button.dataset.id;

  if (!id) {
    setListState({ error: "This URL record is missing an id." });
    return;
  }

  const confirmed = window.confirm("Delete this short URL?");
  if (!confirmed) return;

  setButtonLoading(button, true, "Deleting...");

  try {
    await api.deleteUrl(id);
    state.urls = state.urls.filter((item) => item.id !== id);
    renderUrls();
  } catch (error) {
    setListState({ error: formatError(error) });
  } finally {
    setButtonLoading(button, false);
  }
}

shortenForm.addEventListener("submit", handleShortenSubmit);
tableBody.addEventListener("click", handleTableClick);
refreshButton.addEventListener("click", loadUrls);
logoutButton.addEventListener("click", logout);
