import React from "react";
import SwapWidget from "../../../components/swap/SwapWidget";

const SwapHome = () => {
  return (
    <main className="swap-home">
      <div className="swap-hero-layout">
        <section className="swap-workbench-banner" aria-labelledby="swap-hero-title">
          <div className="swap-workbench-art">
            <picture>
              <source media="(max-width: 767px)" srcSet="/brand/1.hero-card.jpg" />
              <img src="/brand/hero-card.jpg" alt="Toknix Token Press" />
            </picture>
          </div>
          <div className="swap-workbench-content">
            <div className="swap-workbench-top">
              <div className="swap-eyebrow">
                <span className="swap-status-dot" />
                Workbench Mode
              </div>
              <span className="swap-workbench-meta">1 USDT = 1.0 ToknixSWP</span>
            </div>
            <h1 id="swap-hero-title">
              Side-by-Side <span>Token Press</span>
            </h1>
            <p className="swap-hero-subtitle">
              Compare input and settlement side by side on a wide desk with instant on-chain execution.
            </p>
          </div>
        </section>
        <div className="swap-widget-position" id="swap-widget">
          <SwapWidget />
        </div>
      </div>
    </main>
  );
};

export default SwapHome;


