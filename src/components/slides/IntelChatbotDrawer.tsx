"use client";

import * as React from "react";
import {
  Bot,
  Send,
  X,
  KeyRound,
  Loader2,
  CheckCircle2,
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string;
}

const SUGGESTED_QUESTIONS = [
  "Why is [ESS] alone classified as UNKNOWN?",
  "Explain the 6-stage CSV pipeline and dual SHA-256 hashes.",
  "How do PostgreSQL, Supabase, and RLS work together?",
  "Why are GPS fixes receiver locations instead of router locations?",
];

export function IntelChatbotDrawer({
  open,
  onClose,
  slideNumber,
  slideTitle,
}: {
  open: boolean;
  onClose: () => void;
  slideNumber: string;
  slideTitle: string;
}) {
  const [groqKey, setGroqKeyState] = React.useState("");
  const [serverHasGroq, setServerHasGroq] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "I am the GHOST INTEL Q&A assistant (404 TEAM NAME NOT FOUND). Ask me anything about the ESP32 schematic, 6-stage CSV pipeline, [ESS] classification rules, 3D RF field, or the 10-table PostgreSQL/Supabase schema.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [showKeys, setShowKeys] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    try {
      const gKey = sessionStorage.getItem("ghost_groq_key") ?? "";
      if (gKey) setGroqKeyState(gKey);
    } catch {}
    fetch("/api/chat")
      .then((r) => r.json())
      .then((d) => setServerHasGroq(Boolean(d?.configured)))
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const setGroqKey = (val: string) => {
    const clean = val.trim();
    setGroqKeyState(clean);
    try {
      if (clean) sessionStorage.setItem("ghost_groq_key", clean);
      else sessionStorage.removeItem("ghost_groq_key");
    } catch {}
  };

  if (!open) return null;

  const hasGroq = serverHasGroq || Boolean(groqKey);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(groqKey ? { "x-groq-key": groqKey } : {}),
        },
        body: JSON.stringify({
          slideNumber,
          slideTitle,
          messages: nextHistory
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        provider?: string;
        error?: string;
      };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || "Chat request failed");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply!,
          provider: data.provider,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: `Error: ${err instanceof Error ? err.message : "Failed to reach Groq API."}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex justify-end"
      onClick={onClose}
    >
      <aside
        className="w-full sm:w-[450px] h-full bg-surface border-l border-border flex flex-col"
        onClick={(e) => e.stopPropagation()}
        aria-label="GHOST INTEL Q&A Assistant"
      >
        {/* Header */}
        <div className="p-3.5 border-b border-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Bot className="w-4 h-4 text-telemetry shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold truncate">
                GHOST INTEL Q&amp;A ASSISTANT
              </div>
              <div className="font-mono text-[9.5px] text-text-secondary truncate">
                {hasGroq ? "GROQ AI ACTIVE" : "GROUNDED OFFLINE MODE"} · SLIDE {slideNumber}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowKeys((v) => !v)}
              className={`px-2 py-1 border font-mono text-[10px] inline-flex items-center gap-1 ${
                showKeys
                  ? "border-telemetry bg-telemetry/15 text-telemetry"
                  : "border-border bg-bg text-text-secondary hover:text-text-primary"
              }`}
            >
              <KeyRound className="w-3 h-3" />
              <span>GROQ KEY</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 border border-border bg-bg text-text-secondary hover:text-text-primary"
              aria-label="Close Q&A assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Optional Groq Key Override */}
        {showKeys && (
          <div className="p-3.5 border-b border-border bg-bg space-y-2 text-[11px] font-mono">
            <label className="flex items-center justify-between text-[10px] text-text-secondary">
              <span>GROQ API KEY (Q&amp;A CHATBOT)</span>
              {serverHasGroq && (
                <span className="text-protected inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> .env.local
                </span>
              )}
            </label>
            <input
              type="password"
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
              placeholder={serverHasGroq ? "Configured in .env.local (optional override)" : "gsk_..."}
              className="w-full h-8 px-2.5 border border-border bg-surface text-xs text-text-primary focus:outline-none focus:border-telemetry"
            />
          </div>
        )}

        {/* Suggested Prompts */}
        <div className="p-2.5 border-b border-border bg-bg flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => void sendQuestion(`Explain Slide ${slideNumber}: ${slideTitle} clearly.`)}
            className="px-2 py-1 border border-telemetry/60 bg-telemetry/10 text-telemetry font-mono text-[10px] hover:bg-telemetry/20"
          >
            Explain Slide {slideNumber}
          </button>
          {SUGGESTED_QUESTIONS.slice(0, 3).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void sendQuestion(q)}
              className="px-2 py-1 border border-border bg-surface text-text-secondary hover:text-text-primary font-mono text-[10px] truncate max-w-[200px]"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Message List */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`border p-3 text-xs leading-relaxed ${
                m.role === "user"
                  ? "border-telemetry/60 bg-telemetry/10 ml-6 text-text-primary"
                  : "border-border bg-bg mr-4 text-text-primary"
              }`}
            >
              <div className="font-mono text-[9.5px] text-text-muted mb-1">
                {m.role === "user" ? "AUDIENCE / OPERATOR" : "GHOST INTEL AI"}
                {m.provider ? ` · ${m.provider}` : ""}
              </div>
              <div className="whitespace-pre-wrap">{m.content}</div>
            </div>
          ))}
          {loading && (
            <div className="border border-border bg-bg p-3 mr-4 flex items-center gap-2 font-mono text-xs text-text-secondary">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-telemetry" />
              <span>QUERYING GROQ AI...</span>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(input);
          }}
          className="p-3 border-t border-border bg-surface flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about GHOST INTEL architecture, [ESS], SQL..."
            className="flex-1 h-9 px-3 border border-border bg-bg font-mono text-xs text-text-primary focus:outline-none focus:border-telemetry"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="h-9 px-3 border border-telemetry bg-telemetry text-white font-mono text-xs inline-flex items-center gap-1 disabled:opacity-40"
          >
            <Send className="w-3.5 h-3.5" />
            <span>ASK</span>
          </button>
        </form>
      </aside>
    </div>
  );
}
