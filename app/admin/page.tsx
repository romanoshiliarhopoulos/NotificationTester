"use client";
import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

type SendStatus = "idle" | "sending" | "sent" | "error";

function AdminContent() {
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [message, setMessage] = useState("");
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [hasSubject, setHasSubject] = useState(false);
  const [subjectSaved, setSubjectSaved] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const sub = searchParams.get("sub");
    if (sub) {
      localStorage.setItem("subject_subscription", sub);
      setSubjectSaved(true);
      // clean URL
      window.history.replaceState({}, "", "/admin");
    }
    setHasSubject(!!localStorage.getItem("subject_subscription"));
  }, [searchParams]);

  function checkPassword(e: React.FormEvent) {
    e.preventDefault();
    fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setAuthed(true);
        else setPassword("");
      });
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;

    const encoded = localStorage.getItem("subject_subscription");
    if (!encoded) return;

    setSendStatus("sending");
    try {
      const sub = JSON.parse(atob(encoded));
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub, message: message.trim() }),
      });
      if (res.ok) {
        setSendStatus("sent");
        setTimeout(() => setSendStatus("idle"), 2500);
        setMessage("");
      } else {
        setSendStatus("error");
        setTimeout(() => setSendStatus("idle"), 3000);
      }
    } catch {
      setSendStatus("error");
      setTimeout(() => setSendStatus("idle"), 3000);
    }
  }

  function clearSubject() {
    localStorage.removeItem("subject_subscription");
    setHasSubject(false);
    setSubjectSaved(false);
  }

  if (!authed) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen px-6">
        <form onSubmit={checkPassword} className="flex flex-col gap-4 w-full max-w-xs">
          <h1 className="text-2xl font-bold text-center mb-2">Admin</h1>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            autoFocus
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all text-white font-semibold py-3 rounded-xl"
          >
            Enter
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center min-h-screen px-6 pt-16 gap-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-1">Send Notification</h1>
        <p className="text-gray-500 text-sm">Type anything — it lands on the subject&apos;s phone.</p>
      </div>

      {subjectSaved && (
        <div className="w-full max-w-sm bg-green-900/40 border border-green-700 rounded-xl px-4 py-3 text-sm text-green-400">
          ✓ Subject enrolled and saved.
        </div>
      )}

      {!hasSubject && !subjectSaved && (
        <div className="w-full max-w-sm bg-yellow-900/40 border border-yellow-700 rounded-xl px-4 py-3 text-sm text-yellow-300">
          No subject enrolled yet. Ask them to visit the main page and send you their link.
        </div>
      )}

      <form onSubmit={send} className="flex flex-col gap-4 w-full max-w-sm">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your notification message…"
          rows={4}
          className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none text-base leading-relaxed"
          disabled={!hasSubject || sendStatus === "sending"}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              send(e as unknown as React.FormEvent);
            }
          }}
        />
        <button
          type="submit"
          disabled={!hasSubject || !message.trim() || sendStatus === "sending"}
          className={`w-full font-semibold py-4 rounded-xl text-lg transition-all active:scale-95
            ${sendStatus === "sent" ? "bg-green-600" : "bg-blue-600 hover:bg-blue-500"}
            disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          {sendStatus === "sending" && "Sending…"}
          {sendStatus === "sent" && "✓ Sent!"}
          {sendStatus === "error" && "⚠ Failed — retry"}
          {sendStatus === "idle" && "Send →"}
        </button>
        <p className="text-xs text-gray-600 text-center">⌘↵ to send</p>
      </form>

      {hasSubject && (
        <button
          onClick={clearSubject}
          className="text-xs text-gray-600 hover:text-red-400 transition-colors mt-4"
        >
          Remove subject
        </button>
      )}
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense>
      <AdminContent />
    </Suspense>
  );
}
