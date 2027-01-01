import { API_BASE_URL } from '../config/index.js';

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
    throw new Error('Cannot reach the Spring Boot server. Check that it is running.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const fallback = response.status === 404 ? 'Record not found.' : response.statusText;
    const error = new Error(data?.msg || fallback || 'Request failed');
    error.status = response.status;
    throw error;
  }
  if (!data) throw new Error('The server returned an unreadable response.');
  return data;
}
