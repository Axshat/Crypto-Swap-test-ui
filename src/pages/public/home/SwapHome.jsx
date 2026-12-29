import React from "react";
import SwapWidget from "../../../components/swap/SwapWidget";

const SwapHome = () => {
  return (
    <main className="min-h-screen bg-[#FAF6EC] lg:bg-[url('/desktop-bg.jpg')] lg:bg-cover lg:bg-center lg:bg-no-repeat text-[#141B4D] pt-24 pb-12 px-4 sm:px-6 md:px-8 font-sans flex items-center">
      <div className="w-full max-w-5xl mx-auto" id="swap-widget">
        <SwapWidget />
      </div>
    </main>
  );
};

export default SwapHome;


