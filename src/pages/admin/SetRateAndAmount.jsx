import { useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import { Contract, ethers } from "ethers";
import React, { useEffect, useState } from "react";
import SwapAbi from "../../utils/swap.abi.json";
import TokenAbi from "../../utils/token.abi.json";
import { toast } from "react-toastify";

const SetRateAndAmount = ({ theme = "dark", setFullPageLoader }) => {
  const { address } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider("eip155");
  const provider = walletProvider ? new ethers.providers.Web3Provider(walletProvider) : null;
  const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;
  const tokenAAddress = import.meta.env.VITE_MOCKUSDT_CONTRACT_ADDRESS;
  const tokenBAddress = import.meta.env.VITE_MOCKTOKNIXSWP_CONTRACT_ADDRESS;
  const isDark = theme === "dark";

  const [swapTab, setSwapTab] = useState("swapRate");
  const [input, setInput] = useState("");
  const [minLimitInput, setMinLimitInput] = useState("");
  const [maxLimitInput, setMaxLimitInput] = useState("");
  const [getSwapRate, setGetSwapRate] = useState("");
  const [minSwapAmount, setMinSwapAmount] = useState("");
  const [maxSwapAmount, setMaxSwapAmount] = useState("");
  const [tokenABalance, setTokenABalance] = useState("");
  const [tokenBBalance, setTokenBBalance] = useState("");
  const [usdtToToknixSWPFeeInput, setUsdtToToknixSWPFeeInput] = useState("");
  const [ToknixSWPToUsdtFeeInput, setToknixSWPToUsdtFeeInput] = useState("");
  const [usdtToToknixSWPFeeCurrent, setUsdtToToknixSWPFeeCurrent] = useState("0");
  const [ToknixSWPToUsdtFeeCurrent, setToknixSWPToUsdtFeeCurrent] = useState("0");
  const [usdtToToknixSWPFeeEnabled, setUsdtToToknixSWPFeeEnabled] = useState(false);
  const [ToknixSWPToUsdtFeeEnabled, setToknixSWPToUsdtFeeEnabled] = useState(false);
  const [accruedFees, setAccruedFees] = useState("0");
  const [withdrawTo, setWithdrawTo] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");

  const setSwapRateFunction = async () => {
    try {
      setFullPageLoader(true);
      const parsedAmount = ethers.utils.parseUnits(input, 6);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const rate = await contract.setSwapRate(parsedAmount);
      await rate.wait();
      setInput("");
      getSwapRateFunction();
      setFullPageLoader(false);
      toast.success("Swap rate updated", { position: "top-center" });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to set swap rate");
    }
  };

  const getSwapRateFunction = async () => {
    try {
      if (!provider) return;
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const getRate = await contract.swapRate();
      setGetSwapRate(ethers.utils.formatUnits(getRate, 6));
    } catch (error) {
      console.error(error);
    }
  };

  const getSwapLimitsFunction = async () => {
    try {
      if (!provider) return;
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const min = await contract.minSwapAmountUSDT();
      const max = await contract.maxSwapAmountUSDT();
      setMinSwapAmount(ethers.utils.formatUnits(min, 18));
      setMaxSwapAmount(ethers.utils.formatUnits(max, 18));
    } catch (error) {
      console.error(error);
    }
  };

  const setSwapLimitsFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const parsedMin = ethers.utils.parseUnits(minLimitInput || "0", 18);
      const parsedMax = ethers.utils.parseUnits(maxLimitInput || "0", 18);
      const tx = await contract.setSwapLimits(parsedMin, parsedMax);
      await tx.wait();
      setMinLimitInput("");
      setMaxLimitInput("");
      getSwapLimitsFunction();
      setFullPageLoader(false);
      toast.success("Swap limits updated", { position: "top-center" });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to update swap limits");
    }
  };

  const getSwapFeeFunction = async () => {
    try {
      if (!provider) return;
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const [usdtToToknixSWPEnabled, ToknixSWPToUsdtEnabled, usdtToToknixSWPBps, ToknixSWPToUsdtBps, accrued] =
        await Promise.all([
          contract.usdtToToknixSWPFeeEnabled(),
          contract.ToknixSWPToUsdtFeeEnabled(),
          contract.usdtToToknixSWPFeeBps(),
          contract.ToknixSWPToUsdtFeeBps(),
          contract.accruedFeesUSDT(),
        ]);
      setUsdtToToknixSWPFeeEnabled(usdtToToknixSWPEnabled);
      setToknixSWPToUsdtFeeEnabled(ToknixSWPToUsdtEnabled);
      setUsdtToToknixSWPFeeCurrent(usdtToToknixSWPBps.toString());
      setToknixSWPToUsdtFeeCurrent(ToknixSWPToUsdtBps.toString());
      setAccruedFees(ethers.utils.formatUnits(accrued, 18));
    } catch (error) {
      console.error(error);
    }
  };

  const setUsdtToToknixSWPFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToToknixSWPFeeBps(usdtToToknixSWPFeeInput);
      await tx.wait();
      setUsdtToToknixSWPFeeInput("");
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success("USDT→ToknixSWP fee rate updated", { position: "top-center" });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to update fee rate");
    }
  };

  const setToknixSWPToUsdtFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setToknixSWPToUsdtFeeBps(ToknixSWPToUsdtFeeInput);
      await tx.wait();
      setToknixSWPToUsdtFeeInput("");
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success("ToknixSWP→USDT fee rate updated", { position: "top-center" });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to update fee rate");
    }
  };

  const toggleUsdtToToknixSWPFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToToknixSWPFeeEnabled(!usdtToToknixSWPFeeEnabled);
      await tx.wait();
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success(`USDT→ToknixSWP fee ${!usdtToToknixSWPFeeEnabled ? "enabled" : "disabled"}`, {
        position: "top-center",
      });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to toggle fee");
    }
  };

  const toggleToknixSWPToUsdtFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setToknixSWPToUsdtFeeEnabled(!ToknixSWPToUsdtFeeEnabled);
      await tx.wait();
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success(`ToknixSWP→USDT fee ${!ToknixSWPToUsdtFeeEnabled ? "enabled" : "disabled"}`, {
        position: "top-center",
      });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to toggle fee");
    }
  };

  const withdrawFeesFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const parsedAmount = ethers.utils.parseUnits(withdrawAmount || "0", 18);
      const tx = await contract.withdrawFees(withdrawTo, parsedAmount);
      await tx.wait();
      setWithdrawTo("");
      setWithdrawAmount("");
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success("Fees withdrawn", { position: "top-center" });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to withdraw fees");
    }
  };

  const getTokensBalance = async () => {
    try {
      if (!provider) return;
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tokenABal = await contract.getUSDTBalance();
      const tokenBBal = await contract.getTokenToknixSWPBalance();
      setTokenABalance(ethers.utils.formatEther(tokenABal));
      setTokenBBalance(ethers.utils.formatEther(tokenBBal));
    } catch (error) {
      console.error(error);
    }
  };

  const swapFunction = async (swaptab) => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tokenAddress = swaptab === "swapA" ? tokenAAddress : tokenBAddress;
      const tokenContract = new Contract(tokenAddress, TokenAbi, signer);
      const decimals = await tokenContract.decimals();
      const parsedAmount = ethers.utils.parseUnits(input, decimals);

      const currentAllowance = await tokenContract.allowance(
        address,
        swapContractAddress
      );

      if (currentAllowance.lt(parsedAmount)) {
        const approveTx = await tokenContract.approve(
          swapContractAddress,
          parsedAmount
        );
        await approveTx.wait();
      }

      const gasPrice = await provider.getGasPrice();
      const estimatedGas =
        swaptab === "swapA"
          ? await contract.estimateGas.swapUSDT(parsedAmount)
          : await contract.estimateGas.swapToknixSWP(parsedAmount);

      const gasLimit = estimatedGas.mul(120).div(100);

      const swap =
        swaptab === "swapA"
          ? await contract.swapUSDT(parsedAmount, { gasPrice, gasLimit })
          : await contract.swapToknixSWP(parsedAmount, { gasPrice, gasLimit });

      await swap.wait();
      getTokensBalance();
      setInput("");
      toast.success("Transaction Successful", { position: "top-center" });
    } catch (error) {
      console.error("Swap Error:", error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Swap execution failed");
    } finally {
      setFullPageLoader(false);
    }
  };

  useEffect(() => {
    if (walletProvider) {
      getSwapRateFunction();
      getSwapLimitsFunction();
      getSwapFeeFunction();
      getTokensBalance();
    }
  }, [walletProvider]);

  const handleOnClick = () => {
    if (swapTab === "swapRate") {
      setSwapRateFunction();
    } else if (swapTab === "swapLimits") {
      setSwapLimitsFunction();
    } else if (swapTab === "swapA") {
      swapFunction("swapA");
    } else {
      swapFunction("swapB");
    }
  };

  const tabs = [
    { id: "swapRate", label: "Rate" },
    { id: "swapLimits", label: "Limits" },
    { id: "swapFee", label: "Fees" },
    { id: "swapA", label: "Swap USDT" },
    { id: "swapB", label: "Swap ToknixSWP" },
  ];

  const inputClass = `w-full border px-3.5 h-11 rounded-xl text-sm font-mono transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
    isDark
      ? "bg-[#0B1220] border-slate-700/80 text-slate-100 placeholder:text-slate-500 focus:border-sky-400"
      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-sky-500"
  }`;

  const metricCardClass = `rounded-2xl border p-3.5 transition-colors ${
    isDark
      ? "bg-[#0B1220]/90 border-slate-800/90"
      : "bg-white border-slate-200 shadow-sm"
  }`;

  const primaryBtnClass =
    "h-11 rounded-xl bg-gradient-to-r from-[#67e8f9] via-[#00D4FF] to-[#1E88FF] hover:brightness-110 active:scale-[0.99] text-[#031525] font-black uppercase tracking-wider text-[11px] shadow-[0_0_18px_rgba(0,212,255,0.22)] cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300";

  return (
    <div
      className={`w-full max-w-7xl mx-auto border rounded-3xl mb-10 p-4 sm:p-6 backdrop-blur-xl space-y-6 transition-colors duration-300 ${
        isDark
          ? "border-slate-800/90 bg-[#060B16]/85 text-slate-100"
          : "border-slate-200 bg-slate-50/90 text-slate-900"
      }`}
    >
      {/* Header + Segmented Pill Navigation */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h3
            className={`text-sm font-black uppercase tracking-wider ${
              isDark ? "text-slate-100" : "text-slate-900"
            }`}
          >
            Swap Parameters & Execution
          </h3>
          <p
            className={`text-[11px] mt-0.5 ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Manage exchange rate, trade limits, protocol fees, and admin swaps.
          </p>
        </div>

        <div
          className={`flex flex-wrap gap-1.5 border rounded-2xl p-1.5 ${
            isDark
              ? "bg-[#04070D]/90 border-slate-800/90"
              : "bg-white border-slate-200 shadow-sm"
          }`}
          role="tablist"
          aria-label="Swap configuration tabs"
        >
          {tabs.map((tab) => {
            const isActive = swapTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSwapTab(tab.id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl font-bold uppercase tracking-wider text-[10px] sm:text-[11px] transition-all cursor-pointer text-center select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${
                  isActive
                    ? "bg-gradient-to-r from-[#67e8f9] to-[#1E88FF] text-[#031525] shadow-[0_0_16px_rgba(0,212,255,0.28)]"
                    : isDark
                      ? "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className={metricCardClass}>
          <span
            className={`text-[10px] uppercase tracking-wider block font-bold ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Rate
          </span>
          <p
            className={`mt-1 font-mono text-sm sm:text-base font-bold tabular-nums truncate ${
              isDark ? "text-sky-300" : "text-sky-700"
            }`}
          >
            {getSwapRate || "0.0"}
          </p>
        </div>

        <div className={metricCardClass}>
          <span
            className={`text-[10px] uppercase tracking-wider block font-bold ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            USDT Bal
          </span>
          <p className="mt-1 font-mono text-sm sm:text-base font-bold tabular-nums truncate">
            {tokenABalance || "0.0"}
          </p>
        </div>

        <div className={metricCardClass}>
          <span
            className={`text-[10px] uppercase tracking-wider block font-bold ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            ToknixSWP Bal
          </span>
          <p className="mt-1 font-mono text-sm sm:text-base font-bold tabular-nums truncate">
            {tokenBBalance || "0.0"}
          </p>
        </div>

        <div className={metricCardClass}>
          <span
            className={`text-[10px] uppercase tracking-wider block font-bold ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Accrued Fees
          </span>
          <p
            className={`mt-1 font-mono text-sm sm:text-base font-bold tabular-nums truncate ${
              isDark ? "text-emerald-400" : "text-emerald-600"
            }`}
          >
            {accruedFees || "0.0"}
          </p>
        </div>

        <div className={metricCardClass}>
          <span
            className={`text-[10px] uppercase tracking-wider block font-bold ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Min Swap
          </span>
          <p className="mt-1 font-mono text-xs sm:text-sm font-semibold tabular-nums truncate">
            {minSwapAmount || "0.0"}
          </p>
        </div>

        <div className={metricCardClass}>
          <span
            className={`text-[10px] uppercase tracking-wider block font-bold ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Max Swap
          </span>
          <p className="mt-1 font-mono text-xs sm:text-sm font-semibold tabular-nums truncate">
            {maxSwapAmount === "0.0" ? "Unlimited" : maxSwapAmount || "0.0"}
          </p>
        </div>

        <div className={metricCardClass}>
          <span
            className={`text-[10px] uppercase tracking-wider block font-bold ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            USDT→ToknixSWP Fee
          </span>
          <p className="mt-1 font-mono text-xs sm:text-sm font-semibold tabular-nums flex items-center gap-1.5 flex-wrap">
            <span>{(Number(usdtToToknixSWPFeeCurrent) / 100).toString()}%</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                usdtToToknixSWPFeeEnabled
                  ? isDark
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-emerald-100 text-emerald-700"
                  : isDark
                    ? "bg-slate-800 text-slate-400"
                    : "bg-slate-200 text-slate-600"
              }`}
            >
              {usdtToToknixSWPFeeEnabled ? "On" : "Off"}
            </span>
          </p>
        </div>

        <div className={metricCardClass}>
          <span
            className={`text-[10px] uppercase tracking-wider block font-bold ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            ToknixSWP→USDT Fee
          </span>
          <p className="mt-1 font-mono text-xs sm:text-sm font-semibold tabular-nums flex items-center gap-1.5 flex-wrap">
            <span>{(Number(ToknixSWPToUsdtFeeCurrent) / 100).toString()}%</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                ToknixSWPToUsdtFeeEnabled
                  ? isDark
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-emerald-100 text-emerald-700"
                  : isDark
                    ? "bg-slate-800 text-slate-400"
                    : "bg-slate-200 text-slate-600"
              }`}
            >
              {ToknixSWPToUsdtFeeEnabled ? "On" : "Off"}
            </span>
          </p>
        </div>
      </div>

      {/* Main Interactive Form Body */}
      <div
        className={`w-full border rounded-2xl p-4 sm:p-6 space-y-5 ${
          isDark
            ? "bg-[#0B1220]/70 border-slate-800/90"
            : "bg-white border-slate-200 shadow-sm"
        }`}
      >
        <h4
          className={`text-xs uppercase tracking-[0.18em] font-bold border-b pb-3 ${
            isDark
              ? "text-sky-300 border-slate-800/90"
              : "text-sky-700 border-slate-200"
          }`}
        >
          {(swapTab === "swapRate" && "Set Swap Rate (1 USDT)") ||
            (swapTab === "swapLimits" && "Set Swap Limits") ||
            (swapTab === "swapFee" && "Configure Fee Rates (Basis Points)") ||
            (swapTab === "swapA" && "Swap USDT") ||
            (swapTab === "swapB" && "Swap ToknixSWP")}
        </h4>

        {swapTab === "swapFee" ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* USDT -> ToknixSWP Fee */}
              <div
                className={`p-4 rounded-2xl border space-y-3 ${
                  isDark
                    ? "bg-[#060B16]/80 border-slate-800/80"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <label
                  className={`text-xs block font-bold uppercase tracking-wider ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  USDT → ToknixSWP Fee{" "}
                  <span
                    className={`font-normal normal-case ${
                      isDark ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    (100 = 1%)
                  </span>
                </label>
                <input
                  type="text"
                  value={usdtToToknixSWPFeeInput}
                  onChange={(e) => setUsdtToToknixSWPFeeInput(e.target.value)}
                  className={inputClass}
                  placeholder="Enter BPS (e.g. 100)"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={setUsdtToToknixSWPFeeFunction}
                    className={primaryBtnClass}
                  >
                    Update Rate
                  </button>
                  <button
                    type="button"
                    onClick={toggleUsdtToToknixSWPFeeFunction}
                    className={`h-11 rounded-xl font-bold uppercase tracking-wider text-[11px] border cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
                      usdtToToknixSWPFeeEnabled
                        ? isDark
                          ? "bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20"
                          : "bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100"
                        : isDark
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20"
                          : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                    }`}
                  >
                    {usdtToToknixSWPFeeEnabled ? "Disable" : "Enable"}
                  </button>
                </div>
              </div>

              {/* ToknixSWP -> USDT Fee */}
              <div
                className={`p-4 rounded-2xl border space-y-3 ${
                  isDark
                    ? "bg-[#060B16]/80 border-slate-800/80"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <label
                  className={`text-xs block font-bold uppercase tracking-wider ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  ToknixSWP → USDT Fee{" "}
                  <span
                    className={`font-normal normal-case ${
                      isDark ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    (100 = 1%)
                  </span>
                </label>
                <input
                  type="text"
                  value={ToknixSWPToUsdtFeeInput}
                  onChange={(e) => setToknixSWPToUsdtFeeInput(e.target.value)}
                  className={inputClass}
                  placeholder="Enter BPS (e.g. 100)"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={setToknixSWPToUsdtFeeFunction}
                    className={primaryBtnClass}
                  >
                    Update Rate
                  </button>
                  <button
                    type="button"
                    onClick={toggleToknixSWPToUsdtFeeFunction}
                    className={`h-11 rounded-xl font-bold uppercase tracking-wider text-[11px] border cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
                      ToknixSWPToUsdtFeeEnabled
                        ? isDark
                          ? "bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20"
                          : "bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100"
                        : isDark
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20"
                          : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                    }`}
                  >
                    {ToknixSWPToUsdtFeeEnabled ? "Disable" : "Enable"}
                  </button>
                </div>
              </div>
            </div>

            {/* Withdraw Accrued Fees */}
            <div
              className={`border-t pt-5 space-y-3 ${
                isDark ? "border-slate-800/90" : "border-slate-200"
              }`}
            >
              <label
                className={`text-xs uppercase tracking-wider font-bold block ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Withdraw Accrued Fees
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={withdrawTo}
                  onChange={(e) => setWithdrawTo(e.target.value)}
                  className={inputClass}
                  placeholder="Recipient address (0x...)"
                />
                <input
                  type="text"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className={inputClass}
                  placeholder="Amount (USDT)"
                />
              </div>
              <button
                type="button"
                onClick={withdrawFeesFunction}
                className={`w-full md:w-auto md:min-w-[200px] px-6 ${primaryBtnClass}`}
              >
                Withdraw Fees
              </button>
            </div>
          </div>
        ) : swapTab === "swapLimits" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                className={`text-xs block font-bold uppercase tracking-wider ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Minimum Amount
              </label>
              <input
                type="text"
                value={minLimitInput}
                onChange={(e) => setMinLimitInput(e.target.value)}
                className={inputClass}
                placeholder="Min USDT amount"
              />
            </div>
            <div className="space-y-1.5">
              <label
                className={`text-xs block font-bold uppercase tracking-wider ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Maximum Amount
              </label>
              <input
                type="text"
                value={maxLimitInput}
                onChange={(e) => setMaxLimitInput(e.target.value)}
                className={inputClass}
                placeholder="Max USDT amount (0 = unlimited)"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-1.5 max-w-xl">
            <label
              className={`text-xs block font-bold uppercase tracking-wider ${
                isDark ? "text-slate-300" : "text-slate-700"
              }`}
            >
              Amount
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className={inputClass}
              placeholder="Enter amount"
            />
          </div>
        )}

        {swapTab !== "swapFee" && (
          <button
            type="button"
            onClick={handleOnClick}
            className={`w-full md:w-auto md:min-w-[220px] px-8 ${primaryBtnClass}`}
          >
            Submit Transaction
          </button>
        )}
      </div>
    </div>
  );
};

export default SetRateAndAmount;
