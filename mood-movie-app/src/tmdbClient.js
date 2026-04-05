import { apiUrl } from "./apiBase";
import { TMDB_API_KEY, TMDB_BASE_URL } from "./tmdb";

async function safeJson(res) {
  try {
    const text = await res.text();
    if (!text) return {};
    return JSON.parse(text);
  } catch {
    return {};
  }
}

function isUsableTmdbPayload(data) {
  if (!data || typeof data !== "object") return false;
  if (Array.isArray(data.results)) return true;
  if (data.results && typeof data.results === "object") return true;
  if (data.id != null && typeof data.title === "string") return true;
  return false;
}

/**
 * Prefer backend (proxy) for TMDB; if unreachable or non-OK, call TMDB from the browser.
 */
export async function fetchTmdbViaBackendOrDirect(backendPath, tmdbPath) {
  try {
    const res = await fetch(apiUrl(backendPath));
    if (res.ok) {
      const data = await safeJson(res);
      if (isUsableTmdbPayload(data)) return data;
    }
  } catch {
    /* proxy/backend unreachable */
  }

  const p = tmdbPath.startsWith("/") ? tmdbPath : `/${tmdbPath}`;
  const sep = p.includes("?") ? "&" : "?";
  const url = `${TMDB_BASE_URL}${p}${sep}api_key=${encodeURIComponent(TMDB_API_KEY)}`;

  try {
    const r = await fetch(url);
    const data = await safeJson(r);
    return data;
  } catch {
    return { success: false, status_message: "Network error loading from TMDB" };
  }
}
