import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppKit, useAppKitAccount, useDisconnect } from "@reown/appkit/react";

export default function Navbar() {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { disconnect } = useDisconnect();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // const linkStyle = ({ isActive }) =>
  //   `absolute py-1.5 text-[14px] font-bold tracking-wide transition-all duration-300 after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2.5px] after:bg-brand-primary after:transition-transform after:duration-300 ${
  //     isActive
  //       ? "text-brand-primary after:scale-x-100"
  //       : "text-text-muted hover:text-text-primary after:scale-x-0 hover:after:scale-x-100"
  //   }`;

  return (
    <nav className="w-full fixed top-0 left-0 z-30 bg-[#FAF6EC]/95 backdrop-blur-xs border-b-2 border-[#141B4D] font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 h-20 flex items-center justify-between">
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <img
            src="/toknix-logo.jpg"
            alt="TOKNIX"
            className="h-10 sm:h-11 w-auto object-contain rounded-lg border-2 border-[#141B4D] shadow-[2px_2px_0px_#141B4D] bg-white px-1.5 py-0.5"
          />
        </Link>

        {/* DESKTOP MENU */}
        {/* <div className="hidden md:flex items-center gap-10 text-[15px] font-medium">
          <NavLink to="/" className={linkStyle}>
            Swap
          </NavLink>
        </div> */}

        {/* RIGHT ACTIONS */}
        <div
          className="site-navbar-actions flex items-center gap-4 relative"
          ref={dropdownRef}
        >
          {/* THEME TOGGLE BUTTON
          // <button
          //   onClick={toggleTheme}
          //   className="w-11 h-11 rounded-2xl border border-border-subtle hover:border-brand-primary/30 bg-bg-surface text-text-primary flex items-center justify-center hover:bg-bg-card-hover transition-all cursor-pointer relative group"
          //   title={
          //     theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
          //   }
          // >
          //   {theme === "dark" ? (
          //     <span className="text-lg">☀️</span>
          //   ) : (
          //     <span className="text-lg">🌙</span>
          //   )}
          // </button> */}

          {!address ? (
            <button
              onClick={() => { open() }}
              className="font-mono bg-[#FFE066] hover:brightness-105 text-[#141B4D] px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_#141B4D] transition-all cursor-pointer"
            >
              Connect Wallet
            </button>
          ) : (
            <div>
              {/* Connected Button */}
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="font-mono bg-[#FFE066] text-[#141B4D] px-4 py-2 rounded-full text-xs sm:text-sm font-bold border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] flex items-center gap-2 hover:brightness-105 transition-all cursor-pointer"
              >
                <div className="w-2 h-2 rounded-full bg-[#1D4ED8]"></div>
                {`${address?.substring(0, 6)}...${address?.substring(address.length - 4)}`}
                <span className="text-[10px]">▼</span>
              </button>

              {/* Dropdown Menu */}
              {showDropdown && (
                <div className="absolute right-0 top-14 w-52 bg-bg-card border border-border-subtle rounded-xl shadow-2xl py-2 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-border-subtle mb-1 bg-bg-surface">
                    <p className="text-[10px] uppercase text-text-muted mb-1 font-semibold">
                      Connected to
                    </p>
                    <p className="text-xs text-text-primary font-mono truncate">
                      {address}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(address);
                      setShowDropdown(false);
                      alert("Address Copied!");
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-text-secondary hover:bg-bg-surface hover:text-text-primary transition-colors cursor-pointer"
                  >
                    📄 Copy Address
                  </button>
                  <button
                    onClick={() => disconnect()}
                    className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    🚪 Disconnect Wallet
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        </div>
    </nav>
  );
}
