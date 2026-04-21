"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";

type Sender = "patient" | "dentist";

type Message = {
  id: string;
  threadId: string;
  content: string;
  sender: Sender;
  createdAt: string;
};

export function MessagingSidebar(props: { initialThreadId?: string; patientId?: string }) {
  const [threadId, setThreadId] = useState<string | undefined>(props.initialThreadId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const patientId = useMemo(() => (props.patientId ?? "patient-1").trim() || "patient-1", [props.patientId]);

  useEffect(() => {
    if (!threadId) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/messaging?threadId=${encodeURIComponent(threadId)}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!cancelled && res.ok) setMessages(data.messages ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [threadId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send() {
    const trimmed = content.trim();
    if (!trimmed || sending) return;

    setSending(true);
    try {
      const res = await fetch("/api/messaging", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          threadId,
          patientId,
          content: trimmed,
          sender: "patient" satisfies Sender,
        }),
      });

      const data = await res.json();
      if (!res.ok) return;

      if (!threadId) setThreadId(data.threadId);
      if (data.message) setMessages((prev) => [...prev, data.message as Message]);
      setContent("");
    } finally {
      setSending(false);
    }
  }

  return (
    <aside className="w-full md:w-[360px] shrink-0 border-t md:border-t-0 md:border-l border-zinc-800 bg-zinc-950">
      <div className="p-4 border-b border-zinc-800">
        <div className="text-sm font-semibold text-white">Quick message</div>
        <div className="text-xs text-zinc-400 mt-1">Message the clinic about your scan.</div>
      </div>

      <div className="p-4 h-[55vh] md:h-[calc(100vh-160px)] overflow-y-auto space-y-3">
        {!threadId ? (
          <div className="text-xs text-zinc-500">
            No thread yet. Send your first message to start the conversation.
          </div>
        ) : loading ? (
          <div className="text-xs text-zinc-500">Loading messages…</div>
        ) : messages.length === 0 ? (
          <div className="text-xs text-zinc-500">No messages yet.</div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={clsx(
                "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed",
                m.sender === "patient"
                  ? "ml-auto bg-blue-600 text-white"
                  : "mr-auto bg-zinc-800 text-zinc-100"
              )}
            >
              <div className="whitespace-pre-wrap break-words">{m.content}</div>
              <div className="mt-1 text-[10px] opacity-70">
                {m.sender === "patient" ? "You" : "Clinic"}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 border-t border-zinc-800">
        <div className="flex gap-2">
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            placeholder="Type a message…"
            className="flex-1 rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          <button
            onClick={() => void send()}
            disabled={sending || !content.trim()}
            className={clsx(
              "rounded-xl px-4 py-2 text-sm font-medium transition",
              sending || !content.trim()
                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-500"
            )}
          >
            Send
          </button>
        </div>
        <div className="mt-2 text-[10px] text-zinc-500">
          Press Enter to send.
        </div>
      </div>
    </aside>
  );
}
