function storageKey(splitId: string) {
  return `rent-split:edit-token:${splitId}`;
}

export function setStoredEditToken(splitId: string, token: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(splitId), token);
}

export function getStoredEditToken(splitId: string): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(storageKey(splitId));
}
