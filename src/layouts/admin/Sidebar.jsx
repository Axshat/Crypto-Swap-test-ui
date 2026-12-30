import React from "react";

const Sidebar = ({
  theme,
  activeTab,
  setActiveTab,
  disconnect,
  setAdminLoginUsingWallet,
}) => {
  const isDark = theme === "dark";

  const navItems = [
    {
      id: "tokens",
      label: "Token Config",
      description: "Rescue & ownership",
      icon: (
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2 4 6v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V6l-8-4Z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      ),
    },
    {
      id: "transactions",
      label: "Swap Config",
      description: "Rates, fees & logs",
      icon: (
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 16V4m0 0-3 3m3-3 3 3" />
          <path d="M17 8v12m0 0 3-3m-3 3-3-3" />
        </svg>
      ),
    },
  ];

  return (
    <aside
      aria-label="Admin navigation"
      className={`hidden lg:flex flex-col w-72 border-r backdrop-blur-xl relative z-20 shrink-0 h-screen sticky top-0 px-5 pt-24 pb-6 justify-between transition-colors duration-300 ${
        isDark
          ? "bg-[#060B16]/95 border-slate-800/80 shadow-[inset_-1px_0_0_rgba(56,189,248,0.06)]"
          : "bg-white/95 border-slate-200 shadow-sm"
      }`}
    >
      <div className="space-y-8">
        {/* Console Brand */}
        <div
          className={`flex items-center gap-3 px-2 pb-6 border-b ${
            isDark ? "border-slate-800/80" : "border-slate-200"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#00D4FF] via-[#1E88FF] to-[#0055CC] text-[#031525] shadow-[0_0_22px_rgba(0,212,255,0.28)]">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 .99-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51.99H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
          </div>
          <div className="min-w-0">
            <h3
              className={`truncate font-black text-sm tracking-tight uppercase transition-colors ${
                isDark ? "text-slate-50" : "text-slate-900"
              }`}
            >
              DeFi Control
            </h3>
            <p
              className={`text-[10px] uppercase tracking-[0.22em] font-semibold ${
                isDark ? "text-sky-400/90" : "text-sky-700"
              }`}
            >
              Admin Console
            </p>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="space-y-2">
          <p
            className={`px-3 text-[10px] font-bold uppercase tracking-[0.2em] ${
              isDark ? "text-slate-500" : "text-slate-400"
            }`}
          >
            Management
          </p>

          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                    isActive
                      ? "bg-gradient-to-r from-[#00D4FF]/15 via-[#1E88FF]/12 to-transparent border border-sky-400/40 text-sky-300 shadow-[0_6px_20px_rgba(0,212,255,0.12)]"
                      : isDark
                        ? "border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                        : "border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  } ${
                    isActive && !isDark
                      ? "!bg-sky-50 !border-sky-300 !text-sky-800 !shadow-sm"
                      : ""
                  }`}
                >
                  {isActive && (
                    <span
                      className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-gradient-to-b from-[#67e8f9] to-[#1E88FF]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isActive
                        ? isDark
                          ? "bg-sky-400/20 text-sky-300"
                          : "bg-sky-100 text-sky-700"
                        : isDark
                          ? "bg-slate-900 text-slate-400 group-hover:text-slate-200"
                          : "bg-slate-100 text-slate-500 group-hover:text-slate-800"
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold uppercase tracking-wider truncate">
                      {item.label}
                    </span>
                    <span
                      className={`block text-[10px] font-medium truncate ${
                        isActive
                          ? isDark
                            ? "text-sky-200/75"
                            : "text-sky-700/80"
                          : isDark
                            ? "text-slate-500"
                            : "text-slate-400"
                      }`}
                    >
                      {item.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Session Actions */}
        <div
          className={`pt-6 border-t space-y-2 ${
            isDark ? "border-slate-800/80" : "border-slate-200"
          }`}
        >
          <p
            className={`px-3 text-[10px] font-bold uppercase tracking-[0.2em] ${
              isDark ? "text-slate-500" : "text-slate-400"
            }`}
          >
            Session
          </p>
          <button
            type="button"
            onClick={() => {
              disconnect();
              setAdminLoginUsingWallet(false);
            }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/70 ${
              isDark
                ? "border-rose-500/20 bg-rose-500/5 text-rose-300 hover:bg-rose-500/15 hover:border-rose-500/40"
                : "border-rose-200 bg-rose-50/70 text-rose-600 hover:bg-rose-100 hover:border-rose-300"
            }`}
          >
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Logout Secure</span>
          </button>
        </div>
      </div>

      {/* System Status Card */}
      <div
        className={`p-4 border rounded-2xl space-y-2 transition-colors ${
          isDark
            ? "bg-[#0B1220]/90 border-slate-800/90"
            : "bg-slate-50 border-slate-200"
        }`}
      >
        <div
          className={`flex items-center justify-between text-[11px] font-bold ${
            isDark ? "text-slate-200" : "text-slate-800"
          }`}
        >
          <span className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Systems Active
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
              isDark
                ? "bg-sky-500/15 text-sky-300 border border-sky-400/25"
                : "bg-sky-100 text-sky-700 border border-sky-200"
            }`}
          >
            TLS
          </span>
        </div>
        <p
          className={`text-[10px] font-mono ${
            isDark ? "text-slate-500" : "text-slate-500"
          }`}
        >
          v1.1.2 // Secure TLS
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
