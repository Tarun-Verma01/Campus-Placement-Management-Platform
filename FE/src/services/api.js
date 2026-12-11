import { expireSession, readSession } from '../lib/session.js';

const API_URL = (import.meta.env?.VITE_API_URL || '/api').replace(/\/$/, '');
export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function api(path, { body, headers, timeoutMs = 20000, ...options } = {}) {
  const token = readSession()?.token;
  const controller = new AbortController();
  let timedOut = false;
  const abort = () => controller.abort();
  if (options.signal?.aborted) abort();
  options.signal?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  try {
    let response;
    try {
      response = await fetch(API_URL + path, {
        ...options,
        signal: controller.signal,
        headers: {
          ...(body ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...headers,
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw new ApiError(
        'Could not connect to the server. Please check your connection and try again.',
        0,
      );
    }
    let data;
    try {
      data = await response.json();
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      data = {};
    }
    if (!response.ok) {
      if (
        token &&
        readSession()?.token === token &&
        (response.status === 401 || data.code === 'ACCOUNT_BLOCKED')
      )
        expireSession(data.message);
      throw new ApiError(
        data.message || `Request failed (${response.status}).`,
        response.status,
        data.code,
      );
    }
    if (
      options.method &&
      options.method !== 'GET' &&
      !/^\/auth\//.test(path) &&
      typeof window !== 'undefined'
    )
      window.dispatchEvent(new Event('placementhub:data-changed'));
    return data;
  } catch (error) {
    if (timedOut)
      throw new ApiError(
        'The server is taking longer than expected. Please try again.',
        0,
        'TIMEOUT',
      );
    throw error;
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', abort);
  }
}
