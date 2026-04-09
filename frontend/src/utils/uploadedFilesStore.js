const STORAGE_KEY = "ethereal_uploaded_files_v1";

function normalizeEntry(item) {
  if (!item || typeof item !== "object") return null;

  const cid = typeof item.cid === "string" ? item.cid : "";
  if (!cid) return null;

  return {
    cid,
    owner: typeof item.owner === "string" ? item.owner : "",
    createdAt: Number(item.createdAt) || Date.now(),
    encryption:
      item.encryption && typeof item.encryption === "object" ? item.encryption : {}
  };
}

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeEntry).filter(Boolean);
  } catch {
    return [];
  }
}

function writeAll(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function saveUploadedFile(entry) {
  const all = readAll();
  all.unshift(entry);
  writeAll(all);
}

export function getUploadedFilesByOwner(ownerAddress) {
  if (!ownerAddress) return [];
  const owner = ownerAddress.toLowerCase();
  return readAll().filter((item) => String(item.owner || "").toLowerCase() === owner);
}
