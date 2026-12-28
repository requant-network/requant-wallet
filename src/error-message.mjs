/** Preserve native IPC string errors without exposing arbitrary error objects. */
export function errorMessage(error, fallback) {
  const message = error instanceof Error ? error.message : error;
  return typeof message === "string" && message.trim()
    ? message.trim()
    : fallback;
}
