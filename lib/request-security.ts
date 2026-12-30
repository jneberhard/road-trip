import { createHash, timingSafeEqual } from "node:crypto";

export class RequestError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function readJsonObject(request: Request, maxBytes: number): Promise<Record<string, unknown>> {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null && Number(contentLength) > maxBytes) throw new RequestError(413, "Request is too large.");
  if (!request.body) throw new RequestError(400, "Invalid request.");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0, text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { await reader.cancel(); throw new RequestError(413, "Request is too large."); }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new RequestError(400, "Invalid request.");
    return parsed as Record<string, unknown>;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(400, "Invalid request.");
  } finally {
    reader.releaseLock();
  }
}

export function matchesSecret(value: unknown, secret: string): boolean {
  if (typeof value !== "string" || value.length > 1024) return false;
  const digest = (input: string) => createHash("sha256").update(input).digest();
  return timingSafeEqual(digest(value), digest(secret));
}

// Best-effort per-instance throttle. Vercel overwrites this forwarded header.
// Do not trust caller-supplied X-Forwarded-For or retain raw addresses in logs.
export function clientKey(request: Request): string {
  return request.headers.get("x-vercel-forwarded-for")?.slice(0, 128) || "unknown";
}
export function createThrottle(limit: number, windowMs: number, maxKeys = 2048) {
  const windows = new Map<string, { count: number, expires: number }>();
  return (key: string, now = Date.now()) => {
    for (const [id, value] of windows) if (value.expires <= now) windows.delete(id);
    let bucket = windows.get(key);
    if (!bucket) {
      if (windows.size >= maxKeys) return false;
      bucket = { count: 0, expires: now + windowMs };
      windows.set(key, bucket);
    }
    if (bucket.count >= limit) return false;
    bucket.count++;
    return true;
  };
}
