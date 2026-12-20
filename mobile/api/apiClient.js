import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from './config';

async function authenticatedFetch(endpoint, options = {}) {
  const token = await SecureStore.getItemAsync('authToken');

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  // Read as text first: a wrong URL or down server returns an HTML error
  // page, and response.json() on that only says "Unexpected character: <".
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(
      `Server returned ${response.status} (not JSON) at ${endpoint}. Check API_BASE_URL and that the server is deployed.`
    );
  }

  if (!response.ok) {
    throw new Error(data?.message || `Request failed (${response.status})`);
  }

  return data;
}

export default authenticatedFetch;