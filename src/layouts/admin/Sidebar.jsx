import React from "react";

const Sidebar = ({
  theme,
  activeTab,
  setActiveTab,
  disconnect,
  setAdminLoginUsingWallet,
}) => {
  return (
    <div
      className={`hidden lg:flex flex-col w-72 border-r backdrop-blur-xl relative z-20 flex-shrink-0 h-screen sticky top-0 p-6 pt-24 justify-between transition-colors duration-300 ${
        theme === "dark"
          ? "bg-gradient-to-b from-[#2A1D06] via-[#120B02] to-[#050401] border-r-[#7C5A14]/70 shadow-[inset_0_0_30px_rgba(200,149,46,0.08)]"
          : "bg-gradient-to-b from-[#f8e8b6] via-[#f2d58a] to-[#e7c86d] border-r-[#8C6212]/40"
      }`}
    >
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFE596] via-[#C8952E] to-[#8C6212] flex items-center justify-center text-lg shadow-[0_0_20px_rgba(200,149,46,0.35)] text-black">
            ⚙️
          </div>
          <div>
            <h3
              className={`font-black text-sm tracking-tight uppercase transition-colors ${
                theme === "dark" ? "text-[#FFF2CE]" : "text-[#2A1D06]"
              }`}
            >
              DeFi Control
            </h3>
            <p
              className={`text-[8px] uppercase tracking-[0.25em] font-bold ${
                theme === "dark" ? "text-[#D4B36A]" : "text-[#5c4216]"
              }`}
            >
              Admin Console
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => setActiveTab("tokens")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer ${
              activeTab === "tokens"
                ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-[0_4px_16px_rgba(200,149,46,0.4)] font-bold"
                : theme === "dark"
                  ? "text-[#D4B36A] hover:bg-[#C8952E]/10 hover:text-[#FFE596]"
                  : "text-[#4c340f] hover:bg-[#fff5d8] hover:text-[#2A1D06]"
            }`}
          >
            <span>🪙</span> Token Config
          </button>

          <button
            onClick={() => setActiveTab("transactions")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer ${
              activeTab === "transactions"
                ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-[0_4px_16px_rgba(200,149,46,0.4)] font-bold"
                : theme === "dark"
                  ? "text-[#D4B36A] hover:bg-[#C8952E]/10 hover:text-[#FFE596]"
                  : "text-[#4c340f] hover:bg-[#fff5d8] hover:text-[#2A1D06]"
            }`}
          >
            <span>📊</span> Swap Config
          </button>

          <button
            onClick={() => {
              disconnect();
              setAdminLoginUsingWallet(false);
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[11px] font-black uppercase tracking-wider text-[#ff9a9a] hover:bg-[#ff9a9a]/10 hover:text-[#ffd4d4] transition-all cursor-pointer text-left font-bold border border-[#ff9a9a]/20"
          >
            <span>🚪</span> Logout Secure
          </button>
        </div>
      </div>

      <div
        className={`p-4 border rounded-2xl space-y-2 transition-colors ${
          theme === "dark"
            ? "bg-[#050401]/80 border-[#7C5A14]/40"
            : "bg-[#fff9ee] border-[#8C6212]/25"
        }`}
      >
        <div
          className={`flex items-center gap-2 text-[10px] font-bold ${
            theme === "dark" ? "text-[#FFE596]" : "text-[#5f4310]"
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#C8952E] animate-pulse" />
          <span>Systems Active</span>
        </div>
        <p
          className={`text-[8px] font-mono ${
            theme === "dark" ? "text-[#D4B36A]" : "text-[#6d4815]"
          }`}
        >
          v1.1.2 // Secure TLS
        </p>
      </div>
    </div>
  );
};

export default Sidebar;