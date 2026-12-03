"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function subscribeStandalone(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia("(display-mode: standalone)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

export function PwaInstallButton() {
  const isStandalone = useSyncExternalStore(
    subscribeStandalone,
    getIsStandalone,
    () => false
  );

  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration issues in unsupported environments
      });
    }

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setShowHint(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (isStandalone) {
    return null;
  }

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowHint((prev) => !prev);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleInstallClick}
        className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
      >
        Add to Screen
      </button>

      {showHint && (
        <div className="absolute right-0 mt-2 w-64 z-40 bg-white border border-slate-300 rounded-md shadow-md p-3 text-xs text-slate-700 space-y-1.5">
          <p className="font-semibold text-slate-900">Install Ujwala Roadways</p>
          <p>
            On iPhone/iPad: tap <strong>Share</strong> then{" "}
            <strong>Add to Home Screen</strong>.
          </p>
          <p>
            On Android/Desktop Chrome: open the browser menu and select{" "}
            <strong>Install app</strong> or <strong>Add to Home screen</strong>.
          </p>
          <button
            type="button"
            onClick={() => setShowHint(false)}
            className="text-[#2d7a5e] font-semibold hover:underline"
          >
            Got it
          </button>
        </div>
      )}
    </div>
  );
}
