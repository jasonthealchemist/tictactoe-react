import { API_BASE_URL } from '../config/index.js';

const serverUnavailable = 'Cannot reach the Spring Boot server. Check that it is running.';

export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...options,
    });
  } catch {
    throw new Error(serverUnavailable);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    let fallback = response.statusText;
    if (response.status === 404) fallback = 'Record not found.';
    if (!data && response.status >= 500) fallback = serverUnavailable;
    const error = new Error(data?.msg || fallback || 'Request failed');
    error.status = response.status;
    throw error;
  }
  if (!data) throw new Error('The server returned an unreadable response.');
  return data;
}
