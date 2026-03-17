export function normalizeErrorMessage(message: string) {
  return message.replace(/\b\d+\b/g, "{num}").replace(/[a-f0-9]{8,}/gi, "{hex}").replace(/https?:\/\/\S+/g, "{url}").trim();
}
export function buildErrorFingerprint(input: { errorType: string; message: string; stackTrace: string }) {
  const normalized = normalizeErrorMessage(input.message);
  const topFrame = input.stackTrace.split("\n")[0]?.trim() ?? "unknown-frame";
  return `${input.errorType}::${normalized}::${topFrame}`.slice(0, 500);
}
