import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useBalance } from "wagmi";

function shortAddress(address) {
  if (!address) return "-";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function WalletConnect({ role, onRoleChange }) {
  const { address } = useAccount();
  const { data } = useBalance({ address, query: { enabled: Boolean(address) } });

  return (
    <div className="wallet-bar pixel-border">
      <div className="wallet-meta">
        <div className="brand">ETHEREAL</div>
        <div className="hud-item">{shortAddress(address)}</div>
        <div className="hud-item">{data ? `${Number(data.formatted).toFixed(4)} ${data.symbol}` : "0.0000 ETH"}</div>
      </div>
      <div className="wallet-actions">
        <select className="eth-input" value={role} onChange={(e) => onRoleChange(e.target.value)}>
          <option value="user">USER</option>
          <option value="provider">PROVIDER</option>
        </select>
        <ConnectButton chainStatus="icon" showBalance={false} />
      </div>
    </div>
  );
}
