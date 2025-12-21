import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface SellerModeContextType {
  isSellerMode: boolean;
  setSellerMode: (enabled: boolean) => void;
  toggleSellerMode: () => void;
}

const SellerModeContext = createContext<SellerModeContextType | undefined>(undefined);

const SELLER_MODE_KEY = "e-commerce-seller-mode";

export function SellerModeProvider({ children }: { children: ReactNode }) {
  const [isSellerMode, setIsSellerMode] = useState<boolean>(() => {
    // Initialize from localStorage
    const stored = localStorage.getItem(SELLER_MODE_KEY);
    return stored === "true";
  });

  useEffect(() => {
    // Persist to localStorage whenever it changes
    localStorage.setItem(SELLER_MODE_KEY, isSellerMode.toString());
  }, [isSellerMode]);

  const setSellerMode = (enabled: boolean) => {
    setIsSellerMode(enabled);
  };

  const toggleSellerMode = () => {
    setIsSellerMode((prev) => !prev);
  };

  return (
    <SellerModeContext.Provider value={{ isSellerMode, setSellerMode, toggleSellerMode }}>
      {children}
    </SellerModeContext.Provider>
  );
}

export function useSellerMode() {
  const context = useContext(SellerModeContext);
  if (context === undefined) {
    throw new Error("useSellerMode must be used within a SellerModeProvider");
  }
  return context;
}
