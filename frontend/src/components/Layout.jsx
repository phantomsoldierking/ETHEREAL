import HexGrid from "./CyberpunkUI/HexGrid";
import ScanLine from "./CyberpunkUI/ScanLine";

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <HexGrid />
      <ScanLine />
      <div className="aurora a1" aria-hidden="true" />
      <div className="aurora a2" aria-hidden="true" />
      <div className="aurora a3" aria-hidden="true" />
      <main className="app-content">{children}</main>
    </div>
  );
}
