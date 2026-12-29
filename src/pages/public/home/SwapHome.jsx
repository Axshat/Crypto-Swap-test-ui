import React from "react";
import { useWallet } from "../../../context/WalletContext";
import SwapWidget from "../../../components/swap/SwapWidget";

const SwapHome = () => {
  const { theme } = useWallet();
  const isDark = theme === "dark";

  return (
    <div className="absolute w-full overflow-hidden transition-colors duration-300 flex flex-col items-center justify-center bg-background-primary px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 md:pt-28 pb-8 sm:pb-12">
      {/* Hero Heading */}
      <div className="text-center mb-6 sm:mb-8 md:mb-10 w-full max-w-lg md:max-w-3xl lg:max-w-4xl px-2">
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] font-black tracking-tight text-text-primary leading-[1.1]">
          Swap Anytime, <br className="md:hidden" />
          <span className="text-brand-primary">Anywhere.</span>
        </h1>
      </div>

      {/* Swap Widget */}
      <div className="w-full flex justify-center">
        <SwapWidget />
      </div>
    </div>
  );
};

export default SwapHome;


