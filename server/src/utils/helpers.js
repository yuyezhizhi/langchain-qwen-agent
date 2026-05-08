// Shared utilities
export function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

export function formatResponse(data) {
  if (typeof data === 'string') return data;
  return JSON.stringify(data, null, 2);
}
