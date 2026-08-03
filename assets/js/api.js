/**
 * Centralized API Client for Chess NYC
 *
 * - Sends credentials:'include' so HttpOnly auth cookies are attached automatically.
 * - Requires config.js to be loaded first (needs API_BASE_URL).
 */

function getApiBaseUrl() {
  return typeof API_BASE_URL !== "undefined" ? API_BASE_URL : "";
}

/**
 * Build query string from a plain object, skipping null/undefined values.
 * Usage: api.get('/api/products', { search: 'camp', page: 0 })
 */
function buildQuery(params) {
  if (!params || typeof params !== "object") return "";
  const usable = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ""
  );
  if (usable.length === 0) return "";
  const qs = new URLSearchParams(usable.map(([k, v]) => [k, String(v)]));
  return `?${qs.toString()}`;
}

// NOTE: getCookie/setCookie/eraseCookie are kept only for NON-auth, JS-readable
// cookies (e.g. UI preferences). They CANNOT read httpOnly cookies like
// "accessToken" or "refreshToken" set by the backend — the browser hides those
// from JavaScript on purpose (XSS protection). Never use these to check login state.
function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
}

function setCookie(name, value, maxAgeSeconds = 86400) {
  document.cookie = `${name}=${value}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

function eraseCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

let isRefreshing = false;
let refreshPromise = null;

// Map to track and deduplicate active requests
const activeRequests = new Map();

async function apiFetch(endpoint, options = {}) {
  const { params, timeout = 15000, silent401 = false, _retry = false, ...rest } = options;
  const url = `${getApiBaseUrl()}${endpoint}${buildQuery(params)}`;

  const method = rest.method || "GET";
  const bodyString = rest.body || "";
  const cacheKey = `${method}:${url}:${bodyString}`;

  // If a request with the exact same method, URL, and body is already in flight, return its Promise
  if (activeRequests.has(cacheKey)) {
    return activeRequests.get(cacheKey);
  }

  const fetchPromise = (async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const defaultOptions = {
      credentials: "include", // primary auth mechanism: HttpOnly cookie
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        // Blocks simple cross-site form/img CSRF vectors; pair with a real
        // CSRF token strategy server-side before payments/admin go live.
        "X-Requested-With": "XMLHttpRequest"
      }
    };

    const finalOptions = {
      ...defaultOptions,
      ...rest,
      signal: controller.signal,
      headers: {
        ...defaultOptions.headers,
        ...(rest.headers || {})
      }
    };

    // Rely solely on cookies sent via credentials: "include"

    try {
      let response = await fetch(url, finalOptions);
      clearTimeout(timeoutId);

      // Attempt silent refresh on 401 if we haven't already retried
      if (response.status === 401 && !_retry && !endpoint.startsWith('/api/auth/')) {
        if (!isRefreshing) {
          isRefreshing = true;
          refreshPromise = fetch(`${getApiBaseUrl()}/api/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json",
              "X-Requested-With": "XMLHttpRequest"
            }
          }).finally(() => {
            isRefreshing = false;
          });
        }

        const refreshResponse = await refreshPromise;
        if (refreshResponse && refreshResponse.ok) {
          // Refresh succeeded, retry original request
          finalOptions.signal = undefined; // Need new signal or undefined
          response = await fetch(url, finalOptions);
        }
      }

      if (response.status === 401) {
        const err = new Error("Unauthorized (401). Please log in again.");
        err.status = 401;

        // Centralized redirect — but never for:
        //  - silent/background probe calls (e.g. "am I logged in?" checks)
        //  - auth endpoints themselves (a failed login shouldn't redirect)
        //  - when we're already sitting on the login page (avoids a loop)
        const onStorefrontLogin = window.location.pathname.endsWith("/my-account.html");
        const onAdminLogin = window.location.pathname.endsWith("/index.html") || window.location.pathname === "/";
        const onLoginPage = onStorefrontLogin || onAdminLogin;
        if (!silent401 && !endpoint.startsWith("/api/auth/") && !onLoginPage) {
          if (window.location.pathname.startsWith("/admin/")) {
            window.location.href = "/index.html";
          } else {
            window.location.href = "/my-account.html";
          }
        }
        throw err;
      }

      if (response.status === 403) {
        const err = new Error("Forbidden (403). You don't have access to this resource.");
        err.status = 403;
        throw err;
      }

      if (!response.ok) {
        let errorMessage = `API request failed with status ${response.status}`;
        let errorBody = null;
        try {
          errorBody = await response.json();
          errorMessage = errorBody.message || errorBody.error || errorMessage;
        } catch {
          try {
            const text = await response.text();
            if (text) errorMessage = text;
          } catch {
            /* no-op: nothing more we can extract */
          }
        }

        // UX Friendly override for 429 Rate Limits
        if (response.status === 429) {
          errorMessage = "We're currently processing your request. Please wait a moment.";
        }

        const err = new Error(errorMessage);
        err.status = response.status;
        err.body = errorBody;
        throw err;
      }

      if (response.status === 204) return null;

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) return null;

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === "AbortError") {
        const timeoutErr = new Error("Request timed out. Please check your connection.");
        timeoutErr.status = 0;
        console.error(`API Timeout on ${rest.method || "GET"} ${url}`);
        throw timeoutErr;
      }
      console.error(`API Error on ${rest.method || "GET"} ${url}:`, error.message);
      throw error;
    } finally {
      activeRequests.delete(cacheKey);
    }
  })();

  activeRequests.set(cacheKey, fetchPromise);
  return fetchPromise;
}

const api = {
  get: (endpoint, params, options = {}) => apiFetch(endpoint, { method: "GET", params, ...options }),
  post: (endpoint, body, options = {}) =>
    apiFetch(endpoint, { method: "POST", body: JSON.stringify(body), ...options }),
  put: (endpoint, body) =>
    apiFetch(endpoint, { method: "PUT", body: JSON.stringify(body) }),
  patch: (endpoint, body, options = {}) =>
    apiFetch(endpoint, {
      method: "PATCH",
      ...(body ? { body: JSON.stringify(body) } : {}),
      ...options
    }),
  delete: (endpoint, body) =>
    apiFetch(endpoint, {
      method: "DELETE",
      ...(body ? { body: JSON.stringify(body) } : {})
    })
};

window.api = api;
window.getCookie = getCookie;
window.setCookie = setCookie;
window.eraseCookie = eraseCookie;

/**
 * Route protection - verifies session via backend, NOT via reading cookies in JS.
 * The accessToken/refreshToken cookies are httpOnly, so document.cookie can never
 * see them. We instead ask the backend "who am I?" — the browser attaches the
 * httpOnly cookie to this request automatically (credentials: "include").
 */
async function checkRouteProtection() {
  const path = window.location.pathname.toLowerCase();
  const isAdminPath = path.includes('/admin/') || path === '/admin';
  const isDashboardPath = path.includes('/dashboard/') || path === '/dashboard';
  const loggedInState = getCookie('isLoggedIn') === 'true';

  if (isAdminPath || isDashboardPath) {
    try {
      const user = await api.get('/api/users/me', null, { silent401: true });
      const role = (user.role || '').toUpperCase();

      setCookie('isLoggedIn', 'true', 86400);
      setCookie('userRole', role, 86400);

      if (isAdminPath && role !== 'ADMIN') {
        window.location.href = '/index.html';
      } else if (isDashboardPath && role === 'ADMIN') {
        window.location.href = '/admin/index.html';
      }
    } catch (err) {
      eraseCookie('isLoggedIn');
      eraseCookie('userRole');
      if (isAdminPath) {
        window.location.href = '/index.html';
      } else {
        window.location.href = '/my-account.html';
      }
    }
  } else {
    if (loggedInState) {
      api.get('/api/users/me', null, { silent401: true }).then(user => {
        const role = (user.role || '').toUpperCase();
        setCookie('isLoggedIn', 'true', 86400);
        setCookie('userRole', role, 86400);
      }).catch(() => {
        eraseCookie('isLoggedIn');
        eraseCookie('userRole');
        window.location.reload();
      });
    }
  }
}

// Run after `api` is defined (must NOT run at top of file anymore)
checkRouteProtection();

// Active health check on load so static pages catch offline backends immediately
async function checkBackendHealth(retries = 6, delayMs = 15000) {
  if (window.location.pathname.endsWith("/maintenance.html")) return;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      // We use a known API endpoint to ensure CORS doesn't falsely fail the health check
      const res = await fetch(`${getApiBaseUrl()}/api/categories/tree`, {
        method: "GET",
        cache: "no-store",
        headers: { "Accept": "application/json" }
      });

      if (res.status < 500) {
        // Backend is healthy, stop checking
        return;
      }
    } catch (error) {
      // Network error or tunnel down, continue to retry
    }

    // If this was the last attempt, redirect to maintenance
    if (attempt === retries) {
      window.location.href = "/maintenance.html";
      return;
    }

    // Wait before next attempt
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => checkBackendHealth());
} else {
  checkBackendHealth();
}