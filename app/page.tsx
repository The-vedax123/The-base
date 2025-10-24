"use client";

import {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
} from "@coinbase/onchainkit/minikit";
import {
  Name,
  Identity,
  Address,
  Avatar,
  EthBalance,
} from "@coinbase/onchainkit/identity";
import {
  ConnectWallet,
  Wallet,
  WalletDropdown,
  WalletDropdownDisconnect,
} from "@coinbase/onchainkit/wallet";
import { useEffect, useMemo, useState, useCallback } from "react";
import { Button } from "./components/HeartBaseComponents";
import { Icon } from "./components/HeartBaseComponents";
import { HeartBase } from "./components/HeartBaseComponents";
import { Profile } from "./components/HeartBaseComponents";
import { BottomNav } from "./components/HeartBaseComponents";
import { MatchesPage } from "./components/HeartBaseComponents";
import { Discover } from "./components/HeartBaseComponents";
import { AuthComponent } from "../components/AuthComponent";
import { useAuth } from "../hooks/useSupabase";

export default function App() {
  const { setFrameReady, isFrameReady, context } = useMiniKit();
  const [frameAdded, setFrameAdded] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  const { user, loading } = useAuth();

  const addFrame = useAddFrame();
  const openUrl = useOpenUrl();

  useEffect(() => {
    if (!isFrameReady) {
      setFrameReady();
    }
  }, [setFrameReady, isFrameReady]);

  const handleAddFrame = useCallback(async () => {
    const frameAdded = await addFrame();
    setFrameAdded(Boolean(frameAdded));
  }, [addFrame]);

  const saveFrameButton = useMemo(() => {
    if (context && !context.client.added) {
      return (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleAddFrame}
          className="text-[var(--app-accent)] p-4"
          icon={<Icon name="plus" size="sm" />}
        >
          Save Frame
        </Button>
      );
    }

    if (frameAdded) {
      return (
        <div className="flex items-center space-x-1 text-sm font-medium text-[#0052FF] animate-fade-out">
          <Icon name="check" size="sm" className="text-[#0052FF]" />
          <span>Saved</span>
        </div>
      );
    }

    return null;
  }, [context, frameAdded, handleAddFrame]);

  // Navigation tabs
  const tabs = [
    { id: "home", label: "Home", icon: "heart" },
    { id: "discover", label: "Discover", icon: "sparkles" },
    { id: "matches", label: "Matches", icon: "message" },
    { id: "profile", label: "Profile", icon: "user" },
  ];

  return (
    <div className="h-screen w-screen flex flex-col font-sans text-[var(--heartbase-foreground)] mini-app-theme bg-[var(--heartbase-background)]">
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading HeartBase...</p>
          </div>
        </div>
      ) : !user ? (
        <AuthComponent />
      ) : (
        <>
          {/* Header - Fixed at top */}
          <header className="flex-shrink-0 flex justify-between items-center px-4 py-3 border-b border-[var(--heartbase-card-border)] bg-[var(--heartbase-background)] z-10">
            <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <Wallet className="z-10">
                <ConnectWallet>
                    <Name className="text-inherit text-sm sm:text-base" />
                </ConnectWallet>
                <WalletDropdown>
                  <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
                    <Avatar />
                    <Name />
                    <Address />
                    <EthBalance />
                  </Identity>
                  <WalletDropdownDisconnect />
                </WalletDropdown>
              </Wallet>
            </div>
          </div>
            <div className="flex-shrink-0 ml-2">{saveFrameButton}</div>
        </header>

          {/* Responsive Navigation Tabs - Hidden on mobile */}
          <nav className="flex-shrink-0 mb-4 sm:mb-6 hidden sm:block px-4 pt-4">
            <div className="flex space-x-1 bg-[var(--heartbase-secondary)] rounded-lg p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center space-x-1 sm:space-x-2 px-2 sm:px-3 py-2 sm:py-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-[var(--heartbase-primary)] text-white shadow-sm"
                      : "text-[var(--heartbase-foreground-muted)] hover:text-[var(--heartbase-foreground)] hover:bg-[var(--heartbase-primary-light)]"
                  }`}
                >
                  <Icon name={tab.icon as any} size="sm" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.label.charAt(0)}</span>
                </button>
              ))}
            </div>
          </nav>

          {/* Main Content - Takes remaining space with proper scrolling */}
          <main className="flex-1 overflow-y-auto">
            <div className="h-full">
              {activeTab === "home" && <HeartBase setActiveTab={setActiveTab} />}
              {activeTab === "discover" && <Discover setActiveTab={setActiveTab} />}
              {activeTab === "matches" && <MatchesPage setActiveTab={setActiveTab} />}
              {activeTab === "profile" && <Profile setActiveTab={setActiveTab} />}
            </div>
        </main>

          {/* Footer - Hidden on mobile */}
          <footer className="flex-shrink-0 mt-2 sm:mt-4 pt-4 flex justify-center hidden sm:block">
          <Button
            variant="ghost"
            size="sm"
              className="text-[var(--ock-text-foreground-muted)] text-xs sm:text-sm"
            onClick={() => openUrl("https://base.org/builders/minikit")}
          >
              Built on Base with HeartBase 💕
          </Button>
        </footer>
          
          {/* Mobile Bottom Navigation */}
          <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
        </>
      )}
    </div>
  );
}
