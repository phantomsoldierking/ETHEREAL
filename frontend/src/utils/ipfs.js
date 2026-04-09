const PINATA_UPLOAD_V3 = "https://uploads.pinata.cloud/v3/files";
const PINATA_UPLOAD_LEGACY = "https://api.pinata.cloud/pinning/pinFileToIPFS";
const PINATA_GATEWAY = import.meta.env.VITE_PINATA_GATEWAY || "https://gateway.pinata.cloud/ipfs";

function normalizeErrorMessage(prefix, payload, status) {
  if (!payload) return `${prefix} (${status})`;

  if (typeof payload === "string") {
    return `${prefix} (${status}): ${payload}`;
  }

  const candidate =
    payload?.error?.reason ||
    payload?.error?.details ||
    payload?.error ||
    payload?.message ||
    payload?.details ||
    payload?.errorMessage;

  return candidate
    ? `${prefix} (${status}): ${String(candidate)}`
    : `${prefix} (${status})`;
}

async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function uploadViaV3(file, jwt) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("network", "public");
  formData.append("name", file.name || "ethereal-upload");

  const res = await fetch(PINATA_UPLOAD_V3, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`
    },
    body: formData
  });

  const payload = await parseJsonSafe(res);

  if (!res.ok) {
    throw new Error(normalizeErrorMessage("Pinata v3 upload failed", payload, res.status));
  }

  const cid = payload?.data?.cid;
  if (!cid) {
    throw new Error("Pinata v3 upload succeeded but no CID was returned.");
  }

  return cid;
}

async function uploadViaLegacy(file, jwt) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(PINATA_UPLOAD_LEGACY, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`
    },
    body: formData
  });

  const payload = await parseJsonSafe(res);

  if (!res.ok) {
    throw new Error(normalizeErrorMessage("Pinata legacy upload failed", payload, res.status));
  }

  const cid = payload?.IpfsHash;
  if (!cid) {
    throw new Error("Pinata legacy upload succeeded but no IpfsHash was returned.");
  }

  return cid;
}

async function uploadViaSignedUrl(file, signedUrl) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(signedUrl, {
    method: "POST",
    body: formData
  });

  const payload = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(normalizeErrorMessage("Pinata signed URL upload failed", payload, res.status));
  }

  const cid = payload?.data?.cid || payload?.IpfsHash;
  if (!cid) {
    throw new Error("Pinata signed URL upload succeeded but no CID was returned.");
  }
  return cid;
}

export async function uploadToIPFS(file) {
  if (!file) throw new Error("No file selected for upload.");

  const signedUrl = import.meta.env.VITE_PINATA_SIGNED_URL;
  if (signedUrl) {
    return uploadViaSignedUrl(file, signedUrl);
  }

  const jwt = import.meta.env.VITE_PINATA_JWT;
  if (!jwt) {
    throw new Error(
      "Missing VITE_PINATA_JWT. Add it in frontend/.env or provide VITE_PINATA_SIGNED_URL."
    );
  }

  try {
    // Per Pinata docs, v3 uploads endpoint is the current primary file upload API.
    return await uploadViaV3(file, jwt);
  } catch (v3Error) {
    try {
      // Fallback for compatibility with legacy pinning route.
      return await uploadViaLegacy(file, jwt);
    } catch (legacyError) {
      throw new Error(
        `Upload failed on both Pinata endpoints. v3 error: ${v3Error.message} | legacy error: ${legacyError.message}`
      );
    }
  }
}

export async function fetchEncryptedFromIPFS(cid) {
  if (!cid) throw new Error("CID is required.");
  const normalized = String(PINATA_GATEWAY).replace(/\/$/, "");
  const url = `${normalized}/${cid}`;
  const res = await fetch(url);

  if (!res.ok) {
    const payload = await parseJsonSafe(res);
    throw new Error(normalizeErrorMessage("Failed to fetch encrypted file", payload, res.status));
  }
  return res.arrayBuffer();
}
