import { API_CONFIG } from "./config.js";
import { clearToken, getToken, redirectToAuth } from "./auth.js";

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function buildUrl(path) {
  const base = API_CONFIG.baseUrl.endsWith("/")
    ? API_CONFIG.baseUrl
    : `${API_CONFIG.baseUrl}/`;

  return new URL(path, base).toString();
}

async function parseResponse(response) {
  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  return text ? { message: text } : null;
}

function stringifyError(data, fallback) {
  const value =
    data?.error ||
    data?.erorr ||
    data?.message ||
    data?.statusText ||
    data?.data?.error ||
    data?.data?.message ||
    fallback;

  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.join(", ");

  return fallback;
}

async function request(paths, options = {}) {
  const pathList = Array.isArray(paths) ? paths : [paths];
  const {
    method = "GET",
    body,
    auth = false,
    headers: customHeaders = {},
  } = options;

  let lastError = null;

  for (const [index, path] of pathList.entries()) {
    const headers = {
      Accept: "application/json",
      ...customHeaders,
    };

    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    if (auth) {
      const token = getToken();

      if (!token) {
        clearToken();
        redirectToAuth();
        throw new ApiError("Please sign in to continue.", 401);
      }

      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(buildUrl(path), {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });

      const data = await parseResponse(response);

      if (response.ok) {
        return data;
      }

      const message = stringifyError(data, response.statusText || "Request failed.");
      const error = new ApiError(message, response.status, data);

      if (response.status === 404 && index < pathList.length - 1) {
        lastError = error;
        continue;
      }

      if (auth && (response.status === 401 || response.status === 403)) {
        clearToken();
        redirectToAuth();
      }

      throw error;
    } catch (error) {
      if (error instanceof ApiError) throw error;

      lastError = new ApiError(
        "Could not reach the API. Check that the backend server is running.",
        0,
        { cause: error }
      );
    }
  }

  throw lastError || new ApiError("Request failed.");
}

export const api = {
  signup(payload) {
    return request(API_CONFIG.endpoints.signup, {
      method: "POST",
      body: payload,
    });
  },

  login(payload) {
    return request(API_CONFIG.endpoints.login, {
      method: "POST",
      body: payload,
    });
  },

  createShortUrl(payload) {
    return request(API_CONFIG.endpoints.shorten, {
      method: "POST",
      body: payload,
      auth: true,
    });
  },

  getUrls() {
    return request(API_CONFIG.endpoints.listUrls, {
      auth: true,
    });
  },

  deleteUrl(id) {
    return request(API_CONFIG.endpoints.deleteUrl(id), {
      method: "DELETE",
      auth: true,
    });
  },
};
