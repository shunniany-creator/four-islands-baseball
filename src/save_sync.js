const STORAGE_KEY = "fib_save_v1";

export function encodeSaveCode(payload) {
  const json = JSON.stringify(payload);
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeSaveCode(code) {
  const json = decodeURIComponent(escape(atob(code.trim())));
  return JSON.parse(json);
}

export function loadLocalSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalSave(payload) {
  const next = { ...payload, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 忽略無痕或空間受限錯誤
  }
  return next;
}

export async function loadSaveWithCloud({ cloudUrl = "", profileId = "default" } = {}) {
  const local = loadLocalSave();
  if (!cloudUrl) return local;
  try {
    const res = await fetch(`${cloudUrl}?profileId=${encodeURIComponent(profileId)}`, { cache: "no-store" });
    if (!res.ok) return local;
    const remote = await res.json();
    if (!remote || !remote.updatedAt) return local;
    if (!local || new Date(remote.updatedAt) >= new Date(local.updatedAt)) {
      saveLocalSave(remote);
      return remote;
    }
    return local;
  } catch {
    return local;
  }
}
