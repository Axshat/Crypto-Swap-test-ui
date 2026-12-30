import React from "react";

const Sidebar = ({
  theme,
  activeTab,
  setActiveTab,
  disconnect,
  setAdminLoginUsingWallet,
}) => {
  return (
    <div className="hidden lg:flex flex-col w-72 border-r-2 border-[#141B4D] bg-[#FAF6EC] text-[#141B4D] font-sans relative z-20 flex-shrink-0 h-screen sticky top-0 p-6 pt-24 justify-between transition-colors duration-300">
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFE066] border-2 border-[#141B4D] shadow-[2px_2px_0px_#141B4D] flex items-center justify-center text-lg text-[#141B4D]">
            ⚙️
          </div>
          <div>
            <h3 className="font-black text-sm tracking-tight uppercase text-[#141B4D]">
              DeFi Control
            </h3>
            <p className="text-[9px] font-mono uppercase tracking-[0.2em] font-bold text-[#141B4D]/70">
              Admin Console
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            onClick={() => setActiveTab("tokens")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[11px] font-mono font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer border-2 ${
              activeTab === "tokens"
                ? "bg-[#FFE066] text-[#141B4D] border-[#141B4D] shadow-[3px_3px_0px_#141B4D]"
                : "border-transparent text-[#141B4D]/80 hover:bg-[#FFE066]/40 hover:border-[#141B4D] hover:text-[#141B4D]"
            }`}
          >
            <span>🪙</span> Token Config
          </button>

          <button
            onClick={() => setActiveTab("transactions")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[11px] font-mono font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer border-2 ${
              activeTab === "transactions"
                ? "bg-[#FFE066] text-[#141B4D] border-[#141B4D] shadow-[3px_3px_0px_#141B4D]"
                : "border-transparent text-[#141B4D]/80 hover:bg-[#FFE066]/40 hover:border-[#141B4D] hover:text-[#141B4D]"
            }`}
          >
            <span>📊</span> Swap Config
          </button>

          <button
            onClick={() => {
              disconnect();
              setAdminLoginUsingWallet(false);
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[11px] font-mono font-bold uppercase tracking-wider text-[#B91C1C] bg-white border-2 border-[#141B4D] shadow-[2px_2px_0px_#141B4D] hover:bg-[#FEE2E2] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#141B4D] transition-all cursor-pointer text-left"
          >
            <span>🚪</span> Logout Secure
          </button>
        </div>
      </div>

      <div className="p-4 bg-white border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] rounded-2xl space-y-1.5">
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#141B4D]">
          <span className="w-2 h-2 rounded-full bg-[#1D4ED8] animate-pulse" />
          <span>Systems Active</span>
        </div>
        <p className="text-[9px] font-mono text-[#141B4D]/70">
          v1.1.2 // Secure TLS
        </p>
      </div>
    </div>
  );
};

export default Sidebar;