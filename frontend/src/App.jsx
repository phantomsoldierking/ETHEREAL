import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useAccount } from "wagmi";
import Layout from "./components/Layout";
import GlitchText from "./components/CyberpunkUI/GlitchText";
import WalletConnect from "./components/WalletConnect";
import UserDashboard from "./components/UserDashboard";
import ProviderDashboard from "./components/ProviderDashboard";
import AppErrorBoundary from "./components/AppErrorBoundary";

const REVEAL = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0 }
};

const FEATURES = [
  {
    title: "Escrow Guarantees",
    body: "Funds are locked on-chain and released only after the full storage period and proof submission."
  },
  {
    title: "Proof-Based Payout",
    body: "Providers must submit matching file hash proofs after deal maturity to claim ETH payouts."
  },
  {
    title: "Slashing Defense",
    body: "Missed delivery can be reported by users after grace period, triggering stake slashing and refund logic."
  }
];

const TIMELINE = [
  "Create deal with file hash and escrowed ETH",
  "Provider accepts and stores file off-chain",
  "Duration expires and proof is submitted",
  "Contract settles payment and updates reputation"
];

function Reveal({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      className={className}
      variants={REVEAL}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const [role, setRole] = useState("user");
  const { isConnected } = useAccount();

  const terminalMessages = useMemo(
    () => [
      "> network link established",
      "> escrow protocol armed",
      "> providers standing by",
      "> ready for storage deals"
    ],
    []
  );

  return (
    <Layout>
      <WalletConnect role={role} onRoleChange={setRole} />

      <section className="landing-hero panel-3d pixel-border">
        <div className="hero-copy">
          <Reveal>
            <p className="hero-eyebrow">ETHEREAL PROTOCOL</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1>
              <GlitchText>STORE IN THE VOID.</GlitchText>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="hero-subtitle">
              Decentralized storage deals secured by Ethereum escrow, provider staking, and proof-based settlement.
            </p>
          </Reveal>
          <Reveal delay={0.15} className="hero-actions">
            <a href="#portal" className="neon-button large">
              ENTER PORTAL
            </a>
            <span className="hero-hint">Scroll for architecture and lifecycle</span>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="hero-orb-wrap">
          <div className="hero-orb">
            <div className="orb-core" />
            <div className="orb-ring ring-1" />
            <div className="orb-ring ring-2" />
            <div className="orb-ring ring-3" />
          </div>
        </Reveal>
      </section>

      <section className="kpi-grid">
        {["Trustless Escrow", "Proof Finality", "Stake Security", "Multi-Role Marketplace"].map((item, idx) => (
          <Reveal key={item} delay={idx * 0.06} className="kpi-card pixel-border elevated">
            <h3>{item}</h3>
            <p>Protocol-grade guarantees for decentralized storage commerce.</p>
          </Reveal>
        ))}
      </section>

      <section className="feature-grid">
        {FEATURES.map((feature, idx) => (
          <Reveal key={feature.title} delay={idx * 0.08} className="feature-card panel-3d pixel-border elevated">
            <h3>{feature.title}</h3>
            <p>{feature.body}</p>
          </Reveal>
        ))}
      </section>

      <section className="timeline pixel-border elevated">
        <Reveal>
          <h2>Deal Lifecycle</h2>
        </Reveal>
        <div className="timeline-steps">
          {TIMELINE.map((step, idx) => (
            <Reveal key={step} delay={idx * 0.08} className="timeline-step">
              <span>{String(idx + 1).padStart(2, "0")}</span>
              <p>{step}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <AppErrorBoundary>
        <section id="portal" className="portal-zone pixel-border elevated">
          <div className="panel-head">
            <h2>Protocol Portal</h2>
          </div>

          {!isConnected ? (
            <div className="terminal">
              <p>Connect your wallet to enter the user/provider dashboards.</p>
            </div>
          ) : role === "user" ? (
            <UserDashboard />
          ) : (
            <ProviderDashboard />
          )}
        </section>
      </AppErrorBoundary>

      <section className="terminal pixel-border elevated">
        <h3>TX LOG</h3>
        {terminalMessages.map((msg, idx) => (
          <p key={msg} style={{ animationDelay: `${idx * 0.12}s` }}>
            {msg}
          </p>
        ))}
      </section>
    </Layout>
  );
}
