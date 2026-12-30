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


export default function Toggle({ enabled, onToggle, theme = "dark" }) {
  return (
    <label className="flex items-center justify-center mt-3 gap-3">
      <button
        type="button"
        onClick={() => onToggle(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 cursor-pointer border-2 border-[#141B4D] ${
          enabled
            ? "bg-[#FFE066] shadow-[2px_2px_0px_#141B4D]"
            : "bg-[#FAF6EC]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full transition-transform duration-300 bg-[#141B4D] ${
            enabled ? "translate-x-5" : "translate-x-1"
          }`}
        />
      </button>
    </label>
  );
}