// Simple async wrapper around localStorage so the rest of the app can
// `await` reads/writes the same way it would against any other storage
// backend (e.g. a future backend API).

const PREFIX = "iron-log:";

export async function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error("storage get failed", key, e);
    return fallback;
  }
}

export async function safeSet(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.error("storage set failed", key, e);
    return false;
  }
}
