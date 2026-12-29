import React from "react";
import SwapWidget from "../../../components/swap/SwapWidget";

const SwapHome = () => {
  return (
    <main className="swap-home">
      <div className="swap-hero-layout">
        <section className="swap-hero-copy" aria-labelledby="swap-hero-title">
          <div className="swap-eyebrow">
            <span className="swap-status-dot" />
            Liquid swap protocol
          </div>
          <h1 id="swap-hero-title">
            <span>Liquid</span> Swap
          </h1>
          <p className="swap-hero-subtitle">
            Instant. Decentralized. Low slippage.
          </p>
          <a className="swap-primary-link" href="#swap-widget">
            Start swapping
          </a>
          <p className="swap-hero-details">
            Secure wallet connection <span>•</span> On-chain execution{" "}
            <span>•</span> Fast settlement
          </p>
        </section>
        <div className="swap-widget-position" id="swap-widget">
          <SwapWidget />
        </div>
      </div>
    </main>
  );
};

export default SwapHome;


