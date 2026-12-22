"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "@/lib/chat";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

const POLL_MS = 3000;

function time(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

export function ChatBox({
  conversationId,
  meId,
  initial,
}: {
  conversationId: string;
  meId: string;
  initial: ChatMessage[];
}) {
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef(initial.at(-1)?.createdAt);

  // add messages we haven't seen yet (by id), keep them in time order
  function merge(incoming: ChatMessage[]) {
    if (!incoming.length) return;
    setMessages((prev) => {
      const seen = new Set(prev.map((m) => m.id));
      const next = [...prev, ...incoming.filter((m) => !seen.has(m.id))];
      lastRef.current = next.at(-1)?.createdAt;
      return next;
    });
  }

  // Poll for new messages every few seconds while the tab is visible.
  useEffect(() => {
    let stopped = false;
    async function poll() {
      if (document.visibilityState !== "visible") return;
      const after = lastRef.current ? `?after=${encodeURIComponent(lastRef.current)}` : "";
      try {
        const res = await fetch(`/api/conversations/${conversationId}/messages${after}`, { cache: "no-store" });
        if (res.ok && !stopped) merge((await res.json()).messages);
      } catch {
        /* offline for a moment; try again next tick */
      }
    }
    const timer = setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not send");
      merge([data.message]);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="flex-1 space-y-2 overflow-y-auto bg-slate-50 p-4" aria-live="polite">
        {messages.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">No messages yet. Say hi 👋</p>
        )}
        {messages.map((m) => {
          const mine = m.senderId === meId;
          return (
            <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm",
                  mine ? "rounded-br-md bg-indigo-600 text-white" : "rounded-bl-md bg-white text-slate-800",
                )}
              >
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
                <p className={cn("mt-0.5 text-right text-[10px]", mine ? "text-indigo-200" : "text-slate-400")}>
                  {time(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={send} className="flex items-end gap-2 border-t border-slate-200 bg-white p-3">
        <label htmlFor="chat-text" className="sr-only">
          Message
        </label>
        <textarea
          id="chat-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          rows={1}
          maxLength={1000}
          placeholder="Type a message…"
          className="max-h-32 flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          aria-label="Send"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          <Icon name="send" className="h-4 w-4" />
        </button>
      </form>
      {error && <p className="bg-white px-4 pb-3 text-xs text-red-600">{error}</p>}
    </>
  );
}
