type LogLevel = "info" | "warn" | "error";

const SENSITIVE_KEYS = /pass(word)?|token|secret|auth|key|cookie|p256dh/i;

function sanitize(meta?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!meta) return undefined;
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta)) {
    clean[k] = SENSITIVE_KEYS.test(k) ? "[REDACTED]" : v;
  }
  return clean;
}

function write(level: LogLevel, event: string, meta?: Record<string, unknown>) {
  const line = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event,
    ...(meta ? { meta: sanitize(meta) } : {}),
  });
  console[level](line);
}

export const logInfo = (event: string, meta?: Record<string, unknown>) =>
  write("info", event, meta);

export const logWarn = (event: string, meta?: Record<string, unknown>) =>
  write("warn", event, meta);

export const logError = (event: string, meta?: Record<string, unknown>) =>
  write("error", event, meta);
