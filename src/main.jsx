import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

import { WatchlistProvider } from "./context/WatchlistContext";
import { WalletProvider } from "./context/WalletContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <WalletProvider>
        <WatchlistProvider>
          <App />
        </WatchlistProvider>
      </WalletProvider>
    </BrowserRouter>
  </React.StrictMode>
);