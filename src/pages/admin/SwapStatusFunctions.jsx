import { useEffect, useState } from "react";
import { useAppKitProvider } from "@reown/appkit/react";
import { Contract, ethers } from "ethers";
import SwapAbi from "../../utils/swap.abi.json";
import { toast } from "react-toastify";
import Toggle from "./Toggle";

const SwapStatusFunctions = ({ theme = "dark", setFullPageLoader }) => {
  const { walletProvider } = useAppKitProvider("eip155");
  const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;
  const isDark = theme === "dark";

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

  const cards = [
    {
      title: "USDT→ToknixSWP Fee",
      subtitle: "Fee collection switch",
      enabled: usdtToToknixSWPFeeEnabled,
      onToggle: handleToggleUsdtToToknixSWP,
      metaLabel: "Rate",
      metaValue: `${(usdtToToknixSWPFeeBps / 100).toString()}%`,
      badgeOn: "On",
      badgeOff: "Off",
      accent: "from-[#67e8f9] via-[#00D4FF] to-[#1E88FF]",
    },
    {
      title: "ToknixSWP→USDT Fee",
      subtitle: "Fee collection switch",
      enabled: ToknixSWPToUsdtFeeEnabled,
      onToggle: handleToggleToknixSWPToUsdt,
      metaLabel: "Rate",
      metaValue: `${(ToknixSWPToUsdtFeeBps / 100).toString()}%`,
      badgeOn: "On",
      badgeOff: "Off",
      accent: "from-[#67e8f9] via-[#00D4FF] to-[#1E88FF]",
    },
    {
      title: "USDT→ToknixSWP Swap",
      subtitle: "Market direction state",
      enabled: usdtToToknixSWPSwapEnabled,
      onToggle: handleToggleUsdtToToknixSWPSwap,
      metaLabel: "Status",
      metaValue: usdtToToknixSWPSwapEnabled ? "Active" : "Paused",
      badgeOn: "Active",
      badgeOff: "Paused",
      accent: usdtToToknixSWPSwapEnabled
        ? "from-emerald-400 to-[#00D4FF]"
        : "from-amber-400 to-orange-500",
    },
    {
      title: "ToknixSWP→USDT Swap",
      subtitle: "Market direction state",
      enabled: ToknixSWPToUsdtSwapEnabled,
      onToggle: handleToggleToknixSWPToUsdtSwap,
      metaLabel: "Status",
      metaValue: ToknixSWPToUsdtSwapEnabled ? "Active" : "Paused",
      badgeOn: "Active",
      badgeOff: "Paused",
      accent: ToknixSWPToUsdtSwapEnabled
        ? "from-emerald-400 to-[#00D4FF]"
        : "from-amber-400 to-orange-500",
    },
  ];

  return (
    <div
      className={`mb-8 rounded-3xl border p-4 sm:p-5 backdrop-blur-xl transition-colors duration-300 ${
        isDark
          ? "border-slate-800/90 bg-[#060B16]/80"
          : "border-slate-200 bg-slate-50/90"
      }`}
    >
      <div className="mb-4 flex items-center justify-between px-1">
        <div>
          <h3
            className={`text-sm font-black uppercase tracking-wider ${
              isDark ? "text-slate-100" : "text-slate-900"
            }`}
          >
            Protocol Switches
          </h3>
          <p
            className={`text-[11px] ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Toggle directional swap availability and fee collection live on-chain.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 text-center transition-all duration-200 hover:-translate-y-0.5 ${
              isDark
                ? "border-slate-800/90 bg-[#0B1220]/90 text-slate-100 hover:border-sky-400/40"
                : "border-slate-200 bg-white text-slate-900 hover:border-sky-300 shadow-sm"
            }`}
          >
            <div
              className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${card.accent}`}
            />

            <div className="space-y-1">
              <p
                className={`text-[10px] font-bold uppercase tracking-[0.16em] ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                {card.title}
              </p>
              <p
                className={`text-[11px] ${
                  isDark ? "text-slate-500" : "text-slate-400"
                }`}
              >
                {card.subtitle}
              </p>
            </div>

            <div className="my-3 flex items-center justify-center gap-2 text-xs">
              <span className={isDark ? "text-slate-400" : "text-slate-500"}>
                {card.metaLabel}:
              </span>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums border ${
                  card.enabled
                    ? isDark
                      ? "bg-sky-500/10 border-sky-400/30 text-sky-300"
                      : "bg-sky-50 border-sky-200 text-sky-700"
                    : isDark
                      ? "bg-amber-500/10 border-amber-400/30 text-amber-300"
                      : "bg-amber-50 border-amber-200 text-amber-700"
                }`}
              >
                {card.metaValue}
              </span>
            </div>

            <Toggle
              enabled={card.enabled}
              onToggle={card.onToggle}
              theme={theme}
              label={`Toggle ${card.title}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default SwapStatusFunctions;
