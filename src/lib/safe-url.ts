// Allow only absolute http(s) URLs. Used to gate any externally-sourced URL
// before it lands in an <a href> or window.open() — blocks javascript:, data:,
// file:, vbscript:, and relative/garbage values.
export function isSafeHttpUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0) return false;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function sanitizeHttpUrl(value: unknown): string | null {
  return isSafeHttpUrl(value) ? (value as string) : null;
}
