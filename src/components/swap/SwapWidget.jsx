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
  const mockBftContractAddress = import.meta.env.VITE_MOCKBFT_CONTRACT_ADDRESS;

  const debounceRef = useRef(null);
  const [isRotated, setIsRotated] = useState(false);
  const [sellAsset, setSellAsset] = useState("BFT");
  const [getAsset, setGetAsset] = useState("USDT");
  const [sellAmount, setSellAmount] = useState("");
  const [getAmount, setGetAmount] = useState("");

  const [sellAmountLoader, setSellAmountLoader] = useState(false);
  const [getAmountLoader, setGetAmountLoader] = useState(false);
  const [swapLoader, setSwapLoader] = useState(false);

  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [modalTarget, setModalTarget] = useState(null);
  const [mockUsdtBalance, setMockUsdtBalance] = useState("");
  const [mockBftBalance, setMockBftBalance] = useState("");
  const [getSwapRate, setGetSwapRate] = useState("");
  const [minSwapAmountUSDT, setMinSwapAmountUSDT] = useState("0");
  const [maxSwapAmountUSDT, setMaxSwapAmountUSDT] = useState("0");
  const [usdtToBftFeeEnabled, setUsdtToBftFeeEnabled] = useState(false);
  const [bftToUsdtFeeEnabled, setBftToUsdtFeeEnabled] = useState(false);
  const [usdtToBftFeeBps, setUsdtToBftFeeBps] = useState(0);
  const [bftToUsdtFeeBps, setBftToUsdtFeeBps] = useState(0);
  const [usdtToBftSwapEnabled, setUsdtToBftSwapEnabled] = useState(true);
  const [bftToUsdtSwapEnabled, setBftToUsdtSwapEnabled] = useState(true);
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
      symbol: "BFT",
      name: "Bitfly Token",
      balance: mockBftBalance,
      decimals: 18,
      address: mockBftContractAddress,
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
      const formatted = ethers.utils.formatUnits(preview.amountBFT, 18);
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
      isRotated ? mockUsdtContractAddress : mockBftContractAddress,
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
        : await swapContract.swapBFT(parsedAmount, { gasLimit: 210000 });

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

      const bftBalance = await getTokenBalance(mockBftContractAddress);
      setMockBftBalance(ethers.utils.formatUnits(bftBalance, 18));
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
          const [usdtToBftEnabled, bftToUsdtEnabled, usdtToBftBps, bftToUsdtBps] =
            await Promise.all([
              contract.usdtToBftFeeEnabled(),
              contract.bftToUsdtFeeEnabled(),
              contract.usdtToBftFeeBps(),
              contract.bftToUsdtFeeBps(),
            ]);
          setUsdtToBftFeeEnabled(usdtToBftEnabled);
          setBftToUsdtFeeEnabled(bftToUsdtEnabled);
          setUsdtToBftFeeBps(Number(usdtToBftBps));
          setBftToUsdtFeeBps(Number(bftToUsdtBps));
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
          const [usdtToBftOn, bftToUsdtOn] = await Promise.all([
            contract.usdtToBftSwapEnabled(),
            contract.bftToUsdtSwapEnabled(),
          ]);
          setUsdtToBftSwapEnabled(usdtToBftOn);
          setBftToUsdtSwapEnabled(bftToUsdtOn);
        } catch (error) {
          console.log(error);
        }
      };
      getSwapPauseFunction();
    }
  }, [isConnected]);

  const sellDisplayValue = isRotated || sellAsset === "USDT" ? getAmount : sellAmount;
  const getDisplayValue = isRotated || getAsset === "BFT" ? sellAmount : getAmount;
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
    ? !usdtToBftSwapEnabled && "USDT→BFT swaps are currently paused"
    : !bftToUsdtSwapEnabled && "BFT→USDT swaps are currently paused";

  const getInputFontSize = (amount) => {
    const len = String(amount || "").length;
    if (len <= 7) return "clamp(1.75rem, 6vw, 2.5rem)";
    if (len <= 11) return "clamp(1.35rem, 4.8vw, 1.9rem)";
    return "clamp(1.1rem, 3.8vw, 1.4rem)";
  };

  return (
    <div className="swap-widget-shell relative w-full max-w-[360px] xs:max-w-[400px] sm:max-w-[460px] md:max-w-[480px] mx-auto rounded-[28px] sm:rounded-[36px] p-[2px] bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#604207] shadow-[0_0_35px_rgba(200,149,46,0.2)] sm:shadow-[0_0_50px_rgba(200,149,46,0.25)]">
      <div className="swap-widget-panel bg-gradient-to-b from-[#8C6212] via-[#2F1E02] to-[#0A0600] rounded-[26px] sm:rounded-[34px] w-full h-full p-4 sm:p-6 shadow-inner">
        <div className="swap-mobile-heading">
          <div className="swap-mobile-brand">
            <span className="swap-mobile-logo-frame">
              <img src="/brand/logo.png" alt="" />
            </span>
            <span>KRYVEX</span>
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
          <img
            className="swap-mobile-art"
            src="/mobile/HeroCard-Mobile.png"
            alt=""
          />
          <div className="swap-mobile-title">
            <div>
              <span className="swap-mobile-eyebrow">BFT / USDT</span>
              <h1>Liquid Swap</h1>
            </div>
            <span className="swap-mobile-slippage">Low slippage</span>
          </div>
        </div>

        {/* HEADER */}
        <div className="swap-desktop-heading flex items-center justify-between mb-3.5 sm:mb-5 px-1">
          <h3 className="font-black text-2xl sm:text-3xl text-transparent bg-clip-text bg-gradient-to-b from-[#FFF2CE] to-[#C8952E] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            Swap
          </h3>
          <span className="swap-desktop-pair">BFT <i /> USDT</span>
        </div>

        {/* SWAP CARD BODY */}
        <div className="swap-card-body">
          {/* SWAP INPUTS */}
          <div className="swap-inputs flex flex-col items-center gap-2 relative">
          {/* SELL BOX */}
          <div className="swap-field w-full rounded-[18px] sm:rounded-[22px] py-3 px-3.5 sm:py-4 sm:px-5 bg-[#050401]/90 border border-[#7C5A14]/40 shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] hover:border-[#C8952E]/60 transition-colors">
            <div className="flex justify-between items-center mb-1.5 text-sm sm:text-base">
              <label className="font-bold text-[#D4B36A]">You pay</label>
              <span className="text-[#D4B36A] font-semibold text-xs sm:text-sm truncate max-w-[160px] sm:max-w-[220px]">
                Balance: {sellAsset === "BFT" ? (mockBftBalance || "0") : (mockUsdtBalance || "0")}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              {sellAmountLoader ? (
                <div className="flex-1 flex items-center gap-2 min-w-0 h-10 sm:h-12">
                  <div className="w-5 h-5 border-2 border-[#C8952E]/30 border-t-[#C8952E] rounded-full animate-spin" />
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
                  className="swap-amount-input flex-1 min-w-0 h-10 sm:h-12 bg-transparent outline-none font-bold text-transparent bg-clip-text bg-gradient-to-b from-[#FFF5DC] to-[#C8952E] placeholder:text-[#8C6F32] caret-[#FFF5DC]"
                  placeholder="0"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  setModalTarget("sell");
                  setIsTokenModalOpen(true);
                }}
                className="swap-token-button flex-shrink-0 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-gradient-to-b from-[#2A1D06] to-[#120B02] border border-[#A27727] hover:border-[#FFE596] shadow-md transition-all cursor-pointer"
              >
                <span className="swap-token-icon w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-[#FFE596] to-[#8C6212] text-black flex items-center justify-center text-xs sm:text-sm font-black shadow-inner">
                  {sellAsset[0]}
                </span>
                <span className="swap-token-symbol text-sm sm:text-base font-black text-white">{sellAsset}</span>
                <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#D4B36A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* CENTER SWAP BUTTON */}
          <div className="relative h-0 w-full flex justify-center z-10">
            <button
              onClick={handleSwapAssets}
              type="button"
              className="swap-direction-button absolute -top-4.5 sm:-top-5 w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-[#FFE596] bg-gradient-to-b from-[#8C6212] to-[#1F1403] flex items-center justify-center hover:scale-105 active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.6)] transition-all cursor-pointer"
            >
              <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#FFE596]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5L7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
              </svg>
            </button>
          </div>

          {/* GET BOX */}
          <div className="swap-field w-full rounded-[18px] sm:rounded-[22px] py-3 px-3.5 sm:py-4 sm:px-5 bg-[#050401]/90 border border-[#7C5A14]/40 shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] hover:border-[#C8952E]/60 transition-colors">
            <div className="flex justify-between items-center mb-1.5 text-sm sm:text-base">
              <label className="font-bold text-[#D4B36A]">You receive</label>
              <span className="text-[#D4B36A] font-semibold text-xs sm:text-sm truncate max-w-[160px] sm:max-w-[220px]">
                Balance: {getAsset === "BFT" ? (mockBftBalance || "0") : (mockUsdtBalance || "0")}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              {getAmountLoader ? (
                <div className="flex-1 flex items-center gap-2 min-w-0 h-10 sm:h-12">
                  <div className="w-5 h-5 border-2 border-[#C8952E]/30 border-t-[#C8952E] rounded-full animate-spin" />
                </div>
              ) : (
                <input
                  type="text"
                  value={isRotated || getAsset === "BFT" ? sellAmount : getAmount}
                  onChange={(e) => {
                    isRotated || getAsset === "BFT"
                      ? handleSellChange(e.target.value)
                      : handleGetChange(e.target.value);
                  }}
                  style={{ fontSize: getInputFontSize(getAmount) }}
                  className="swap-amount-input flex-1 min-w-0 h-10 sm:h-12 bg-transparent outline-none font-bold text-transparent bg-clip-text bg-gradient-to-b from-[#FFF5DC] to-[#C8952E] placeholder:text-[#8C6F32] caret-[#FFF5DC]"
                  placeholder="0"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  setModalTarget("get");
                  setIsTokenModalOpen(true);
                }}
                className="swap-token-button flex-shrink-0 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-gradient-to-b from-[#2A1D06] to-[#120B02] border border-[#A27727] hover:border-[#FFE596] shadow-md transition-all cursor-pointer"
              >
                <span className="swap-token-icon w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-[#FFE596] to-[#8C6212] text-black flex items-center justify-center text-xs sm:text-sm font-black shadow-inner">
                  {getAsset[0]}
                </span>
                <span className="swap-token-symbol text-sm sm:text-base font-black text-white">{getAsset}</span>
                <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#D4B36A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* DETAILS SECTION */}
        <div className="swap-details mt-4 sm:mt-5 px-1 space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-[#D4B36A]">
          <div className="swap-rate-row flex justify-between items-center">
            <span className="font-medium text-xs sm:text-sm">Rate</span>
            <span className="font-bold text-xs sm:text-sm text-white">1 USDT = {getSwapRate || "1.0"} BFT</span>
          </div>
          <div className="swap-limits-row flex justify-between items-center">
            <span className="font-medium text-xs sm:text-sm">Limits</span>
            <span className="font-bold text-xs sm:text-sm text-white">
              {minSwapAmountUSDT || "1.0"} - {maxNum > 0 ? maxSwapAmountUSDT : "10000000.0"} USDT
            </span>
          </div>
          <div className="swap-fee-row flex justify-between items-center">
            <span className="font-medium text-xs sm:text-sm">Fee ({isRotated ? "USDT → BFT" : "BFT → USDT"})</span>
            <span className="font-bold text-xs sm:text-sm text-white">
              {(isRotated ? usdtToBftFeeEnabled : bftToUsdtFeeEnabled)
                ? `${((isRotated ? usdtToBftFeeBps : bftToUsdtFeeBps) / 100).toString()}%`
                : "0%"}
            </span>
          </div>
        </div>

        {/* ERROR / STATUS MESSAGE CONTAINER - FIXED HEIGHT TO PREVENT LAYOUT SHIFT */}
        <div className="px-1 mt-2.5 min-h-[20px] sm:min-h-[22px] flex items-center">
          {pauseError || limitError ? (
            <p className="text-xs sm:text-sm font-semibold text-red-400 truncate">
              {pauseError || limitError}
            </p>
          ) : null}
        </div>

        {/* ACTION BUTTON */}
        <div className="mt-4 sm:mt-5">
          {!address ? (
            <button
              onClick={() => open()}
              className="swap-action-button w-full h-12 sm:h-14 rounded-full bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] hover:brightness-110 active:brightness-95 text-black font-black text-base sm:text-lg shadow-[0_4px_16px_rgba(200,149,46,0.4)] transition-all cursor-pointer tracking-wide uppercase flex items-center justify-center border border-transparent"
            >
              Connect Wallet
            </button>
          ) : (
            <button
              onClick={performSwapTxn}
              disabled={swapLoader || !(isRotated ? getAmount : sellAmount) || !!limitError || !!pauseError}
              className={`swap-action-button w-full h-12 sm:h-14 rounded-full font-black text-base sm:text-lg transition-all tracking-wide uppercase shadow-lg flex items-center justify-center border ${
                swapLoader || !(isRotated ? getAmount : sellAmount) || !!limitError || !!pauseError
                  ? "bg-[#2A1D06] text-[#6B5323] border-[#4A3714] cursor-not-allowed"
                  : "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] hover:brightness-110 active:brightness-95 text-black border-transparent cursor-pointer shadow-[0_4px_16px_rgba(200,149,46,0.4)]"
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
                // `${sellAsset}`
                `Swap ${sellAsset} for ${getAsset}`
              )}
            </button>
          )}
          </div>
        </div>

        {/* TOKEN SELECTOR MODAL */}
        {isTokenModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setIsTokenModalOpen(false)}
            />
            <div className="relative w-full max-w-xs sm:max-w-sm bg-[#081516] border border-[#37cfa3]/40 rounded-3xl p-4 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.75),0_0_30px_rgba(37,192,162,0.15)]">
              <div className="flex justify-between items-center mb-3 sm:mb-4">
                <h3 className="font-bold text-lg sm:text-xl text-[#f4fbfa]">Select a token</h3>
                <button onClick={() => setIsTokenModalOpen(false)} className="text-[#a7c7c0] hover:text-white cursor-pointer transition-colors">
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
                    className="flex items-center gap-3 w-full p-3 sm:p-3.5 rounded-2xl bg-[#102b27]/90 border border-[#589d91]/25 hover:border-[#34d1a6]/60 transition-colors text-left cursor-pointer"
                  >
                    <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#31bfa2] to-[#145d63] border border-[#6ce6ca]/50 text-[#e8fffa] flex items-center justify-center font-black text-sm sm:text-base">
                      {token.symbol[0]}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm sm:text-base text-[#ecf8f6]">{token.symbol}</span>
                      <span className="text-xs sm:text-sm text-[#97b6ae]">{token.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

