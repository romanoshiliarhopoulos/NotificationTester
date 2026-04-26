"use client";
import { useState, useEffect } from "react";

type Status = "install-prompt" | "idle" | "loading" | "subscribed" | "denied" | "error" | "unsupported";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

function isStandalone() {
  return (
    ("standalone" in navigator && (navigator as { standalone?: boolean }).standalone === true) ||
    window.matchMedia("(display-mode: standalone)").matches
  );
}

export default function SubjectPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [shareLink, setShareLink] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // PushManager is only available on iOS when running as installed PWA
    if (!("serviceWorker" in navigator)) {
      setStatus("unsupported");
      return;
    }
    if (!("PushManager" in window)) {
      // Likely in Safari browser tab — need to add to home screen first
      setStatus("install-prompt");
      return;
    }
  }, []);

  async function subscribe() {
    setStatus("loading");
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("denied");
        return;
      }

      const res = await fetch("/api/vapid-public");
      const { publicKey } = await res.json();

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      const encoded = btoa(JSON.stringify(sub));
      const link = `${window.location.origin}/admin?sub=${encodeURIComponent(encoded)}`;
      setShareLink(link);
      setStatus("subscribed");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-6 gap-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Notification Tester</h1>
        <p className="text-gray-400 text-sm">Subject enrollment</p>
      </div>

      {/* Step 1: Not installed as PWA yet — show how to add to home screen */}
      {status === "install-prompt" && (
        <div className="flex flex-col gap-4 max-w-sm w-full">
          <div className="bg-blue-900/40 border border-blue-700 rounded-xl p-5 text-center">
            <p className="font-semibold text-blue-300 text-lg mb-1">Add to Home Screen first</p>
            <p className="text-sm text-gray-400">
              iOS requires the app to be installed before notifications can be enabled.
            </p>
          </div>
          <ol className="flex flex-col gap-3 text-sm text-gray-300">
            <li className="flex gap-3 items-start bg-gray-900 rounded-xl p-4">
              <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold shrink-0 text-xs">1</span>
              <span>Tap the <strong>Share button</strong> <span className="text-xl leading-none">⎋</span> at the bottom of Safari</span>
            </li>
            <li className="flex gap-3 items-start bg-gray-900 rounded-xl p-4">
              <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold shrink-0 text-xs">2</span>
              <span>Scroll down and tap <strong>&quot;Add to Home Screen&quot;</strong></span>
            </li>
            <li className="flex gap-3 items-start bg-gray-900 rounded-xl p-4">
              <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold shrink-0 text-xs">3</span>
              <span>Tap <strong>Add</strong>, then open the app from your home screen</span>
            </li>
          </ol>
        </div>
      )}

      {/* Step 2: Installed, ready to subscribe */}
      {status === "idle" && (
        <div className="flex flex-col items-center gap-4 max-w-sm w-full">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-sm text-gray-400 text-center leading-relaxed">
            Tap below to enable push notifications. You&apos;ll get a link to share with the researcher.
          </div>
          <button
            onClick={subscribe}
            className="w-full bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all text-white font-semibold py-4 rounded-xl text-lg"
          >
            Enable Notifications
          </button>
        </div>
      )}

      {status === "loading" && (
        <div className="flex flex-col items-center gap-3 text-gray-400">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm">Setting up…</p>
        </div>
      )}

      {status === "denied" && (
        <div className="bg-yellow-900/50 border border-yellow-700 rounded-xl p-4 max-w-sm text-center">
          <p className="font-semibold text-yellow-300">Notifications blocked</p>
          <p className="text-sm text-gray-400 mt-1">
            Go to <strong>Settings → Apps → Notification Tester → Notifications</strong> and turn them on.
          </p>
          <button onClick={() => setStatus("idle")} className="mt-3 text-blue-400 text-sm underline">
            Try again
          </button>
        </div>
      )}

      {status === "error" && (
        <div className="bg-red-900/50 border border-red-700 rounded-xl p-4 max-w-sm text-center">
          <p className="font-semibold text-red-300">Something went wrong</p>
          <p className="text-sm text-gray-400 mt-1">Make sure you opened the app from your Home Screen (not Safari).</p>
          <button onClick={() => setStatus("idle")} className="mt-3 text-blue-400 text-sm underline">
            Try again
          </button>
        </div>
      )}

      {status === "unsupported" && (
        <div className="bg-red-900/50 border border-red-700 rounded-xl p-4 max-w-sm text-center">
          <p className="font-semibold text-red-300">Browser not supported</p>
          <p className="text-sm text-gray-400 mt-1">Open this page in <strong>Safari</strong> on iOS 16.4 or later.</p>
        </div>
      )}

      {status === "subscribed" && (
        <div className="flex flex-col items-center gap-4 max-w-sm w-full">
          <div className="bg-green-900/40 border border-green-700 rounded-xl p-4 text-center">
            <p className="text-green-400 font-semibold text-lg">✓ You&apos;re enrolled</p>
            <p className="text-sm text-gray-400 mt-1">Notifications are active.</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 w-full text-center">
            <p className="text-sm text-gray-400 mb-3">Send this link to the researcher (one-time setup):</p>
            <div className="bg-gray-800 rounded-lg p-3 text-xs text-gray-300 break-all font-mono mb-3">
              {shareLink.substring(0, 60)}…
            </div>
            <button
              onClick={copyLink}
              className="w-full bg-gray-700 hover:bg-gray-600 active:scale-95 transition-all text-white font-semibold py-3 rounded-lg"
            >
              {copied ? "✓ Copied!" : "Copy Link"}
            </button>
          </div>
          <p className="text-xs text-gray-600 text-center">
            You only need to do this once. After that just keep this app on your phone.
          </p>
        </div>
      )}
    </main>
  );
}
