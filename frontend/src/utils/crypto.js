const encoder = new TextEncoder();

function getCrypto() {
  if (!window.crypto?.subtle) {
    throw new Error("Web Crypto API is not available in this browser.");
  }
  return window.crypto;
}

function bytesToBase64(bytes) {
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function deriveAesKey(passphrase, salt, iterations = 250000) {
  const cryptoObj = getCrypto();

  const keyMaterial = await cryptoObj.subtle.importKey(
    "raw",
    encoder.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return cryptoObj.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptFileForUpload(file, passphrase) {
  if (!file) throw new Error("No file selected.");
  if (!passphrase || passphrase.length < 8) {
    throw new Error("Encryption passphrase must be at least 8 characters.");
  }

  const cryptoObj = getCrypto();
  const salt = cryptoObj.getRandomValues(new Uint8Array(16));
  const iv = cryptoObj.getRandomValues(new Uint8Array(12));
  const iterations = 250000;

  const key = await deriveAesKey(passphrase, salt, iterations);
  const plainBuffer = await file.arrayBuffer();
  const encryptedBuffer = await cryptoObj.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    plainBuffer
  );

  const encryptedBlob = new Blob([encryptedBuffer], {
    type: "application/octet-stream"
  });
  const encryptedFile = new File([encryptedBlob], `${file.name}.enc`, {
    type: "application/octet-stream"
  });

  return {
    encryptedFile,
    encryptionMeta: {
      v: 1,
      algorithm: "AES-GCM",
      kdf: "PBKDF2-SHA256",
      iterations,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      originalName: file.name,
      originalType: file.type || "application/octet-stream",
      originalSize: file.size
    }
  };
}

export async function decryptBytes(encryptedBuffer, passphrase, meta) {
  if (!passphrase) throw new Error("Passphrase required for decryption.");
  if (!meta?.salt || !meta?.iv || !meta?.iterations) {
    throw new Error("Missing encryption metadata for this file.");
  }

  const iv = base64ToBytes(meta.iv);
  const salt = base64ToBytes(meta.salt);
  const key = await deriveAesKey(passphrase, salt, Number(meta.iterations));

  const cryptoObj = getCrypto();
  return cryptoObj.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    encryptedBuffer
  );
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

