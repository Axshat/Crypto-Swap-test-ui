import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ show: false, message: "" });

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;

    setStatus({ show: true, message: "Secure intelligence uplink established! 🌐" });
    setEmail("");
    setTimeout(() => setStatus({ show: false, message: "" }), 4000);
  };

  return (
    <footer className="relative bg-bg-surface border-t border-border-default/50 pt-16 pb-8 px-4 md:px-8 font-sans overflow-hidden antialiased w-full text-text-secondary">
      
      {/* Background Neon Aura Bloom Flares */}
      <div className="absolute bottom-[-10%] left-[5%] w-[400px] h-[400px] rounded-full bg-brand-primary/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-5%] right-[5%] w-[500px] h-[500px] rounded-full bg-brand-subtle/5 blur-[150px] pointer-events-none"></div>

      <div className="max-w-[1600px] mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-12 pb-12 border-b border-border-default/50">
        
        {/* LEFT BRAND PANEL MODULE */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className=" rounded-full "><img className="w-20" src="/brand/toknix-logo.jpg" alt="TOKNIX logo" /></span>
            <h3 className="text-xl md:text-2xl font-black tracking-widest bg-gradient-to-r from-brand-primary via-brand-muted to-brand-subtle bg-clip-text text-transparent uppercase font-mono">
              Bitfly Network
            </h3>
          </div>
          <p className="text-text-muted text-xs md:text-sm font-medium leading-relaxed max-w-sm">
            Next-generation digital asset intelligence platform providing comprehensive blockchain data, network metrics, and on-chain analytics.
          </p>
          
          {/* Operational Status Badge */}
          <div className="flex items-center gap-2 mt-2 bg-emerald-950/20 border border-emerald-950/60 w-fit px-3 py-1.5 rounded-xl backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] font-bold font-mono text-emerald-400 tracking-wider uppercase">DATA FEEDS OPERATIONAL</span>
          </div>
        </div>

        {/* CENTER DIRECTORY SYSTEM LINKS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:col-span-3 w-full">
          
          {/* Column 1: Core Protocols */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-black font-mono text-text-muted uppercase tracking-widest">Ecosystem Analytics</span>
            <ul className="flex flex-col gap-2.5 text-xs font-medium font-mono">
              {["Market Analytics", "Network Activity", "Asset Watchlist", "Metric Indicators"].map((item) => (
                <li key={item}>
                  <a href={`/${item.toLowerCase().replace(/ /g, "-")}`} className="hover:text-text-brand transition-colors duration-200 block text-text-muted hover:translate-x-1 transition-transform">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Ecosystem Analytics */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-black font-mono text-text-muted uppercase tracking-widest">Ecosystem</span>
            <ul className="flex flex-col gap-2.5 text-xs font-medium font-mono">
              {["Ecosystem Directory", "Utility Framework", "Network Node Data", "Asset Distributions"].map((item) => (
                <li key={item}>
                  <a href={`/${item.toLowerCase().replace(/ /g, "-")}`} className="hover:text-text-brand transition-colors duration-200 block text-text-muted hover:translate-x-1 transition-transform">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Secure Intelligence Subscription */}
          <div className="flex flex-col gap-3 col-span-2 sm:col-span-1">
            <span className="text-[10px] font-black font-mono text-text-muted uppercase tracking-widest">Uplink Telegram Feed</span>
            
            <form onSubmit={handleSubscribe} className="relative mt-1 group">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="SECURE EMAIL"
                className="w-full bg-bg-base/60 border border-border-default focus:border-brand-primary/50 px-3.5 py-2.5 rounded-xl text-xs font-bold font-mono tracking-wide text-text-primary focus:outline-none transition-all placeholder-text-muted/50"
              />
              <button 
                type="submit"
                className="absolute right-2 top-2 px-2.5 py-1 rounded-lg bg-gradient-to-r from-brand-primary to-brand-subtle text-bg-base font-black text-[10px] font-mono tracking-widest uppercase hover:opacity-90 transition-opacity"
              >
                Sync
              </button>
            </form>

            {/* Notification inline micro response */}
            <AnimatePresence>
              {status.show && (
                <motion.p 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[9px] font-bold font-mono text-brand-primary tracking-wide uppercase mt-1 leading-normal"
                >
                  {status.message}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>

      {/* DISCLAIMER BLOCK */}
      {/* <div className="max-w-[1600px] mx-auto mt-12 pt-8 border-t border-border-default/30"> */}
        <p className="text-[10px] text-text-muted/65 leading-relaxed font-sans text-left">
          Disclaimer: All information, data, metrics, analysis, and research provided on the Bitfly Network platform are for educational and general informational purposes only. Nothing contained on this site constitutes a solicitation, recommendation, endorsement, or offer to buy, sell, or trade any digital asset, security, or financial instrument. Bitfly Network does not provide investment, legal, tax, financial, or trading advice.
        </p>
      {/* </div> */}

      {/* LOWER BASEFOOT COPYRIGHT COMPLIANCE MATRIX */}
      <div className="max-w-[1600px] mx-auto mt-8 flex flex-col sm:flex-row justify-between items-center text-[10px] text-text-muted/80 font-mono tracking-wider gap-4 px-1">
        
        <div className="flex items-center gap-2">
          <span>&copy; {new Date().getFullYear()} BITFLY </span>
          <span className="text-border-default">|</span>
          <span>ALL RIGHTS RESERVED</span>
        </div>

        <div className="flex items-center gap-5 text-text-muted">
          <a href="/terms" className="hover:text-text-brand transition-colors">PROTCOL TERMS</a>
          <a href="/privacy" className="hover:text-text-brand transition-colors">SECURITY COMPLIANCE</a>
          <span className="text-text-brand/50 font-black text-[9px] bg-bg-base px-2 py-0.5 rounded border border-border-default">SYSTEM V4.1.2</span>
        </div>

      </div>

    </footer>
  );
}

// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";

// export default function Footer() {
//   const [email, setEmail] = useState("");
//   const [status, setStatus] = useState({ show: false, message: "" });

//   const handleSubscribe = (e) => {
//     e.preventDefault();
//     if (!email) return;

//     setStatus({ show: true, message: "Secure intelligence uplink established! 🌐" });
//     setEmail("");
//     setTimeout(() => setStatus({ show: false, message: "" }), 4000);
//   };

//   return (
//     <footer className="relative bg-[#02040a] border-t border-slate-900 pt-16 pb-8 px-4 md:px-8 font-sans overflow-hidden antialiased w-full text-slate-300">
      
//       {/* Background Neon Aura Bloom Flares */}
//       <div className="absolute bottom-[-10%] left-[5%] w-[400px] h-[400px] rounded-full bg-blue-600/5 blur-[120px] pointer-events-none"></div>
//       <div className="absolute bottom-[-5%] right-[5%] w-[500px] h-[500px] rounded-full bg-indigo-600/5 blur-[150px] pointer-events-none"></div>

//       <div className="max-w-[1600px] mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-12 pb-12 border-b border-slate-900">
        
//         {/* LEFT BRAND PANEL MODULE */}
//         <div className="lg:col-span-2 flex flex-col gap-4">
//           <div className="flex items-center gap-3">
//             <span className="h-2.5 w-2.5 rounded-full bg-[#00b4db] shadow-[0_0_12px_#00b4db]"></span>
//             <h3 className="text-xl md:text-2xl font-black tracking-widest bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent uppercase font-mono">
//               Zyphron Network
//             </h3>
//           </div>
//           <p className="text-slate-400 text-xs md:text-sm font-medium leading-relaxed max-w-sm">
//             Next-generation decentralized high-frequency algorithmic gateway providing unfiltered low-latency quantitative intelligence data matrix.
//           </p>
          
//           {/* Operational Status Badge */}
//           <div className="flex items-center gap-2 mt-2 bg-emerald-950/20 border border-emerald-950/60 w-fit px-3 py-1.5 rounded-xl backdrop-blur-md">
//             <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
//             <span className="text-[10px] font-bold font-mono text-emerald-400 tracking-wider uppercase">ALL PARALLEL NODES OPERATIONAL</span>
//           </div>
//         </div>

//         {/* CENTER DIRECTORY SYSTEM LINKS */}
//         <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:col-span-3 w-full">
          
//           {/* Column 1: Core Protocols */}
//           <div className="flex flex-col gap-3">
//             <span className="text-[10px] font-black font-mono text-slate-500 uppercase tracking-widest">Engine Interface</span>
//             <ul className="flex flex-col gap-2.5 text-xs font-medium font-mono">
//               {["Market Dashboard", "Live Metrics Feed", "Watchlist Hub", "Trigger Matrix"].map((item) => (
//                 <li key={item}>
//                   <a href={`/${item.toLowerCase().replace(/ /g, "-")}`} className="hover:text-[#00b4db] transition-colors duration-200 block text-slate-400 hover:translate-x-1 transition-transform">
//                     {item}
//                   </a>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           {/* Column 2: Ecosystem Analytics */}
//           <div className="flex flex-col gap-3">
//             <span className="text-[10px] font-black font-mono text-slate-500 uppercase tracking-widest">Ecosystem</span>
//             <ul className="flex flex-col gap-2.5 text-xs font-medium font-mono">
//               {["Staking Vaults", "ZYN Utility", "BSC Smart Node", "Liquidity Pools"].map((item) => (
//                 <li key={item}>
//                   <a href={`/${item.toLowerCase().replace(/ /g, "-")}`} className="hover:text-indigo-400 transition-colors duration-200 block text-slate-400 hover:translate-x-1 transition-transform">
//                     {item}
//                   </a>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           {/* Column 3: Secure Intelligence Subscription */}
//           <div className="flex flex-col gap-3 col-span-2 sm:col-span-1">
//             <span className="text-[10px] font-black font-mono text-slate-500 uppercase tracking-widest">Uplink Telegram Feed</span>
            
//             <form onSubmit={handleSubscribe} className="relative mt-1 group">
//               <input
//                 type="email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 placeholder="SECURE EMAIL"
//                 className="w-full bg-slate-950/60 border border-slate-900 focus:border-blue-500/50 px-3.5 py-2.5 rounded-xl text-xs font-bold font-mono tracking-wide text-slate-200 focus:outline-none transition-all placeholder-slate-700"
//               />
//               <button 
//                 type="submit"
//                 className="absolute right-2 top-2 px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-[10px] font-mono tracking-widest uppercase hover:opacity-90 transition-opacity"
//               >
//                 Sync
//               </button>
//             </form>

//             {/* Notification inline micro response */}
//             <AnimatePresence>
//               {status.show && (
//                 <motion.p 
//                   initial={{ opacity: 0, y: 5 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   exit={{ opacity: 0 }}
//                   className="text-[9px] font-bold font-mono text-[#00b4db] tracking-wide uppercase mt-1 leading-normal"
//                 >
//                   {status.message}
//                 </motion.p>
//               )}
//             </AnimatePresence>
//           </div>

//         </div>

//       </div>

//       {/* LOWER BASEFOOT COPYRIGHT COMPLIANCE MATRIX */}
//       <div className="max-w-[1600px] mx-auto mt-8 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-600 font-mono tracking-wider gap-4 px-1">
        
//         <div className="flex items-center gap-2">
//           <span>&copy; {new Date().getFullYear()} ZYPHRON INSTANCE CORE.</span>
//           <span className="text-slate-800">|</span>
//           <span>ALL RIGHTS RESERVED SECURED</span>
//         </div>

//         <div className="flex items-center gap-5 text-slate-500">
//           <a href="/terms" className="hover:text-blue-400 transition-colors">PROTCOL TERMS</a>
//           <a href="/privacy" className="hover:text-blue-400 transition-colors">SECURITY COMPLIANCE</a>
//           <span className="text-indigo-400/50 font-black text-[9px] bg-slate-950 px-2 py-0.5 rounded border border-slate-900">SYSTEM V4.1.2</span>
//         </div>

//       </div>

//     </footer>
//   );
// }