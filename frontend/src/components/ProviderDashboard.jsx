import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useOpenDeals, useManagedProviderDeals } from "../hooks/useDealManager";
import { useRegisterProvider, useMyProviderInfo } from "../hooks/useProviderRegistry";
import DealCard from "./DealCard";

export default function ProviderDashboard() {
  const [pricePerBytePerSec, setPricePerBytePerSec] = useState(1000);
  const [availableGB, setAvailableGB] = useState(10);
  const [stakeEth, setStakeEth] = useState(0.05);

  const { register, isPending } = useRegisterProvider();
  const { data: providerInfo } = useMyProviderInfo();
  const { data: openDeals } = useOpenDeals();
  const { data: myDeals } = useManagedProviderDeals();

  const isActive = Boolean(providerInfo?.active);
  const activeDeals = useMemo(() => (myDeals || []).map((d) => Number(d)), [myDeals]);
  const open = useMemo(() => (openDeals || []).map((d) => Number(d)), [openDeals]);

  return (
    <motion.section
      className="dashboard-shell"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <div className="panel-head">
        <h2>PROVIDER PORTAL</h2>
      </div>

      {!isActive && (
        <div className="provider-setup pixel-border">
          <h3>Register As Provider</h3>
          <div className="setup-grid">
            <input
              className="eth-input"
              type="number"
              value={pricePerBytePerSec}
              onChange={(e) => setPricePerBytePerSec(Number(e.target.value))}
              placeholder="price per byte/sec (wei)"
            />
            <input
              className="eth-input"
              type="number"
              value={availableGB}
              onChange={(e) => setAvailableGB(Number(e.target.value))}
              placeholder="available GB"
            />
            <input
              className="eth-input"
              type="number"
              step="0.01"
              value={stakeEth}
              onChange={(e) => setStakeEth(Number(e.target.value))}
              placeholder="stake ETH"
            />
          </div>
          <button
            className="neon-button"
            disabled={isPending}
            onClick={() => register({ pricePerBytePerSec, availableGB, stakeEth })}
          >
            {isPending ? "REGISTERING..." : "REGISTER PROVIDER"}
          </button>
        </div>
      )}

      {isActive && (
        <div className="terminal-line">
          Provider active. Reputation: {String(providerInfo?.reputation ?? 0)} | Stake: {String(providerInfo?.stakeAmount ?? 0)} wei
        </div>
      )}

      <h3 className="sub-head">OPEN DEALS</h3>
      <div className="deals-grid">
        {open.length === 0 ? <p className="terminal-line">No open deals.</p> : null}
        {open.map((id) => (
          <DealCard key={`open-${id}`} dealId={id} role="provider" />
        ))}
      </div>

      <h3 className="sub-head">MY DEALS</h3>
      <div className="deals-grid">
        {activeDeals.length === 0 ? <p className="terminal-line">No accepted deals yet.</p> : null}
        {activeDeals.map((id) => (
          <DealCard key={`mine-${id}`} dealId={id} role="provider" />
        ))}
      </div>
    </motion.section>
  );
}
