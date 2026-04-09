import React from "react";

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : "Unknown render error"
    };
  }

  componentDidCatch(error, info) {
    // Keep useful diagnostics in console without crashing the full app.
    // eslint-disable-next-line no-console
    console.error("AppErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="terminal pixel-border elevated">
          <h3>UI Error Detected</h3>
          <p>{this.state.message}</p>
          <p>Try hard refresh and reconnect wallet.</p>
        </section>
      );
    }

    return this.props.children;
  }
}
