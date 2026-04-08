import { useMemo, useState } from "react";
import { useCreateDeal } from "../hooks/useStorageMarket";
import { uploadToIPFS } from "../utils/ipfs";

export default function NewDealModal({ open, onClose }) {
  const [file, setFile] = useState(null);
  const [durationSeconds, setDurationSeconds] = useState(3600);
  const [priceEth, setPriceEth] = useState(0.01);
  const [cid, setCid] = useState("");
  const [uploading, setUploading] = useState(false);

  const { createDeal, isPending } = useCreateDeal();

  const estimatedUsd = useMemo(() => (Number(priceEth) * 3000).toFixed(2), [priceEth]);

  if (!open) return null;

  const onUpload = async () => {
    if (!file) return;
    try {
      setUploading(true);
      setCid("Uploading to Pinata...");
      const ipfsCid = await uploadToIPFS(file);
      setCid(ipfsCid);
    } catch (err) {
      setCid(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = () => {
    createDeal({ file, durationSeconds, priceEth });
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal pixel-border elevated">
        <h3>New Storage Deal</h3>
        <div className="form-grid">
          <label>File</label>
          <input type="file" className="eth-input" onChange={(e) => setFile(e.target.files?.[0] || null)} />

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

          <label>Est. USD</label>
          <div className="terminal-line">${estimatedUsd}</div>

          <label>IPFS</label>
          <div className="row-gap">
            <button className="neon-button alt" onClick={onUpload} disabled={!file || uploading}>
              {uploading ? "UPLOADING..." : "UPLOAD TO IPFS"}
            </button>
            <div className="terminal-line">{cid || "CID pending"}</div>
          </div>
        </div>
        <div className="modal-actions">
          <button className="neon-button alt" onClick={onClose}>
            CANCEL
          </button>
          <button className="neon-button" onClick={onSubmit} disabled={!file || isPending}>
            {isPending ? "CREATING..." : "CREATE DEAL"}
          </button>
        </div>
      </div>
    </div>
  );
}
