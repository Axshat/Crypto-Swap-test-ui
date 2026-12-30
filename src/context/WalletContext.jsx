import React, { createContext, useContext, useState, useEffect } from "react";

const WalletContext = createContext();

export const useWallet = () => useContext(WalletContext);

// ✅ Real deployed contract on BSC Testnet
export const CONTRACT_ADDRESS = "0x2C2856419b6Ee8E701474bF06ebe75a160070EeD";

// TST Token Contract
export const TST_ADDRESS = "0x18d5a42dd281EC98E48c2c01Eb34B3b4761c5467";

export const WalletProvider = ({ children }) => {
  const [walletAddress, setWalletAddress]       = useState(null);
  const [balance, setBalance]                   = useState("0.00");
  const [tstBalance, setTstBalance]             = useState("200.00");
  const [isDemo, setIsDemo]                     = useState(false);
  const [isTstBalanceReal, setIsTstBalanceReal] = useState(false);
  const [tokens, setTokens]                     = useState({});
  const [tokensLoading, setTokensLoading]       = useState(false);

  // ─── Theme State ──────────────────────────────────────────────────────────────
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("xswap_theme") || "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("xswap_theme", nextTheme);
  };

  const [swapState, setSwapState] = useState({
    status:     "idle",
    sellAmount: "",
    sellAsset:  "",
    getAmount:  "",
    getAsset:   "",
    txHash:     "",
    error:      "",
    message:    ""
  });

  const resetSwapState = () => {
    setSwapState({
      status:     "idle",
      sellAmount: "",
      sellAsset:  "",
      getAmount:  "",
      getAsset:   "",
      txHash:     "",
      error:      "",
      message:    ""
    });
  };

  // ─── Admin Auth ───────────────────────────────────────────────────────────────
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return localStorage.getItem("xswap_admin_session") === "true";
  });

  const loginAdmin = async (username, password) => {
    try {
      const res  = await fetch("http://localhost:8000/api/admin/login", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success) {
        setIsAdminLoggedIn(true);
        localStorage.setItem("xswap_admin_session", "true");
        return { success: true };
      }
      return { success: false, error: data.error || "Login failed" };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem("xswap_admin_session");
  };

  // ─── Token Fetch ──────────────────────────────────────────────────────────────
  const fetchTokens = async () => {
    try {
      setTokensLoading(true);
      const res    = await fetch("http://localhost:8000/api/token-price");
      const result = await res.json();

      if (result.success && result.data) {
        const tokenArray = Array.isArray(result.data) ? result.data : [result.data];
        const tokenMap   = {};

        tokenArray.forEach(t => {
          tokenMap[t.token_symbol] = {
            address:    t.contract_address,
            name:       t.token_name,
            symbol:     t.token_symbol,
            decimals:   18,
            priceInUSD: parseFloat(t.token_price)
          };
        });

        if (!tokenMap["tBNB"]) {
          tokenMap["tBNB"] = {
            address:    "0x0000000000000000000000000000000000000000",
            name:       "Test BNB",
            symbol:     "tBNB",
            decimals:   18,
            priceInUSD: 580
          };
        }

        setTokens(tokenMap);
      }
    } catch (err) {
      console.error("Token fetch failed:", err);
      setTokens({
        TST: {
          address:    TST_ADDRESS,
          name:       "Toknix Token",
          symbol:     "ToknixSWP",
          decimals:   18,
          priceInUSD: 0.01
        },
        tBNB: {
          address:    "0x0000000000000000000000000000000000000000",
          name:       "Test BNB",
          symbol:     "tBNB",
          decimals:   18,
          priceInUSD: 580
        }
      });
    } finally {
      setTokensLoading(false);
    }
  };

  useEffect(() => { fetchTokens(); }, []);

  // ─── Transaction Logger ───────────────────────────────────────────────────────
  const logTransaction = async (txData) => {
    try {
      await fetch("http://localhost:8000/api/swap", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(txData)
      });
    } catch (err) {
      console.error("Transaction log failed:", err);
    }
  };

  // ─── Network Switch ───────────────────────────────────────────────────────────
  const switchToBSCTestnet = async () => {
    if (!window.ethereum) return false;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x61" }]
      });
      return true;
    } catch (err) {
      if (err.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [{
              chainId:            "0x61",
              chainName:          "BSC Testnet",
              nativeCurrency:     { name: "tBNB", symbol: "tBNB", decimals: 18 },
              rpcUrls:            ["https://data-seed-prebsc-1-s1.bnbchain.org:8545"],
              blockExplorerUrls:  ["https://testnet.bscscan.com/"]
            }]
          });
          return true;
        } catch (addErr) {
          console.error("Failed to add BSC Testnet:", addErr);
        }
      }
      return false;
    }
  };

  // ─── Balance Updater ──────────────────────────────────────────────────────────
const updateBalance = async (address) => {
    if (!window.ethereum || isDemo || !address) return;
    try {
      const { ethers } = window;
      const provider   = new ethers.BrowserProvider(window.ethereum);

      // tBNB balance
      const balWei = await provider.getBalance(address);
      setBalance(parseFloat(ethers.formatEther(balWei)).toFixed(4));

      // TST balance - directly hardcoded address
      try {
        const minABI = [
          "function balanceOf(address owner) view returns (uint256)",
          "function decimals() view returns (uint8)"
        ];
        const contract = new ethers.Contract(
          "0x18d5a42dd281EC98E48c2c01Eb34B3b4761c5467", // ✅ Direct address
          minABI,
          provider
        );
        const decimals = await contract.decimals();
        const bal      = await contract.balanceOf(address);
        setTstBalance(parseFloat(ethers.formatUnits(bal, decimals)).toFixed(4));
        setIsTstBalanceReal(true);
      } catch (tokenErr) {
        console.error("TST balance fetch failed:", tokenErr);
        setIsTstBalanceReal(false);
      }

    } catch (err) {
      console.error("Balance update failed:", err);
    }
  };

  // ─── Wallet Connect ───────────────────────────────────────────────────────────
  const connectWallet = async (isDemoMode = false) => {
    if (isDemoMode) {
      setIsDemo(true);
      const hexChars = "0123456789abcdef";
      let randomAddr = "0x";
      for (let i = 0; i < 40; i++) randomAddr += hexChars[Math.floor(Math.random() * 16)];
      setWalletAddress(randomAddr);
      setBalance("0.0125");
      setTstBalance("200.00");
      setIsTstBalanceReal(false);
      return;
    }

    if (!window.ethereum) return alert("Please install MetaMask!");
    try {
      setIsDemo(false);
      await switchToBSCTestnet();
      const { ethers } = window;
      const provider   = new ethers.BrowserProvider(window.ethereum);
      const accounts   = await provider.send("eth_requestAccounts", []);
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        updateBalance(accounts[0]);
      }
    } catch (err) {
      console.error("Wallet connect error:", err);
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    setBalance("0.00");
    setIsDemo(false);
    setIsTstBalanceReal(false);
  };

  // NOTE: the legacy window.ethereum listeners (accountsChanged / chainChanged → page reload)
  // were removed. Wallet state is managed by Reown AppKit; inside in-app wallet browsers
  // (SafePal, Trust, etc.) the reload-on-chainChanged interrupted the AppKit connect flow.


  // ─── Backend Quote ────────────────────────────────────────────────────────────
  const getBackendQuote = async (tokenIn, tokenOut, amountIn) => {
    try {
      const res  = await fetch("http://localhost:8000/api/quote", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ tokenIn, tokenOut, amountIn })
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error("Quote fetch failed:", err);
      return null;
    }
  };

  // ─── Perform Swap ─────────────────────────────────────────────────────────────
  const performSwap = async (sellAmount, sellAsset, getAsset, getAmount) => {
    if (!walletAddress) {
      setSwapState({ status: "failed", error: "Please connect your wallet first!", message: "" });
      return;
    }

    const sellAmountFloat = parseFloat(sellAmount) || 0;

    // Balance check
    if (sellAsset === "TST" || sellAsset === "TXT") {
      if (parseFloat(tstBalance) < sellAmountFloat) {
        setSwapState({ status: "failed", error: `Insufficient ${sellAsset} balance! You have ${tstBalance} ${sellAsset}.`, message: "" });
        return;
      }
    } else if (sellAsset === "tBNB" || sellAsset === "BNB") {
      if (parseFloat(balance) < sellAmountFloat) {
        setSwapState({ status: "failed", error: `Insufficient tBNB balance! You have ${balance} tBNB.`, message: "" });
        return;
      }
    }

    try {
      setSwapState({ status: "preparing", message: "Fetching price quote from server...", sellAmount, sellAsset, getAmount, getAsset });

      const quote = await getBackendQuote(sellAsset, getAsset, sellAmount);
      if (!quote?.success) {
        setSwapState({ status: "failed", error: "Could not fetch price quote. Please try again.", message: "" });
        return;
      }

      const outAmount = parseFloat(quote.amountOut);

      // ──── DEMO MODE ────────────────────────────────────────────────────────────
      if (isDemo) {
        const mockTxHash = "0x" + Array.from({ length: 64 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join("");

        setSwapState({
          status: "sending",
          message: `[Demo] Swapping ${sellAmountFloat} ${sellAsset} → ${outAmount.toFixed(6)} ${getAsset}...`,
          sellAmount, sellAsset, getAmount: outAmount.toString(), getAsset, txHash: mockTxHash
        });

        await new Promise(r => setTimeout(r, 1800));

        if (sellAsset === "TST" || sellAsset === "TXT") {
          setTstBalance(prev => Math.max(parseFloat(prev) - sellAmountFloat, 0).toFixed(4));
          setBalance(prev    => (parseFloat(prev) + outAmount).toFixed(6));
        } else {
          setBalance(prev    => Math.max(parseFloat(prev) - sellAmountFloat, 0).toFixed(4));
          setTstBalance(prev => (parseFloat(prev) + outAmount).toFixed(4));
        }

        await logTransaction({ user: walletAddress, tokenIn: sellAsset, tokenOut: getAsset, amountIn: sellAmount, amountOut: outAmount.toString(), txHash: mockTxHash, isDemo: true });
        setSwapState({ status: "success", sellAmount, sellAsset, getAmount: outAmount.toString(), getAsset, txHash: mockTxHash, message: "Demo swap successful! Balances updated." });
        return;
      }

      // ──── REAL METAMASK MODE ───────────────────────────────────────────────────
      if (!window.ethereum) {
        setSwapState({ status: "failed", error: "Please install MetaMask!", message: "" });
        return;
      }

      const { ethers } = window;
      const provider   = new ethers.BrowserProvider(window.ethereum);
      const signer     = await provider.getSigner();

      const erc20ABI = [
        "function approve(address spender, uint256 amount) public returns (bool)",
        "function allowance(address owner, address spender) view returns (uint256)",
        "function decimals() view returns (uint8)"
      ];

      // ✅ Real contract ABI — CryptoSwipe functions
      const swapABI = [
        "function swapTSTtoBNB(uint256 tstAmount) external",
        "function swapBNBtoTST() external payable"
      ];

      const swapContract = new ethers.Contract(CONTRACT_ADDRESS, swapABI, signer);

      // ──── TST → tBNB ──────────────────────────────────────────────────────────
      if ((sellAsset === "TST" || sellAsset === "TXT") && (getAsset === "tBNB" || getAsset === "BNB")) {
        const tstContract = new ethers.Contract(TST_ADDRESS, erc20ABI, signer);
        const amountInWei = ethers.parseUnits(sellAmount, 18);

        // Check allowance
        setSwapState(prev => ({ ...prev, message: "Checking TST allowance..." }));
        const allowance = await tstContract.allowance(walletAddress, CONTRACT_ADDRESS);

        if (allowance < amountInWei) {
          setSwapState(prev => ({ ...prev, status: "approving", message: `Approve ${sellAmount} TST in MetaMask...` }));
          const approveTx = await tstContract.approve(CONTRACT_ADDRESS, amountInWei);
          setSwapState(prev => ({ ...prev, status: "confirming", txHash: approveTx.hash, message: "Waiting for approval..." }));
          await approveTx.wait();
        }

        // Execute swap
        setSwapState(prev => ({ ...prev, status: "sending", message: "Sign swap transaction in MetaMask..." }));
        const swapTx = await swapContract.swapTSTtoBNB(amountInWei);
        setSwapState(prev => ({ ...prev, status: "confirming", txHash: swapTx.hash, message: "Waiting for blockchain confirmation..." }));
        await swapTx.wait();

        await logTransaction({ user: walletAddress, tokenIn: sellAsset, tokenOut: getAsset, amountIn: sellAmount, amountOut: outAmount.toString(), txHash: swapTx.hash, isDemo: false });
        updateBalance(walletAddress);
        setSwapState({ status: "success", sellAmount, sellAsset, getAmount: outAmount.toString(), getAsset, txHash: swapTx.hash, message: "Swap completed successfully!" });

      // ──── tBNB → TST ──────────────────────────────────────────────────────────
      } else if ((sellAsset === "tBNB" || sellAsset === "BNB") && (getAsset === "TST" || getAsset === "TXT")) {
        const bnbAmountWei = ethers.parseEther(sellAmount);

        setSwapState(prev => ({ ...prev, status: "sending", message: "Sign swap transaction in MetaMask..." }));
        const swapTx = await swapContract.swapBNBtoTST({ value: bnbAmountWei });
        setSwapState(prev => ({ ...prev, status: "confirming", txHash: swapTx.hash, message: "Waiting for blockchain confirmation..." }));
        await swapTx.wait();

        await logTransaction({ user: walletAddress, tokenIn: sellAsset, tokenOut: getAsset, amountIn: sellAmount, amountOut: outAmount.toString(), txHash: swapTx.hash, isDemo: false });
        updateBalance(walletAddress);
        setSwapState({ status: "success", sellAmount, sellAsset, getAmount: outAmount.toString(), getAsset, txHash: swapTx.hash, message: "Swap completed successfully!" });

      } else {
        setSwapState({ status: "failed", error: "Unsupported token pair.", message: "" });
      }

    } catch (err) {
      console.error("Swap error:", err);
      setSwapState({
        status:  "failed",
        error:   err.code === "ACTION_REJECTED" || err.message?.includes("rejected")
          ? "Transaction rejected in MetaMask."
          : err.reason || err.message || "Swap transaction failed.",
        message: ""
      });
    }
  };

  // ─── Context Value ────────────────────────────────────────────────────────────
  return (
    <WalletContext.Provider
      value={{
        walletAddress,
        balance,
        tstBalance,
        setTstBalance,
        isDemo,
        setIsDemo,
        isTstBalanceReal,
        setIsTstBalanceReal,
        connectWallet,
        disconnectWallet,
        performSwap,
        getBackendQuote,
        tokens,
        tokensLoading,
        fetchTokens,
        isAdminLoggedIn,
        loginAdmin,
        logoutAdmin,
        swapState,
        resetSwapState,
        theme,
        toggleTheme
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};