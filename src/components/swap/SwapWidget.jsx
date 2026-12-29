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
  const mockKryvexswpContractAddress = import.meta.env.VITE_MOCKKRYVEXSWP_CONTRACT_ADDRESS;

  const debounceRef = useRef(null);
  const [isRotated, setIsRotated] = useState(false);
  const [sellAsset, setSellAsset] = useState("Kryvexswp");
  const [getAsset, setGetAsset] = useState("USDT");
  const [sellAmount, setSellAmount] = useState("");
  const [getAmount, setGetAmount] = useState("");

  const [sellAmountLoader, setSellAmountLoader] = useState(false);
  const [getAmountLoader, setGetAmountLoader] = useState(false);
  const [swapLoader, setSwapLoader] = useState(false);

  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [modalTarget, setModalTarget] = useState(null);
  const [mockUsdtBalance, setMockUsdtBalance] = useState("");
  const [mockKryvexswpBalance, setMockKryvexswpBalance] = useState("");
  const [getSwapRate, setGetSwapRate] = useState("");
  const [minSwapAmountUSDT, setMinSwapAmountUSDT] = useState("0");
  const [maxSwapAmountUSDT, setMaxSwapAmountUSDT] = useState("0");
  const [usdtToKryvexswpFeeEnabled, setUsdtToKryvexswpFeeEnabled] = useState(false);
  const [KryvexswpToUsdtFeeEnabled, setKryvexswpToUsdtFeeEnabled] = useState(false);
  const [usdtToKryvexswpFeeBps, setUsdtToKryvexswpFeeBps] = useState(0);
  const [KryvexswpToUsdtFeeBps, setKryvexswpToUsdtFeeBps] = useState(0);
  const [usdtToKryvexswpSwapEnabled, setUsdtToKryvexswpSwapEnabled] = useState(true);
  const [KryvexswpToUsdtSwapEnabled, setKryvexswpToUsdtSwapEnabled] = useState(true);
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
      symbol: "Kryvexswp",
      name: "Kryvex Token",
      balance: mockKryvexswpBalance,
      decimals: 18,
      address: mockKryvexswpContractAddress,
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
      const formatted = ethers.utils.formatUnits(preview.amountKryvexswp, 18);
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
      isRotated ? mockUsdtContractAddress : mockKryvexswpContractAddress,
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
        : await swapContract.swapKryvexswp(parsedAmount, { gasLimit: 210000 });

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

      const KryvexswpBalance = await getTokenBalance(mockKryvexswpContractAddress);
      setMockKryvexswpBalance(ethers.utils.formatUnits(KryvexswpBalance, 18));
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
          const [usdtToKryvexswpEnabled, KryvexswpToUsdtEnabled, usdtToKryvexswpBps, KryvexswpToUsdtBps] =
            await Promise.all([
              contract.usdtToKryvexswpFeeEnabled(),
              contract.KryvexswpToUsdtFeeEnabled(),
              contract.usdtToKryvexswpFeeBps(),
              contract.KryvexswpToUsdtFeeBps(),
            ]);
          setUsdtToKryvexswpFeeEnabled(usdtToKryvexswpEnabled);
          setKryvexswpToUsdtFeeEnabled(KryvexswpToUsdtEnabled);
          setUsdtToKryvexswpFeeBps(Number(usdtToKryvexswpBps));
          setKryvexswpToUsdtFeeBps(Number(KryvexswpToUsdtBps));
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
          const [usdtToKryvexswpOn, KryvexswpToUsdtOn] = await Promise.all([
            contract.usdtToKryvexswpSwapEnabled(),
            contract.KryvexswpToUsdtSwapEnabled(),
          ]);
          setUsdtToKryvexswpSwapEnabled(usdtToKryvexswpOn);
          setKryvexswpToUsdtSwapEnabled(KryvexswpToUsdtOn);
        } catch (error) {
          console.log(error);
        }
      };
      getSwapPauseFunction();
    }
  }, [isConnected]);

  const sellDisplayValue = isRotated || sellAsset === "USDT" ? getAmount : sellAmount;
  const getDisplayValue = isRotated || getAsset === "Kryvexswp" ? sellAmount : getAmount;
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
    ? !usdtToKryvexswpSwapEnabled && "USDT→Kryvexswp swaps are currently paused"
    : !KryvexswpToUsdtSwapEnabled && "Kryvexswp→USDT swaps are currently paused";

  const getInputFontSize = (amount) => {
    const len = String(amount || "").length;
    if (len <= 7) return "clamp(1.75rem, 6vw, 2.5rem)";
    if (len <= 11) return "clamp(1.35rem, 4.8vw, 1.9rem)";
    return "clamp(1.1rem, 3.8vw, 1.4rem)";
  };

  return (
    <div className="relative w-full max-w-[440px] lg:max-w-5xl mx-auto font-sans text-[#141B4D] space-y-4">
      {/* TOP RISOGRAPH BANNER CARD */}
      <div className="rounded-[18px] bg-[#141B4D] border-2 border-[#141B4D] shadow-[6px_6px_0px_#141B4D] overflow-hidden flex flex-col lg:flex-row">
        <div className="relative h-24 lg:h-auto lg:w-[38%] bg-gradient-to-br from-[#FDE68A]/50 via-[#FAF6EC] to-[#BFDBFE]/50 flex items-center justify-center overflow-hidden p-4 border-b-2 lg:border-b-0 lg:border-r-2 border-[#141B4D]">
          {/* Risograph halftone/orbit rings */}
          <div className="w-20 h-20 rounded-full border-2 border-dashed border-[#1D4ED8]/50 flex items-center justify-center animate-[spin_24s_linear_infinite]">
            <div className="w-12 h-12 rounded-full border-2 border-[#FF4D2D]/60" />
          </div>
          <div className="absolute flex items-center gap-6">
            <span className="w-9 h-9 rounded-full bg-[#1D4ED8] border-2 border-[#141B4D] shadow-[2px_2px_0px_#141B4D] text-white font-mono font-bold text-xs flex items-center justify-center -rotate-6">
              K
            </span>
            <span className="w-9 h-9 rounded-full bg-[#FF4D2D] border-2 border-[#141B4D] shadow-[2px_2px_0px_#141B4D] text-white font-mono font-bold text-xs flex items-center justify-center rotate-6">
              $
            </span>
          </div>
        </div>
        <div className="flex-1 text-[#FAF6EC] p-4 sm:p-5 lg:p-6 flex flex-col justify-center gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FFE066] text-[#141B4D]">
              Workbench Mode
            </span>
            <span className="font-mono text-xs text-[#FFE066] font-bold">
              1 USDT = {getSwapRate || "1.0"} Kryvexswp
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-white">
            Side-by-Side Token Press
          </h2>
          <p className="text-xs sm:text-sm text-[#FAF6EC]/80 max-w-xl">
            Compare input and settlement side by side on a wide desk with instant on-chain execution.
          </p>
        </div>
      </div>

      {/* MAIN SWAP TICKET CARD */}
      <div className="rounded-[18px] bg-[#FAF6EC] border-2 border-[#141B4D] shadow-[6px_6px_0px_#141B4D] p-4 sm:p-5 lg:p-6">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-4 px-1">
          <div className="flex items-center gap-3">
            <h3 className="font-bold text-xl sm:text-2xl text-[#141B4D] tracking-tight">
              Swap Ticket
            </h3>
            <span className="hidden sm:inline-flex font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-white text-[#141B4D] border-2 border-[#141B4D]">
              {sellAsset} / {getAsset}
            </span>
          </div>
          <button
            type="button"
            onClick={() => open()}
            className="sm:hidden font-mono text-xs font-bold px-3 py-1.5 rounded-full bg-[#FFE066] text-[#141B4D] border-2 border-[#141B4D] shadow-[2px_2px_0px_#141B4D] hover:brightness-105 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#141B4D] transition-all cursor-pointer"
          >
            {address
              ? `${address.substring(0, 5)}...${address.substring(address.length - 4)}`
              : "Connect Wallet"}
          </button>
        </div>

        {/* SWAP CARD BODY: STACKED ON MOBILE, SIDE-BY-SIDE ON DESKTOP */}
        <div>
          <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_180px] items-center gap-2.5 lg:gap-3 relative">
          {/* SELL BOX */}
          <div className="w-full min-w-0 rounded-[14px] py-3.5 px-4 sm:py-4 sm:px-5 bg-white border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] transition-colors">
            <div className="flex justify-between items-center mb-2 text-xs sm:text-sm font-mono">
              <label className="font-bold uppercase tracking-wider text-[#141B4D]/70">SEND</label>
              <span className="text-[#141B4D]/80 font-bold text-xs truncate max-w-[170px] sm:max-w-[230px]">
                Bal: {sellAsset === "Kryvexswp" ? (mockKryvexswpBalance || "0") : (mockUsdtBalance || "0")}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              {sellAmountLoader ? (
                <div className="flex-1 flex items-center gap-2 min-w-0 h-10 sm:h-12">
                  <div className="w-5 h-5 border-2 border-[#141B4D]/30 border-t-[#141B4D] rounded-full animate-spin" />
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
                  className="swap-amount-input font-mono flex-1 min-w-0 h-10 sm:h-12 bg-transparent outline-none font-bold text-[#141B4D] placeholder:text-[#141B4D]/30 caret-[#FF4D2D]"
                  placeholder="0"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  setModalTarget("sell");
                  setIsTokenModalOpen(true);
                }}
                className="swap-token-button flex-shrink-0 flex items-center gap-2 px-3.5 py-1.5 sm:py-2 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] border-2 border-[#141B4D] shadow-[2px_2px_0px_#141B4D] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#141B4D] transition-all cursor-pointer"
              >
                <span className="swap-token-icon w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white text-[#141B4D] flex items-center justify-center text-xs font-bold border border-[#141B4D]">
                  {sellAsset[0]}
                </span>
                <span className="swap-token-symbol font-mono text-xs sm:text-sm font-bold text-white">{sellAsset}</span>
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* CENTER SWAP BUTTON */}
          <div className="relative h-0 lg:h-auto w-full lg:w-auto flex justify-center z-10">
            <button
              onClick={handleSwapAssets}
              type="button"
              className="absolute -top-4.5 sm:-top-5 lg:static w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-[#141B4D] bg-[#FF4D2D] hover:bg-[#E63E20] flex items-center justify-center hover:scale-105 active:scale-95 shadow-[2px_2px_0px_#141B4D] transition-all cursor-pointer"
            >
              <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white lg:rotate-90" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5L7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
              </svg>
            </button>
          </div>

          {/* GET BOX */}
          <div className="w-full min-w-0 rounded-[14px] py-3.5 px-4 sm:py-4 sm:px-5 bg-white border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] transition-colors">
            <div className="flex justify-between items-center mb-2 text-xs sm:text-sm font-mono">
              <label className="font-bold uppercase tracking-wider text-[#141B4D]/70">RECEIVE</label>
              <span className="text-[#141B4D]/80 font-bold text-xs truncate max-w-[170px] sm:max-w-[230px]">
                Bal: {getAsset === "Kryvexswp" ? (mockKryvexswpBalance || "0") : (mockUsdtBalance || "0")}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              {getAmountLoader ? (
                <div className="flex-1 flex items-center gap-2 min-w-0 h-10 sm:h-12">
                  <div className="w-5 h-5 border-2 border-[#141B4D]/30 border-t-[#141B4D] rounded-full animate-spin" />
                </div>
              ) : (
                <input
                  type="text"
                  value={isRotated || getAsset === "Kryvexswp" ? sellAmount : getAmount}
                  onChange={(e) => {
                    isRotated || getAsset === "Kryvexswp"
                      ? handleSellChange(e.target.value)
                      : handleGetChange(e.target.value);
                  }}
                  style={{ fontSize: getInputFontSize(getAmount) }}
                  className="swap-amount-input font-mono flex-1 min-w-0 h-10 sm:h-12 bg-transparent outline-none font-bold text-[#141B4D] placeholder:text-[#141B4D]/30 caret-[#FF4D2D]"
                  placeholder="0"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  setModalTarget("get");
                  setIsTokenModalOpen(true);
                }}
                className="swap-token-button flex-shrink-0 flex items-center gap-2 px-3.5 py-1.5 sm:py-2 rounded-full bg-[#141B4D] hover:bg-[#1E2970] border-2 border-[#141B4D] shadow-[2px_2px_0px_#141B4D] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#141B4D] transition-all cursor-pointer"
              >
                <span className="swap-token-icon w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white text-[#141B4D] flex items-center justify-center text-xs font-bold border border-[#141B4D]">
                  {getAsset[0]}
                </span>
                <span className="swap-token-symbol font-mono text-xs sm:text-sm font-bold text-white">{getAsset}</span>
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

        {/* ACTION BUTTON (4th column on desktop) */}
        <div className="w-full mt-2 lg:mt-0">
          {!address ? (
            <button
              onClick={() => open()}
              className="font-mono w-full h-12 sm:h-14 lg:h-[88px] rounded-xl bg-[#FF4D2D] hover:bg-[#E63E20] text-white font-bold text-sm sm:text-base border-2 border-[#141B4D] shadow-[4px_4px_0px_#141B4D] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#141B4D] transition-all cursor-pointer tracking-wide flex items-center justify-center"
            >
              Connect Wallet
            </button>
          ) : (
            <button
              onClick={performSwapTxn}
              disabled={swapLoader || !(isRotated ? getAmount : sellAmount) || !!limitError || !!pauseError}
              className={`font-mono w-full h-12 sm:h-14 lg:h-[88px] rounded-xl font-bold text-sm sm:text-base transition-all tracking-wide flex items-center justify-center border-2 border-[#141B4D] px-3 text-center ${
                swapLoader || !(isRotated ? getAmount : sellAmount) || !!limitError || !!pauseError
                  ? "bg-[#E5E0D3] text-[#141B4D]/40 cursor-not-allowed shadow-[2px_2px_0px_#141B4D]/40"
                  : "bg-[#FF4D2D] hover:bg-[#E63E20] text-white cursor-pointer shadow-[4px_4px_0px_#141B4D] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#141B4D]"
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
                "Amount out of limits"
              ) : (
                `Print Swap →`
              )}
            </button>
          )}
          </div>
        </div>
        </div>

        {/* ERROR / STATUS MESSAGE CONTAINER */}
        {(pauseError || limitError) && (
          <div className="px-1 mt-3 flex items-center">
            <p className="font-mono text-xs font-bold text-[#FF4D2D] truncate">
              {pauseError || limitError}
            </p>
          </div>
        )}
        </div>

      {/* BOTTOM 3-COLUMN INFO STRIP (from reference) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
        <div className="rounded-xl bg-white border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] px-4 py-2.5 flex items-center justify-between">
          <span className="text-[#141B4D]/70 font-bold uppercase">Rate</span>
          <span className="font-bold text-[#141B4D]">1 USDT = {getSwapRate || "1.0"} Kryvexswp</span>
        </div>
        <div className="rounded-xl bg-white border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] px-4 py-2.5 flex items-center justify-between">
          <span className="text-[#141B4D]/70 font-bold uppercase">Limits</span>
          <span className="font-bold text-[#141B4D]">
            {minSwapAmountUSDT || "1.0"} - {maxNum > 0 ? maxSwapAmountUSDT : "10000000.0"} USDT
          </span>
        </div>
        <div className="rounded-xl bg-white border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] px-4 py-2.5 flex items-center justify-between">
          <span className="text-[#141B4D]/70 font-bold uppercase">Protocol Fee</span>
          <span className="font-bold text-[#141B4D]">
            {(isRotated ? usdtToKryvexswpFeeEnabled : KryvexswpToUsdtFeeEnabled)
              ? `${((isRotated ? usdtToKryvexswpFeeBps : KryvexswpToUsdtFeeBps) / 100).toString()}%`
              : "0%"}
          </span>
        </div>
      </div>

        {/* TOKEN SELECTOR MODAL */}
        {isTokenModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
            <div
              className="absolute inset-0 bg-[#141B4D]/40 backdrop-blur-xs"
              onClick={() => setIsTokenModalOpen(false)}
            />
            <div className="relative w-full max-w-xs sm:max-w-sm bg-[#FAF6EC] border-2 border-[#141B4D] rounded-2xl p-4 sm:p-6 shadow-[6px_6px_0px_#141B4D]">
              <div className="flex justify-between items-center mb-3 sm:mb-4">
                <h3 className="font-bold text-lg sm:text-xl text-[#141B4D]">Select a token</h3>
                <button onClick={() => setIsTokenModalOpen(false)} className="text-[#141B4D]/70 hover:text-[#141B4D] cursor-pointer transition-colors">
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
                    className="flex items-center gap-3 w-full p-3 sm:p-3.5 rounded-xl bg-white border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] hover:bg-[#FFE066] transition-colors text-left cursor-pointer"
                  >
                    <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1D4ED8] border-2 border-[#141B4D] text-white flex items-center justify-center font-bold text-sm sm:text-base">
                      {token.symbol[0]}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-mono font-bold text-sm sm:text-base text-[#141B4D]">{token.symbol}</span>
                      <span className="text-xs sm:text-sm text-[#141B4D]/70">{token.name}</span>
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

