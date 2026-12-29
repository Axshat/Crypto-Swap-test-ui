// import { useAppKitProvider } from "@reown/appkit/react";
// import { Contract, ethers } from "ethers";
// import { useEffect, useState } from "react";
// import SwapAbi from "../../utils/swap.abi.json";

// export default function Toggle({
//   enabled,
//   setEnabled,
//   swap,
//   getSwapStatus,
//   setFullPageLoader,
// }) {
//   const { walletProvider } = useAppKitProvider("eip155");
//   const swapContractAddress = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS;
//   const provider = new ethers.providers.Web3Provider(walletProvider);

//   const setSwapStatus = async () => {
//     setFullPageLoader(true);
//     try {
//       const signer = await provider.getSigner();
//       const contract = new Contract(swapContractAddress, SwapAbi, signer);
//       const swapStatus =
//         swap === "AtoB"
//           ? await contract.setSwapAtoBStatus(!enabled)
//           : await contract.setSwapBtoAStatus(!enabled);
//       await swapStatus.wait();
//       getSwapStatus();
//       setFullPageLoader(false);
//     } catch (error) {
//       console.log(error);
//       setFullPageLoader(false);
//     }
//   };

//   return (
//     <label className="flex items-center justify-center mt-3 gap-3 ">
//       {/* <span>{enabled ? "Enabled" : "Disabled"}</span> */}

//       <button
//         type="button"
//         onClick={() => setSwapStatus()}
//         className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 cursor-pointer ${
//           enabled ? "bg-brand-primary-hover" : "bg-gray-300"
//         }`}
//       >
//         <span
//           className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 ${
//             enabled ? "translate-x-5" : "translate-x-1"
//           }`}
//         />
//       </button>
//     </label>
//   );
// }


export default function Toggle({ enabled, onToggle }) {
  return (
    <label className="flex items-center justify-center mt-3 gap-3">
      <button
        type="button"
        onClick={() => onToggle(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 cursor-pointer border ${
          enabled
            ? "bg-gradient-to-r from-[#42d6ac] to-[#1f9d7a] border-[#42d6ac]/60 shadow-[0_0_12px_rgba(66,214,172,0.35)]"
            : "bg-[#0a1d1f] border-[#42d6ac]/25"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 ${
            enabled ? "translate-x-5" : "translate-x-1"
          }`}
        />
      </button>
    </label>
  );
}