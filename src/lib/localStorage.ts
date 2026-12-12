// A blocked storage getter can throw before getItem or setItem even runs.
// Keep an unavailable value distinct from a missing key (null).
export function readLocalItem(key: string): string | null | undefined {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return undefined;
  }
}

export function writeLocalItem(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
