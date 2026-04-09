import { useState } from "react";
import { motion } from "framer-motion";
import { useUserDeals } from "../hooks/useStorageMarket";
import NewDealModal from "./NewDealModal";
import DealCard from "./DealCard";
import UploadedFilesVault from "./UploadedFilesVault";

export default function UserDashboard() {
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useUserDeals();
  const deals = (data || []).map((d) => Number(d));

  return (
    <motion.section
      className="dashboard-shell"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <div className="panel-head">
        <h2>USER PORTAL</h2>
        <button className="neon-button" onClick={() => setOpen(true)}>
          + NEW DEAL
        </button>
      </div>

      {isLoading && <p className="terminal-line">Loading deals...</p>}

      <div className="deals-grid">
        {deals.length === 0 ? <p className="terminal-line">No deals yet.</p> : null}
        {deals.map((id) => (
          <DealCard key={id} dealId={id} role="user" />
        ))}
      </div>

      <UploadedFilesVault />
      <NewDealModal open={open} onClose={() => setOpen(false)} />
    </motion.section>
  );
}
