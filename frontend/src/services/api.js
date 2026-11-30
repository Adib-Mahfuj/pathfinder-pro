// Base URL of the Spring Boot API (can be overridden with VITE_API_URL later)
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const TOKEN_KEY = "pathfinder_token";

// The token is kept in localStorage so the login survives a page refresh
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// AuthContext registers a function here that logs the user out
// when the server says the token is no longer valid
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

// Sends a harmless request so a sleeping free server starts waking up early
export const wakeServer = () => {
  fetch(`${BASE_URL}/health`).catch(() => {});
};

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Cannot reach the server. If the site was idle, the free server needs about a minute to wake up. Wait a moment and try again.",
    );
  }

  // A saved token was rejected (expired or invalid): log the user out
  if (response.status === 401 && auth && token && onUnauthorized) {
    onUnauthorized();
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data.message) message = data.message;
    } catch {
      // The body was not JSON, keep the default message
    }
    throw new Error(message);
  }

  // 204 No Content (used by delete) has no body
  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  register: (data) =>
    request("/auth/register", { method: "POST", body: data, auth: false }),
  login: (data) =>
    request("/auth/login", { method: "POST", body: data, auth: false }),
  me: () => request("/auth/me"),

  listMazes: () => request("/mazes"),
  getMaze: (id) => request(`/mazes/${id}`),
  saveMaze: (data) => request("/mazes", { method: "POST", body: data }),
  deleteMaze: (id) => request(`/mazes/${id}`, { method: "DELETE" }),

  createRun: (data) => request("/runs", { method: "POST", body: data }),
  listRuns: () => request("/runs"),
};
