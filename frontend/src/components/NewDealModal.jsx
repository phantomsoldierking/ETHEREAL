import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useAccount } from "wagmi";
import { useCreateDeal } from "../hooks/useStorageMarket";
import { uploadToIPFS } from "../utils/ipfs";
import { encryptFileForUpload } from "../utils/crypto";
import { saveUploadedFile } from "../utils/uploadedFilesStore";

export default function NewDealModal({ open, onClose }) {
  const { address } = useAccount();
  const [file, setFile] = useState(null);
  const [durationSeconds, setDurationSeconds] = useState(3600);
  const [priceEth, setPriceEth] = useState(0.01);
  const [passphrase, setPassphrase] = useState("");
  const [cid, setCid] = useState("");
  const [uploading, setUploading] = useState(false);
  const [encryptedPayload, setEncryptedPayload] = useState(null);

  const { createDeal, isPending } = useCreateDeal();
  const estimatedUsd = useMemo(() => (Number(priceEth) * 3000).toFixed(2), [priceEth]);

  if (!open) return null;

  const onUpload = async () => {
    if (!file) return;
    try {
      setUploading(true);
      setCid("Encrypting file...");

      const payload = await encryptFileForUpload(file, passphrase);
      setEncryptedPayload(payload);

      setCid("Uploading encrypted file to Pinata...");
      const ipfsCid = await uploadToIPFS(payload.encryptedFile);
      setCid(ipfsCid);

      saveUploadedFile({
        cid: ipfsCid,
        owner: address || "",
        createdAt: Date.now(),
        encryption: payload.encryptionMeta
      });
    } catch (err) {
      setEncryptedPayload(null);
      setCid(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = () => {
    const fileForHash = encryptedPayload?.encryptedFile || file;
    createDeal({ file: fileForHash, durationSeconds, priceEth });
    onClose();
  };

  const isUploaded = Boolean(cid && !cid.includes("...") && !cid.toLowerCase().includes("failed"));

  const modalUI = (
    <div className="modal-backdrop">
      <div className="modal pixel-border elevated">
        <h3>New Storage Deal</h3>
        <div className="form-grid">
          <label>File</label>
          <input
            type="file"
            className="eth-input"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />

          <label>Duration (seconds)</label>
          <input
            className="eth-input"
            type="number"
            min="1"
            value={durationSeconds}
            onChange={(e) => setDurationSeconds(Number(e.target.value))}
          />

          <label>Price (ETH)</label>
          <input
            className="eth-input"
            type="number"
            min="0.0001"
            step="0.0001"
            value={priceEth}
            onChange={(e) => setPriceEth(e.target.value)}
          />

          <label>Encryption Passphrase</label>
          <input
            className="eth-input"
            type="password"
            minLength={8}
            value={passphrase}
            placeholder="at least 8 characters"
            onChange={(e) => setPassphrase(e.target.value)}
          />

          <label>Est. USD</label>
          <div className="terminal-line">${estimatedUsd}</div>

          <label>Encrypted Upload</label>
          <div className="row-gap">
            <button
              className="neon-button alt"
              onClick={onUpload}
              disabled={!file || uploading || passphrase.length < 8}
            >
              {uploading ? "UPLOADING..." : "ENCRYPT + UPLOAD"}
            </button>
            <div className="terminal-line">{cid || "CID pending"}</div>
          </div>
        </div>
        <div className="modal-actions">
          <button className="neon-button alt" onClick={onClose}>
            CANCEL
          </button>
          <button
            className="neon-button"
            onClick={onSubmit}
            disabled={!file || !isUploaded || isPending}
          >
            {isPending ? "CREATING..." : "CREATE DEAL"}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalUI, document.body);
}

