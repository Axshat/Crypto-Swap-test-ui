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
  const [bftToUsdtFeeEnabled, setBftToUsdtFeeEnabled] = useState(false);
  const [usdtToBftFeeBps, setUsdtToBftFeeBps] = useState(0);
  const [bftToUsdtFeeBps, setBftToUsdtFeeBps] = useState(0);
  const [usdtToBftSwapEnabled, setUsdtToBftSwapEnabled] = useState(true);
  const [bftToUsdtSwapEnabled, setBftToUsdtSwapEnabled] = useState(true);

  const getFeeStatus = async () => {
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const contract = new Contract(swapContractAddress, SwapAbi, provider);
      const [
        usdtToBftEnabled,
        bftToUsdtEnabled,
        usdtToBftBps,
        bftToUsdtBps,
        usdtToBftSwapOn,
        bftToUsdtSwapOn,
      ] = await Promise.all([
        contract.usdtToBftFeeEnabled(),
        contract.bftToUsdtFeeEnabled(),
        contract.usdtToBftFeeBps(),
        contract.bftToUsdtFeeBps(),
        contract.usdtToBftSwapEnabled(),
        contract.bftToUsdtSwapEnabled(),
      ]);
      setUsdtToBftFeeEnabled(usdtToBftEnabled);
      setBftToUsdtFeeEnabled(bftToUsdtEnabled);
      setUsdtToBftFeeBps(Number(usdtToBftBps));
      setBftToUsdtFeeBps(Number(bftToUsdtBps));
      setUsdtToBftSwapEnabled(usdtToBftSwapOn);
      setBftToUsdtSwapEnabled(bftToUsdtSwapOn);
    } catch (err) {
      console.error("Failed to fetch fee status:", err);
    }
  };

  useEffect(() => {
    if (walletProvider) getFeeStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walletProvider]);

  const handleToggleUsdtToBft = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToBftFeeEnabled(newValue);
      await tx.wait();
      setUsdtToBftFeeEnabled(newValue);
      toast.success(`USDT→BFT fee ${newValue ? "enabled" : "disabled"}`, {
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

  const handleToggleBftToUsdt = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setBftToUsdtFeeEnabled(newValue);
      await tx.wait();
      setBftToUsdtFeeEnabled(newValue);
      toast.success(`BFT→USDT fee ${newValue ? "enabled" : "disabled"}`, {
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

  const handleToggleUsdtToBftSwap = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setUsdtToBftSwapEnabled(newValue);
      await tx.wait();
      setUsdtToBftSwapEnabled(newValue);
      toast.success(`USDT→BFT swaps ${newValue ? "resumed" : "paused"}`, {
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

  const handleToggleBftToUsdtSwap = async (newValue) => {
    setFullPageLoader(true);
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);
      const tx = await contract.setBftToUsdtSwapEnabled(newValue);
      await tx.wait();
      setBftToUsdtSwapEnabled(newValue);
      toast.success(`BFT→USDT swaps ${newValue ? "resumed" : "paused"}`, {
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
    <div className="mb-12 rounded-[30px] border border-[#7C5A14]/40 bg-[#050401]/90 p-4 shadow-[0_0_35px_rgba(200,149,46,0.12)] backdrop-blur-xl">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative overflow-hidden rounded-[24px] border border-[#7C5A14]/40 bg-[#0A0600]/90 p-4 text-center text-[#FFF5DC] shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] transition-all duration-300 hover:translate-y-[-1px]">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F5D37A] via-[#D4B36A] to-[#8C6212]" />
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4B36A]">
            USDT→BFT Fee Status
          </p>
          <p className="mb-4 text-xs text-[#D4B36A]">
            Rate: <span className="font-bold text-[#FFF5DC]">{(usdtToBftFeeBps / 100).toString()}%</span>
          </p>
          <Toggle enabled={usdtToBftFeeEnabled} onToggle={handleToggleUsdtToBft} />
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-[#7C5A14]/40 bg-[#0A0600]/90 p-4 text-center text-[#FFF5DC] shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] transition-all duration-300 hover:translate-y-[-1px]">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F5D37A] via-[#D4B36A] to-[#8C6212]" />
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4B36A]">
            BFT→USDT Fee Status
          </p>
          <p className="mb-4 text-xs text-[#D4B36A]">
            Rate: <span className="font-bold text-[#FFF5DC]">{(bftToUsdtFeeBps / 100).toString()}%</span>
          </p>
          <Toggle enabled={bftToUsdtFeeEnabled} onToggle={handleToggleBftToUsdt} />
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-[#7C5A14]/40 bg-[#0A0600]/90 p-4 text-center text-[#FFF5DC] shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] transition-all duration-300 hover:translate-y-[-1px]">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F5D37A] via-[#D4B36A] to-[#8C6212]" />
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4B36A]">
            USDT→BFT Swap Status
          </p>
          <p className="mb-4 text-xs text-[#D4B36A]">
            {usdtToBftSwapEnabled ? (
              <span className="font-bold text-[#FFF5DC]">Active</span>
            ) : (
              <span className="font-bold text-[#FFF5DC]">Paused</span>
            )}
          </p>
          <Toggle enabled={usdtToBftSwapEnabled} onToggle={handleToggleUsdtToBftSwap} />
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-[#7C5A14]/40 bg-[#0A0600]/90 p-4 text-center text-[#FFF5DC] shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] transition-all duration-300 hover:translate-y-[-1px]">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F5D37A] via-[#D4B36A] to-[#8C6212]" />
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4B36A]">
            BFT→USDT Swap Status
          </p>
          <p className="mb-4 text-xs text-[#D4B36A]">
            {bftToUsdtSwapEnabled ? (
              <span className="font-bold text-[#FFF5DC]">Active</span>
            ) : (
              <span className="font-bold text-[#FFF5DC]">Paused</span>
            )}
          </p>
          <Toggle enabled={bftToUsdtSwapEnabled} onToggle={handleToggleBftToUsdtSwap} />
        </div>
      </div>
    </div>
  );
};

export default SwapStatusFunctions;
