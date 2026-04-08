export default function GlitchText({ children, className = "" }) {
  return <span className={`glitch ${className}`}>{children}</span>;
}
