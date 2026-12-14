const STORAGE_KEY = 'ch-hung-mdf-favorites';

export function readFavorites(): Set<string> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return new Set(Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []);
  } catch {
    return new Set();
  }
}

export function saveFavorites(entries: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...entries]));
    return true;
  } catch {
    return false;
  }
}

