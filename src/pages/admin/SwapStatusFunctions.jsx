import { useEffect, useState } from "react";
import { useAppKitProvider } from "@reown/appkit/react";
import { Contract, ethers } from "ethers";
import SwapAbi from "../../utils/swap.abi.json";
import { toast } from "react-toastify";
import Toggle from "./Toggle";

const SwapStatusFunctions = ({ theme, setFullPageLoader }) => {
  const { walletProvider } = useAppKitProvider("eip155");
  const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;

  const [usdtToBftFeeEnabled, setUsdtToBftFeeEnabled] = useState(false);
  const [KryvexswpToUsdtFeeEnabled, setKryvexswpToUsdtFeeEnabled] = useState(false);
  const [usdtToKryvexswpFeeBps, setUsdtToKryvexswpFeeBps] = useState(0);
  const [KryvexswpToUsdtFeeBps, setKryvexswpToUsdtFeeBps] = useState(0);
  const [usdtToKryvexswpSwapEnabled, setUsdtToKryvexswpSwapEnabled] = useState(true);
  const [KryvexswpToUsdtSwapEnabled, setKryvexswpToUsdtSwapEnabled] = useState(true);

  const getFeeStatus = async () => {
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const contract = new Contract(swapContractAddress, SwapAbi, provider);
      const [
        usdtToKryvexswpEnabled,
        KryvexswpToUsdtEnabled,
        usdtToKryvexswpBps,
        KryvexswpToUsdtBps,
        usdtToKryvexswpSwapOn,
        KryvexswpToUsdtSwapOn,
      ] = await Promise.all([
        contract.usdtToKryvexswpFeeEnabled(),
        contract.KryvexswpToUsdtFeeEnabled(),
        contract.usdtToKryvexswpFeeBps(),
        contract.KryvexswpToUsdtFeeBps(),
        contract.usdtToKryvexswpSwapEnabled(),
        contract.KryvexswpToUsdtSwapEnabled(),
      ]);
      setUsdtToKryvexswpFeeEnabled(usdtToKryvexswpEnabled);
      setKryvexswpToUsdtFeeEnabled(KryvexswpToUsdtEnabled);
      setUsdtToKryvexswpFeeBps(Number(usdtToKryvexswpBps));
      setKryvexswpToUsdtFeeBps(Number(KryvexswpToUsdtBps));
      setUsdtToKryvexswpSwapEnabled(usdtToKryvexswpSwapOn);
      setKryvexswpToUsdtSwapEnabled(KryvexswpToUsdtSwapOn);
    } catch (err) {
      console.error("Failed to fetch fee status:", err);
    }
  };

  useEffect(() => {
    if (walletProvider) getFeeStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walletProvider]);

  const handleToggleUsdtToKryvexswp = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToKryvexswpFeeEnabled(newValue);
      await tx.wait();
      setUsdtToKryvexswpFeeEnabled(newValue);
      toast.success(`USDT→Kryvexswp fee ${newValue ? "enabled" : "disabled"}`, {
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

  const handleToggleKryvexswpToUsdt = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setKryvexswpToUsdtFeeEnabled(newValue);
      await tx.wait();
      setKryvexswpToUsdtFeeEnabled(newValue);
      toast.success(`Kryvexswp→USDT fee ${newValue ? "enabled" : "disabled"}`, {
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

  const handleToggleUsdtToKryvexswpSwap = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToKryvexswpSwapEnabled(newValue);
      await tx.wait();
      setUsdtToKryvexswpSwapEnabled(newValue);
      toast.success(`USDT→Kryvexswp swaps ${newValue ? "resumed" : "paused"}`, {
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

  const handleToggleKryvexswpToUsdtSwap = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setKryvexswpToUsdtSwapEnabled(newValue);
      await tx.wait();
      setKryvexswpToUsdtSwapEnabled(newValue);
      toast.success(`Kryvexswp→USDT swaps ${newValue ? "resumed" : "paused"}`, {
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
    <div className="mb-12 rounded-[28px] border-2 border-[#141B4D] bg-[#FAF6EC] p-4 shadow-[6px_6px_0px_#141B4D]">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative overflow-hidden rounded-[22px] border-2 border-[#141B4D] bg-white p-4 text-center text-[#141B4D] shadow-[3px_3px_0px_#141B4D] transition-all duration-200 hover:-translate-y-0.5">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-[#FFE066] border-b border-[#141B4D]" />
          <p className="mb-2 mt-1 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#141B4D]/70">
            USDT→Kryvexswp Fee Status
          </p>
          <p className="mb-4 text-xs text-[#141B4D]/80 font-mono">
            Rate: <span className="font-bold text-[#141B4D]">{(usdtToKryvexswpFeeBps / 100).toString()}%</span>
          </p>
          <Toggle enabled={usdtToKryvexswpFeeEnabled} onToggle={handleToggleUsdtToKryvexswp} />
        </div>

        <div className="relative overflow-hidden rounded-[22px] border-2 border-[#141B4D] bg-white p-4 text-center text-[#141B4D] shadow-[3px_3px_0px_#141B4D] transition-all duration-200 hover:-translate-y-0.5">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-[#FFE066] border-b border-[#141B4D]" />
          <p className="mb-2 mt-1 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#141B4D]/70">
            Kryvexswp→USDT Fee Status
          </p>
          <p className="mb-4 text-xs text-[#141B4D]/80 font-mono">
            Rate: <span className="font-bold text-[#141B4D]">{(KryvexswpToUsdtFeeBps / 100).toString()}%</span>
          </p>
          <Toggle enabled={KryvexswpToUsdtFeeEnabled} onToggle={handleToggleKryvexswpToUsdt} />
        </div>

        <div className="relative overflow-hidden rounded-[22px] border-2 border-[#141B4D] bg-white p-4 text-center text-[#141B4D] shadow-[3px_3px_0px_#141B4D] transition-all duration-200 hover:-translate-y-0.5">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-[#1D4ED8] border-b border-[#141B4D]" />
          <p className="mb-2 mt-1 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#141B4D]/70">
            USDT→Kryvexswp Swap Status
          </p>
          <p className="mb-4 text-xs font-mono">
            {usdtToKryvexswpSwapEnabled ? (
              <span className="font-bold text-[#1D4ED8]">Active</span>
            ) : (
              <span className="font-bold text-[#B91C1C]">Paused</span>
            )}
          </p>
          <Toggle enabled={usdtToKryvexswpSwapEnabled} onToggle={handleToggleUsdtToKryvexswpSwap} />
        </div>

        <div className="relative overflow-hidden rounded-[22px] border-2 border-[#141B4D] bg-white p-4 text-center text-[#141B4D] shadow-[3px_3px_0px_#141B4D] transition-all duration-200 hover:-translate-y-0.5">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-[#1D4ED8] border-b border-[#141B4D]" />
          <p className="mb-2 mt-1 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#141B4D]/70">
            Kryvexswp→USDT Swap Status
          </p>
          <p className="mb-4 text-xs font-mono">
            {KryvexswpToUsdtSwapEnabled ? (
              <span className="font-bold text-[#1D4ED8]">Active</span>
            ) : (
              <span className="font-bold text-[#B91C1C]">Paused</span>
            )}
          </p>
          <Toggle enabled={KryvexswpToUsdtSwapEnabled} onToggle={handleToggleBftToUsdtSwap} />
        </div>
      </div>
    </div>
  );
};

export default SwapStatusFunctions;
