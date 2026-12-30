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
    <nav className="site-navbar w-full fixed top-0 left-0 z-30">
      <div className="site-navbar-inner max-w-7xl mx-auto px-4 sm:px-6 md:px-8 h-20 flex items-center justify-between">
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2.5 group">
          {/* <span className="brand-logo-frame group-hover:scale-105 transition-transform duration-300"> */}
            <img className="brand-logo h-15 w-15" src="/brand/toknix-logo.jpg" alt="TOKNIX" />
          {/* </span> */}
          <span className="brand-wordmark brand-wordmark-desktop">Toknix</span>
          <span className="brand-wordmark brand-wordmark-mobile">KRYVEX</span>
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
              className="connect-wallet-btn relative overflow-hidden bg-brand-primary hover:bg-brand-primary-hover text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-[0_0_20px_var(--color-brand-primary)] opacity-90 hover:opacity-100 transition-all duration-300 hover:scale-105 cursor-pointer"
            >
              <span className="absolute inset-0 bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.25),transparent)] translate-x-[-120%] hover:translate-x-[120%] transition-transform duration-1000" />
              <span className="relative z-10">Connect Wallet</span>
            </button>
          ) : (
            <div>
              {/* Connected Button */}
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="wallet-address-btn relative overflow-hidden bg-bg-surface border border-border-subtle text-text-primary px-5 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2 hover:bg-bg-card-hover transition-colors cursor-pointer"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                {`${address?.substring(0, 6)}...${address?.substring(address.length - 4)}`}
                <span className="text-xs text-text-muted">▼</span>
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
