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
  const [bftToUsdtFeeInput, setBftToUsdtFeeInput] = useState("");
  const [usdtToBftFeeCurrent, setUsdtToBftFeeCurrent] = useState("0");
  const [bftToUsdtFeeCurrent, setBftToUsdtFeeCurrent] = useState("0");
  const [usdtToBftFeeEnabled, setUsdtToBftFeeEnabled] = useState(false);
  const [bftToUsdtFeeEnabled, setBftToUsdtFeeEnabled] = useState(false);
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
      const [usdtToBftEnabled, bftToUsdtEnabled, usdtToBftBps, bftToUsdtBps, accrued] =
        await Promise.all([
          contract.usdtToBftFeeEnabled(),
          contract.bftToUsdtFeeEnabled(),
          contract.usdtToBftFeeBps(),
          contract.bftToUsdtFeeBps(),
          contract.accruedFeesUSDT(),
        ]);
      setUsdtToBftFeeEnabled(usdtToBftEnabled);
      setBftToUsdtFeeEnabled(bftToUsdtEnabled);
      setUsdtToBftFeeCurrent(usdtToBftBps.toString());
      setBftToUsdtFeeCurrent(bftToUsdtBps.toString());
      setAccruedFees(ethers.utils.formatUnits(accrued, 18));
    } catch (error) {
      console.error(error);
    }
  };

  const setUsdtToBftFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToBftFeeBps(usdtToBftFeeInput);
      await tx.wait();
      setUsdtToBftFeeInput("");
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success("USDT→BFT fee rate updated", { position: "top-center" });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to update fee rate");
    }
  };

  const setBftToUsdtFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setBftToUsdtFeeBps(bftToUsdtFeeInput);
      await tx.wait();
      setBftToUsdtFeeInput("");
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success("BFT→USDT fee rate updated", { position: "top-center" });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to update fee rate");
    }
  };

  const toggleUsdtToBftFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToBftFeeEnabled(!usdtToBftFeeEnabled);
      await tx.wait();
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success(`USDT→BFT fee ${!usdtToBftFeeEnabled ? "enabled" : "disabled"}`, {
        position: "top-center",
      });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Failed to toggle fee");
    }
  };

  const toggleBftToUsdtFeeFunction = async () => {
    try {
      setFullPageLoader(true);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setBftToUsdtFeeEnabled(!bftToUsdtFeeEnabled);
      await tx.wait();
      getSwapFeeFunction();
      setFullPageLoader(false);
      toast.success(`BFT→USDT fee ${!bftToUsdtFeeEnabled ? "enabled" : "disabled"}`, {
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
      const tokenBBal = await contract.getTokenBFTBalance();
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
          : await contract.estimateGas.swapBFT(parsedAmount);

      const gasLimit = estimatedGas.mul(120).div(100);

      const swap =
        swaptab === "swapA"
          ? await contract.swapUSDT(parsedAmount, { gasPrice, gasLimit })
          : await contract.swapBFT(parsedAmount, { gasPrice, gasLimit });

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
    { id: "swapB", label: "Swap BFT" },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto border border-[#7C5A14]/40 bg-[#050401]/95 text-[#FFF5DC] rounded-2xl my-10 sm:rounded-3xl p-4 sm:p-6 backdrop-blur-xl shadow-2xl space-y-5">
      
      {/* All Options Visible at Once - Flex-Wrap Pill Container */}
      <div className="flex flex-wrap gap-2 justify-center bg-[#0A0600] border border-[#7C5A14]/30 rounded-2xl p-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSwapTab(tab.id)}
            className={`flex-1 min-w-[100px] sm:min-w-0 min-h-[40px] px-3.5 py-2 rounded-full font-bold uppercase tracking-wider text-[11px] transition-all cursor-pointer text-center select-none ${
              swapTab === tab.id
                ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-lg shadow-[#C8952E]/20 scale-[1.02]"
                : "bg-[#050401] border border-[#7C5A14]/30 text-[#D4B36A] hover:border-[#FFE596]/50 hover:text-[#FFF5DC]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-[#0A0600]/80 border border-[#7C5A14]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#D4B36A] block font-medium">Rate</span>
          <p className="font-mono text-sm sm:text-base font-bold text-[#FFF5DC] truncate">{getSwapRate || "0.0"}</p>
        </div>

        <div className="bg-[#0A0600]/80 border border-[#7C5A14]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#D4B36A] block font-medium">USDT Bal</span>
          <p className="font-mono text-sm sm:text-base font-bold text-[#FFF5DC] truncate">{tokenABalance || "0.0"}</p>
        </div>

        <div className="bg-[#0A0600]/80 border border-[#7C5A14]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#D4B36A] block font-medium">BFT Bal</span>
          <p className="font-mono text-sm sm:text-base font-bold text-[#FFF5DC] truncate">{tokenBBalance || "0.0"}</p>
        </div>

        <div className="bg-[#0A0600]/80 border border-[#7C5A14]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#D4B36A] block font-medium">Accrued</span>
          <p className="font-mono text-sm sm:text-base font-bold text-[#FFF5DC] truncate">{accruedFees || "0.0"}</p>
        </div>

        <div className="bg-[#0A0600]/80 border border-[#7C5A14]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#D4B36A] block font-medium">Min Swap</span>
          <p className="font-mono text-xs font-semibold text-[#FFF5DC] truncate">{minSwapAmount || "0.0"}</p>
        </div>

        <div className="bg-[#0A0600]/80 border border-[#7C5A14]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#D4B36A] block font-medium">Max Swap</span>
          <p className="font-mono text-xs font-semibold text-[#FFF5DC] truncate">
            {maxSwapAmount === "0.0" ? "Unlimited" : maxSwapAmount || "0.0"}
          </p>
        </div>

        <div className="bg-[#0A0600]/80 border border-[#7C5A14]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#D4B36A] block font-medium">USDT→BFT Fee</span>
          <p className="font-mono text-xs font-semibold text-[#FFF5DC]">
            {(Number(usdtToBftFeeCurrent) / 100).toString()}%{" "}
            <span className={usdtToBftFeeEnabled ? "text-emerald-400" : "text-neutral-500"}>
              ({usdtToBftFeeEnabled ? "On" : "Off"})
            </span>
          </p>
        </div>

        <div className="bg-[#0A0600]/80 border border-[#7C5A14]/20 rounded-xl p-3">
          <span className="text-[10px] uppercase text-[#D4B36A] block font-medium">BFT→USDT Fee</span>
          <p className="font-mono text-xs font-semibold text-[#FFF5DC]">
            {(Number(bftToUsdtFeeCurrent) / 100).toString()}%{" "}
            <span className={bftToUsdtFeeEnabled ? "text-emerald-400" : "text-neutral-500"}>
              ({bftToUsdtFeeEnabled ? "On" : "Off"})
            </span>
          </p>
        </div>
      </div>

      {/* Main Interactive Form Body */}
      <div className="w-full bg-[#0A0600]/90 border border-[#7C5A14]/40 rounded-2xl p-4 sm:p-5 space-y-4">
        
        <h3 className="text-xs uppercase tracking-widest text-[#D4B36A] font-bold border-b border-[#7C5A14]/30 pb-2">
          {(swapTab === "swapRate" && "Set Swap Rate (1 USDT)") ||
            (swapTab === "swapLimits" && "Set Swap Limits") ||
            (swapTab === "swapFee" && "Configure Fee Rates (Basis Points)") ||
            (swapTab === "swapA" && "Swap USDT") ||
            (swapTab === "swapB" && "Swap BFT")}
        </h3>

        {swapTab === "swapFee" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-[#FFF5DC]/80 block font-medium">USDT → BFT Fee (100 = 1%)</label>
              <input
                type="text"
                value={usdtToBftFeeInput}
                onChange={(e) => setUsdtToBftFeeInput(e.target.value)}
                className="w-full bg-[#050401] border border-[#7C5A14]/40 text-[#FFF5DC] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#FFE596]"
                placeholder="Enter BPS (e.g. 100)"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={setUsdtToBftFeeFunction}
                  className="h-11 rounded-full bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black font-bold uppercase tracking-wider text-[11px]"
                >
                  Update Rate
                </button>
                <button
                  onClick={toggleUsdtToBftFeeFunction}
                  className={`h-11 rounded-full font-bold uppercase tracking-wider text-[11px] border ${
                    usdtToBftFeeEnabled
                      ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                      : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  }`}
                >
                  {usdtToBftFeeEnabled ? "Disable" : "Enable"}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-[#FFF5DC]/80 block font-medium">BFT → USDT Fee (100 = 1%)</label>
              <input
                type="text"
                value={bftToUsdtFeeInput}
                onChange={(e) => setBftToUsdtFeeInput(e.target.value)}
                className="w-full bg-[#050401] border border-[#7C5A14]/40 text-[#FFF5DC] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#FFE596]"
                placeholder="Enter BPS (e.g. 100)"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={setBftToUsdtFeeFunction}
                  className="h-11 rounded-full bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black font-bold uppercase tracking-wider text-[11px]"
                >
                  Update Rate
                </button>
                <button
                  onClick={toggleBftToUsdtFeeFunction}
                  className={`h-11 rounded-full font-bold uppercase tracking-wider text-[11px] border ${
                    bftToUsdtFeeEnabled
                      ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                      : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  }`}
                >
                  {bftToUsdtFeeEnabled ? "Disable" : "Enable"}
                </button>
              </div>
            </div>

            <div className="border-t border-[#7C5A14]/30 pt-3 space-y-2">
              <label className="text-xs uppercase text-[#D4B36A] font-bold block">Withdraw Accrued Fees</label>
              <input
                type="text"
                value={withdrawTo}
                onChange={(e) => setWithdrawTo(e.target.value)}
                className="w-full bg-[#050401] border border-[#7C5A14]/40 text-[#FFF5DC] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#FFE596]"
                placeholder="Recipient address (0x...)"
              />
              <input
                type="text"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="w-full bg-[#050401] border border-[#7C5A14]/40 text-[#FFF5DC] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#FFE596]"
                placeholder="Amount (USDT)"
              />
              <button
                onClick={withdrawFeesFunction}
                className="w-full h-11 rounded-full bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black font-bold uppercase tracking-wider text-[11px] mt-1"
              >
                Withdraw
              </button>
            </div>
          </div>
        ) : swapTab === "swapLimits" ? (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-[#FFF5DC]/80 block font-medium mb-1">Minimum Amount</label>
              <input
                type="text"
                value={minLimitInput}
                onChange={(e) => setMinLimitInput(e.target.value)}
                className="w-full bg-[#050401] border border-[#7C5A14]/40 text-[#FFF5DC] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#FFE596]"
                placeholder="Min USDT amount"
              />
            </div>
            <div>
              <label className="text-xs text-[#FFF5DC]/80 block font-medium mb-1">Maximum Amount</label>
              <input
                type="text"
                value={maxLimitInput}
                onChange={(e) => setMaxLimitInput(e.target.value)}
                className="w-full bg-[#050401] border border-[#7C5A14]/40 text-[#FFF5DC] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#FFE596]"
                placeholder="Max USDT amount (0 = unlimited)"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <label className="text-xs text-[#FFF5DC]/80 block font-medium">Amount</label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full bg-[#050401] border border-[#7C5A14]/40 text-[#FFF5DC] px-3.5 h-11 rounded-xl text-sm font-mono focus:outline-none focus:border-[#FFE596]"
              placeholder="Enter amount"
            />
          </div>
        )}

        {swapTab !== "swapFee" && (
          <button
            onClick={handleOnClick}
            className="w-full h-11 rounded-full bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] active:scale-[0.99] text-black font-black uppercase tracking-wider text-[11px] shadow-lg cursor-pointer transition-all mt-2"
          >
            Submit Transaction
          </button>
        )}
      </div>
    </div>
  );
};

export default SetRateAndAmount;

// // import { useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
// // import { Contract, ethers } from "ethers";
// // import React, { useEffect, useState } from "react";
// // import SwapAbi from "../../utils/swap.abi.json";
// // import TokenAbi from "../../utils/token.abi.json";
// // import { toast } from "react-toastify";

// // const SetRateAndAmount = ({ theme, setFullPageLoader }) => {
// //   const { address } = useAppKitAccount();
// //   const { walletProvider } = useAppKitProvider("eip155");
// //   const provider = new ethers.providers.Web3Provider(walletProvider);
// //   const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;
// //   const tokenAAddress = import.meta.env.VITE_MOCKUSDT_CONTRACT_ADDRESS;
// //   const tokenBAddress = import.meta.env.VITE_MOCKBFT_CONTRACT_ADDRESS;

// //   const [swapTab, setSwapTab] = useState("swapRate");
// //   const [input, setInput] = useState("");
// //   const [minLimitInput, setMinLimitInput] = useState("");
// //   const [maxLimitInput, setMaxLimitInput] = useState("");
// //   const [getSwapRate, setGetSwapRate] = useState("");
// //   const [minSwapAmount, setMinSwapAmount] = useState("");
// //   const [maxSwapAmount, setMaxSwapAmount] = useState("");
// //   const [tokenABalance, setTokenABalance] = useState("");
// //   const [tokenBBalance, setTokenBBalance] = useState("");
// //   const [usdtToBftFeeInput, setUsdtToBftFeeInput] = useState("");
// //   const [bftToUsdtFeeInput, setBftToUsdtFeeInput] = useState("");
// //   const [usdtToBftFeeCurrent, setUsdtToBftFeeCurrent] = useState("0");
// //   const [bftToUsdtFeeCurrent, setBftToUsdtFeeCurrent] = useState("0");
// //   const [usdtToBftFeeEnabled, setUsdtToBftFeeEnabled] = useState(false);
// //   const [bftToUsdtFeeEnabled, setBftToUsdtFeeEnabled] = useState(false);
// //   const [accruedFees, setAccruedFees] = useState("0");
// //   const [withdrawTo, setWithdrawTo] = useState("");
// //   const [withdrawAmount, setWithdrawAmount] = useState("");

// //   const setSwapRateFunction = async () => {
// //     try {
// //       setFullPageLoader(true);
// //       const parsedAmount = ethers.utils.parseUnits(input, 6);
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const rate = await contract.setSwapRate(parsedAmount);
// //       await rate.wait();
// //       setInput("");
// //       getSwapRateFunction();
// //       setFullPageLoader(false);
// //     } catch (error) {
// //       console.log(error);
// //       setFullPageLoader(false);
// //     }
// //   };

// //   const getSwapRateFunction = async () => {
// //     try {
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const getRate = await contract.swapRate();
// //       setGetSwapRate(ethers.utils.formatUnits(getRate, 6));
// //     } catch (error) {
// //       console.log(error);
// //     }
// //   };

// //   const getSwapLimitsFunction = async () => {
// //     try {
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const min = await contract.minSwapAmountUSDT();
// //       const max = await contract.maxSwapAmountUSDT();
// //       setMinSwapAmount(ethers.utils.formatUnits(min, 18));
// //       setMaxSwapAmount(ethers.utils.formatUnits(max, 18));
// //     } catch (error) {
// //       console.log(error);
// //     }
// //   };

// //   const setSwapLimitsFunction = async () => {
// //     try {
// //       setFullPageLoader(true);
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const parsedMin = ethers.utils.parseUnits(minLimitInput || "0", 18);
// //       const parsedMax = ethers.utils.parseUnits(maxLimitInput || "0", 18);
// //       const tx = await contract.setSwapLimits(parsedMin, parsedMax);
// //       await tx.wait();
// //       setMinLimitInput("");
// //       setMaxLimitInput("");
// //       getSwapLimitsFunction();
// //       setFullPageLoader(false);
// //       toast.success("Swap limits updated", { position: "top-center" });
// //     } catch (error) {
// //       console.log(error);
// //       setFullPageLoader(false);
// //       toast.error(error?.reason || "Failed to update swap limits");
// //     }
// //   };

// //   const getSwapFeeFunction = async () => {
// //     try {
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const [usdtToBftEnabled, bftToUsdtEnabled, usdtToBftBps, bftToUsdtBps, accrued] =
// //         await Promise.all([
// //           contract.usdtToBftFeeEnabled(),
// //           contract.bftToUsdtFeeEnabled(),
// //           contract.usdtToBftFeeBps(),
// //           contract.bftToUsdtFeeBps(),
// //           contract.accruedFeesUSDT(),
// //         ]);
// //       setUsdtToBftFeeEnabled(usdtToBftEnabled);
// //       setBftToUsdtFeeEnabled(bftToUsdtEnabled);
// //       setUsdtToBftFeeCurrent(usdtToBftBps.toString());
// //       setBftToUsdtFeeCurrent(bftToUsdtBps.toString());
// //       setAccruedFees(ethers.utils.formatUnits(accrued, 18));
// //     } catch (error) {
// //       console.log(error);
// //     }
// //   };

// //   const setUsdtToBftFeeFunction = async () => {
// //     try {
// //       setFullPageLoader(true);
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const tx = await contract.setUsdtToBftFeeBps(usdtToBftFeeInput);
// //       await tx.wait();
// //       setUsdtToBftFeeInput("");
// //       getSwapFeeFunction();
// //       setFullPageLoader(false);
// //       toast.success("USDT→BFT fee rate updated", { position: "top-center" });
// //     } catch (error) {
// //       console.log(error);
// //       setFullPageLoader(false);
// //       toast.error(error?.reason || "Failed to update fee rate");
// //     }
// //   };

// //   const setBftToUsdtFeeFunction = async () => {
// //     try {
// //       setFullPageLoader(true);
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const tx = await contract.setBftToUsdtFeeBps(bftToUsdtFeeInput);
// //       await tx.wait();
// //       setBftToUsdtFeeInput("");
// //       getSwapFeeFunction();
// //       setFullPageLoader(false);
// //       toast.success("BFT→USDT fee rate updated", { position: "top-center" });
// //     } catch (error) {
// //       console.log(error);
// //       setFullPageLoader(false);
// //       toast.error(error?.reason || "Failed to update fee rate");
// //     }
// //   };

// //   const toggleUsdtToBftFeeFunction = async () => {
// //     try {
// //       setFullPageLoader(true);
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const tx = await contract.setUsdtToBftFeeEnabled(!usdtToBftFeeEnabled);
// //       await tx.wait();
// //       getSwapFeeFunction();
// //       setFullPageLoader(false);
// //       toast.success(`USDT→BFT fee ${!usdtToBftFeeEnabled ? "enabled" : "disabled"}`, {
// //         position: "top-center",
// //       });
// //     } catch (error) {
// //       console.log(error);
// //       setFullPageLoader(false);
// //       toast.error(error?.reason || "Failed to toggle fee");
// //     }
// //   };

// //   const toggleBftToUsdtFeeFunction = async () => {
// //     try {
// //       setFullPageLoader(true);
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const tx = await contract.setBftToUsdtFeeEnabled(!bftToUsdtFeeEnabled);
// //       await tx.wait();
// //       getSwapFeeFunction();
// //       setFullPageLoader(false);
// //       toast.success(`BFT→USDT fee ${!bftToUsdtFeeEnabled ? "enabled" : "disabled"}`, {
// //         position: "top-center",
// //       });
// //     } catch (error) {
// //       console.log(error);
// //       setFullPageLoader(false);
// //       toast.error(error?.reason || "Failed to toggle fee");
// //     }
// //   };

// //   const withdrawFeesFunction = async () => {
// //     try {
// //       setFullPageLoader(true);
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const parsedAmount = ethers.utils.parseUnits(withdrawAmount || "0", 18);
// //       const tx = await contract.withdrawFees(withdrawTo, parsedAmount);
// //       await tx.wait();
// //       setWithdrawTo("");
// //       setWithdrawAmount("");
// //       getSwapFeeFunction();
// //       setFullPageLoader(false);
// //       toast.success("Fees withdrawn", { position: "top-center" });
// //     } catch (error) {
// //       console.log(error);
// //       setFullPageLoader(false);
// //       toast.error(error?.reason || "Failed to withdraw fees");
// //     }
// //   };

// //   const getTokensBalance = async () => {
// //     try {
// //       const signer = await provider.getSigner();
// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       const tokenABal = await contract.getUSDTBalance();
// //       const tokenBBal = await contract.getTokenBFTBalance();
// //       setTokenABalance(ethers.utils.formatEther(tokenABal));
// //       setTokenBBalance(ethers.utils.formatEther(tokenBBal));
// //       console.log("Token balance : ", tokenABal, tokenBBal);
// //     } catch (error) {
// //       console.log(error);
// //     }
// //   };

// //   const swapFunction = async (swaptab) => {
// //     try {
// //       setFullPageLoader(true);

// //       const signer = await provider.getSigner();

// //       const contract = new Contract(swapContractAddress, SwapAbi, signer);
// //       // Determine which token needs approval
// //       const tokenAddress = swaptab === "swapA" ? tokenAAddress : tokenBAddress;
// //       const tokenContract = new Contract(tokenAddress, TokenAbi, signer);
// //       const decimals = await tokenContract.decimals();
// //       console.log("what is decimals : ", decimals);
// //       const parsedAmount = ethers.utils.parseUnits(input, decimals);

// //       // Check and set approval if needed
// //       const currentAllowance = await tokenContract.allowance(
// //         address,
// //         swapContractAddress,
// //       );

// //       // Fix 1: Use Ethers .lt() method instead of the < operator
// //       if (currentAllowance.lt(parsedAmount)) {
// //         console.log(`Allowance low for ${swaptab}. Approving tokens...`);
// //         const approveTx = await tokenContract.approve(
// //           swapContractAddress,
// //           parsedAmount,
// //         );
// //         await approveTx.wait();
// //         console.log("Approval confirmed!");
// //       }

// //       const gasPrice = await provider.getGasPrice();

// //       // Fix 2: Correctly target contract methods for gas estimation
// //       const estimatedGas =
// //         swaptab === "swapA"
// //           ? await contract.estimateGas.swapUSDT(parsedAmount)
// //           : await contract.estimateGas.swapBFT(parsedAmount);

// //       // Add a 20% safety buffer to prevent out-of-gas reverts
// //       const gasLimit = estimatedGas.mul(120).div(100);

// //       // Pass the calculated gas variables explicitly into your method options
// //       const swap =
// //         swaptab === "swapA"
// //           ? await contract.swapUSDT(parsedAmount, { gasPrice, gasLimit })
// //           : await contract.swapBFT(parsedAmount, { gasPrice, gasLimit });

// //       await swap.wait();
// //       getTokensBalance();
// //       setInput("");
// //       toast.success("Transaction Successfull", { position: "top-center" });
// //     } catch (error) {
// //       console.error("Swap Error:", error);
// //       setFullPageLoader(false);
// //       toast.error(error?.reason);
// //     } finally {
// //       setFullPageLoader(false);
// //     }
// //   };

// //   useEffect(() => {
// //     getSwapRateFunction();
// //     getSwapLimitsFunction();
// //     getSwapFeeFunction();
// //     getTokensBalance();
// //   }, []);

// //   const handleOnClick = () => {
// //     if (swapTab === "swapRate") {
// //       setSwapRateFunction();
// //     } else if (swapTab === "swapLimits") {
// //       setSwapLimitsFunction();
// //     } else if (swapTab === "swapA") {
// //       swapFunction("swapA");
// //     } else {
// //       swapFunction("swapB");
// //     }
// //   };

// //   return (
// //    <div className="border border-[#7C5A14]/40 bg-[#050401]/90 text-[#FFF5DC] rounded-[32px] mb-12 p-6 backdrop-blur-xl transition-all duration-300 shadow-[0_0_35px_rgba(200,149,46,0.12)]">
// //   {/* Tab Navigation */}
// //   <div className="border border-[#7C5A14]/40 bg-[#0A0600]/90 text-[#FFF5DC] rounded-3xl w-full p-2 backdrop-blur-md transition-all duration-300 mb-12">
// //     <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-6 gap-6">
// //       <button
// //         onClick={() => setSwapTab("swapRate")}
// //         className={`w-full py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] cursor-pointer transition-all disabled:opacity-50 ${
// //           swapTab === "swapRate"
// //             ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-[0_0_18px_rgba(200,149,46,0.5)]"
// //             : "bg-transparent text-[#D4B36A] hover:text-[#FFF5DC]"
// //         }`}
// //       >
// //         Set Swap Rate
// //       </button>

// //       <button
// //         onClick={() => setSwapTab("swapLimits")}
// //         className={`w-full py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] cursor-pointer transition-all disabled:opacity-50 ${
// //           swapTab === "swapLimits"
// //             ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-[0_0_18px_rgba(200,149,46,0.5)]"
// //             : "bg-transparent text-[#D4B36A] hover:text-[#FFF5DC]"
// //         }`}
// //       >
// //         Set Swap Limits
// //       </button>

// //       <button
// //         onClick={() => setSwapTab("swapFee")}
// //         className={`w-full py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] cursor-pointer transition-all disabled:opacity-50 ${
// //           swapTab === "swapFee"
// //             ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-[0_0_18px_rgba(200,149,46,0.5)]"
// //             : "bg-transparent text-[#D4B36A] hover:text-[#FFF5DC]"
// //         }`}
// //       >
// //         Swap Fee
// //       </button>

// //       <button
// //         onClick={() => setSwapTab("swapA")}
// //         className={`w-full py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] cursor-pointer transition-all disabled:opacity-50 ${
// //           swapTab === "swapA"
// //             ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-[0_0_18px_rgba(200,149,46,0.5)]"
// //             : "bg-transparent text-[#D4B36A] hover:text-[#FFF5DC]"
// //         }`}
// //       >
// //         Swap USDT
// //       </button>

// //       <button
// //         onClick={() => setSwapTab("swapB")}
// //         className={`w-full py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] cursor-pointer transition-all disabled:opacity-50 ${
// //           swapTab === "swapB"
// //             ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-[0_0_18px_rgba(200,149,46,0.5)]"
// //             : "bg-transparent text-[#D4B36A] hover:text-[#FFF5DC]"
// //         }`}
// //       >
// //         Swap BFT
// //       </button>
// //     </div>
// //   </div>

// //   {/* Info Labels */}
// //   <p className="mb-1 text-text-secondary font-mono text-sm">
// //     Swap Rate : <span className="text-text-primary font-bold">{getSwapRate}</span>
// //   </p>
// //   <p className="mb-1 text-text-secondary font-mono text-sm">
// //     Min Swap (USDT) : <span className="text-text-primary font-bold">{minSwapAmount}</span>
// //   </p>
// //   <p className="mb-1 text-text-secondary font-mono text-sm">
// //     Max Swap (USDT) : <span className="text-text-primary font-bold">{maxSwapAmount === "0.0" ? "Unlimited" : maxSwapAmount}</span>
// //   </p>
// //   <p className="mb-1 text-text-secondary font-mono text-sm">
// //     USDT Balance : <span className="text-text-primary font-bold">{tokenABalance}</span>
// //   </p>
// //   <p className="mb-1 text-text-secondary font-mono text-sm">
// //     BFT Balance : <span className="text-text-primary font-bold">{tokenBBalance}</span>
// //   </p>
// //   <p className="mb-1 text-text-secondary font-mono text-sm">
// //     USDT→BFT Fee : <span className="text-text-primary font-bold">{(Number(usdtToBftFeeCurrent) / 100).toString()}%</span>{" "}
// //     <span className={usdtToBftFeeEnabled ? "text-emerald-500 font-bold" : "text-text-muted font-bold"}>
// //       ({usdtToBftFeeEnabled ? "Enabled" : "Disabled"})
// //     </span>
// //   </p>
// //   <p className="mb-1 text-text-secondary font-mono text-sm">
// //     BFT→USDT Fee : <span className="text-text-primary font-bold">{(Number(bftToUsdtFeeCurrent) / 100).toString()}%</span>{" "}
// //     <span className={bftToUsdtFeeEnabled ? "text-emerald-500 font-bold" : "text-text-muted font-bold"}>
// //       ({bftToUsdtFeeEnabled ? "Enabled" : "Disabled"})
// //     </span>
// //   </p>
// //   <p className="mb-1 text-text-secondary font-mono text-sm">
// //     Accrued Fees (USDT) : <span className="text-text-primary font-bold">{accruedFees}</span>
// //   </p>

// //   {/* Form Container */}
// //   <div className="border border-[#7C5A14]/40 bg-[#0A0600]/90 text-[#FFF5DC] rounded-3xl w-fit p-6 backdrop-blur-md transition-all duration-300 mb-12 mx-auto shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
// //     <p className="text-[10px] uppercase tracking-wider text-[#D4B36A] font-bold mb-3">
// //       {(swapTab === "swapRate" && "Set Swap Rate 1 USDT =") ||
// //         (swapTab === "swapLimits" && "Set Min / Max Swap Amount (USDT)") ||
// //         (swapTab === "swapFee" && "Set Fee Rates (basis points, 100 = 1%, max 5000 = 50%)") ||
// //         (swapTab === "swapA" && "Swap USDT") ||
// //         (swapTab === "swapB" && "Swap BFT")}
// //     </p>

// //     {swapTab === "swapFee" ? (
// //       <>
// //         <input
// //           type="text"
// //           value={usdtToBftFeeInput}
// //           onChange={(e) => setUsdtToBftFeeInput(e.target.value)}
// //           className="w-full bg-[#050401]/90 border border-[#7C5A14]/40 text-[#FFF5DC] placeholder:text-[#D4B36A]/70 px-4 py-2.5 mb-2 rounded-2xl text-sm font-mono focus:outline-none focus:border-[#FFE596]/60 transition-all"
// //           placeholder="USDT→BFT fee in basis points (e.g. 100 = 1%)"
// //         />
// //         <button
// //           onClick={setUsdtToBftFeeFunction}
// //           className="w-full py-2.5 rounded-2xl bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] hover:brightness-110 text-black font-black uppercase tracking-widest text-[11px] shadow-[0_0_20px_rgba(200,149,46,0.4)] cursor-pointer transition-all disabled:opacity-50 mb-2"
// //         >
// //           Update USDT→BFT Fee
// //         </button>
// //         <button
// //           onClick={toggleUsdtToBftFeeFunction}
// //           className={`w-full py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] cursor-pointer transition-all mb-4 ${
// //             usdtToBftFeeEnabled
// //               ? "bg-rose-500/10 border border-rose-500/30 text-rose-500 hover:bg-rose-500/20"
// //               : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20"
// //           }`}
// //         >
// //           {usdtToBftFeeEnabled ? "Disable USDT→BFT Fee" : "Enable USDT→BFT Fee"}
// //         </button>

// //         <input
// //           type="text"
// //           value={bftToUsdtFeeInput}
// //           onChange={(e) => setBftToUsdtFeeInput(e.target.value)}
// //           className="w-full bg-[#050401]/90 border border-[#7C5A14]/40 text-[#FFF5DC] placeholder:text-[#D4B36A]/70 px-4 py-2.5 mb-2 rounded-2xl text-sm font-mono focus:outline-none focus:border-[#FFE596]/60 transition-all"
// //           placeholder="BFT→USDT fee in basis points (e.g. 100 = 1%)"
// //         />
// //         <button
// //           onClick={setBftToUsdtFeeFunction}
// //           className="w-full py-2.5 rounded-2xl bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] hover:brightness-110 text-black font-black uppercase tracking-widest text-[11px] shadow-[0_0_20px_rgba(200,149,46,0.4)] cursor-pointer transition-all disabled:opacity-50 mb-2"
// //         >
// //           Update BFT→USDT Fee
// //         </button>
// //         <button
// //           onClick={toggleBftToUsdtFeeFunction}
// //           className={`w-full py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] cursor-pointer transition-all mb-4 ${
// //             bftToUsdtFeeEnabled
// //               ? "bg-rose-500/10 border border-rose-500/30 text-rose-500 hover:bg-rose-500/20"
// //               : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20"
// //           }`}
// //         >
// //           {bftToUsdtFeeEnabled ? "Disable BFT→USDT Fee" : "Enable BFT→USDT Fee"}
// //         </button>

// //         <p className="text-[10px] uppercase tracking-wider text-text-muted font-bold mb-3 mt-2">
// //           Withdraw Accrued Fees
// //         </p>
// //         <input
// //           type="text"
// //           value={withdrawTo}
// //           onChange={(e) => setWithdrawTo(e.target.value)}
// //           className="w-full bg-[#050401]/90 border border-[#7C5A14]/40 text-[#FFF5DC] placeholder:text-[#D4B36A]/70 px-4 py-2.5 mb-2 rounded-2xl text-sm font-mono focus:outline-none focus:border-[#FFE596]/60 transition-all"
// //           placeholder="Recipient address"
// //         />
// //         <input
// //           type="text"
// //           value={withdrawAmount}
// //           onChange={(e) => setWithdrawAmount(e.target.value)}
// //           className="w-full bg-[#050401]/90 border border-[#7C5A14]/40 text-[#FFF5DC] placeholder:text-[#D4B36A]/70 px-4 py-2.5 mb-2 rounded-2xl text-sm font-mono focus:outline-none focus:border-[#FFE596]/60 transition-all"
// //           placeholder="Amount (USDT)"
// //         />
// //         <button
// //           onClick={withdrawFeesFunction}
// //           className="w-full py-2.5 rounded-2xl bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] hover:brightness-110 text-black font-black uppercase tracking-widest text-[11px] shadow-[0_0_20px_rgba(200,149,46,0.4)] cursor-pointer transition-all disabled:opacity-50"
// //         >
// //           Withdraw
// //         </button>
// //       </>
// //     ) : swapTab === "swapLimits" ? (
// //       <>
// //         <input
// //           type="text"
// //           value={minLimitInput}
// //           onChange={(e) => setMinLimitInput(e.target.value)}
// //           className="w-full bg-[#050401]/90 border border-[#7C5A14]/40 text-[#FFF5DC] placeholder:text-[#D4B36A]/70 px-4 py-2.5 mb-2 rounded-2xl text-sm font-mono focus:outline-none focus:border-[#FFE596]/60 transition-all"
// //           placeholder="Min USDT amount"
// //         />
// //         <input
// //           type="text"
// //           value={maxLimitInput}
// //           onChange={(e) => setMaxLimitInput(e.target.value)}
// //           className="w-full bg-[#050401]/90 border border-[#7C5A14]/40 text-[#FFF5DC] placeholder:text-[#D4B36A]/70 px-4 py-2.5 mb-2 rounded-2xl text-sm font-mono focus:outline-none focus:border-[#FFE596]/60 transition-all"
// //           placeholder="Max USDT amount (0 = unlimited)"
// //         />
// //       </>
// //     ) : (
// //       <input
// //         type="text"
// //         value={input}
// //         onChange={(e) => setInput(e.target.value)}
// //         className="w-full bg-[#050401]/90 border border-[#7C5A14]/40 text-[#FFF5DC] placeholder:text-[#D4B36A]/70 px-4 py-2.5 mb-2 rounded-2xl text-sm font-mono focus:outline-none focus:border-[#FFE596]/60 transition-all"
// //         placeholder="Enter amount"
// //       />
// //     )}

// //     {swapTab !== "swapFee" && (
// //       <button
// //         onClick={handleOnClick}
// //         className="w-full py-2.5 rounded-2xl bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] hover:brightness-110 text-black font-black uppercase tracking-widest text-[11px] shadow-[0_0_20px_rgba(200,149,46,0.4)] cursor-pointer transition-all disabled:opacity-50"
// //       >
// //         Submit
// //       </button>
// //     )}
// //   </div>
// // </div>
// //   );
// // };

// // export default SetRateAndAmount;
