import { useEffect, useState } from "react";
import { useAppKitProvider } from "@reown/appkit/react";
import { Contract, ethers } from "ethers";
import SwapAbi from "../../utils/swap.abi.json";
import { toast } from "react-toastify";
import Toggle from "./Toggle";

const SwapStatusFunctions = ({ theme, setFullPageLoader }) => {
  const { walletProvider } = useAppKitProvider("eip155");
  const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;

  const [usdtToToknixSWPFeeEnabled, setUsdtToToknixSWPFeeEnabled] = useState(false);
  const [ToknixSWPToUsdtFeeEnabled, setToknixSWPToUsdtFeeEnabled] = useState(false);
  const [usdtToToknixSWPFeeBps, setUsdtToToknixSWPFeeBps] = useState(0);
  const [ToknixSWPToUsdtFeeBps, setToknixSWPToUsdtFeeBps] = useState(0);
  const [usdtToToknixSWPSwapEnabled, setUsdtToToknixSWPSwapEnabled] = useState(true);
  const [ToknixSWPToUsdtSwapEnabled, setToknixSWPToUsdtSwapEnabled] = useState(true);

  const getFeeStatus = async () => {
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const contract = new Contract(swapContractAddress, SwapAbi, provider);
      const [
        usdtToToknixSWPEnabled,
        ToknixSWPToUsdtEnabled,
        usdtToToknixSWPBps,
        ToknixSWPToUsdtBps,
        usdtToToknixSWPSwapOn,
        ToknixSWPToUsdtSwapOn,
      ] = await Promise.all([
        contract.usdtToToknixSWPFeeEnabled(),
        contract.ToknixSWPToUsdtFeeEnabled(),
        contract.usdtToToknixSWPFeeBps(),
        contract.ToknixSWPToUsdtFeeBps(),
        contract.usdtToToknixSWPSwapEnabled(),
        contract.ToknixSWPToUsdtSwapEnabled(),
      ]);
      setUsdtToToknixSWPFeeEnabled(usdtToToknixSWPEnabled);
      setToknixSWPToUsdtFeeEnabled(ToknixSWPToUsdtEnabled);
      setUsdtToToknixSWPFeeBps(Number(usdtToToknixSWPBps));
      setToknixSWPToUsdtFeeBps(Number(ToknixSWPToUsdtBps));
      setUsdtToToknixSWPSwapEnabled(usdtToToknixSWPSwapOn);
      setToknixSWPToUsdtSwapEnabled(ToknixSWPToUsdtSwapOn);
    } catch (err) {
      console.error("Failed to fetch fee status:", err);
    }
  };

  useEffect(() => {
    if (walletProvider) getFeeStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walletProvider]);

  const handleToggleUsdtToToknixSWP = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToToknixSWPFeeEnabled(newValue);
      await tx.wait();
      setUsdtToToknixSWPFeeEnabled(newValue);
      toast.success(`USDT→ToknixSWP fee ${newValue ? "enabled" : "disabled"}`, {
        position: "top-center",
      });
    } catch (err) {
      console.error("Failed to update fee status:", err);
      toast.error(err?.reason || "Failed to update fee status", {
        position: "top-center",
      });
    } finally {
      setFullPageLoader(false);
    }
  };

  const handleToggleToknixSWPToUsdt = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setToknixSWPToUsdtFeeEnabled(newValue);
      await tx.wait();
      setToknixSWPToUsdtFeeEnabled(newValue);
      toast.success(`ToknixSWP→USDT fee ${newValue ? "enabled" : "disabled"}`, {
        position: "top-center",
      });
    } catch (err) {
      console.error("Failed to update fee status:", err);
      toast.error(err?.reason || "Failed to update fee status", {
        position: "top-center",
      });
    } finally {
      setFullPageLoader(false);
    }
  };

  const handleToggleUsdtToToknixSWPSwap = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToToknixSWPSwapEnabled(newValue);
      await tx.wait();
      setUsdtToToknixSWPSwapEnabled(newValue);
      toast.success(`USDT→ToknixSWP swaps ${newValue ? "resumed" : "paused"}`, {
        position: "top-center",
      });
    } catch (err) {
      console.error("Failed to update swap status:", err);
      toast.error(err?.reason || "Failed to update swap status", {
        position: "top-center",
      });
    } finally {
      setFullPageLoader(false);
    }
  };

  const handleToggleToknixSWPToUsdtSwap = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setToknixSWPToUsdtSwapEnabled(newValue);
      await tx.wait();
      setToknixSWPToUsdtSwapEnabled(newValue);
      toast.success(`ToknixSWP→USDT swaps ${newValue ? "resumed" : "paused"}`, {
        position: "top-center",
      });
    } catch (err) {
      console.error("Failed to update swap status:", err);
      toast.error(err?.reason || "Failed to update swap status", {
        position: "top-center",
      });
    } finally {
      setFullPageLoader(false);
    }
  };

  return (
    <div className="mb-12 rounded-[30px] border border-[#42d6ac]/30 bg-[#081516]/75 p-4 shadow-[0_20px_55px_rgba(0,0,0,0.45),0_0_28px_rgba(66,214,172,0.12)] backdrop-blur-xl">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative overflow-hidden rounded-[24px] border border-[#42d6ac]/25 bg-[#061112]/90 p-4 text-center text-[#e6f4f0] shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)] transition-all duration-300 hover:translate-y-[-1px] hover:border-[#42d6ac]/50">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#a4f4dd] via-[#42d6ac] to-[#1f9d7a]" />
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#86b8ac]">
            USDT→ToknixSWP Fee Status
          </p>
          <p className="mb-4 text-xs text-[#86b8ac]">
            Rate: <span className="font-bold text-[#e6f4f0]">{(usdtToToknixSWPFeeBps / 100).toString()}%</span>
          </p>
          <Toggle enabled={usdtToToknixSWPFeeEnabled} onToggle={handleToggleUsdtToToknixSWP} />
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-[#42d6ac]/25 bg-[#061112]/90 p-4 text-center text-[#e6f4f0] shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)] transition-all duration-300 hover:translate-y-[-1px] hover:border-[#42d6ac]/50">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#a4f4dd] via-[#42d6ac] to-[#1f9d7a]" />
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#86b8ac]">
            ToknixSWP→USDT Fee Status
          </p>
          <p className="mb-4 text-xs text-[#86b8ac]">
            Rate: <span className="font-bold text-[#e6f4f0]">{(ToknixSWPToUsdtFeeBps / 100).toString()}%</span>
          </p>
          <Toggle enabled={ToknixSWPToUsdtFeeEnabled} onToggle={handleToggleToknixSWPToUsdt} />
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-[#42d6ac]/25 bg-[#061112]/90 p-4 text-center text-[#e6f4f0] shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)] transition-all duration-300 hover:translate-y-[-1px] hover:border-[#42d6ac]/50">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#a4f4dd] via-[#42d6ac] to-[#1f9d7a]" />
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#86b8ac]">
            USDT→ToknixSWP Swap Status
          </p>
          <p className="mb-4 text-xs text-[#86b8ac]">
            {usdtToToknixSWPSwapEnabled ? (
              <span className="font-bold text-[#42d6ac]">Active</span>
            ) : (
              <span className="font-bold text-amber-300">Paused</span>
            )}
          </p>
          <Toggle enabled={usdtToToknixSWPSwapEnabled} onToggle={handleToggleUsdtToToknixSWPSwap} />
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-[#42d6ac]/25 bg-[#061112]/90 p-4 text-center text-[#e6f4f0] shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)] transition-all duration-300 hover:translate-y-[-1px] hover:border-[#42d6ac]/50">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#a4f4dd] via-[#42d6ac] to-[#1f9d7a]" />
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#86b8ac]">
            ToknixSWP→USDT Swap Status
          </p>
          <p className="mb-4 text-xs text-[#86b8ac]">
            {ToknixSWPToUsdtSwapEnabled ? (
              <span className="font-bold text-[#42d6ac]">Active</span>
            ) : (
              <span className="font-bold text-amber-300">Paused</span>
            )}
          </p>
          <Toggle enabled={ToknixSWPToUsdtSwapEnabled} onToggle={handleToggleToknixSWPToUsdtSwap} />
        </div>
      </div>
    </div>
  );
};

export default SwapStatusFunctions;
