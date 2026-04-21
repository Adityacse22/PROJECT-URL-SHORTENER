export function $(selector, root = document) {
  return root.querySelector(selector);
}

export function $all(selector, root = document) {
  return [...root.querySelectorAll(selector)];
}

export function show(element) {
  if (element) element.hidden = false;
}

export function hide(element) {
  if (element) element.hidden = true;
}

export function setMessage(element, message = "", type = "neutral") {
  if (!element) return;

  element.textContent = message;
  element.classList.toggle("is-error", type === "error");
  element.classList.toggle("is-success", type === "success");
}

export function setButtonLoading(button, isLoading, loadingText = "Please wait...") {
  if (!button) return;

  if (isLoading) {
    button.dataset.originalText = button.textContent.trim();
    button.textContent = loadingText;
    button.disabled = true;
    return;
  }

  button.textContent = button.dataset.originalText || button.textContent;
  button.disabled = false;
  delete button.dataset.originalText;
}

export function formatError(error) {
  const rawMessage =
    error?.message ||
    error?.data?.error ||
    error?.data?.erorr ||
    error?.data?.message ||
    "Something went wrong.";

  if (typeof rawMessage === "string") {
    return rawMessage.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  return "Please check the details and try again.";
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.top = "-999px";
  document.body.append(textArea);
  textArea.select();
  document.execCommand("copy");
  textArea.remove();
}

export function createTextElement(tagName, text, className = "") {
  const element = document.createElement(tagName);
  element.textContent = text;

  if (className) {
    element.className = className;
  }

  return element;
}
