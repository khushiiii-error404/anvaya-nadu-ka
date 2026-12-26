// ============================================================================
// ANVAYA NĀDU — RESILIENT CLIENT API HELPER
// Handles request timeouts, offline detection, and structured server errors.
// ============================================================================

export async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 42000) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const offlineErr = new Error('You appear to be offline. Reconnect to the internet and try again.');
    offlineErr.code = 'OFFLINE';
    throw offlineErr;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timerId = controller
    ? setTimeout(() => controller.abort(), timeoutMs)
    : null;

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller ? controller.signal : options.signal
    });

    const rawText = await res.text();
    let data = null;
    let parseFailed = false;

    if (rawText && rawText.trim()) {
      try {
        data = JSON.parse(rawText);
      } catch {
        parseFailed = true;
      }
    }

    if (!res.ok) {
      let message = typeof data?.error === 'string' && data.error.trim()
        ? data.error.trim()
        : `Server returned status ${res.status}.`;

      const retryAfter = Number(data?.retryAfterSeconds || res.headers?.get('Retry-After'));
      if (res.status === 429 && Number.isFinite(retryAfter) && retryAfter > 0 && !message.includes(`${retryAfter}`)) {
        message = `${message} (Retry in about ${retryAfter}s.)`;
      }

      const err = new Error(message);
      err.status = res.status;
      err.code = data?.code || 'HTTP_ERROR';
      if (Number.isFinite(retryAfter) && retryAfter > 0) {
        err.retryAfterSeconds = retryAfter;
      }
      throw err;
    }

    if (parseFailed || !rawText || !rawText.trim()) {
      const contentType = res.headers?.get('content-type') || '';
      const isHtml = contentType.includes('text/html') || /^\s*</.test(rawText || '');
      const invalidErr = new Error(
        isHtml
          ? 'The server returned an unexpected page instead of JSON data. Please refresh and try again.'
          : !rawText || !rawText.trim()
            ? 'The server returned an empty response. Please try again.'
            : 'The server returned an incomplete or unreadable JSON response. Please try again.'
      );
      invalidErr.status = res.status;
      invalidErr.code = 'INVALID_JSON_RESPONSE';
      throw invalidErr;
    }

    return data;
  } catch (err) {
    if (err?.name === 'AbortError') {
      const timeoutErr = new Error('The request took too long to respond. Please try again.');
      timeoutErr.code = 'CLIENT_TIMEOUT';
      throw timeoutErr;
    }
    throw err;
  } finally {
    if (timerId !== null) clearTimeout(timerId);
  }
}
