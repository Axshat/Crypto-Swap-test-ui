import { useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import { Contract, ethers } from "ethers";
import React, { useEffect, useState } from "react";
import SwapAbi from "../../utils/swap.abi.json";
import TokenAbi from "../../utils/token.abi.json";
import { toast } from "react-toastify";

const SetRateAndAmount = ({ theme, setFullPageLoader }) => {
  const { address } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider("eip155");
  const provider = walletProvider ? new ethers.providers.Web3Provider(walletProvider) : null;
  const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;
  const tokenAAddress = import.meta.env.VITE_MOCKUSDT_CONTRACT_ADDRESS;
  const tokenBAddress = import.meta.env.VITE_MOCKBFT_CONTRACT_ADDRESS;

  const [swapTab, setSwapTab] = useState("swapRate");
  const [input, setInput] = useState("");
  const [minLimitInput, setMinLimitInput] = useState("");
  const [maxLimitInput, setMaxLimitInput] = useState("");
  const [getSwapRate, setGetSwapRate] = useState("");
  const [minSwapAmount, setMinSwapAmount] = useState("");
  const [maxSwapAmount, setMaxSwapAmount] = useState("");
  const [tokenABalance, setTokenABalance] = useState("");
  const [tokenBBalance, setTokenBBalance] = useState("");
  const [usdtToBftFeeInput, setUsdtToBftFeeInput] = useState("");
  const [KryvexswpToUsdtFeeInput, setKryvexswpToUsdtFeeInput] = useState("");
  const [usdtToKryvexswpFeeCurrent, setUsdtToKryvexswpFeeCurrent] = useState("0");
  const [KryvexswpToUsdtFeeCurrent, setKryvexswpToUsdtFeeCurrent] = useState("0");
  const [usdtToKryvexswpFeeEnabled, setUsdtToKryvexswpFeeEnabled] = useState(false);
  const [KryvexswpToUsdtFeeEnabled, setKryvexswpToUsdtFeeEnabled] = useState(false);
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
      const [usdtToKryvexswpEnabled, KryvexswpToUsdtEnabled, usdtToKryvexswpBps, KryvexswpToUsdtBps, accrued] =
        await Promise.all([
          contract.usdtToKryvexswpFeeEnabled(),
          contract.KryvexswpToUsdtFeeEnabled(),
          contract.usdtToKryvexswpFeeBps(),
          contract.KryvexswpToUsdtFeeBps(),
          contract.accruedFeesUSDT(),
        ]);
      setUsdtToKryvexswpFeeEnabled(usdtToKryvexswpEnabled);
      setKryvexswpToUsdtFeeEnabled(KryvexswpToUsdtEnabled);
      setUsdtToKryvexswpFeeCurrent(usdtToKryvexswpBps.toString());
      setKryvexswpToUsdtFeeCurrent(KryvexswpToUsdtBps.toString());
      setAccruedFees(ethers.utils.formatUnits(accrued, 18));
    } catch (error) {
      console.error(error);
    }
  };

  const setUsdtToKryvexswpFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToKryvexswpFeeBps(usdtToKryvexswpFeeInput);
      await tx.wait();
      setUsdtToKryvexswpFeeInput("");
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success("USDT→Kryvexswp fee rate updated", { position: "top-center" });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to update fee rate");
    }
  };

  const setKryvexswpToUsdtFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setKryvexswpToUsdtFeeBps(KryvexswpToUsdtFeeInput);
      await tx.wait();
      setKryvexswpToUsdtFeeInput("");
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success("Kryvexswp→USDT fee rate updated", { position: "top-center" });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to update fee rate");
    }
  };

  const toggleUsdtToKryvexswpFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToKryvexswpFeeEnabled(!usdtToKryvexswpFeeEnabled);
      await tx.wait();
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success(`USDT→Kryvexswp fee ${!usdtToKryvexswpFeeEnabled ? "enabled" : "disabled"}`, {
        position: "top-center",
      });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to toggle fee");
    }
  };

  const toggleKryvexswpToUsdtFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setKryvexswpToUsdtFeeEnabled(!KryvexswpToUsdtFeeEnabled);
      await tx.wait();
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success(`Kryvexswp→USDT fee ${!KryvexswpToUsdtFeeEnabled ? "enabled" : "disabled"}`, {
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
      const tokenBBal = await contract.getTokenKryvexswpBalance();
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
          : await contract.estimateGas.swapKryvexswp(parsedAmount);

      const gasLimit = estimatedGas.mul(120).div(100);

      const swap =
        swaptab === "swapA"
          ? await contract.swapUSDT(parsedAmount, { gasPrice, gasLimit })
          : await contract.swapKryvexswp(parsedAmount, { gasPrice, gasLimit });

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
    { id: "swapB", label: "Swap Kryvexswp" },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto border-2 border-[#141B4D] rounded-2xl my-10 sm:rounded-[28px] p-4 sm:p-6 bg-[#FAF6EC] text-[#141B4D] shadow-[6px_6px_0px_#141B4D] space-y-5 transition-all duration-300">
      {/* All Options Visible at Once - Flex-Wrap Pill Container */}
      <div className="flex flex-wrap gap-2 justify-center border-2 border-[#141B4D] bg-white rounded-2xl p-2 shadow-[3px_3px_0px_#141B4D]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSwapTab(tab.id)}
            className={`flex-1 min-w-[100px] sm:min-w-0 min-h-[40px] px-3.5 py-2 rounded-full font-mono font-bold uppercase tracking-wider text-[11px] transition-all cursor-pointer text-center select-none border-2 ${
              swapTab === tab.id
                ? "bg-[#FFE066] text-[#141B4D] border-[#141B4D] shadow-[3px_3px_0px_#141B4D]"
                : "bg-[#FAF6EC] border-transparent text-[#141B4D]/75 hover:border-[#141B4D] hover:text-[#141B4D]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="border-2 border-[#141B4D] bg-white rounded-xl p-3 shadow-[2px_2px_0px_#141B4D]">
          <span className="text-[10px] font-mono uppercase block font-bold text-[#141B4D]/70">
            Rate
          </span>
          <p className="font-mono text-sm sm:text-base font-bold truncate">
            {getSwapRate || "0.0"}
          </p>
        </div>

        <div className="border-2 border-[#141B4D] bg-white rounded-xl p-3 shadow-[2px_2px_0px_#141B4D]">
          <span className="text-[10px] font-mono uppercase block font-bold text-[#141B4D]/70">
            USDT Bal
          </span>
          <p className="font-mono text-sm sm:text-base font-bold truncate">
            {tokenABalance || "0.0"}
          </p>
        </div>

        <div className="border-2 border-[#141B4D] bg-white rounded-xl p-3 shadow-[2px_2px_0px_#141B4D]">
          <span className="text-[10px] font-mono uppercase block font-bold text-[#141B4D]/70">
            Kryvexswp Bal
          </span>
          <p className="font-mono text-sm sm:text-base font-bold truncate">
            {tokenBBalance || "0.0"}
          </p>
        </div>

        <div className="border-2 border-[#141B4D] bg-white rounded-xl p-3 shadow-[2px_2px_0px_#141B4D]">
          <span className="text-[10px] font-mono uppercase block font-bold text-[#141B4D]/70">
            Accrued
          </span>
          <p className="font-mono text-sm sm:text-base font-bold truncate">
            {accruedFees || "0.0"}
          </p>
        </div>

        <div className="border-2 border-[#141B4D] bg-white rounded-xl p-3 shadow-[2px_2px_0px_#141B4D]">
          <span className="text-[10px] font-mono uppercase block font-bold text-[#141B4D]/70">
            Min Swap
          </span>
          <p className="font-mono text-xs font-semibold truncate">
            {minSwapAmount || "0.0"}
          </p>
        </div>

        <div className="border-2 border-[#141B4D] bg-white rounded-xl p-3 shadow-[2px_2px_0px_#141B4D]">
          <span className="text-[10px] font-mono uppercase block font-bold text-[#141B4D]/70">
            Max Swap
          </span>
          <p className="font-mono text-xs font-semibold truncate">
            {maxSwapAmount === "0.0" ? "Unlimited" : maxSwapAmount || "0.0"}
          </p>
        </div>

        <div className="border-2 border-[#141B4D] bg-white rounded-xl p-3 shadow-[2px_2px_0px_#141B4D]">
          <span className="text-[10px] font-mono uppercase block font-bold text-[#141B4D]/70">
            USDT→Kryvexswp Fee
          </span>
          <p className="font-mono text-xs font-semibold">
            {(Number(usdtToKryvexswpFeeCurrent) / 100).toString()}%{" "}
            <span
              className={
                usdtToKryvexswpFeeEnabled
                  ? "text-[#1D4ED8]"
                  : "text-[#141B4D]/50"
              }
            >
              ({usdtToKryvexswpFeeEnabled ? "On" : "Off"})
            </span>
          </p>
        </div>

        <div className="border-2 border-[#141B4D] bg-white rounded-xl p-3 shadow-[2px_2px_0px_#141B4D]">
          <span className="text-[10px] font-mono uppercase block font-bold text-[#141B4D]/70">
            Kryvexswp→USDT Fee
          </span>
          <p className="font-mono text-xs font-semibold">
            {(Number(KryvexswpToUsdtFeeCurrent) / 100).toString()}%{" "}
            <span
              className={
                KryvexswpToUsdtFeeEnabled
                  ? "text-[#1D4ED8]"
                  : "text-[#141B4D]/50"
              }
            >
              ({KryvexswpToUsdtFeeEnabled ? "On" : "Off"})
            </span>
          </p>
        </div>
      </div>

      {/* Main Interactive Form Body */}
      <div className="w-full border-2 border-[#141B4D] bg-white rounded-2xl p-4 sm:p-5 space-y-4 shadow-[3px_3px_0px_#141B4D]">
        <h3 className="text-xs font-mono uppercase tracking-widest font-bold border-b-2 border-[#141B4D]/20 pb-2 text-[#141B4D]">
          {(swapTab === "swapRate" && "Set Swap Rate (1 USDT)") ||
            (swapTab === "swapLimits" && "Set Swap Limits") ||
            (swapTab === "swapFee" && "Configure Fee Rates (Basis Points)") ||
            (swapTab === "swapA" && "Swap USDT") ||
            (swapTab === "swapB" && "Swap Kryvexswp")}
        </h3>

        {swapTab === "swapFee" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs block font-mono font-bold text-[#141B4D]/80">
                USDT → Kryvexswp Fee (100 = 1%)
              </label>
              <input
                type="text"
                value={usdtToKryvexswpFeeInput}
                onChange={(e) => setUsdtToKryvexswpFeeInput(e.target.value)}
                className="w-full border-2 border-[#141B4D] bg-[#FAF6EC] text-[#141B4D] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:bg-white focus:shadow-[2px_2px_0px_#141B4D] transition-all"
                placeholder="Enter BPS (e.g. 100)"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={setUsdtToKryvexswpFeeFunction}
                  className="h-11 rounded-full bg-[#FFE066] text-[#141B4D] border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] font-mono font-bold uppercase tracking-wider text-[11px] cursor-pointer hover:brightness-105 transition-all"
                >
                  Update Rate
                </button>
                <button
                  onClick={toggleUsdtToKryvexswpFeeFunction}
                  className={`h-11 rounded-full font-mono font-bold uppercase tracking-wider text-[11px] border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] cursor-pointer transition-all ${
                    usdtToKryvexswpFeeEnabled
                      ? "bg-[#FEE2E2] text-[#B91C1C] hover:brightness-95"
                      : "bg-[#DBEAFE] text-[#1D4ED8] hover:brightness-95"
                  }`}
                >
                  {usdtToKryvexswpFeeEnabled ? "Disable" : "Enable"}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs block font-mono font-bold text-[#141B4D]/80">
                Kryvexswp → USDT Fee (100 = 1%)
              </label>
              <input
                type="text"
                value={KryvexswpToUsdtFeeInput}
                onChange={(e) => setKryvexswpToUsdtFeeInput(e.target.value)}
                className="w-full border-2 border-[#141B4D] bg-[#FAF6EC] text-[#141B4D] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:bg-white focus:shadow-[2px_2px_0px_#141B4D] transition-all"
                placeholder="Enter BPS (e.g. 100)"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={setKryvexswpToUsdtFeeFunction}
                  className="h-11 rounded-full bg-[#FFE066] text-[#141B4D] border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] font-mono font-bold uppercase tracking-wider text-[11px] cursor-pointer hover:brightness-105 transition-all"
                >
                  Update Rate
                </button>
                <button
                  onClick={toggleKryvexswpToUsdtFeeFunction}
                  className={`h-11 rounded-full font-mono font-bold uppercase tracking-wider text-[11px] border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] cursor-pointer transition-all ${
                    KryvexswpToUsdtFeeEnabled
                      ? "bg-[#FEE2E2] text-[#B91C1C] hover:brightness-95"
                      : "bg-[#DBEAFE] text-[#1D4ED8] hover:brightness-95"
                  }`}
                >
                  {KryvexswpToUsdtFeeEnabled ? "Disable" : "Enable"}
                </button>
              </div>
            </div>

            <div className="border-t-2 border-[#141B4D]/20 pt-3 space-y-2">
              <label className="text-xs font-mono uppercase font-bold block text-[#141B4D]">
                Withdraw Accrued Fees
              </label>
              <input
                type="text"
                value={withdrawTo}
                onChange={(e) => setWithdrawTo(e.target.value)}
                className="w-full border-2 border-[#141B4D] bg-[#FAF6EC] text-[#141B4D] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:bg-white focus:shadow-[2px_2px_0px_#141B4D] transition-all"
                placeholder="Recipient address (0x...)"
              />
              <input
                type="text"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="w-full border-2 border-[#141B4D] bg-[#FAF6EC] text-[#141B4D] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:bg-white focus:shadow-[2px_2px_0px_#141B4D] transition-all"
                placeholder="Amount (USDT)"
              />
              <button
                onClick={withdrawFeesFunction}
                className="w-full h-11 rounded-full bg-[#FFE066] text-[#141B4D] border-2 border-[#141B4D] shadow-[3px_3px_0px_#141B4D] font-mono font-bold uppercase tracking-wider text-[11px] mt-1 cursor-pointer hover:brightness-105 transition-all"
              >
                Withdraw
              </button>
            </div>
          </div>
        ) : swapTab === "swapLimits" ? (
          <div className="space-y-3">
            <div>
              <label className="text-xs block font-mono font-bold mb-1 text-[#141B4D]/80">
                Minimum Amount
              </label>
              <input
                type="text"
                value={minLimitInput}
                onChange={(e) => setMinLimitInput(e.target.value)}
                className="w-full border-2 border-[#141B4D] bg-[#FAF6EC] text-[#141B4D] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:bg-white focus:shadow-[2px_2px_0px_#141B4D] transition-all"
                placeholder="Min USDT amount"
              />
            </div>
            <div>
              <label className="text-xs block font-mono font-bold mb-1 text-[#141B4D]/80">
                Maximum Amount
              </label>
              <input
                type="text"
                value={maxLimitInput}
                onChange={(e) => setMaxLimitInput(e.target.value)}
                className="w-full border-2 border-[#141B4D] bg-[#FAF6EC] text-[#141B4D] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:bg-white focus:shadow-[2px_2px_0px_#141B4D] transition-all"
                placeholder="Max USDT amount (0 = unlimited)"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <label className="text-xs block font-mono font-bold text-[#141B4D]/80">
              Amount
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full border-2 border-[#141B4D] bg-[#FAF6EC] text-[#141B4D] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:bg-white focus:shadow-[2px_2px_0px_#141B4D] transition-all"
              placeholder="Enter amount"
            />
          </div>
        )}

        {swapTab !== "swapFee" && (
          <button
            onClick={handleOnClick}
            className="w-full h-11 rounded-full bg-[#FFE066] hover:brightness-105 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_#141B4D] text-[#141B4D] border-2 border-[#141B4D] shadow-[4px_4px_0px_#141B4D] font-mono font-bold uppercase tracking-wider text-[11px] cursor-pointer transition-all mt-2"
          >
            Submit Transaction
          </button>
        )}
      </div>
    </div>
  );
};

export default SetRateAndAmount;