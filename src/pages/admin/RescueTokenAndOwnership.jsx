import { useAppKitProvider } from "@reown/appkit/react";
import { Contract, ethers } from "ethers";
import { useState } from "react";
import RescueInput from "./RescueInput";
import SwapAbi from "../../utils/swap.abi.json";
import { toast } from "react-toastify";

const RescueTokenAndOwnership = ({
  theme,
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

  return (
    <div className="w-full max-w-md lg:max-w-7xl mx-auto mb-8 p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[28px] border-2 border-[#141B4D] bg-[#FAF6EC] shadow-[6px_6px_0px_#141B4D] transition-all duration-300">
      {/* Container Layout: Mobile (Vertical Stack) -> Desktop (Horizontal Split) */}
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-stretch">
        {/* Navigation Section */}
        {/* Mobile: Horizontal Tab Bar | Desktop: Vertical Control Panel */}
        <div className="w-full lg:w-1/3 p-2 sm:p-3 rounded-xl sm:rounded-2xl border-2 border-[#141B4D] bg-white text-[#141B4D] shadow-[3px_3px_0px_#141B4D] flex flex-col justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => handleTabChange("rescueEth")}
              className={`w-full py-3 px-4 rounded-xl font-mono font-bold uppercase tracking-wider text-[10px] sm:text-[11px] lg:text-xs transition-all duration-200 text-center lg:text-left cursor-pointer border-2 ${
                tab === "rescueEth"
                  ? "bg-[#FFE066] text-[#141B4D] border-[#141B4D] shadow-[3px_3px_0px_#141B4D]"
                  : "bg-transparent border-transparent text-[#141B4D]/75 hover:text-[#141B4D] hover:bg-[#FFE066]/40 hover:border-[#141B4D]"
              }`}
            >
              Rescue ETH
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("rescueTokens")}
              className={`w-full py-3 px-4 rounded-xl font-mono font-bold uppercase tracking-wider text-[10px] sm:text-[11px] lg:text-xs transition-all duration-200 text-center lg:text-left cursor-pointer border-2 ${
                tab === "rescueTokens"
                  ? "bg-[#FFE066] text-[#141B4D] border-[#141B4D] shadow-[3px_3px_0px_#141B4D]"
                  : "bg-transparent border-transparent text-[#141B4D]/75 hover:text-[#141B4D] hover:bg-[#FFE066]/40 hover:border-[#141B4D]"
              }`}
            >
              Rescue Tokens
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("transfer")}
              className={`w-full py-3 px-4 rounded-xl font-mono font-bold uppercase tracking-wider text-[10px] sm:text-[11px] lg:text-xs transition-all duration-200 text-center lg:text-left cursor-pointer border-2 ${
                tab === "transfer"
                  ? "bg-[#FFE066] text-[#141B4D] border-[#141B4D] shadow-[3px_3px_0px_#141B4D]"
                  : "bg-transparent border-transparent text-[#141B4D]/75 hover:text-[#141B4D] hover:bg-[#FFE066]/40 hover:border-[#141B4D]"
              }`}
            >
              Transfer Ownership
            </button>
          </div>

          {/* Desktop-only Context Tag */}
          <div className="hidden lg:block p-3.5 mt-4 rounded-xl border-2 border-[#141B4D]/30 bg-[#FAF6EC] text-[#141B4D]/80 text-[11px] font-mono leading-relaxed">
            Select an action mode to execute administrative smart contract calls.
          </div>
        </div>

        {/* Dynamic Form Area */}
        {/* Mobile: Full Width Card | Desktop: Takes remaining 2/3 width */}
        <div className="w-full lg:w-2/3 p-4 sm:p-6 lg:p-8 space-y-4 lg:space-y-6 rounded-xl sm:rounded-2xl border-2 border-[#141B4D] bg-white text-[#141B4D] shadow-[3px_3px_0px_#141B4D] flex flex-col justify-between">
          <div className="space-y-4 lg:space-y-5">
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-widest pb-3 border-b-2 border-[#141B4D]/20 text-[#141B4D]">
              {tab === "rescueEth" && "ETH Rescue Configuration"}
              {tab === "rescueTokens" && "Token Rescue Configuration"}
              {tab === "transfer" && "Transfer Contract Ownership"}
            </h3>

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

          <button
            type="button"
            onClick={handleOnClick}
            className="w-full py-3.5 mt-4 rounded-full bg-[#FFE066] hover:brightness-105 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_#141B4D] text-[#141B4D] font-mono font-bold uppercase tracking-widest text-[11px] lg:text-xs border-2 border-[#141B4D] shadow-[4px_4px_0px_#141B4D] transition-all duration-200 disabled:opacity-50 cursor-pointer"
          >
            Submit Transaction
          </button>
        </div>
      </div>
    </div>
  );
};

export default RescueTokenAndOwnership;


// import { useAppKitProvider } from "@reown/appkit/react";
// import { Contract, ethers } from "ethers";
// import { useState } from "react";
// import RescueInput from "./RescueInput";
// import SwapAbi from "../../utils/swap.abi.json";
// import TokenAbi from "../../utils/token.abi.json";
// import { address } from "framer-motion/client";
// import { toast } from "react-toastify";

// const RescueTokenAndOwnership = ({
//   theme,
//   setFullPageLoader,
//   checkAddress,
// }) => {
//   const { walletProvider } = useAppKitProvider("eip155");
//   const provider = new ethers.providers.Web3Provider(walletProvider);
//   const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;

//   const [toAddress, setToAddress] = useState("");
//   const [tokenAdress, setTokenAdress] = useState("");

//   const [inputAmount, setInputAmount] = useState("");

//   const [tab, setTab] = useState("rescueEth");

//   const handleOnClick = async () => {
//     try {
//       setFullPageLoader(true);
//       let parseAmount;
//       if (inputAmount) {
//         parseAmount = ethers.utils.parseEther(inputAmount);
//       }
//       const signer = await provider.getSigner();
//       const contract = new Contract(swapContractAddress, SwapAbi, signer);
//       if (tab === "rescueEth") {
//         const rescueEth = await contract.RescueEth(toAddress, parseAmount);
//         await rescueEth.wait();
//       } else if (tab === "rescueTokens") {
//         const rescueTokens = await contract.RescueTokens(
//           tokenAdress,
//           toAddress,
//           parseAmount,
//         );
//         await rescueTokens.wait();
//       } else {
//         const transferOwnership = await contract.transferOwnership(toAddress);
//         await transferOwnership.wait();
//         checkAddress();
//       }
//       setFullPageLoader(false);
//       setToAddress("");
//       setTokenAdress("");
//       setInputAmount("");
//       toast.success("Transaction successfull", { position: "top-center" });
//     } catch (error) {
//       console.log(error);
//       setFullPageLoader(false);
//       toast.error(error?.reason);
//     }
//   };

//   return (
//     <div className="border border-[#7C5A14]/40 bg-[#050401]/90 rounded-[32px] mb-12 p-6 backdrop-blur-xl transition-all duration-300 shadow-[0_0_35px_rgba(200,149,46,0.12)]">
//       {/* Tab Navigation Container */}
//       <div className="border border-[#7C5A14]/40 bg-[#0A0600]/90 text-[#FFF5DC] rounded-3xl w-full p-2 backdrop-blur-md transition-all duration-300 mb-12">
//         <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
//           <button
//             onClick={() => {
//               setTab("rescueEth");
//               setInputAmount("");
//               setTokenAdress("");
//               setToAddress("");
//             }}
//             className={`w-full py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] cursor-pointer transition-all disabled:opacity-50 ${
//               tab === "rescueEth"
//                 ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-[0_0_18px_rgba(200,149,46,0.5)]"
//                 : "bg-transparent text-[#D4B36A] hover:text-[#FFF5DC]"
//             }`}
//           >
//             Rescue ETH
//           </button>

//           <button
//             onClick={() => {
//               setTab("rescueTokens");
//               setInputAmount("");
//               setTokenAdress("");
//               setToAddress("");
//             }}
//             className={`w-full py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] cursor-pointer transition-all disabled:opacity-50 ${
//               tab === "rescueTokens"
//                 ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-[0_0_18px_rgba(200,149,46,0.5)]"
//                 : "bg-transparent text-[#D4B36A] hover:text-[#FFF5DC]"
//             }`}
//           >
//             Rescue Tokens
//           </button>

//           <button
//             onClick={() => {
//               setTab("transfer");
//               setInputAmount("");
//               setTokenAdress("");
//               setToAddress("");
//             }}
//             className={`w-full py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] cursor-pointer transition-all disabled:opacity-50 ${
//               tab === "transfer"
//                 ? "bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] text-black shadow-[0_0_18px_rgba(200,149,46,0.5)]"
//                 : "bg-transparent text-[#D4B36A] hover:text-[#FFF5DC]"
//             }`}
//           >
//             Transfer Ownership
//           </button>
//         </div>
//       </div>

//       {/* Form Container */}
//       <div className="border border-[#7C5A14]/40 bg-[#0A0600]/90 text-[#FFF5DC] rounded-3xl w-fit p-6 backdrop-blur-md transition-all duration-300 mb-12 mx-auto shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
//         {tab === "rescueTokens" && (
//           <RescueInput
//             theme={theme}
//             value={tokenAdress}
//             setValue={setTokenAdress}
//             placeholder={"token address"}
//           />
//         )}

//         <RescueInput
//           theme={theme}
//           value={toAddress}
//           setValue={setToAddress}
//           placeholder={"to address"}
//         />

//         {(tab === "rescueTokens" || tab === "rescueEth") && (
//           <RescueInput
//             theme={theme}
//             placeholder={"amount"}
//             value={inputAmount}
//             setValue={setInputAmount}
//           />
//         )}

//         <button
//           onClick={handleOnClick}
//           className="w-full py-2.5 rounded-2xl bg-gradient-to-b from-[#FFE596] via-[#C8952E] to-[#8C6212] hover:brightness-110 text-black font-black uppercase tracking-widest text-[11px] shadow-[0_0_20px_rgba(200,149,46,0.4)] cursor-pointer transition-all disabled:opacity-50"
//         >
//           Submit
//         </button>
//       </div>
//     </div>
//   );
// };

// export default RescueTokenAndOwnership;
