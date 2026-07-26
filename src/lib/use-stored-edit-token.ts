import { useSyncExternalStore } from "react";
import { getStoredEditToken } from "./edit-token";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getServerSnapshot() {
  return null;
}

/** Reads a split's edit token from localStorage, kept in sync via
 * useSyncExternalStore so the value is safe to read during render (no
 * effect-driven setState / hydration mismatch). */
export function useStoredEditToken(splitId: string): string | null {
  return useSyncExternalStore(subscribe, () => getStoredEditToken(splitId), getServerSnapshot);
}
