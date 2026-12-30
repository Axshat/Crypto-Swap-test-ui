import React, { useState, useRef, useEffect } from "react";
import {
  useAppKit,
  useAppKitAccount,
  useAppKitProvider,
} from "@reown/appkit/react";
import { Contract, ethers } from "ethers";
import SwapAbi from "../../utils/swap.abi.json";
import TokenAbi from "../../utils/token.abi.json";
import { toast } from "react-toastify";
import { useWallet } from "../../context/WalletContext";

export default function SwapWidget() {
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider("eip155");
  const { theme } = useWallet();

  const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;
  const mockUsdtContractAddress = import.meta.env
    .VITE_MOCKUSDT_CONTRACT_ADDRESS;
  const mockToknixSWPContractAddress = import.meta.env.VITE_MOCKTOKNIXSWP_CONTRACT_ADDRESS;

  const debounceRef = useRef(null);
  const [isRotated, setIsRotated] = useState(false);
  const [sellAsset, setSellAsset] = useState("ToknixSWP");
  const [getAsset, setGetAsset] = useState("USDT");
  const [sellAmount, setSellAmount] = useState("");
  const [getAmount, setGetAmount] = useState("");

  const [sellAmountLoader, setSellAmountLoader] = useState(false);
  const [getAmountLoader, setGetAmountLoader] = useState(false);
  const [swapLoader, setSwapLoader] = useState(false);

  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [modalTarget, setModalTarget] = useState(null);
  const [mockUsdtBalance, setMockUsdtBalance] = useState("");
  const [mockToknixSWPBalance, setMockToknixSWPBalance] = useState("");
  const [getSwapRate, setGetSwapRate] = useState("");
  const [minSwapAmountUSDT, setMinSwapAmountUSDT] = useState("0");
  const [maxSwapAmountUSDT, setMaxSwapAmountUSDT] = useState("0");
  const [usdtToToknixSWPFeeEnabled, setUsdtToToknixSWPFeeEnabled] = useState(false);
  const [ToknixSWPToUsdtFeeEnabled, setToknixSWPToUsdtFeeEnabled] = useState(false);
  const [usdtToToknixSWPFeeBps, setUsdtToToknixSWPFeeBps] = useState(0);
  const [ToknixSWPToUsdtFeeBps, setToknixSWPToUsdtFeeBps] = useState(0);
  const [usdtToToknixSWPSwapEnabled, setUsdtToToknixSWPSwapEnabled] = useState(true);
  const [ToknixSWPToUsdtSwapEnabled, setToknixSWPToUsdtSwapEnabled] = useState(true);
  const [txState, setTxState] = useState({ status: "idle", hash: "", error: "" });

  const TOKENS = [
    {
      symbol: "USDT",
      name: "Tether USD",
      balance: mockUsdtBalance,
      decimals: 18,
      address: mockUsdtContractAddress,
    },
    {
      symbol: "ToknixSWP",
      name: "Toknix Token",
      balance: mockToknixSWPBalance,
      decimals: 18,
      address: mockToknixSWPContractAddress,
    },
  ];

  const debounce = (value, fn) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (value) fn(value);
    }, 400);
  };

  const handleSellChange = (value) => {
    setSellAmount(value);
    debounce(value, getPreviewSwapAtoB);
  };

  const handleGetChange = (value) => {
    setGetAmount(value);
    debounce(value, getPreviewSwapBtoA);
  };

  const getPreviewSwapBtoA = async (amount) => {
    if (!amount || isNaN(amount)) return;
    try {
      isRotated ? setGetAmountLoader(true) : setSellAmountLoader(true);
      const parsedAmount = ethers.utils.parseUnits(amount, 18);
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const swapContract = new ethers.Contract(swapContractAddress, SwapAbi, signer);
      const preview = await swapContract.previewSwapAtoB(parsedAmount);
      const formatted = ethers.utils.formatUnits(preview.amountToknixSWP, 18);
      setSellAmount(formatted);
    } catch (error) {
      console.error("Error in getPreviewSwapBtoA:", error);
    } finally {
      isRotated ? setGetAmountLoader(false) : setSellAmountLoader(false);
    }
  };

  const getPreviewSwapAtoB = async (amount) => {
    if (!amount || isNaN(amount)) return;
    try {
      isRotated ? setSellAmountLoader(true) : setGetAmountLoader(true);
      const parsedAmount = ethers.utils.parseUnits(amount, 18);
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const swapContract = new ethers.Contract(swapContractAddress, SwapAbi, signer);
      const preview = await swapContract.previewSwapBtoA(parsedAmount);
      const formatted = ethers.utils.formatUnits(preview.amountUSDT, 18);
      setGetAmount(formatted);
    } catch (error) {
      console.error("Error in getPreviewSwapAtoB:", error);
    } finally {
      isRotated ? setSellAmountLoader(false) : setGetAmountLoader(false);
    }
  };

  const checkApproval = async (amount) => {
    const provider = new ethers.providers.Web3Provider(walletProvider);
    const signer = await provider.getSigner();
    const tokenContract = new ethers.Contract(
      isRotated ? mockUsdtContractAddress : mockToknixSWPContractAddress,
      TokenAbi,
      signer,
    );
    const allowance = await tokenContract.allowance(address, swapContractAddress);
    if (allowance.lt(amount)) {
      const approveTxn = await tokenContract.approve(swapContractAddress, amount);
      await approveTxn.wait();
    }
  };

  const performSwapTxn = async () => {
    const amount = isRotated ? getAmount : sellAmount;
    if (!amount || isNaN(amount)) return;
    try {
      setSwapLoader(true);
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const parsedAmount = ethers.utils.parseUnits(amount, 18);
      const signer = await provider.getSigner();
      const swapContract = new ethers.Contract(swapContractAddress, SwapAbi, signer);

      await checkApproval(parsedAmount);

      const swap = isRotated
        ? await swapContract.swapUSDT(parsedAmount, { gasLimit: 210000 })
        : await swapContract.swapToknixSWP(parsedAmount, { gasLimit: 210000 });

      setTxState({ status: "pending", hash: swap.hash, error: "" });
      const receipt = await swap.wait();
      setTxState({ status: "success", hash: receipt.transactionHash, error: "" });

      setGetAmount("");
      setSellAmount("");
      toast.success("Swap successful", { position: "top-center" });
      fetchBalances();
    } catch (error) {
      console.error("Error in performSwapTxn:", error);
      setTxState({ status: "idle", hash: "", error: "" });
      toast.error(error?.reason || "Swap failed", { position: "top-center" });
    } finally {
      setSwapLoader(false);
    }
  };

  const handleSwapAssets = () => {
    const prevSell = sellAsset;
    const prevGet = getAsset;
    setIsRotated(!isRotated);
    setSellAsset(prevGet);
    setGetAsset(prevSell);
  };

  useEffect(() => {
    if (isRotated) {
      debounce(sellAmount, getPreviewSwapBtoA);
      setGetAmount(sellAmount);
    } else {
      debounce(getAmount, getPreviewSwapAtoB);
      setSellAmount(getAmount);
    }
  }, [isRotated]);

  const getTokenBalance = async (tokenAddress) => {
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(tokenAddress, TokenAbi, signer);
      return await contract.balanceOf(address);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchBalances = async () => {
    try {
      const usdtBalance = await getTokenBalance(mockUsdtContractAddress);
      setMockUsdtBalance(ethers.utils.formatUnits(usdtBalance, 18));

      const ToknixSWPBalance = await getTokenBalance(mockToknixSWPContractAddress);
      setMockToknixSWPBalance(ethers.utils.formatUnits(ToknixSWPBalance, 18));
    } catch (error) {
      console.error("Error fetching balances:", error);
    }
  };

  useEffect(() => {
    if (isConnected) {
      fetchBalances();
      const getSwapRateFunction = async () => {
        try {
          const provider = new ethers.providers.Web3Provider(walletProvider);
          const signer = await provider.getSigner();
          const contract = new Contract(swapContractAddress, SwapAbi, signer);
          const rate = await contract.swapRate();
          setGetSwapRate(ethers.utils.formatUnits(rate, 6));
        } catch (error) {
          console.log(error);
        }
      };
      getSwapRateFunction();

      const getSwapLimitsFunction = async () => {
        try {
          const provider = new ethers.providers.Web3Provider(walletProvider);
          const signer = await provider.getSigner();
          const contract = new Contract(swapContractAddress, SwapAbi, signer);
          const [min, max] = await Promise.all([
            contract.minSwapAmountUSDT(),
            contract.maxSwapAmountUSDT(),
          ]);
          setMinSwapAmountUSDT(ethers.utils.formatUnits(min, 18));
          setMaxSwapAmountUSDT(ethers.utils.formatUnits(max, 18));
        } catch (error) {
          console.log(error);
        }
      };
      getSwapLimitsFunction();

      const getSwapFeeFunction = async () => {
        try {
          const provider = new ethers.providers.Web3Provider(walletProvider);
          const signer = await provider.getSigner();
          const contract = new Contract(swapContractAddress, SwapAbi, signer);
          const [usdtToToknixSWPEnabled, ToknixSWPToUsdtEnabled, usdtToToknixSWPBps, ToknixSWPToUsdtBps] =
            await Promise.all([
              contract.usdtToToknixSWPFeeEnabled(),
              contract.ToknixSWPToUsdtFeeEnabled(),
              contract.usdtToToknixSWPFeeBps(),
              contract.ToknixSWPToUsdtFeeBps(),
            ]);
          setUsdtToToknixSWPFeeEnabled(usdtToToknixSWPEnabled);
          setToknixSWPToUsdtFeeEnabled(ToknixSWPToUsdtEnabled);
          setUsdtToToknixSWPFeeBps(Number(usdtToToknixSWPBps));
          setToknixSWPToUsdtFeeBps(Number(ToknixSWPToUsdtBps));
        } catch (error) {
          console.log(error);
        }
      };
      getSwapFeeFunction();

      const getSwapPauseFunction = async () => {
        try {
          const provider = new ethers.providers.Web3Provider(walletProvider);
          const signer = await provider.getSigner();
          const contract = new Contract(swapContractAddress, SwapAbi, signer);
          const [usdtToToknixSWPOn, ToknixSWPToUsdtOn] = await Promise.all([
            contract.usdtToToknixSWPSwapEnabled(),
            contract.ToknixSWPToUsdtSwapEnabled(),
          ]);
          setUsdtToToknixSWPSwapEnabled(usdtToToknixSWPOn);
          setToknixSWPToUsdtSwapEnabled(ToknixSWPToUsdtOn);
        } catch (error) {
          console.log(error);
        }
      };
      getSwapPauseFunction();
    }
  }, [isConnected]);

  const sellDisplayValue = isRotated || sellAsset === "USDT" ? getAmount : sellAmount;
  const getDisplayValue = isRotated || getAsset === "ToknixSWP" ? sellAmount : getAmount;
  const usdtInputAmount = sellAsset === "USDT" ? sellDisplayValue : getDisplayValue;

  const usdtAmountNum = parseFloat(usdtInputAmount);
  const minNum = parseFloat(minSwapAmountUSDT);
  const maxNum = parseFloat(maxSwapAmountUSDT);
  const limitError =
    usdtInputAmount && !isNaN(usdtAmountNum)
      ? usdtAmountNum < minNum
        ? `Minimum swap is ${minSwapAmountUSDT} USDT`
        : maxNum > 0 && usdtAmountNum > maxNum
          ? `Maximum swap is ${maxSwapAmountUSDT} USDT`
          : ""
      : "";

  const pauseError = isRotated
    ? !usdtToToknixSWPSwapEnabled && "USDT→ToknixSWP swaps are currently paused"
    : !ToknixSWPToUsdtSwapEnabled && "ToknixSWP→USDT swaps are currently paused";

  const getInputFontSize = (amount) => {
    const len = String(amount || "").length;
    if (len <= 7) return "clamp(1.75rem, 6vw, 2.5rem)";
    if (len <= 11) return "clamp(1.35rem, 4.8vw, 1.9rem)";
    return "clamp(1.1rem, 3.8vw, 1.4rem)";
  };

  return (
    <div className="swap-workbench-stack">
      <div className="swap-widget-shell relative w-full mx-auto rounded-[28px] p-[2px] bg-gradient-to-b from-brand-primary-hover via-brand-primary to-brand-muted shadow-lg shadow-brand-primary/20">
        <div
          className="swap-widget-panel bg-gradient-to-b from-brand-muted via-brand-subtle to-bg-base bg-cover bg-center bg-no-repeat rounded-[26px] w-full h-full p-4 sm:p-6 shadow-inner"
          style={{ backgroundImage: "url('/mobile/toknix-bg.png')" }}
        >
          <div className="swap-mobile-heading">
            <div className="swap-mobile-brand">
              <span className="swap-mobile-logo-frame">
                <img src="/brand/toknix-logo.png" alt="TOKNIX" />
              </span>
              <span>Toknix</span>
            </div>
            <button
              type="button"
              className="swap-mobile-wallet"
              onClick={() => open()}
              aria-label={address ? "Manage connected wallet" : "Connect wallet"}
            >
              <i />
              {address
                ? `${address.substring(0, 5)}...${address.substring(address.length - 4)}`
                : "Connect Wallet"}
            </button>
            <div className="swap-mobile-title">
              <div>
                <span className="swap-mobile-eyebrow">ToknixSWP / USDT</span>
                <h1>Swap Ticket</h1>
              </div>
              <span className="swap-mobile-slippage">Low slippage</span>
            </div>
          </div>

          {/* HEADER */}
          <div className="swap-desktop-heading flex items-center gap-3 mb-4 px-1">
            <h3 className="font-black text-xl sm:text-2xl text-transparent bg-clip-text bg-gradient-to-b from-brand-primary-hover to-brand-primary drop-shadow-md">
              Swap Ticket
            </h3>
            <span className="swap-desktop-pair">ToknixSWP / USDT</span>
            <button
              type="button"
              className="swap-heading-wallet"
              onClick={() => open()}
            >
              Connect Wallet
            </button>
          </div>

          {/* SWAP CARD BODY */}
          <div className="swap-card-body">
            {/* SWAP INPUTS + ACTION BUTTON HORIZONTAL ROW */}
            <div className="swap-workbench-row">
              {/* SELL BOX */}
              <div className="swap-field w-full rounded-[18px] py-3 px-4 bg-bg-card/90 border border-border-brand/40 shadow-inner hover:border-brand-primary/60 transition-colors">
                <div className="flex justify-between items-center mb-1.5 text-xs sm:text-sm">
                  <label className="font-bold text-text-brand uppercase tracking-wider">Send</label>
                  <span className="text-text-brand font-semibold text-xs truncate max-w-[160px]">
                    Bal: {sellAsset === "ToknixSWP" ? (mockToknixSWPBalance || "0") : (mockUsdtBalance || "0")}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  {sellAmountLoader ? (
                    <div className="flex-1 flex items-center gap-2 min-w-0 h-10 sm:h-12">
                      <div className="w-5 h-5 border-2 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin" />
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={isRotated || sellAsset === "USDT" ? getAmount : sellAmount}
                      onChange={(e) => {
                        isRotated || sellAsset === "USDT"
                          ? handleGetChange(e.target.value)
                          : handleSellChange(e.target.value);
                      }}
                      style={{ fontSize: getInputFontSize(sellAmount) }}
                      className="swap-amount-input flex-1 min-w-0 h-10 sm:h-12 bg-transparent outline-none font-bold text-transparent bg-clip-text bg-gradient-to-b from-brand-primary-hover to-brand-primary placeholder:text-brand-muted caret-brand-primary-hover"
                      placeholder="0"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setModalTarget("sell");
                      setIsTokenModalOpen(true);
                    }}
                    className="swap-token-button flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-b from-bg-card to-bg-base border border-border-brand hover:border-brand-primary-hover shadow-md transition-all cursor-pointer"
                  >
                    <span className="swap-token-icon w-6 h-6 rounded-full bg-gradient-to-br from-brand-primary-hover to-brand-muted text-bg-base flex items-center justify-center text-xs font-black shadow-inner">
                      {sellAsset[0]}
                    </span>
                    <span className="swap-token-symbol text-sm font-black text-text-primary">{sellAsset}</span>
                    <svg className="w-4 h-4 text-text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* CENTER SWAP BUTTON */}
              <div className="swap-direction-wrap flex items-center justify-center z-10">
                <button
                  onClick={handleSwapAssets}
                  type="button"
                  className="swap-direction-button w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-brand-primary-hover bg-gradient-to-b from-brand-muted to-brand-subtle flex items-center justify-center hover:scale-105 active:scale-95 shadow-md transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4 text-brand-primary-hover" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                  </svg>
                </button>
              </div>

              {/* GET BOX */}
              <div className="swap-field w-full rounded-[18px] py-3 px-4 bg-bg-card/90 border border-border-brand/40 shadow-inner hover:border-brand-primary/60 transition-colors">
                <div className="flex justify-between items-center mb-1.5 text-xs sm:text-sm">
                  <label className="font-bold text-text-brand uppercase tracking-wider">Receive</label>
                  <span className="text-text-brand font-semibold text-xs truncate max-w-[160px]">
                    Bal: {getAsset === "ToknixSWP" ? (mockToknixSWPBalance || "0") : (mockUsdtBalance || "0")}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  {getAmountLoader ? (
                    <div className="flex-1 flex items-center gap-2 min-w-0 h-10 sm:h-12">
                      <div className="w-5 h-5 border-2 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin" />
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={isRotated || getAsset === "ToknixSWP" ? sellAmount : getAmount}
                      onChange={(e) => {
                        isRotated || getAsset === "ToknixSWP"
                          ? handleSellChange(e.target.value)
                          : handleGetChange(e.target.value);
                      }}
                      style={{ fontSize: getInputFontSize(getAmount) }}
                      className="swap-amount-input flex-1 min-w-0 h-10 sm:h-12 bg-transparent outline-none font-bold text-transparent bg-clip-text bg-gradient-to-b from-brand-primary-hover to-brand-primary placeholder:text-brand-muted caret-brand-primary-hover"
                      placeholder="0"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setModalTarget("get");
                      setIsTokenModalOpen(true);
                    }}
                    className="swap-token-button flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-b from-bg-card to-bg-base border border-border-brand hover:border-brand-primary-hover shadow-md transition-all cursor-pointer"
                  >
                    <span className="swap-token-icon w-6 h-6 rounded-full bg-gradient-to-br from-brand-primary-hover to-brand-muted text-bg-base flex items-center justify-center text-xs font-black shadow-inner">
                      {getAsset[0]}
                    </span>
                    <span className="swap-token-symbol text-sm font-black text-text-primary">{getAsset}</span>
                    <svg className="w-4 h-4 text-text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* ACTION BUTTON */}
              <div className="swap-action-wrap">
                {!address ? (
                  <button
                    onClick={() => open()}
                    className="swap-action-button w-full h-full min-h-[56px] rounded-2xl bg-gradient-to-b from-brand-primary-hover via-brand-primary to-brand-muted hover:brightness-110 active:brightness-95 text-bg-base font-black text-sm sm:text-base shadow-lg shadow-brand-primary/40 transition-all cursor-pointer tracking-wide flex items-center justify-center border border-transparent px-5"
                  >
                    Connect Wallet
                  </button>
                ) : (
                  <button
                    onClick={performSwapTxn}
                    disabled={swapLoader || !(isRotated ? getAmount : sellAmount) || !!limitError || !!pauseError}
                    className={`swap-action-button w-full h-full min-h-[56px] rounded-2xl font-black text-sm sm:text-base transition-all tracking-wide shadow-lg flex items-center justify-center border px-5 ${swapLoader || !(isRotated ? getAmount : sellAmount) || !!limitError || !!pauseError
                      ? "bg-bg-card text-brand-muted border-border-brand/50 cursor-not-allowed"
                      : "bg-gradient-to-b from-brand-primary-hover via-brand-primary to-brand-muted hover:brightness-110 active:brightness-95 text-bg-base border-transparent cursor-pointer shadow-lg shadow-brand-primary/40"
                      }`}
                  >
                    {swapLoader ? (
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        <span>Swapping...</span>
                      </div>
                    ) : pauseError ? (
                      "Paused"
                    ) : limitError ? (
                      "Out of limits"
                    ) : (
                      `Swap ${sellAsset}`
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* ERROR / STATUS MESSAGE CONTAINER */}
            {(pauseError || limitError) && (
              <div className="px-1 mt-2.5 flex items-center">
                <p className="text-xs sm:text-sm font-semibold text-text-brand truncate">
                  {pauseError || limitError}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DETAILS SECTION - 3 SIDE-BY-SIDE CARDS */}
      <div className="swap-details swap-stats-row text-xs sm:text-sm text-text-brand">
        <div className="swap-stat-card yswap-rate-row flex justify-between items-center">
          <span className="font-medium text-xs uppercase tracking-wider">Rate</span>
          <span className="font-bold text-xs sm:text-sm text-text-primary">1 USDT = {getSwapRate || "1.0"} ToknixSWP</span>
        </div>
        <div className="swap-stat-card swap-limits-row flex justify-between items-center">
          <span className="font-medium text-xs uppercase tracking-wider">Limits</span>
          <span className="font-bold text-xs sm:text-sm text-text-primary">
            {minSwapAmountUSDT || "1.0"} - {maxNum > 0 ? maxSwapAmountUSDT : "10000000.0"} USDT
          </span>
        </div>
        <div className="swap-stat-card swap-fee-row flex justify-between items-center">
          <span className="font-medium text-xs uppercase tracking-wider">Protocol Fee</span>
          <span className="font-bold text-xs sm:text-sm text-text-primary">
            {(isRotated ? usdtToToknixSWPFeeEnabled : ToknixSWPToUsdtFeeEnabled)
              ? `${((isRotated ? usdtToToknixSWPFeeBps : ToknixSWPToUsdtFeeBps) / 100).toString()}%`
              : "0%"}
          </span>
        </div>
      </div>

      {/* TOKEN SELECTOR MODAL */}
      {isTokenModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            className="absolute inset-0 bg-bg-base/70 backdrop-blur-sm"
            onClick={() => setIsTokenModalOpen(false)}
          />
          <div className="relative w-full max-w-xs sm:max-w-sm bg-bg-card border border-border-accent/40 rounded-3xl p-4 sm:p-6 shadow-2xl shadow-accent-primary/15">
            <div className="flex justify-between items-center mb-3 sm:mb-4">
              <h3 className="font-bold text-lg sm:text-xl text-text-primary">Select a token</h3>
              <button onClick={() => setIsTokenModalOpen(false)} className="text-text-secondary hover:text-text-primary cursor-pointer transition-colors">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              {TOKENS.map((token) => (
                <button
                  key={token.symbol}
                  onClick={() => {
                    if (modalTarget === "sell") {
                      if (getAsset === token.symbol) {
                        setSellAsset(token.symbol);
                        setGetAsset(TOKENS.find((t) => t.symbol !== token.symbol)?.symbol);
                      } else {
                        setSellAsset(token.symbol);
                      }
                    } else {
                      if (sellAsset === token.symbol) {
                        setGetAsset(token.symbol);
                        setSellAsset(TOKENS.find((t) => t.symbol !== token.symbol)?.symbol);
                      } else {
                        setGetAsset(token.symbol);
                      }
                    }
                    setSellAmount("");
                    setGetAmount("");
                    setIsTokenModalOpen(false);
                  }}
                  className="flex items-center gap-3 w-full p-3 sm:p-3.5 rounded-2xl bg-bg-surface/90 border border-border-subtle hover:border-border-accent/60 transition-colors text-left cursor-pointer"
                >
                  <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-accent-primary to-accent-subtle border border-border-accent/50 text-text-primary flex items-center justify-center font-black text-sm sm:text-base">
                    {token.symbol[0]}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-bold text-sm sm:text-base text-text-primary">{token.symbol}</span>
                    <span className="text-xs sm:text-sm text-text-secondary">{token.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

