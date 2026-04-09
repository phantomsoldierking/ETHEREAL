import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useAccount } from "wagmi";
import { fetchEncryptedFromIPFS } from "../utils/ipfs";
import { decryptBytes, downloadBlob } from "../utils/crypto";
import { getUploadedFilesByOwner } from "../utils/uploadedFilesStore";

function fmtBytes(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function shortCid(cid) {
  if (!cid) return "-";
  return `${cid.slice(0, 8)}...${cid.slice(-6)}`;
}

export default function UploadedFilesVault() {
  const { address } = useAccount();
  const [passphrases, setPassphrases] = useState({});
  const [status, setStatus] = useState({});

  const files = useMemo(() => getUploadedFilesByOwner(address), [address]);

  const onDecryptDownload = async (item) => {
    const passphrase = passphrases[item.cid] || "";
    if (!passphrase) {
      setStatus((prev) => ({ ...prev, [item.cid]: "Enter passphrase first." }));
      return;
    }

    try {
      setStatus((prev) => ({ ...prev, [item.cid]: "Decrypting..." }));
      const encryptedBuffer = await fetchEncryptedFromIPFS(item.cid);
      const plainBuffer = await decryptBytes(
        encryptedBuffer,
        passphrase,
        item.encryption
      );
      const blob = new Blob([plainBuffer], {
        type: item.encryption?.originalType || "application/octet-stream"
      });
      downloadBlob(blob, item.encryption?.originalName || "decrypted-file");
      setStatus((prev) => ({ ...prev, [item.cid]: "Downloaded decrypted file." }));
    } catch (err) {
      setStatus((prev) => ({
        ...prev,
        [item.cid]: err instanceof Error ? err.message : "Decryption failed."
      }));
    }
  };

  return (
    <motion.section
      className="vault-section pixel-border elevated"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div className="panel-head">
        <h2>Encrypted File Vault</h2>
      </div>

      {files.length === 0 ? (
        <p className="terminal-line">No encrypted uploads found for this wallet yet.</p>
      ) : (
        <div className="vault-grid">
          {files.map((item) => (
            <article key={item.cid} className="vault-card pixel-border">
              <h4>{item.encryption?.originalName || "Encrypted file"}</h4>
              <p className="terminal-line">CID: {shortCid(item.cid)}</p>
              <p className="terminal-line">Size: {fmtBytes(item.encryption?.originalSize)}</p>
              <p className="terminal-line">
                Uploaded: {new Date(item.createdAt).toLocaleString()}
              </p>

              <input
                className="eth-input"
                type="password"
                placeholder="decryption passphrase"
                value={passphrases[item.cid] || ""}
                onChange={(e) =>
                  setPassphrases((prev) => ({
                    ...prev,
                    [item.cid]: e.target.value
                  }))
                }
              />
              <div className="vault-actions">
                <button
                  className="neon-button"
                  onClick={() => onDecryptDownload(item)}
                >
                  DECRYPT + DOWNLOAD
                </button>
                <button
                  className="neon-button alt"
                  onClick={() => navigator.clipboard?.writeText(item.cid)}
                >
                  COPY CID
                </button>
              </div>
              <p className="terminal-line">{status[item.cid] || "Ready."}</p>
            </article>
          ))}
        </div>
      )}
    </motion.section>
  );
}

