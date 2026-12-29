import React from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./layouts/public/Navbar";
import Footer from "./layouts/public/Footer";

import SwapHome from "./pages/public/home/SwapHome";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLayout from "./layouts/admin/AdminLayout";

import { createAppKit } from "@reown/appkit/react";
import { Ethers5Adapter } from "@reown/appkit-adapter-ethers5";
import {
  mainnet,
  arbitrum,
  sepolia,
  bscTestnet,
  bsc,
} from "@reown/appkit/networks";
import { ToastContainer } from "react-toastify";

// 1. Get projectId
const projectId = "55d7f9031955d1519907302764bbf696";

// 2. Create a metadata object - optional
const metadata = {
  name: "My Website",
  description: "Bitfly Swap Network",
  url: "https://bitflyswap.com", // must be a full URL; origin must match your domain & subdomain
  icons: ["https://bitflyswap.com/logoimg.png"], // must point to an image, not a page
};

const env = import.meta.env.VITE_ENV;

// 3. Create the AppKit instance
createAppKit({
  adapters: [new Ethers5Adapter()],
  metadata: metadata,
  networks: [env === "development" ? bscTestnet : bsc],
  projectId,
  features: {
    analytics: true, // Optional - defaults to your Cloud configuration
  },
});

export default function App() {
  return (
    <>
      <ToastContainer />
      <Navbar />
      <Routes>
        <Route path="/" element={<SwapHome />} />
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
        <Route path="*" element={<SwapHome />} />
      </Routes>

      {/* <Footer /> */}
    </>
  );
}
