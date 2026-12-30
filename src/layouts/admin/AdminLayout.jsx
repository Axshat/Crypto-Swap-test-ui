import { Outlet } from "react-router-dom";
import { useState } from "react";
import { useDisconnect } from "@reown/appkit/react";
import { useWallet } from "../../context/WalletContext";
import Sidebar from "./Sidebar";

const AdminLayout = () => {
  const { theme } = useWallet();
  const { disconnect } = useDisconnect();
  const [activeTab, setActiveTab] = useState("tokens");
  const [adminLoginUsingWallet, setAdminLoginUsingWallet] = useState(false);

  return (
    <div className="relative flex min-h-screen w-full overflow-hidden bg-[#FAF6EC] text-[#141B4D] font-sans">
      {adminLoginUsingWallet && (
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