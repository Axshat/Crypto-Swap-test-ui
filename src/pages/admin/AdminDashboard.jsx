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
  const isDark = theme === "dark";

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

      const [usdtToToknixSWPLogs, ToknixSWPToUsdtLogs] = await Promise.all([
        contract.queryFilter(contract.filters.swapUSDTtoToknixSWP(), fromBlock, latestBlock),
        contract.queryFilter(contract.filters.swapToknixSWPtoUSDT(), fromBlock, latestBlock),
      ]);

      const blockNumbers = [
        ...new Set([...usdtToToknixSWPLogs, ...ToknixSWPToUsdtLogs].map((log) => log.blockNumber)),
      ];
      const blocks = await Promise.all(blockNumbers.map((bn) => provider.getBlock(bn)));
      const timestampByBlock = Object.fromEntries(
        blocks.map((b) => [b.number, b.timestamp * 1000]),
      );

      const usdtToToknixSWPTxs = usdtToToknixSWPLogs.map((log) => ({
        id: `${log.transactionHash}-${log.logIndex}`,
        timestamp: timestampByBlock[log.blockNumber],
        user: log.args.user,
        tokenIn: "USDT",
        tokenOut: "ToknixSWP",
        amountIn: ethers.utils.formatUnits(log.args.amountUSDT, 18),
        amountOut: ethers.utils.formatUnits(log.args.amountToknixSWP, 18),
        feeUSDT: ethers.utils.formatUnits(log.args.feeUSDT, 18),
        txHash: log.transactionHash,
        isDemo: false,
      }));

      const ToknixSWPToUsdtTxs = ToknixSWPToUsdtLogs.map((log) => ({
        id: `${log.transactionHash}-${log.logIndex}`,
        timestamp: timestampByBlock[log.blockNumber],
        user: log.args.user,
        tokenIn: "ToknixSWP",
        tokenOut: "USDT",
        amountIn: ethers.utils.formatUnits(log.args.amountToknixSWP, 18),
        amountOut: ethers.utils.formatUnits(log.args.amountUSDT, 18),
        feeUSDT: ethers.utils.formatUnits(log.args.feeUSDT, 18),
        txHash: log.transactionHash,
        isDemo: false,
      }));

      const combined = [...usdtToToknixSWPTxs, ...ToknixSWPToUsdtTxs].sort(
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
          className={`flex flex-col items-center justify-center gap-2 text-center py-12 px-4 font-mono text-xs uppercase tracking-wider border border-dashed rounded-2xl ${
            isDark
              ? "bg-[#060B16]/70 border-slate-800 text-slate-500"
              : "bg-slate-50 border-slate-300 text-slate-500"
          }`}
        >
          <svg
            className={`h-6 w-6 ${isDark ? "text-slate-600" : "text-slate-400"}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <line x1="7" y1="9" x2="17" y2="9" />
            <line x1="7" y1="13" x2="13" y2="13" />
          </svg>
          <span>{emptyLabel}</span>
        </div>
      );
    }
    return (
      <div
        className={`overflow-x-auto rounded-2xl border ${
          isDark ? "border-slate-800/90 bg-[#060B16]/60" : "border-slate-200 bg-white"
        }`}
        style={{ scrollbarWidth: "thin" }}
      >
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr
              className={`border-b font-bold text-[10px] uppercase tracking-wider whitespace-nowrap ${
                isDark
                  ? "border-slate-800/90 bg-[#0B1220]/90 text-slate-400"
                  : "border-slate-200 bg-slate-50 text-slate-500"
              }`}
            >
              <th className="py-3.5 pl-4 pr-3">Time</th>
              <th className="py-3.5 px-3">Sender</th>
              <th className="py-3.5 px-3 text-right">Sell Amount</th>
              <th className="py-3.5 px-3 text-right">Get Amount</th>
              <th className="py-3.5 pl-5 pr-3">Transaction Hash</th>
              <th className="py-3.5 pl-3 pr-4 text-right">Fee (USDT)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-transparent">
            {txs.map((tx) => (
              <tr
                key={tx.id}
                className={`border-b last:border-b-0 transition-colors whitespace-nowrap ${
                  isDark
                    ? "border-slate-800/60 hover:bg-sky-500/[0.04]"
                    : "border-slate-100 hover:bg-slate-50/80"
                }`}
              >
                <td
                  className={`py-3.5 pl-4 pr-3 font-mono text-[11px] tabular-nums ${
                    isDark ? "text-slate-400" : "text-slate-600"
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
                  className={`py-3.5 px-3 font-mono text-[11px] ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  <span className="hidden xl:inline">{tx.user}</span>
                  <span className="inline xl:hidden">{`${tx.user.substring(0, 6)}...${tx.user.substring(38)}`}</span>
                </td>
                <td
                  className={`py-3.5 px-3 text-right font-mono font-bold text-xs sm:text-sm tabular-nums ${
                    isDark ? "text-slate-100" : "text-slate-800"
                  }`}
                >
                  {parseFloat(tx.amountIn).toLocaleString(undefined, {
                    maximumFractionDigits: 6,
                  })}{" "}
                  <span className={isDark ? "text-slate-400 text-[11px]" : "text-slate-500 text-[11px]"}>
                    {tx.tokenIn}
                  </span>
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold text-emerald-400 text-xs sm:text-sm tabular-nums">
                  {parseFloat(tx.amountOut).toLocaleString(undefined, {
                    maximumFractionDigits: 6,
                  })}{" "}
                  <span className="text-emerald-500/80 text-[11px]">{tx.tokenOut}</span>
                </td>
                <td className="py-3.5 pl-5 pr-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[11px] ${
                        isDark ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      {`${tx.txHash.substring(0, 14)}...${tx.txHash.substring(58)}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(tx.txHash);
                        alert("Transaction Hash Copied!");
                      }}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isDark
                          ? "text-slate-400 hover:bg-slate-800 hover:text-sky-300"
                          : "text-slate-500 hover:bg-slate-100 hover:text-sky-700"
                      }`}
                      title="Copy Hash"
                      aria-label="Copy transaction hash"
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    </button>
                    <a
                      href={`https://testnet.bscscan.com/tx/${tx.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`p-1.5 rounded-lg transition-colors ${
                        isDark
                          ? "text-sky-400 hover:bg-sky-500/10 hover:text-sky-300"
                          : "text-sky-600 hover:bg-sky-50 hover:text-sky-700"
                      }`}
                      title="View on BscScan"
                      aria-label="View transaction on BscScan"
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>
                  </div>
                </td>
                <td
                  className={`py-3.5 pl-3 pr-4 text-right font-mono font-bold text-xs sm:text-sm tabular-nums ${
                    isDark ? "text-slate-100" : "text-slate-800"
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
      <div
        className={`relative min-h-screen flex items-center justify-center p-6 pt-24 overflow-hidden w-full transition-colors duration-300 ${
          isDark ? "bg-[#04070D] text-slate-50" : "bg-slate-50 text-slate-900"
        }`}
      >
        {/* Ambient Glows */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
          <div
            className={`absolute top-[15%] left-[-10%] w-[55vw] h-[55vw] blur-[150px] rounded-full ${
              isDark ? "bg-[#00D4FF]/[0.06]" : "bg-[#00D4FF]/[0.05]"
            }`}
          />
          <div
            className={`absolute bottom-[10%] right-[-10%] w-[55vw] h-[55vw] blur-[170px] rounded-full ${
              isDark ? "bg-[#1E88FF]/[0.07]" : "bg-[#1E88FF]/[0.05]"
            }`}
          />
        </div>

        {/* Subtle Grid */}
        <div
          className={`absolute inset-0 bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_60%,transparent_100%)] pointer-events-none z-0 ${
            isDark
              ? "opacity-40 bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_1px)]"
              : "opacity-60 bg-[linear-gradient(to_right,rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.04)_1px,transparent_1px)]"
          }`}
        />

        {/* LOGIN CARD */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 220, damping: 24 }}
          className={`relative z-10 w-full max-w-md border rounded-3xl p-8 backdrop-blur-2xl transition-all duration-300 ${
            isDark
              ? "border-slate-800/90 bg-[#090E1A]/90 shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
              : "border-slate-200 bg-white/95 shadow-2xl shadow-slate-200/70"
          }`}
        >
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#00D4FF]/60 to-transparent" />

          {/* HEADER */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#67e8f9] via-[#00D4FF] to-[#1E88FF] flex items-center justify-center mx-auto shadow-[0_0_32px_rgba(0,212,255,0.32)] mb-5 text-[#031525]">
              <svg
                className="h-8 w-8"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 2 4 6v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V6l-8-4Z" />
                <rect x="9" y="10" width="6" height="5" rx="1" />
                <path d="M10.5 10V8.5a1.5 1.5 0 0 1 3 0V10" />
              </svg>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-sky-400">
                Toknix Security Gate
              </span>
            </div>
            <h2
              className={`text-2xl font-black tracking-tight ${
                isDark ? "text-slate-50" : "text-slate-900"
              }`}
            >
              Admin Login Terminal
            </h2>
            <p
              className={`text-xs mt-2 leading-relaxed ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Connect the authorized contract owner wallet to access protocol
              controls and audit logs.
            </p>
          </div>

          {/* FORM */}
          <form onSubmit={handleAdminLogin} className="space-y-4 relative z-10" />

          {loginError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className={`flex items-center justify-center gap-2 p-3.5 border text-xs rounded-xl font-mono text-center font-semibold mb-4 ${
                isDark
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                  : "border-rose-200 bg-rose-50 text-rose-600"
              }`}
            >
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                <path d="M12 9v4" />
                <path d="M12 17h.01" />
              </svg>
              <span>{loginError}</span>
            </motion.div>
          )}

          <button
            type="button"
            onClick={() => {
              open();
            }}
            className="w-full min-h-[48px] flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#67e8f9] via-[#00D4FF] to-[#1E88FF] hover:brightness-110 active:scale-[0.99] text-[#031525] font-black uppercase tracking-widest text-xs shadow-[0_0_26px_rgba(0,212,255,0.3)] cursor-pointer transition-all disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
              <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
              <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
            </svg>
            <span>{isLoggingIn ? "Authenticating..." : "Connect Wallet"}</span>
          </button>

          <p
            className={`mt-5 text-center text-[10px] font-mono uppercase tracking-widest ${
              isDark ? "text-slate-500" : "text-slate-400"
            }`}
          >
            Authorized Operations Only
          </p>
        </motion.div>
      </div>
    );
  }

  const usdtToToknixTxs = filteredTxs.filter((tx) => tx.tokenIn === "USDT");
  const toknixToUsdtTxs = filteredTxs.filter((tx) => tx.tokenIn === "ToknixSWP");

  const kpiCards = [
    {
      label: "Active Assets",
      value: tokensLoading ? "..." : Object.keys(tokens).length,
      badge: "Live",
      footer: "Systems Operational",
      accent: "from-[#67e8f9] via-[#00D4FF] to-[#1E88FF]",
      badgeClass: isDark
        ? "border-sky-400/25 bg-sky-500/10 text-sky-300"
        : "border-sky-200 bg-sky-50 text-sky-700",
      iconBg: isDark
        ? "border-sky-400/25 bg-sky-500/10 text-sky-300"
        : "border-sky-200 bg-sky-50 text-sky-600",
      footerColor: isDark ? "text-sky-400" : "text-sky-700",
      dotColor: "bg-sky-400",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v10" />
          <path d="M15 9.5a2.5 2.5 0 0 0-5 0c0 2 5 2 5 4.5a2.5 2.5 0 0 1-5 0" />
        </svg>
      ),
    },
    {
      label: "Logged Swaps",
      value: txsLoading ? "..." : transactions.length,
      badge: "Audit",
      footer: "Complete Auditor Log",
      accent: "from-[#00D4FF] to-[#1E88FF]",
      badgeClass: isDark
        ? "border-blue-400/25 bg-blue-500/10 text-blue-300"
        : "border-blue-200 bg-blue-50 text-blue-700",
      iconBg: isDark
        ? "border-blue-400/25 bg-blue-500/10 text-blue-300"
        : "border-blue-200 bg-blue-50 text-blue-600",
      footerColor: isDark ? "text-blue-400" : "text-blue-700",
      dotColor: "bg-blue-400",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      ),
    },
    {
      label: "Latest Tx Status",
      value:
        transactions.length > 0
          ? transactions[0].txHash.substring(0, 12) + "..."
          : "No Swaps",
      isCompactValue: true,
      badge: "Verified",
      footer: "Verified Block Index",
      accent: "from-emerald-400 to-[#00D4FF]",
      badgeClass: isDark
        ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300"
        : "border-emerald-200 bg-emerald-50 text-emerald-700",
      iconBg: isDark
        ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300"
        : "border-emerald-200 bg-emerald-50 text-emerald-600",
      footerColor: isDark ? "text-emerald-400" : "text-emerald-700",
      dotColor: "bg-emerald-400",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      ),
    },
    {
      label: "Oracle Sync State",
      value: "100%",
      valueColor: isDark ? "text-emerald-400" : "text-emerald-600",
      badge: "Sync",
      footer: "Sync: simulated LP oracle",
      accent: "from-amber-400 to-emerald-400",
      badgeClass: isDark
        ? "border-amber-400/25 bg-amber-500/10 text-amber-300"
        : "border-amber-200 bg-amber-50 text-amber-700",
      iconBg: isDark
        ? "border-amber-400/25 bg-amber-500/10 text-amber-300"
        : "border-amber-200 bg-amber-50 text-amber-600",
      footerColor: isDark ? "text-slate-400" : "text-slate-500",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
          <path d="M16 16h5v5" />
        </svg>
      ),
    },
  ];

  return (
    <>
      {fullPageLoader && <FullPageLoader />}

      <div
        className={`relative min-h-screen w-full transition-colors duration-300 ${
          isDark ? "bg-[#04070D] text-slate-50" : "bg-slate-50 text-slate-900"
        }`}
      >
        {/* Ambient Background Glows */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
          <div
            className={`absolute top-[6%] left-[-8%] w-[48vw] h-[48vw] blur-[150px] rounded-full transition-all duration-300 ${
              isDark ? "bg-[#00D4FF]/[0.05]" : "bg-[#00D4FF]/[0.03]"
            }`}
          />
          <div
            className={`absolute bottom-[15%] right-[-10%] w-[55vw] h-[55vw] blur-[170px] rounded-full transition-all duration-300 ${
              isDark ? "bg-[#1E88FF]/[0.05]" : "bg-[#1E88FF]/[0.03]"
            }`}
          />
        </div>

        {/* Subtle Background Grid */}
        <div
          className={`absolute inset-0 bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_45%,transparent_100%)] pointer-events-none z-0 transition-all duration-300 ${
            isDark
              ? "opacity-40 bg-[linear-gradient(to_right,rgba(148,163,184,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.05)_1px,transparent_1px)]"
              : "opacity-50 bg-[linear-gradient(to_right,rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.03)_1px,transparent_1px)]"
          }`}
        />

        {/* RIGHT MAIN CONTENT AREA */}
        <div className="relative z-10 min-h-screen pt-20 sm:pt-24 pb-16 px-4 sm:px-6 lg:px-8 w-full flex flex-col justify-start">
          <div className="max-w-7xl mx-auto w-full">
            {/* HEADER SECTION */}
            <header
              className={`flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8 lg:mb-10 border-b pb-6 lg:pb-8 transition-colors duration-300 ${
                isDark ? "border-slate-800/80" : "border-slate-200"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#00D4FF] animate-pulse shadow-[0_0_10px_#00D4FF]" />
                  <span
                    className={`text-[11px] uppercase tracking-[0.22em] font-bold ${
                      isDark ? "text-sky-400" : "text-sky-700"
                    }`}
                  >
                    Toknix Admin
                  </span>
                </div>
                <h1
                  className={`text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight transition-colors ${
                    isDark
                      ? "bg-gradient-to-r from-slate-50 via-sky-200 to-[#00D4FF] bg-clip-text text-transparent"
                      : "text-slate-900"
                  }`}
                >
                  DeFi Control Center
                </h1>
                <p
                  className={`text-xs sm:text-sm max-w-2xl transition-colors ${
                    isDark ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  Configure active markets, adjust swap rates and fees, and audit
                  on-chain protocol swap logs.
                </p>
              </div>

              {/* Mobile / Tablet Navigation Bar */}
              <div
                className={`lg:hidden flex flex-wrap items-center gap-2 border rounded-2xl p-1.5 backdrop-blur-md transition-colors w-full md:w-auto ${
                  isDark
                    ? "bg-[#090E1A]/90 border-slate-800/90"
                    : "bg-white border-slate-200 shadow-sm"
                }`}
              >
                <div className="grid grid-cols-2 gap-1.5 flex-1 min-w-[230px]">
                  <button
                    type="button"
                    onClick={() => setActiveTab("tokens")}
                    className={`px-3.5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      activeTab === "tokens"
                        ? "bg-gradient-to-r from-[#67e8f9] to-[#1E88FF] text-[#031525] shadow-[0_0_16px_rgba(0,212,255,0.28)]"
                        : isDark
                          ? "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    Token Config
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("transactions")}
                    className={`px-3.5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      activeTab === "transactions"
                        ? "bg-gradient-to-r from-[#67e8f9] to-[#1E88FF] text-[#031525] shadow-[0_0_16px_rgba(0,212,255,0.28)]"
                        : isDark
                          ? "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    Swap Config ({transactions.length})
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    disconnect();
                    setAdminLoginUsingWallet(false);
                  }}
                  className={`px-3.5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all whitespace-nowrap ${
                    isDark
                      ? "text-rose-300 hover:bg-rose-500/15"
                      : "text-rose-600 hover:bg-rose-50"
                  }`}
                >
                  Logout
                </button>
              </div>
            </header>

            {/* KPI SUMMARY CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 mb-8 lg:mb-10">
              {kpiCards.map((card) => (
                <div
                  key={card.label}
                  className={`relative overflow-hidden rounded-3xl border p-5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 ${
                    isDark
                      ? "border-slate-800/90 bg-[#090E1A]/85 shadow-[0_14px_34px_rgba(0,0,0,0.35)] hover:border-sky-400/35"
                      : "border-slate-200 bg-white shadow-lg shadow-slate-200/40 hover:border-sky-300"
                  }`}
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${card.accent}`}
                  />
                  <div className="relative">
                    <div className="mb-4 flex items-center justify-between">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border ${card.iconBg}`}
                      >
                        {card.icon}
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] ${card.badgeClass}`}
                      >
                        {card.badge}
                      </span>
                    </div>

                    <p
                      className={`text-[10px] uppercase tracking-[0.2em] font-bold ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {card.label}
                    </p>
                    <h2
                      className={`mt-2 font-mono font-black tabular-nums truncate ${
                        card.isCompactValue ? "text-lg sm:text-xl pt-1" : "text-2xl sm:text-3xl"
                      } ${
                        card.valueColor ||
                        (isDark ? "text-slate-50" : "text-slate-900")
                      }`}
                    >
                      {card.value}
                    </h2>
                    <div
                      className={`mt-3.5 flex items-center gap-2 text-[11px] font-semibold ${card.footerColor}`}
                    >
                      {card.dotColor && (
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${card.dotColor}`}
                        />
                      )}
                      <span className="truncate">{card.footer}</span>
                    </div>
                  </div>
                </div>
              ))}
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
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className={`border rounded-3xl p-4 sm:p-6 lg:p-8 backdrop-blur-xl transition-all duration-300 ${
                    isDark
                      ? "bg-[#090E1A]/85 border-slate-800/90 text-slate-50 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
                      : "bg-white border-slate-200 shadow-xl shadow-slate-200/50 text-slate-900"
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

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div>
                      <h2
                        className={`text-xl sm:text-2xl font-black tracking-tight ${
                          isDark ? "text-slate-50" : "text-slate-900"
                        }`}
                      >
                        Swap Auditor & Logs
                      </h2>
                      <p
                        className={`text-xs mt-1 ${
                          isDark ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        Real-time audit log of user swap routes and verified
                        transaction hashes.
                      </p>
                    </div>

                    <div className="relative sm:max-w-xs w-full">
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        aria-label="Search transactions by user, asset, or hash"
                        className={`w-full border px-4 py-2.5 pl-10 rounded-xl text-xs font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 transition-all ${
                          isDark
                            ? "bg-[#060B16] border-slate-700/80 focus:border-sky-400 text-slate-100 placeholder:text-slate-500"
                            : "bg-slate-50 border-slate-300 focus:border-sky-500 focus:bg-white text-slate-900 placeholder:text-slate-400"
                        }`}
                        placeholder="Search by User, Asset, or Hash..."
                      />
                      <svg
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                    </div>
                  </div>

                  {txsLoading ? (
                    <div
                      className={`flex flex-col items-center justify-center gap-3 py-14 rounded-2xl border border-dashed font-mono text-xs uppercase tracking-wider ${
                        isDark
                          ? "border-slate-800 bg-[#060B16]/50 text-slate-400"
                          : "border-slate-200 bg-slate-50 text-slate-500"
                      }`}
                    >
                      <div className="h-5 w-5 border-2 border-sky-400/30 border-t-sky-400 rounded-full animate-spin" />
                      <span>Loading auditing indexes...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-8">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3
                            className={`text-xs sm:text-sm font-black uppercase tracking-wider flex items-center gap-2 ${
                              isDark ? "text-slate-100" : "text-slate-900"
                            }`}
                          >
                            <span className="text-[#00D4FF]">USDT</span>
                            <span className="text-slate-500">→</span>
                            <span className="text-[#00D4FF]">ToknixSWP</span>
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold font-mono tabular-nums border ${
                              isDark
                                ? "bg-sky-500/10 border-sky-400/25 text-sky-300"
                                : "bg-sky-50 border-sky-200 text-sky-700"
                            }`}
                          >
                            {usdtToToknixTxs.length} swaps
                          </span>
                        </div>
                        {renderTxTable(
                          usdtToToknixTxs,
                          "No USDT→ToknixSWP swaps found in the logs.",
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3
                            className={`text-xs sm:text-sm font-black uppercase tracking-wider flex items-center gap-2 ${
                              isDark ? "text-slate-100" : "text-slate-900"
                            }`}
                          >
                            <span className="text-[#00D4FF]">ToknixSWP</span>
                            <span className="text-slate-500">→</span>
                            <span className="text-[#00D4FF]">USDT</span>
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold font-mono tabular-nums border ${
                              isDark
                                ? "bg-sky-500/10 border-sky-400/25 text-sky-300"
                                : "bg-sky-50 border-sky-200 text-sky-700"
                            }`}
                          >
                            {toknixToUsdtTxs.length} swaps
                          </span>
                        </div>
                        {renderTxTable(
                          toknixToUsdtTxs,
                          "No ToknixSWP→USDT swaps found in the logs.",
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
