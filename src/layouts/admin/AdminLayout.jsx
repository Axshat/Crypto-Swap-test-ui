import { Outlet } from "react-router-dom";
import { useState } from "react";
import { useAppKitAccount, useDisconnect } from "@reown/appkit/react";
import { useWallet } from "../../context/WalletContext";
import Sidebar from "./Sidebar";

const AdminLayout = () => {
  const { theme } = useWallet();
  const { address } = useAppKitAccount();
  const { disconnect } = useDisconnect();
  const [activeTab, setActiveTab] = useState("tokens");
  const [adminLoginUsingWallet, setAdminLoginUsingWallet] = useState(false);

  return (
    <div
      className={`relative flex min-h-screen w-full overflow-x-clip transition-colors duration-300 ${
        theme === "dark"
          ? "bg-[#04070D] text-[#F8FAFC]"
          : "bg-slate-50 text-slate-900"
      }`}
    >
      {adminLoginUsingWallet && address && (
        <Sidebar
          theme={theme}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          disconnect={disconnect}
          setAdminLoginUsingWallet={setAdminLoginUsingWallet}
        />
      )}

      <main className="flex-1 min-w-0">
        <Outlet
          context={{
            theme,
            activeTab,
            setActiveTab,
            disconnect,
            adminLoginUsingWallet,
            setAdminLoginUsingWallet,
          }}
        />
      </main>
    </div>
  );
};

export default AdminLayout;