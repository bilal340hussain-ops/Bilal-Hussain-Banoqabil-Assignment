export function getStorageData(key, fallback = null) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function setStorageData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function updateStorageData(key, updater, fallback = []) {
  const current = getStorageData(key, fallback);
  const next = updater(current);
  setStorageData(key, next);
  return next;
}

export function removeStorageData(key) {
  localStorage.removeItem(key);
}
