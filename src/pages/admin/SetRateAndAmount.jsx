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
  const tokenBAddress = import.meta.env.VITE_MOCKTOKNIXSWP_CONTRACT_ADDRESS;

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

  return (
    <div className="w-full max-w-7xl mx-auto border border-[#42d6ac]/40 bg-[#081516]/95 text-[#e6f4f0] rounded-2xl my-10 sm:rounded-3xl p-4 sm:p-6 backdrop-blur-xl shadow-2xl space-y-5">
      
      {/* All Options Visible at Once - Flex-Wrap Pill Container */}
      <div className="flex flex-wrap gap-2 justify-center bg-[#061112] border border-[#42d6ac]/30 rounded-2xl p-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSwapTab(tab.id)}
            className={`flex-1 min-w-[100px] sm:min-w-0 min-h-[40px] px-3.5 py-2 rounded-full font-bold uppercase tracking-wider text-[11px] transition-all cursor-pointer text-center select-none ${
              swapTab === tab.id
                ? "bg-gradient-to-b from-[#42d6ac] to-[#1f9d7a] text-[#041210] shadow-lg shadow-[#42d6ac]/20 scale-[1.02]"
                : "bg-[#081516] border border-[#42d6ac]/30 text-[#86b8ac] hover:border-[#42d6ac]/50 hover:text-[#e6f4f0]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-[#061112]/80 border border-[#42d6ac]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#86b8ac] block font-medium">Rate</span>
          <p className="font-mono text-sm sm:text-base font-bold text-[#e6f4f0] truncate">{getSwapRate || "0.0"}</p>
        </div>

        <div className="bg-[#061112]/80 border border-[#42d6ac]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#86b8ac] block font-medium">USDT Bal</span>
          <p className="font-mono text-sm sm:text-base font-bold text-[#e6f4f0] truncate">{tokenABalance || "0.0"}</p>
        </div>

        <div className="bg-[#061112]/80 border border-[#42d6ac]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#86b8ac] block font-medium">ToknixSWP Bal</span>
          <p className="font-mono text-sm sm:text-base font-bold text-[#e6f4f0] truncate">{tokenBBalance || "0.0"}</p>
        </div>

        <div className="bg-[#061112]/80 border border-[#42d6ac]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#86b8ac] block font-medium">Accrued</span>
          <p className="font-mono text-sm sm:text-base font-bold text-[#e6f4f0] truncate">{accruedFees || "0.0"}</p>
        </div>

        <div className="bg-[#061112]/80 border border-[#42d6ac]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#86b8ac] block font-medium">Min Swap</span>
          <p className="font-mono text-xs font-semibold text-[#e6f4f0] truncate">{minSwapAmount || "0.0"}</p>
        </div>

        <div className="bg-[#061112]/80 border border-[#42d6ac]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#86b8ac] block font-medium">Max Swap</span>
          <p className="font-mono text-xs font-semibold text-[#e6f4f0] truncate">
            {maxSwapAmount === "0.0" ? "Unlimited" : maxSwapAmount || "0.0"}
          </p>
        </div>

        <div className="bg-[#061112]/80 border border-[#42d6ac]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#86b8ac] block font-medium">USDT→ToknixSWP Fee</span>
          <p className="font-mono text-xs font-semibold text-[#e6f4f0]">
            {(Number(usdtToToknixSWPFeeCurrent) / 100).toString()}%{" "}
            <span className={usdtToToknixSWPFeeEnabled ? "text-emerald-400" : "text-neutral-500"}>
              ({usdtToToknixSWPFeeEnabled ? "On" : "Off"})
            </span>
          </p>
        </div>

        <div className="bg-[#061112]/80 border border-[#42d6ac]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#86b8ac] block font-medium">ToknixSWP→USDT Fee</span>
          <p className="font-mono text-xs font-semibold text-[#e6f4f0]">
            {(Number(ToknixSWPToUsdtFeeCurrent) / 100).toString()}%{" "}
            <span className={ToknixSWPToUsdtFeeEnabled ? "text-emerald-400" : "text-neutral-500"}>
              ({ToknixSWPToUsdtFeeEnabled ? "On" : "Off"})
            </span>
          </p>
        </div>
      </div>

      {/* Main Interactive Form Body */}
      <div className="w-full bg-[#061112]/90 border border-[#42d6ac]/40 rounded-2xl p-4 sm:p-5 space-y-4">
        
        <h3 className="text-xs uppercase tracking-widest text-[#86b8ac] font-bold border-b border-[#42d6ac]/30 pb-2">
          {(swapTab === "swapRate" && "Set Swap Rate (1 USDT)") ||
            (swapTab === "swapLimits" && "Set Swap Limits") ||
            (swapTab === "swapFee" && "Configure Fee Rates (Basis Points)") ||
            (swapTab === "swapA" && "Swap USDT") ||
            (swapTab === "swapB" && "Swap ToknixSWP")}
        </h3>

        {swapTab === "swapFee" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-[#e6f4f0]/80 block font-medium">USDT → ToknixSWP Fee (100 = 1%)</label>
              <input
                type="text"
                value={usdtToToknixSWPFeeInput}
                onChange={(e) => setUsdtToToknixSWPFeeInput(e.target.value)}
                className="w-full bg-[#081516] border border-[#42d6ac]/40 text-[#e6f4f0] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#42d6ac]"
                placeholder="Enter BPS (e.g. 100)"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={setUsdtToToknixSWPFeeFunction}
                  className="h-11 rounded-full bg-gradient-to-b from-[#42d6ac] to-[#1f9d7a] text-[#041210] font-bold uppercase tracking-wider text-[11px]"
                >
                  Update Rate
                </button>
                <button
                  onClick={toggleUsdtToToknixSWPFeeFunction}
                  className={`h-11 rounded-full font-bold uppercase tracking-wider text-[11px] border ${
                    usdtToToknixSWPFeeEnabled
                      ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                      : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  }`}
                >
                  {usdtToToknixSWPFeeEnabled ? "Disable" : "Enable"}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-[#e6f4f0]/80 block font-medium">ToknixSWP → USDT Fee (100 = 1%)</label>
              <input
                type="text"
                value={ToknixSWPToUsdtFeeInput}
                onChange={(e) => setToknixSWPToUsdtFeeInput(e.target.value)}
                className="w-full bg-[#081516] border border-[#42d6ac]/40 text-[#e6f4f0] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#42d6ac]"
                placeholder="Enter BPS (e.g. 100)"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={setToknixSWPToUsdtFeeFunction}
                  className="h-11 rounded-full bg-gradient-to-b from-[#42d6ac] to-[#1f9d7a] text-[#041210] font-bold uppercase tracking-wider text-[11px]"
                >
                  Update Rate
                </button>
                <button
                  onClick={toggleToknixSWPToUsdtFeeFunction}
                  className={`h-11 rounded-full font-bold uppercase tracking-wider text-[11px] border ${
                    ToknixSWPToUsdtFeeEnabled
                      ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                      : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  }`}
                >
                  {ToknixSWPToUsdtFeeEnabled ? "Disable" : "Enable"}
                </button>
              </div>
            </div>

            <div className="border-t border-[#42d6ac]/30 pt-3 space-y-2">
              <label className="text-xs uppercase text-[#86b8ac] font-bold block">Withdraw Accrued Fees</label>
              <input
                type="text"
                value={withdrawTo}
                onChange={(e) => setWithdrawTo(e.target.value)}
                className="w-full bg-[#081516] border border-[#42d6ac]/40 text-[#e6f4f0] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#42d6ac]"
                placeholder="Recipient address (0x...)"
              />
              <input
                type="text"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="w-full bg-[#081516] border border-[#42d6ac]/40 text-[#e6f4f0] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#42d6ac]"
                placeholder="Amount (USDT)"
              />
              <button
                onClick={withdrawFeesFunction}
                className="w-full h-11 rounded-full bg-gradient-to-b from-[#42d6ac] to-[#1f9d7a] text-[#041210] font-bold uppercase tracking-wider text-[11px] mt-1"
              >
                Withdraw
              </button>
            </div>
          </div>
        ) : swapTab === "swapLimits" ? (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-[#e6f4f0]/80 block font-medium mb-1">Minimum Amount</label>
              <input
                type="text"
                value={minLimitInput}
                onChange={(e) => setMinLimitInput(e.target.value)}
                className="w-full bg-[#081516] border border-[#42d6ac]/40 text-[#e6f4f0] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#42d6ac]"
                placeholder="Min USDT amount"
              />
            </div>
            <div>
              <label className="text-xs text-[#e6f4f0]/80 block font-medium mb-1">Maximum Amount</label>
              <input
                type="text"
                value={maxLimitInput}
                onChange={(e) => setMaxLimitInput(e.target.value)}
                className="w-full bg-[#081516] border border-[#42d6ac]/40 text-[#e6f4f0] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#42d6ac]"
                placeholder="Max USDT amount (0 = unlimited)"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <label className="text-xs text-[#e6f4f0]/80 block font-medium">Amount</label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full bg-[#081516] border border-[#42d6ac]/40 text-[#e6f4f0] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#42d6ac]"
              placeholder="Enter amount"
            />
          </div>
        )}

        {swapTab !== "swapFee" && (
          <button
            onClick={handleOnClick}
            className="w-full h-11 rounded-full bg-gradient-to-b from-[#42d6ac] to-[#1f9d7a] active:scale-[0.99] text-black font-black uppercase tracking-wider text-[11px] shadow-lg cursor-pointer transition-all mt-2"
          >
            Submit Transaction
          </button>
        )}
      </div>
    </div>
  );
};

export default SetRateAndAmount;