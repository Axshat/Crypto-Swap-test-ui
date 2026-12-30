import { useAppKitProvider } from "@reown/appkit/react";
import { Contract, ethers } from "ethers";
import { useState } from "react";
import RescueInput from "./RescueInput";
import SwapAbi from "../../utils/swap.abi.json";
import { toast } from "react-toastify";

const RescueTokenAndOwnership = ({
  theme = "dark",
  setFullPageLoader,
  checkAddress,
}) => {
  const { walletProvider } = useAppKitProvider("eip155");
  const provider = new ethers.providers.Web3Provider(walletProvider);
  const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;

  const [toAddress, setToAddress] = useState("");
  const [tokenAdress, setTokenAdress] = useState("");
  const [inputAmount, setInputAmount] = useState("");
  const [tab, setTab] = useState("rescueEth");

  const isDark = theme === "dark";

  const resetFields = () => {
    setInputAmount("");
    setTokenAdress("");
    setToAddress("");
  };

  const handleTabChange = (newTab) => {
    setTab(newTab);
    resetFields();
  };

  const handleOnClick = async () => {
    try {
      setFullPageLoader(true);
      let parseAmount;
      if (inputAmount) {
        parseAmount = ethers.utils.parseEther(inputAmount);
      }
      const signer = await provider.getSigner();
      const contract = new Contract(swapContractAddress, SwapAbi, signer);

      if (tab === "rescueEth") {
        const rescueEth = await contract.RescueEth(toAddress, parseAmount);
        await rescueEth.wait();
      } else if (tab === "rescueTokens") {
        const rescueTokens = await contract.RescueTokens(
          tokenAdress,
          toAddress,
          parseAmount
        );
        await rescueTokens.wait();
      } else {
        const transferOwnership = await contract.transferOwnership(toAddress);
        await transferOwnership.wait();
        checkAddress();
      }

      setFullPageLoader(false);
      resetFields();
      toast.success("Transaction successful", { position: "top-center" });
    } catch (error) {
      console.error(error);
      setFullPageLoader(false);
      toast.error(error?.reason || "Transaction failed");
    }
  };

  const actionTabs = [
    {
      id: "rescueEth",
      label: "Rescue ETH",
      hint: "Withdraw stuck native BNB/ETH",
      icon: (
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2 6 12l6 3.5L18 12 12 2Z" />
          <path d="M6 12l6 10 6-10-6 3.5L6 12Z" />
        </svg>
      ),
    },
    {
      id: "rescueTokens",
      label: "Rescue Tokens",
      hint: "Recover ERC-20 token balances",
      icon: (
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5" />
          <circle cx="12" cy="16.5" r="0.6" fill="currentColor" />
        </svg>
      ),
    },
    {
      id: "transfer",
      label: "Transfer Ownership",
      hint: "Reassign contract admin role",
      icon: (
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2 4 6v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V6l-8-4Z" />
          <path d="M12 8v8m-3-3 3 3 3-3" />
        </svg>
      ),
    },
  ];

  return (
    <section
      className={`w-full max-w-7xl mx-auto mb-8 p-4 sm:p-6 lg:p-8 rounded-3xl border backdrop-blur-xl transition-all duration-300 ${
        isDark
          ? "border-slate-800/90 bg-[#090E1A]/85 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
          : "border-slate-200 bg-white shadow-xl shadow-slate-200/50"
      }`}
    >
      {/* Container Layout: Mobile/Tablet (Vertical Stack) -> Desktop (Horizontal Split) */}
      <div className="flex flex-col lg:flex-row gap-5 lg:gap-7 items-stretch">
        {/* Navigation Section */}
        <div
          className={`w-full lg:w-[32%] p-3 rounded-2xl border flex flex-col justify-between gap-4 ${
            isDark
              ? "border-slate-800/90 bg-[#060B16]/90"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="space-y-2">
            <p
              className={`hidden lg:block px-2 pt-1 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] ${
                isDark ? "text-slate-500" : "text-slate-400"
              }`}
            >
              Contract Actions
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
              {actionTabs.map((item) => {
                const isActive = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabChange(item.id)}
                    aria-pressed={isActive}
                    className={`w-full flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all duration-200 text-left cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${
                      isActive
                        ? isDark
                          ? "bg-gradient-to-r from-[#00D4FF]/20 to-[#1E88FF]/15 border-sky-400/50 text-sky-200 shadow-[0_0_20px_rgba(0,212,255,0.14)]"
                          : "bg-sky-50 border-sky-300 text-sky-800 shadow-sm"
                        : isDark
                          ? "bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                          : "bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        isActive
                          ? isDark
                            ? "bg-sky-400/20 text-sky-300"
                            : "bg-sky-100 text-sky-700"
                          : isDark
                            ? "bg-slate-900 text-slate-400"
                            : "bg-slate-200/70 text-slate-500"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold uppercase tracking-wider text-[11px] truncate">
                        {item.label}
                      </span>
                      <span
                        className={`hidden lg:block text-[10px] truncate mt-0.5 ${
                          isActive
                            ? isDark
                              ? "text-sky-200/70"
                              : "text-sky-700/80"
                            : isDark
                              ? "text-slate-500"
                              : "text-slate-400"
                        }`}
                      >
                        {item.hint}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop-only Context Tag */}
          <div
            className={`hidden lg:flex items-start gap-2.5 p-3.5 rounded-xl border text-[11px] leading-relaxed ${
              isDark
                ? "border-slate-800/80 bg-[#0B1220]/70 text-slate-400"
                : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            <svg
              className={`h-4 w-4 shrink-0 mt-0.5 ${
                isDark ? "text-sky-400" : "text-sky-600"
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <span>
              Select an action mode to execute administrative smart contract
              calls with your connected owner wallet.
            </span>
          </div>
        </div>

        {/* Dynamic Form Area */}
        <div
          className={`w-full lg:w-[68%] p-5 sm:p-6 lg:p-8 rounded-2xl border flex flex-col justify-between gap-6 ${
            isDark
              ? "border-slate-800/90 bg-[#060B16]/90"
              : "border-slate-200 bg-slate-50/70"
          }`}
        >
          <div className="space-y-5">
            <div
              className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b ${
                isDark ? "border-slate-800/80" : "border-slate-200"
              }`}
            >
              <div>
                <h3
                  className={`text-sm sm:text-base font-black tracking-tight ${
                    isDark ? "text-slate-50" : "text-slate-900"
                  }`}
                >
                  {tab === "rescueEth" && "ETH Rescue Configuration"}
                  {tab === "rescueTokens" && "Token Rescue Configuration"}
                  {tab === "transfer" && "Transfer Contract Ownership"}
                </h3>
                <p
                  className={`text-xs mt-0.5 ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {tab === "rescueEth" &&
                    "Send stuck native funds directly from the swap contract to a destination wallet."}
                  {tab === "rescueTokens" &&
                    "Specify the ERC-20 token contract, recipient address, and amount to recover."}
                  {tab === "transfer" &&
                    "Permanently transfer owner permissions to a new wallet address."}
                </p>
              </div>
              <span
                className={`self-start sm:self-center shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${
                  tab === "transfer"
                    ? isDark
                      ? "bg-amber-500/10 border-amber-400/30 text-amber-300"
                      : "bg-amber-50 border-amber-300 text-amber-700"
                    : isDark
                      ? "bg-sky-500/10 border-sky-400/30 text-sky-300"
                      : "bg-sky-50 border-sky-300 text-sky-700"
                }`}
              >
                {tab === "transfer" ? "High Risk" : "Owner Only"}
              </span>
            </div>

            {tab === "transfer" && (
              <div
                className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs ${
                  isDark
                    ? "bg-amber-500/10 border-amber-400/25 text-amber-200"
                    : "bg-amber-50 border-amber-200 text-amber-800"
                }`}
              >
                <svg
                  className="h-4 w-4 shrink-0 mt-0.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                </svg>
                <span>
                  Double-check the recipient address before confirming. Once
                  transferred, your current wallet will lose admin access.
                </span>
              </div>
            )}

            <div className="space-y-4">
              {tab === "rescueTokens" && (
                <RescueInput
                  theme={theme}
                  value={tokenAdress}
                  setValue={setTokenAdress}
                  placeholder="Token Address"
                />
              )}

              <RescueInput
                theme={theme}
                value={toAddress}
                setValue={setToAddress}
                placeholder="Recipient Address"
              />

              {(tab === "rescueTokens" || tab === "rescueEth") && (
                <RescueInput
                  theme={theme}
                  placeholder="Amount (ETH / Tokens)"
                  value={inputAmount}
                  setValue={setInputAmount}
                />
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleOnClick}
            className="w-full min-h-[46px] py-3 px-5 rounded-xl bg-gradient-to-r from-[#67e8f9] via-[#00D4FF] to-[#1E88FF] hover:brightness-110 active:scale-[0.99] text-[#031525] font-black uppercase tracking-widest text-xs shadow-[0_0_24px_rgba(0,212,255,0.28)] transition-all duration-200 disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Submit Transaction
          </button>
        </div>
      </div>
    </section>
  );
};

export default RescueTokenAndOwnership;
