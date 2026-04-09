import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { formatEther } from "viem";
import { useDeal, useAcceptDeal, useSubmitProof, useCancelDeal, useReportFailure } from "../hooks/useStorageMarket";

const STATUS = ["OPEN", "ACTIVE", "DONE", "FAILED", "CANCELLED"];

function getField(deal, key, index, fallback) {
  if (!deal) return fallback;
  if (deal[key] !== undefined && deal[key] !== null) return deal[key];
  if (deal[index] !== undefined && deal[index] !== null) return deal[index];
  return fallback;
}

function getDealView(deal) {
  return {
    status: Number(getField(deal, "status", 8, 0)),
    fileSizeBytes: Number(getField(deal, "fileSizeBytes", 4, 0)),
    durationSeconds: Number(getField(deal, "durationSeconds", 5, 0)),
    startTime: Number(getField(deal, "startTime", 6, 0)),
    priceTotal: getField(deal, "priceTotal", 7, 0n)
  };
}

function progressPct(view) {
  if (!view || view.status !== 1) return 0;
  const elapsed = Math.max(0, Math.floor(Date.now() / 1000) - Number(view.startTime || 0));
  const total = Number(view.durationSeconds || 1);
  return Math.min(100, Math.round((elapsed / total) * 100));
}

export default function DealCard({ dealId, role }) {
  const { data: deal } = useDeal(dealId);
  const { acceptDeal, isPending: accepting } = useAcceptDeal();
  const { submitProof, isPending: proving } = useSubmitProof();
  const { cancelDeal, isPending: cancelling } = useCancelDeal();
  const { reportFailure, isPending: reporting } = useReportFailure();
  const [proofHash, setProofHash] = useState("");

  const view = useMemo(() => getDealView(deal), [deal]);
  const pct = useMemo(() => progressPct(view), [view]);

  if (!deal) return null;

  const status = view.status;
  const fileSizeMB = (view.fileSizeBytes / (1024 * 1024)).toFixed(2);
  const durationHours = (view.durationSeconds / 3600).toFixed(2);
  const safePrice = typeof view.priceTotal === "bigint" ? view.priceTotal : 0n;

  return (
    <motion.article
      className="deal-card pixel-border elevated"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -5, rotateX: 4, rotateY: -4 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div className="deal-head">
        <h4>DEAL #{dealId}</h4>
        <span className={`status-pill s-${status}`}>● {STATUS[status]}</span>
      </div>
      <div className="deal-stat">{fileSizeMB} MB</div>
      <div className="deal-stat">{durationHours} HOURS</div>
      <div className="deal-stat">{Number(formatEther(safePrice)).toFixed(4)} ETH</div>

      <div className="progress-wrap">
        <div className="progress-bar" style={{ width: `${pct}%` }} />
      </div>

      {role === "provider" && status === 0 && (
        <button className="neon-button" onClick={() => acceptDeal(dealId)} disabled={accepting}>
          {accepting ? "ACCEPTING..." : "ACCEPT DEAL"}
        </button>
      )}

      {role === "provider" && status === 1 && (
        <>
          <input
            className="eth-input"
            placeholder="0x... file hash"
            value={proofHash}
            onChange={(e) => setProofHash(e.target.value)}
          />
          <button className="neon-button" onClick={() => submitProof(dealId, proofHash)} disabled={proving || !proofHash}>
            {proving ? "SUBMITTING..." : "SUBMIT PROOF"}
          </button>
        </>
      )}

      {role === "user" && status === 0 && (
        <button className="neon-button alt" onClick={() => cancelDeal(dealId)} disabled={cancelling}>
          {cancelling ? "CANCELLING..." : "CANCEL"}
        </button>
      )}

      {role === "user" && status === 1 && (
        <button className="neon-button alt" onClick={() => reportFailure(dealId)} disabled={reporting}>
          {reporting ? "REPORTING..." : "REPORT FAILURE"}
        </button>
      )}
    </motion.article>
  );
}
