const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function path(value = '') {
  return base + '/' + value.replace(/^\/+/, '');
}

export function asset(value: string) {
  return value.startsWith('/') ? path(value) : (value.startsWith('https://') ? value : '');
}

export function queryUrl(page: string, name: string, value: string) {
  return path(page) + '?' + new URLSearchParams({ [name]: value });
}
