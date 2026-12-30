import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useOutletContext } from "react-router-dom";
import { useWallet } from "../../context/WalletContext";
import {
  useAppKit,
  useAppKitAccount,
  useAppKitProvider,
  useDisconnect,
} from "@reown/appkit/react";
import SwapAbi from "../../utils/swap.abi.json";
import { Contract, ethers } from "ethers";
import SetRateAndAmount from "./SetRateAndAmount";
import SwapStatusFunctions from "./SwapStatusFunctions";
import FullPageLoader from "../../layouts/public/FullPageLoader";
import RescueTokenAndOwnership from "./RescueTokenAndOwnership";

export default function AdminDashboard() {
  const outletContext = useOutletContext?.() ?? {};
  const [localAdminLoginUsingWallet, setLocalAdminLoginUsingWallet] = useState(false);
  const [localActiveTab, setLocalActiveTab] = useState("tokens");

  const { open } = useAppKit();
  const { isConnected, address } = useAppKitAccount();
  const { disconnect: layoutDisconnect } = useDisconnect();
  const disconnect = outletContext.disconnect ?? layoutDisconnect;
  const activeTab = outletContext.activeTab ?? localActiveTab;
  const setActiveTab = outletContext.setActiveTab ?? setLocalActiveTab;
  const adminLoginUsingWallet =
    outletContext.adminLoginUsingWallet ?? localAdminLoginUsingWallet;
  const setAdminLoginUsingWallet =
    outletContext.setAdminLoginUsingWallet ?? setLocalAdminLoginUsingWallet;
  const [fullPageLoader, setFullPageLoader] = useState(false);

  const {
    tokens,
    tokensLoading,
    createToken,
    updateToken,
    deleteToken,
    isAdminLoggedIn,
    loginAdmin,
    logoutAdmin,
    theme: walletTheme,
  } = useWallet();

  const theme = outletContext.theme ?? walletTheme ?? "dark";

  // Admin Login States
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);

    if (!loginUsername || !loginPassword) {
      setLoginError("Please enter both username and password.");
      setIsLoggingIn(false);
      return;
    }

    const res = await loginAdmin(loginUsername, loginPassword);
    setIsLoggingIn(false);
    if (res.success) {
      setLoginUsername("");
      setLoginPassword("");
    } else {
      setLoginError(res.error || "Invalid username or password.");
    }
  };

  // Create Token State
  const [newAddress, setNewAddress] = useState("");
  const [newName, setNewName] = useState("");
  const [newSymbol, setNewSymbol] = useState("");
  const [newDecimals, setNewDecimals] = useState("18");
  const [newPrice, setNewPrice] = useState("");
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Edit Token State
  const [editingToken, setEditingToken] = useState(null); // token object
  const [editPrice, setEditPrice] = useState("");
  const [editError, setEditError] = useState("");
  const [editSuccess, setEditSuccess] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Transaction Logs state
  const [transactions, setTransactions] = useState([]);
  const [txsLoading, setTxsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const { walletProvider } = useAppKitProvider("eip155");
  const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;

  async function checkAddress() {
    if (isConnected) {
      try {
        const provider = new ethers.providers.Web3Provider(walletProvider);
        const signer = await provider.getSigner();
        const contract = new Contract(swapContractAddress, SwapAbi, signer);
        const checkOwner = await contract.owner();
        // const address = await checkOwner.wait();
        console.log("what is the address for owner : ", checkOwner);
        if (checkOwner.toLowerCase() === address.toLowerCase()) {
          setAdminLoginUsingWallet(true);
        } else {
          setAdminLoginUsingWallet(false);
          setLoginError("Address does not match");
        }
      } catch (error) {
        console.log(error);
        setLoginError(error?.reason || error?.message || "Failed to verify wallet");
      }
    }
  }

  useEffect(() => {
    checkAddress();
  }, [isConnected]);

  // Reads real swap history directly from the BitflySwap contract's own events —
  // no backend involved. Uses a dedicated Sentio RPC for the eth_getLogs reads
  // since the public BSC Testnet RPC rejects that call even over small block
  // ranges; still bounded to a recent window since any node caps how far back
  // a single eth_getLogs call can span.
  const AUDITOR_RPC_URL = "https://bsc-testnet.rpc.sentio.xyz";

  const fetchTransactions = async () => {
    try {
      setTxsLoading(true);
      const provider = new ethers.providers.JsonRpcProvider(AUDITOR_RPC_URL);
      const contract = new Contract(swapContractAddress, SwapAbi, provider);

      const latestBlock = await provider.getBlockNumber();
      const fromBlock = Math.max(0, latestBlock - 200_000);

      const [usdtToKryvexswpLogs, KryvexswpToUsdtLogs] = await Promise.all([
        contract.queryFilter(contract.filters.swapUSDTtoKryvexswp(), fromBlock, latestBlock),
        contract.queryFilter(contract.filters.swapKryvexswptoUSDT(), fromBlock, latestBlock),
      ]);

      const blockNumbers = [
        ...new Set([...usdtToKryvexswpLogs, ...KryvexswpToUsdtLogs].map((log) => log.blockNumber)),
      ];
      const blocks = await Promise.all(blockNumbers.map((bn) => provider.getBlock(bn)));
      const timestampByBlock = Object.fromEntries(
        blocks.map((b) => [b.number, b.timestamp * 1000]),
      );

      const usdtToKryvexswpTxs = usdtToKryvexswpLogs.map((log) => ({
        id: `${log.transactionHash}-${log.logIndex}`,
        timestamp: timestampByBlock[log.blockNumber],
        user: log.args.user,
        tokenIn: "USDT",
        tokenOut: "Kryvexswp",
        amountIn: ethers.utils.formatUnits(log.args.amountUSDT, 18),
        amountOut: ethers.utils.formatUnits(log.args.amountKryvexswp, 18),
        feeUSDT: ethers.utils.formatUnits(log.args.feeUSDT, 18),
        txHash: log.transactionHash,
        isDemo: false,
      }));

      const KryvexswpToUsdtTxs = KryvexswpToUsdtLogs.map((log) => ({
        id: `${log.transactionHash}-${log.logIndex}`,
        timestamp: timestampByBlock[log.blockNumber],
        user: log.args.user,
        tokenIn: "Kryvexswp",
        tokenOut: "USDT",
        amountIn: ethers.utils.formatUnits(log.args.amountKryvexswp, 18),
        amountOut: ethers.utils.formatUnits(log.args.amountUSDT, 18),
        feeUSDT: ethers.utils.formatUnits(log.args.feeUSDT, 18),
        txHash: log.transactionHash,
        isDemo: false,
      }));

      const combined = [...usdtToKryvexswpTxs, ...KryvexswpToUsdtTxs].sort(
        (a, b) => b.timestamp - a.timestamp,
      );
      setTransactions(combined);
    } catch (err) {
      console.error("Failed to load on-chain transactions:", err);
    } finally {
      setTxsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateToken = async (e) => {
    e.preventDefault();
    setCreateError("");
    setCreateSuccess(false);
    setIsCreating(true);

    if (!newAddress || !newName || !newSymbol || !newDecimals || !newPrice) {
      setCreateError("All fields are required.");
      setIsCreating(false);
      return;
    }

    if (!newAddress.startsWith("0x") || newAddress.length !== 42) {
      setCreateError(
        "Invalid Ethereum address format (must be 42 characters and start with 0x).",
      );
      setIsCreating(false);
      return;
    }

    const payload = {
      address: newAddress.trim(),
      name: newName.trim(),
      symbol: newSymbol.trim().toUpperCase(),
      decimals: parseInt(newDecimals),
      priceInUSD: parseFloat(newPrice),
    };

    const res = await createToken(payload);
    setIsCreating(false);
    if (res.success) {
      setCreateSuccess(true);
      setNewAddress("");
      setNewName("");
      setNewSymbol("");
      setNewDecimals("18");
      setNewPrice("");
      setTimeout(() => setCreateSuccess(false), 3000);
    } else {
      setCreateError(
        res.error || "Failed to create token. Please check backend log.",
      );
    }
  };

  const handleUpdatePrice = async (e) => {
    e.preventDefault();
    setEditError("");
    setEditSuccess(false);
    setIsUpdating(true);

    if (!editPrice || isNaN(editPrice)) {
      setEditError("Please enter a valid numeric price.");
      setIsUpdating(false);
      return;
    }

    const res = await updateToken(editingToken.address, {
      priceInUSD: parseFloat(editPrice),
    });
    setIsUpdating(false);
    if (res.success) {
      setEditSuccess(true);
      setTimeout(() => {
        setEditSuccess(false);
        setEditingToken(null);
        setEditPrice("");
      }, 1500);
    } else {
      setEditError(res.error || "Failed to update price.");
    }
  };

  const handleDeleteToken = async (address, symbol) => {
    if (
      window.confirm(
        `Are you sure you want to delete ${symbol} from the active trade config?`,
      )
    ) {
      const res = await deleteToken(address);
      if (!res.success) {
        alert("Failed to delete token: " + res.error);
      }
    }
  };

  const renderTxTable = (txs, emptyLabel) => {
    if (txs.length === 0) {
      return (
        <div
          className={`text-center py-12 font-mono text-xs uppercase tracking-wider border border-dashed rounded-2xl ${theme === "dark"
              ? "bg-black/20 border-white/5 text-slate-500"
              : "bg-slate-50 border-slate-300 text-slate-600"
            }`}
        >
          {emptyLabel}
        </div>
      );
    }
    return (
      <div className="overflow-x-auto" style={{ scrollbarWidth: "thin" }}>
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr
              className={`border-b text-slate-400 font-bold text-[10px] uppercase tracking-wider transition-colors ${theme === "dark" ? "border-white/10" : "border-slate-200"
                }`}
            >
              <th className="py-4 pl-2">Time</th>
              <th className="py-4">Sender</th>
              <th className="py-4 text-right">Sell Amount</th>
              <th className="py-4 text-right">Get Amount</th>
              <th className="py-4 pl-6">Transaction Hash</th>
              <th className="py-4 pr-2 text-right">Fee (USDT)</th>
            </tr>
          </thead>
          <tbody>
            {txs.map((tx) => (
              <tr
                key={tx.id}
                className={`border-b transition-colors ${theme === "dark"
                    ? "border-white/5 hover:bg-white/[0.02]"
                    : "border-slate-100 hover:bg-slate-50/50"
                  }`}
              >
                <td
                  className={`py-4 pl-2 font-mono text-[11px] transition-colors ${theme === "dark" ? "text-slate-400" : "text-slate-600"
                    }`}
                >
                  {new Date(tx.timestamp).toLocaleString(undefined, {
                    month: "short",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
                <td
                  className={`py-4 font-mono text-[11px] transition-colors ${theme === "dark" ? "text-slate-400" : "text-slate-600"
                    }`}
                >
                  <span className="hidden md:inline">{tx.user}</span>
                  <span className="inline md:hidden">{`${tx.user.substring(0, 6)}...${tx.user.substring(38)}`}</span>
                </td>
                <td
                  className={`py-4 text-right font-mono font-bold text-sm transition-colors ${theme === "dark" ? "text-white" : "text-slate-800"
                    }`}
                >
                  {parseFloat(tx.amountIn).toLocaleString(undefined, {
                    maximumFractionDigits: 6,
                  })}{" "}
                  {tx.tokenIn}
                </td>
                <td className="py-4 text-right font-mono font-bold text-emerald-500 text-sm">
                  {parseFloat(tx.amountOut).toLocaleString(undefined, {
                    maximumFractionDigits: 6,
                  })}{" "}
                  {tx.tokenOut}
                </td>
                <td className="py-4 pl-6">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[10px] transition-colors ${theme === "dark" ? "text-slate-400" : "text-slate-600"
                        }`}
                    >
                      {`${tx.txHash.substring(0, 16)}...${tx.txHash.substring(58)}`}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(tx.txHash);
                        alert("Transaction Hash Copied!");
                      }}
                      className="p-1 hover:bg-white/5 rounded-md text-[10px] text-slate-500 hover:text-white transition-colors cursor-pointer"
                      title="Copy Hash"
                    >
                      📋
                    </button>
                    <a
                      href={`https://testnet.bscscan.com/tx/${tx.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] transition-colors text-brand-primary hover:text-brand-primary"
                      title="View on BscScan"
                    >
                      ↗
                    </a>
                  </div>
                </td>
                <td
                  className={`py-4 pr-2 text-right font-mono font-bold text-sm transition-colors ${theme === "dark" ? "text-white" : "text-slate-800"
                    }`}
                >
                  {Number(tx.feeUSDT) > 0
                    ? parseFloat(tx.feeUSDT).toLocaleString(undefined, {
                      maximumFractionDigits: 6,
                    })
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Filtered transactions
  const filteredTxs = transactions.filter((tx) => {
    const term = searchTerm.toLowerCase();
    return (
      tx.user.toLowerCase().includes(term) ||
      tx.tokenIn.toLowerCase().includes(term) ||
      tx.tokenOut.toLowerCase().includes(term) ||
      tx.txHash.toLowerCase().includes(term)
    );
  });

  if (!adminLoginUsingWallet || !address) {
    return (
      // <div
      //   className={`relative min-h-screen flex items-center justify-center p-6 overflow-hidden w-full transition-colors duration-300 ${theme === "dark" ? "bg-[#020617] text-white" : "bg-slate-50 text-slate-900"}`}
      // >
      //   {/* 🌌 IMMERSIVE GLOBAL BACKGROUND GLOWS */}
      //   <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
      //     <div
      //       className={`absolute top-[20%] left-[-10%] w-[60vw] h-[60vw] blur-[150px] rounded-full transition-all duration-300 ${theme === "dark" ? "bg-brand-primary/[0.04]" : "bg-brand-primary/[0.02]"}`}
      //     />
      //     <div
      //       className={"absolute bottom-[20%] right-[-10%] w-[60vw] h-[60vw] blur-[180px] rounded-full transition-all duration-300  bg-brand-primary"}
      //     />
      //   </div>

      //   {/* MATRIX BACKGROUND GRID */}
      //   <div
      //     className={`absolute inset-0 bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_60%,transparent_100%)] pointer-events-none z-0 transition-all duration-300 ${theme === "dark" ? "opacity-40 bg-[linear-gradient(to_right,#ffffff01_1px,transparent_1px),linear-gradient(to_bottom,#ffffff01_1px,transparent_1px)]" : "opacity-[0.03] bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)]"}`}
      //   />

      //   {/* LOGIN CARD */}
      //   <motion.div
      //     initial={{ opacity: 0, scale: 0.9, y: 30 }}
      //     animate={{ opacity: 1, scale: 1, y: 0 }}
      //     transition={{ duration: 0.6, type: "spring" }}
      //     className={`relative z-10 w-full max-w-md border rounded-[36px] p-8 backdrop-blur-3xl transition-all duration-300 ${theme === "dark" ? "bg-white/[0.02] border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.8)]" : "bg-white border-slate-200 shadow-2xl"}`}
      //   >
      //     {/* Ambient inner glow */}
      //     <div className="absolute inset-0 rounded-[36px] shadow-[inset_0_0_80px_rgba(255,255,255,0.02)] pointer-events-none" />

      //     {/* HEADER */}
      //     <div className="text-center mb-8">
      //       <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-primary via-brand-primary to-brand-primary flex items-center justify-center text-3xl mx-auto shadow-[0_0_30px_rgba(59,130,246,0.4)] mb-4">
      //         ⚙️
      //       </div>
      //       <h2
      //         className={`text-2xl font-black tracking-wide transition-colors ${theme === "dark" ? "bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent" : "text-slate-900"}`}
      //       >
      //         ADMIN LOGIN TERMINAL
      //       </h2>
      //       <p
      //         className={`text-[10px] uppercase tracking-widest mt-1.5 font-bold transition-colors ${theme === "dark" ? "text-slate-500" : "text-slate-655"}`}
      //       >
      //         Authorized Operations Only
      //       </p>
      //     </div>

      //     {/* FORM */}
      //     <form onSubmit={handleAdminLogin} className="space-y-6 relative z-10">
      //       {/* <div>
      //         <label className={`block text-[10px] uppercase tracking-widest font-black mb-2 pl-1 transition-colors ${theme === 'dark' ? 'text-slate-450' : 'text-slate-600'}`}>
      //           Username
      //         </label>
      //         <input
      //           type="text"
      //           value={loginUsername}
      //           onChange={(e) => setLoginUsername(e.target.value)}
      //           className={`w-full border px-4 py-3.5 rounded-2xl text-sm font-mono focus:outline-none transition-all ${theme === 'dark' ? 'bg-slate-950/80 border-white/10 text-white focus:border-brand-primary/50 placeholder-slate-700' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-brand-primary/50 placeholder-slate-400'}`}
      //           placeholder="Enter Username (default: admin)"
      //         />
      //       </div> */}

      //       {/* <div>
      //         <label className={`block text-[10px] uppercase tracking-widest font-black mb-2 pl-1 transition-colors ${theme === 'dark' ? 'text-slate-455' : 'text-slate-600'}`}>
      //           Password
      //         </label>
      //         <input
      //           type="password"
      //           value={loginPassword}
      //           onChange={(e) => setLoginPassword(e.target.value)}
      //           className={`w-full border px-4 py-3.5 rounded-2xl text-sm font-mono focus:outline-none transition-all ${theme === 'dark' ? 'bg-slate-950/80 border-white/10 text-white focus:border-brand-primary/50 placeholder-slate-700' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-brand-primary/50 placeholder-slate-400'}`}
      //           placeholder="Enter Password"
      //         />
      //       </div> */}
      //     </form>
      //     {loginError && (
      //       <motion.div
      //         initial={{ opacity: 0, y: -10 }}
      //         animate={{ opacity: 1, y: 0 }}
      //         className={`p-4 border text-xs rounded-xl font-mono text-center font-bold uppercase tracking-wider transition-colors mb-2 ${theme === "dark" ? "bg-rose-500/10 border-rose-500/20 text-rose-450" : "bg-rose-55 border-rose-200 text-rose-600"}`}
      //       >
      //         ⚠ {loginError}
      //       </motion.div>
      //     )}
      //     <button
      //       onClick={open}
      //       className="w-full py-4.5 rounded-2xl bg-gradient-to-r from-brand-primary via-brand-primary to-brand-primary text-black font-black uppercase tracking-widest text-[11px] shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.4)] cursor-pointer transition-all disabled:opacity-50"
      //     >
      //       {isLoggingIn ? "Authenticating..." : "🔑 Connect wallet"}
      //     </button>
      //   </motion.div>
      // </div>
      <div className="relative min-h-screen flex items-center justify-center p-6 overflow-hidden w-full bg-bg-primary text-text-primary transition-colors duration-300">
        {/* 🌌 IMMERSIVE GLOBAL BACKGROUND GLOWS */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
          <div className="absolute top-[20%] left-[-10%] w-[60vw] h-[60vw] blur-[150px] rounded-full bg-brand-primary/[0.03] transition-all duration-300" />
          <div className="absolute bottom-[20%] right-[-10%] w-[60vw] h-[60vw] blur-[180px] rounded-full bg-brand-primary/[0.03] transition-all duration-300" />
        </div>

        {/* MATRIX BACKGROUND GRID */}
        <div className="absolute inset-0 bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_60%,transparent_100%)] pointer-events-none z-0 opacity-20 bg-[linear-gradient(to_right,var(--border-subtle)_1px,transparent_1px),linear-gradient(to_bottom,var(--border-subtle)_1px,transparent_1px)] transition-all duration-300" />

        {/* LOGIN CARD */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="relative z-10 w-full max-w-md border border-border-subtle bg-bg-card text-text-primary rounded-[36px] p-8 backdrop-blur-3xl transition-all duration-300 shadow-2xl"
        >
          {/* Ambient inner glow */}
          <div className="absolute inset-0 rounded-[36px] shadow-[inset_0_0_80px_rgba(255,255,255,0.02)] pointer-events-none" />

          {/* HEADER */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-brand-primary flex items-center justify-center text-3xl mx-auto shadow-[0_0_30px_var(--color-brand-primary)] mb-4">
              ⚙️
            </div>
            <h2 className="text-2xl font-black tracking-wide text-text-primary transition-colors">
              ADMIN LOGIN TERMINAL
            </h2>
            <p className="text-[10px] uppercase tracking-widest mt-1.5 font-bold text-text-muted transition-colors">
              Authorized Operations Only
            </p>
          </div>

          {/* FORM */}
          <form onSubmit={handleAdminLogin} className="space-y-6 relative z-10">
            {/* <div>
        <label className={`block text-[10px] uppercase tracking-widest font-black mb-2 pl-1 transition-colors ${theme === 'dark' ? 'text-slate-450' : 'text-slate-600'}`}>
          Username
        </label>
        <input
          type="text"
          value={loginUsername}
          onChange={(e) => setLoginUsername(e.target.value)}
          className={`w-full border px-4 py-3.5 rounded-2xl text-sm font-mono focus:outline-none transition-all ${theme === 'dark' ? 'bg-slate-950/80 border-white/10 text-white focus:border-brand-primary/50 placeholder-slate-700' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-brand-primary/50 placeholder-slate-400'}`}
          placeholder="Enter Username (default: admin)"
        />
      </div> */}

            {/* <div>
        <label className={`block text-[10px] uppercase tracking-widest font-black mb-2 pl-1 transition-colors ${theme === 'dark' ? 'text-slate-455' : 'text-slate-600'}`}>
          Password
        </label>
        <input
          type="password"
          value={loginPassword}
          onChange={(e) => setLoginPassword(e.target.value)}
          className={`w-full border px-4 py-3.5 rounded-2xl text-sm font-mono focus:outline-none transition-all ${theme === 'dark' ? 'bg-slate-950/80 border-white/10 text-white focus:border-brand-primary/50 placeholder-slate-700' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-brand-primary/50 placeholder-slate-400'}`}
          placeholder="Enter Password"
        />
      </div> */}
          </form>
          {loginError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 border border-rose-500/20 bg-rose-500/10 text-rose-500 text-xs rounded-xl font-mono text-center font-bold uppercase tracking-wider transition-colors mb-2"
            >
              ⚠ {loginError}
            </motion.div>
          )}
          <button
            onClick={() => { open() }}
            className="w-full py-4.5 rounded-2xl bg-brand-primary hover:bg-brand-primary-hover text-black font-black uppercase tracking-widest text-[11px] shadow-[0_0_20px_var(--color-brand-primary)] cursor-pointer transition-all disabled:opacity-50"
          >
            {isLoggingIn ? "Authenticating..." : "🔑 Connect wallet"}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      {fullPageLoader && <FullPageLoader />}

      <div
        className={`relative min-h-screen w-full transition-colors duration-300 ${theme === "dark" ? "bg-[#050d0e] text-[#e6f4f0]" : "bg-slate-50 text-slate-900"}`}
      >
        {/* 🌌 IMMERSIVE GLOBAL BACKGROUND GLOWS */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
          <div
            className={`absolute top-[10%] left-[-10%] w-[50vw] h-[50vw] blur-[150px] rounded-full transition-all duration-300 ${theme === "dark" ? "bg-[#42d6ac]/[0.06]" : "bg-[#42d6ac]/[0.03]"}`}
          />
          <div
            className={`absolute bottom-[20%] right-[-10%] w-[60vw] h-[60vw] blur-[180px] rounded-full transition-all duration-300 ${theme === "dark" ? "bg-[#1f9d7a]/[0.06]" : "bg-[#1f9d7a]/[0.02]"}`}
          />
        </div>

        {/* MATRIX BACKGROUND GRID */}
        <div
          className={`absolute inset-0 bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_60%,transparent_100%)] pointer-events-none z-0 transition-all duration-300 ${theme === "dark" ? "opacity-40 bg-[linear-gradient(to_right,#ffffff01_1px,transparent_1px),linear-gradient(to_bottom,#ffffff01_1px,transparent_1px)]" : "opacity-[0.02] bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)]"}`}
        />

        {/* RIGHT MAIN CONTENT AREA */}
        <div className="relative z-10 min-h-screen pt-24 pb-16 px-6 lg:px-8 overflow-y-auto w-full flex flex-col justify-start">
          <div className="max-w-7xl mx-auto w-full">
            {/* HEADER SECTION */}
            <div
              className={`flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-12 border-b pb-8 transition-colors duration-300 ${theme === "dark" ? "border-[#42d6ac]/15" : "border-slate-200"}`}
            >
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-[#42d6ac] animate-pulse shadow-[0_0_8px_#42d6ac]" />
                  <span className="text-xs uppercase tracking-[0.25em] text-[#42d6ac] font-bold">
                    Kryvex Admin
                  </span>
                </div>
                <h1
                  className={`text-4xl font-black transition-colors ${theme === "dark" ? "bg-gradient-to-r from-[#e6f4f0] via-[#a4f4dd] to-[#42d6ac] bg-clip-text text-transparent" : "text-slate-900"}`}
                >
                  DeFi Control Center
                </h1>
                <p
                  className={`text-sm mt-1 transition-colors ${theme === "dark" ? "text-[#86b8ac]" : "text-slate-600"}`}
                >
                  Configure active markets, adjust oracle prices, and audit
                  protocol swap logs.
                </p>
              </div>

              <div
                className={`lg:hidden flex flex-wrap items-center gap-3 border rounded-2xl p-1.5 backdrop-blur-md transition-colors ${theme === "dark" ? "bg-[#081516]/85 border-[#42d6ac]/25" : "bg-white border-slate-200 shadow-sm"}`}
              >
                <div className="grid grid-cols-2 gap-1.5 flex-1 flex">
                  <button
                    onClick={() => setActiveTab("tokens")}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 cursor-pointer ${activeTab === "tokens"
                        ? "bg-gradient-to-r from-[#42d6ac] to-[#1f9d7a] text-[#041210] shadow-[0_0_15px_rgba(66,214,172,0.3)]"
                        : theme === "dark"
                          ? "text-[#86b8ac] hover:text-[#e6f4f0]"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                  >
                    🪙 Token Config
                  </button>
                  <button
                    onClick={() => setActiveTab("transactions")}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 cursor-pointer ${activeTab === "transactions"
                        ? "bg-gradient-to-r from-[#42d6ac] to-[#1f9d7a] text-[#041210] shadow-[0_0_15px_rgba(66,214,172,0.3)]"
                        : theme === "dark"
                          ? "text-[#86b8ac] hover:text-[#e6f4f0]"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                  >
                    📊 Auditor ({transactions.length})
                  </button>
                </div>
                <button
                  onClick={() => {
                    disconnect();
                    setAdminLoginUsingWallet(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-all font-bold"
                >
                  🚪 Logout
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {/* Card 1 */}
              <div className="relative overflow-hidden rounded-[28px] border border-border-subtle bg-bg-surface text-text-primary p-5 backdrop-blur-md transition-all duration-300 shadow-[0_12px_30px_rgba(15,23,42,0.22)]">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-primary to-brand-primary-hover" />
                <div className="relative">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-primary/25 bg-brand-primary/10 text-lg shadow-[0_0_18px_rgba(99,102,241,0.18)]">
                      🪙
                    </div>
                    <span className="rounded-full border border-brand-primary/25 bg-brand-primary/10 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-brand-primary">
                      Live
                    </span>
                  </div>

                  <p className="text-[10px] uppercase tracking-[0.22em] text-text-muted font-bold">
                    Active Assets
                  </p>
                  <h2 className="mt-3 text-3xl font-black font-mono text-text-primary transition-colors">
                    {tokensLoading ? "..." : Object.keys(tokens).length}
                  </h2>
                  <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-brand-primary font-mono">
                    <span className="h-2 w-2 rounded-full bg-brand-primary" />
                    <span>Systems Operational</span>
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="relative overflow-hidden rounded-[28px] border border-border-subtle bg-bg-surface text-text-primary p-5 backdrop-blur-md transition-all duration-300 shadow-[0_12px_30px_rgba(15,23,42,0.22)]">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-primary to-brand-primary-hover" />
                <div className="relative">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-primary/25 bg-brand-primary/10 text-lg shadow-[0_0_18px_rgba(99,102,241,0.18)]">
                      📈
                    </div>
                    <span className="rounded-full border border-brand-primary/25 bg-brand-primary/10 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-brand-primary">
                      Audit
                    </span>
                  </div>

                  <p className="text-[10px] uppercase tracking-[0.22em] text-text-muted font-bold">
                    Logged Swaps
                  </p>
                  <h2 className="mt-3 text-3xl font-black font-mono text-text-primary transition-colors">
                    {txsLoading ? "..." : transactions.length}
                  </h2>
                  <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-brand-primary font-mono">
                    <span className="h-2 w-2 rounded-full bg-brand-primary" />
                    <span>Complete Auditor Log</span>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="relative overflow-hidden rounded-[28px] border border-border-subtle bg-bg-surface text-text-primary p-5 backdrop-blur-md transition-all duration-300 shadow-[0_12px_30px_rgba(15,23,42,0.22)]">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-brand-primary" />
                <div className="relative">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-lg shadow-[0_0_18px_rgba(16,185,129,0.16)]">
                      ⛓️
                    </div>
                    <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-500">
                      Verified
                    </span>
                  </div>

                  <p className="text-[10px] uppercase tracking-[0.22em] text-text-muted font-bold">
                    Latest Tx status
                  </p>
                  <h2 className="mt-3 truncate text-xl font-bold font-mono text-text-primary transition-colors">
                    {transactions.length > 0
                      ? transactions[0].txHash.substring(0, 14) + "..."
                      : "No Swaps"}
                  </h2>
                  <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-emerald-500">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Verified Block Index</span>
                  </div>
                </div>
              </div>

              {/* Card 4 */}
              <div className="relative overflow-hidden rounded-[28px] border border-border-subtle bg-bg-surface text-text-primary p-5 backdrop-blur-md transition-all duration-300 shadow-[0_12px_30px_rgba(15,23,42,0.22)]">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 to-emerald-500" />
                <div className="relative">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-400/10 text-lg shadow-[0_0_18px_rgba(251,191,36,0.16)]">
                      🛰️
                    </div>
                    <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-amber-400">
                      Sync
                    </span>
                  </div>

                  <p className="text-[10px] uppercase tracking-[0.22em] text-text-muted font-bold">
                    Oracle Sync State
                  </p>
                  <h2 className="mt-3 text-3xl font-black font-mono text-emerald-500 transition-colors">
                    100%
                  </h2>
                  <div className="mt-4 text-[10px] text-text-muted">
                    Sync: simulated LP oracle
                  </div>
                </div>
              </div>
            </div>

            {activeTab === "tokens" && (
              <RescueTokenAndOwnership
                theme={theme}
                setFullPageLoader={setFullPageLoader}
                checkAddress={checkAddress}
              />
            )}

            {/* MAIN BODY AREA */}
            <AnimatePresence mode="wait">

              {activeTab === "transactions" && (
                <motion.div
                  key="transactions"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className={`border rounded-[32px] p-6 lg:p-8 backdrop-blur-xl transition-all duration-300 ${theme === "dark"
                      ? "bg-[#0a0a0c]/60 border-white/5 text-white"
                      : "bg-white border-slate-200 shadow-xl text-slate-900"
                    }`}
                >
                  <SwapStatusFunctions
                    theme={theme}
                    setFullPageLoader={setFullPageLoader}
                  />
                  <SetRateAndAmount
                    theme={theme}
                    setFullPageLoader={setFullPageLoader}
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                      <h2
                        className={`text-2xl font-black transition-colors ${theme === "dark" ? "text-white" : "text-slate-900"
                          }`}
                      >
                        Swap Auditor & logs
                      </h2>
                      <p
                        className={`text-xs mt-1 transition-colors ${theme === "dark" ? "text-slate-500" : "text-slate-500"
                          }`}
                      >
                        Real-time audit log of user swap routes and verified
                        transaction hashes.
                      </p>
                    </div>

                    <div className="relative max-w-xs w-full">
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`w-full border px-4 py-2.5 pl-10 rounded-2xl text-xs focus:outline-none transition-all ${theme === "dark"
                            ? "bg-slate-950/80 border-white/10 focus:border-brand-primary/30 text-white placeholder-slate-600"
                            : "bg-slate-50 border-slate-200 focus:border-brand-primary/30 text-slate-900 placeholder-slate-400"
                          }`}
                        placeholder="Search by User, Asset, or Hash..."
                      />
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none">
                        🔍
                      </div>
                    </div>
                  </div>

                  {txsLoading ? (
                    <div className="text-center py-12 text-slate-500 font-mono text-xs uppercase tracking-wider">
                      Loading auditing indexes...
                    </div>
                  ) : (
                    <div className="flex flex-col gap-10">
                      <div>
                        <h3
                          className={`text-sm font-black uppercase tracking-wider mb-4 flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"
                            }`}
                        >
                          <span className="text-brand-primary">USDT</span>
                          <span className="text-slate-500">→</span>
                          <span className="text-brand-primary">Kryvexswp</span>
                        </h3>
                        {renderTxTable(
                          filteredTxs.filter((tx) => tx.tokenIn === "USDT"),
                          "No USDT→Kryvexswp swaps found in the logs.",
                        )}
                      </div>

                      <div>
                        <h3
                          className={`text-sm font-black uppercase tracking-wider mb-4 flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"
                            }`}
                        >
                          <span className="text-brand-primary">Kryvexswp</span>
                          <span className="text-slate-500">→</span>
                          <span className="text-brand-primary">USDT</span>
                        </h3>
                        {renderTxTable(
                          filteredTxs.filter((tx) => tx.tokenIn === "Kryvexswp"),
                          "No Kryvexswp→USDT swaps found in the logs.",
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}

