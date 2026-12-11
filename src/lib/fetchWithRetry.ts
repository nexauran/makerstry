export async function fetchWithRetry(
  input: RequestInfo | URL,
  init: RequestInit = {},
  {
    timeoutMs = 10000,
    retries = 2,
    backoffMs = 400,
  }: { timeoutMs?: number; retries?: number; backoffMs?: number } = {}
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(input, {
        ...init,
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (res.status < 500 || attempt === retries) {
        return res;
      }
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt === retries) {
        throw err;
      }
    }

    const delay = backoffMs * Math.pow(2, attempt);
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Network request failed.");
}
