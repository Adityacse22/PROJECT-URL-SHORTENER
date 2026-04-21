const STORAGE_PREFIX = "project-url-shortener";

export const STORAGE_KEYS = {
  token: `${STORAGE_PREFIX}:jwt`,
  apiBaseUrl: `${STORAGE_PREFIX}:api-base-url`,
};

function readStoredValue(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function getDefaultApiBaseUrl() {
  const commonStaticPorts = new Set(["5173", "5500", "8080"]);

  if (window.location.protocol === "file:" || commonStaticPorts.has(window.location.port)) {
    return "http://localhost:8000";
  }

  return window.location.origin;
}

export const API_CONFIG = {
  baseUrl:
    readStoredValue(STORAGE_KEYS.apiBaseUrl) ||
    window.URL_SHORTENER_API_BASE_URL ||
    getDefaultApiBaseUrl(),

  endpoints: {
    signup: ["/signup", "/user/signup"],
    login: ["/login", "/user/login"],
    shorten: ["/shorten"],
    listUrls: ["/urls", "/codes"],
    deleteUrl: (id) => [`/urls/${encodeURIComponent(id)}`, `/${encodeURIComponent(id)}`],
  },
};

export const ROUTES = {
  auth: "./auth.html",
  dashboard: "./dashboard.html",
  fallback: "./404.html",
};
