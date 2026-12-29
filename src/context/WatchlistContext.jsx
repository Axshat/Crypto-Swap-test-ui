// import React, { createContext, useContext, useState } from "react";

// const WatchlistContext = createContext();

// export const WatchlistProvider = ({ children }) => {
//   const [walletConnected, setWalletConnected] = useState(false);
//   const [walletAddress, setWalletAddress] = useState("");

//   const [watchlist, setWatchlist] = useState([]);

//   const mockTokens = [
//     { name: "Bitcoin", symbol: "BTC", price: "$68,000" },
//     { name: "Ethereum", symbol: "ETH", price: "$3,500" },
//     { name: "Solana", symbol: "SOL", price: "$145" },
//   ];

//   const connectWallet = () => {
//     setWalletConnected(true);
//     setWalletAddress("0xAB12...9F3D");
//     setWatchlist(mockTokens);
//   };

//   const disconnectWallet = () => {
//     setWalletConnected(false);
//     setWalletAddress("");
//     setWatchlist([]);
//   };

//   const addCoin = (coin) => {
//     setWatchlist((prev) => [...prev, coin]);
//   };

//   const removeCoin = (symbol) => {
//     setWatchlist((prev) =>
//       prev.filter((c) => c.symbol !== symbol)
//     );
//   };

//   return (
//     <WatchlistContext.Provider
//       value={{
//         walletConnected,
//         walletAddress,
//         watchlist,
//         connectWallet,
//         disconnectWallet,
//         addCoin,
//         removeCoin,
//       }}
//     >
//       {children}
//     </WatchlistContext.Provider>
//   );
// };

// export const useWatchlist = () => useContext(WatchlistContext);

import React, { createContext, useContext, useState, useEffect } from "react";

const WatchlistContext = createContext();

const defaultCoins = [
  { name: "Bitcoin", symbol: "BTC", source: "default" },
  { name: "Ethereum", symbol: "ETH", source: "default" },
  { name: "Binance Coin", symbol: "BNB", source: "default" },
  { name: "Solana", symbol: "SOL", source: "default" },
];

const getBinanceSymbol = (sym) => {
  const upper = sym.toUpperCase();
  if (upper.endsWith("USDT")) return upper;
  return `${upper}USDT`;
};

const coreSymbols = ["BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT", "RNDRUSDT", "AVAXUSDT", "ADAUSDT", "XRPUSDT"];

export const WatchlistProvider = ({ children }) => {
  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem("xswap_watchlist");
    return saved ? JSON.parse(saved) : defaultCoins;
  });

  const [prices, setPrices] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState("BTC");

  // Persist watchlist to localStorage
  useEffect(() => {
    localStorage.setItem("xswap_watchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  const fetchLivePrices = async () => {
    setIsLoading(true);
    try {
      const symbolsToFetch = watchlist.map((coin) => getBinanceSymbol(coin.symbol));
      const allSymbols = Array.from(new Set([...symbolsToFetch, ...coreSymbols]));

      let response;
      try {
        response = await fetch(
          `https://api.binance.com/api/v3/ticker/24hr?symbols=${JSON.stringify(allSymbols)}`
        );
        if (!response.ok) throw new Error("Bulk fetch failed");
      } catch (e) {
        // Fallback: fetch only core symbols that are guaranteed to exist
        response = await fetch(
          `https://api.binance.com/api/v3/ticker/24hr?symbols=${JSON.stringify(coreSymbols)}`
        );
      }

      if (!response.ok) throw new Error("Binance API error");

      const data = await response.json();
      const newPrices = {};

      data.forEach((ticker) => {
        const baseSymbol = ticker.symbol.replace("USDT", "");
        newPrices[baseSymbol] = {
          price: parseFloat(ticker.lastPrice),
          change: parseFloat(ticker.priceChangePercent),
          high: parseFloat(ticker.highPrice),
          low: parseFloat(ticker.lowPrice),
          volume: parseFloat(ticker.quoteVolume),
        };
      });

      // Handle custom or missing coins with fallback simulation
      watchlist.forEach((coin) => {
        const sym = coin.symbol.toUpperCase().replace("USDT", "");
        if (!newPrices[sym]) {
          const rawPrice = coin.price && typeof coin.price === "string" 
            ? parseFloat(coin.price.replace(/[^0-9.]/g, "")) 
            : typeof coin.price === "number" ? coin.price : null;
            
          const basePrice = rawPrice && !isNaN(rawPrice) ? rawPrice : 1.0;
          const randomFluctuation = (Math.random() - 0.5) * 0.005; // +/- 0.25%
          const currentPrice = basePrice * (1 + randomFluctuation);
          const changePercent = (Math.random() - 0.4) * 3; // -1.2% to +1.8%

          newPrices[sym] = {
            price: currentPrice,
            change: changePercent,
            high: currentPrice * 1.02,
            low: currentPrice * 0.98,
            volume: 1000000 + Math.random() * 500000,
          };
        }
      });

      setPrices(newPrices);
    } catch (error) {
      console.error("Error fetching live prices:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Poll for live prices
  useEffect(() => {
    fetchLivePrices();

    const interval = setInterval(() => {
      fetchLivePrices();
    }, 8000);

    return () => clearInterval(interval);
  }, [watchlist.length]);

  const addCoin = (coin) => {
    setWatchlist((prev) => {
      const exists = prev.find((c) => c.symbol.toUpperCase() === coin.symbol.toUpperCase());

      if (exists) {
        return prev.map((c) =>
          c.symbol.toUpperCase() === coin.symbol.toUpperCase() ? { ...c, ...coin } : c
        );
      }

      return [...prev, coin];
    });
  };

  const removeCoin = (symbol) => {
    setWatchlist((prev) =>
      prev.filter((c) => c.symbol.toUpperCase() !== symbol.toUpperCase())
    );
  };

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        prices,
        isLoading,
        addCoin,
        removeCoin,
        fetchLivePrices,
        selectedSymbol,
        setSelectedSymbol,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => useContext(WatchlistContext);