'use strict';
// Shared browser API transport. Cookie sessions remain HttpOnly; credentials are sent same-origin.
(() => {
  const pending = new Map();
  const DEFAULT_TIMEOUT_MS = 30000;
  const AI_TIMEOUT_MS = 90000;
  const PAPER_TIMEOUT_MS = 120000;

  function requestKey(method, url, body) {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return '';
    let encoded = '';
    try { encoded = body === undefined ? '' : JSON.stringify(body); } catch { encoded = String(body); }
    return method + ':' + url + ':' + encoded;
  }

  async function perform(method, url, body, options = {}) {
    const controller = new AbortController();
    const timeoutMs = options.timeoutMs || (url.includes('/api/ai/paper-parse') ? PAPER_TIMEOUT_MS : url.includes('/api/ai/') ? AI_TIMEOUT_MS : DEFAULT_TIMEOUT_MS);
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const headers = { ...(body !== undefined ? { 'content-type': 'application/json' } : {}), ...(options.headers || {}) };
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !headers['Idempotency-Key']) {
      headers['Idempotency-Key'] = (globalThis.crypto?.randomUUID?.() || ('cea-' + Date.now() + '-' + Math.random().toString(36).slice(2)));
    }
    let response;
    try {
      response = await fetch(url, {
        method, headers, body: body === undefined ? undefined : JSON.stringify(body),
        credentials: 'same-origin', cache: 'no-store', signal: controller.signal
      });
    } catch (error) {
      const timedOut = error?.name === 'AbortError';
      throw Object.assign(new Error(timedOut
        ? 'The request took too long. Check your connection and try again.'
        : 'Network problem. Check your connection and try again.'), {
        network: true, timeout: timedOut, retry: true
      });
    } finally {
      clearTimeout(timeout);
    }

    let data = {};
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try { data = await response.json(); }
      catch { throw Object.assign(new Error('The server returned an unreadable response. Please retry.'), { status: response.status, retry: true }); }
    } else if (response.status !== 204) {
      const text = await response.text().catch(() => '');
      data = { error: text.slice(0, 240) || 'The server returned an unexpected response.' };
    }
    if (!response.ok) {
      const retryable = response.status === 408 || response.status === 429 || response.status >= 500 || data.retry === true;
      throw Object.assign(new Error(data.error || 'Something went wrong. Please try again.'), {
        status: response.status, data, retry: retryable
      });
    }
    return data;
  }

  function request(method, url, body, options) {
    method = String(method || 'GET').toUpperCase();
    const key = requestKey(method, url, body);
    if (key && pending.has(key)) return pending.get(key);
    const promise = perform(method, url, body, options);
    if (!key) return promise;
    const shared = promise.finally(() => { if (pending.get(key) === shared) pending.delete(key); });
    pending.set(key, shared);
    return shared;
  }

  window.CEAApi = Object.freeze({ request });
})();
