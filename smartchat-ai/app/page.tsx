 "use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const starterPrompts = [
  "Explain artificial intelligence in simple words.",
  "Give me a beginner-friendly Java study plan.",
  "What is the difference between RAM and ROM?",
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const updatedMessages: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(updatedMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to get a response.");

      setMessages([...updatedMessages, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  }

  function newChat() {
    setMessages([]);
    setInput("");
    setError("");
  }

  return (
    <main className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-[#0b1020]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500 text-xl font-bold">S</div>
            <div>
              <h1 className="text-lg font-bold tracking-wide">SmartChat AI</h1>
              <p className="text-xs text-slate-400">Your general-purpose AI assistant</p>
            </div>
          </div>
          <button onClick={newChat} className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800">
            + New chat
          </button>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4">
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
            <div className="mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-indigo-500/15 text-3xl">✦</div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How can I help you today?</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">
              Ask questions, learn a new topic, write code, or brainstorm ideas.
            </p>
            <div className="mt-8 grid w-full gap-3 sm:grid-cols-3">
              {starterPrompts.map((prompt) => (
                <button key={prompt} onClick={() => void sendMessage(prompt)} className="rounded-xl border border-slate-700 bg-slate-900/70 p-4 text-left text-sm text-slate-300 transition hover:border-indigo-400 hover:bg-slate-800">
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 space-y-6 py-8">
            {messages.map((message, index) => (
              <article key={`${index}-${message.role}`} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                {message.role === "assistant" && (
                  <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-500 text-sm font-bold">S</div>
                )}
                <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm sm:max-w-[80%] ${message.role === "user" ? "bg-indigo-600 text-white" : "border border-slate-800 bg-slate-900 text-slate-100"}`}>
                  {message.role === "assistant" ? (
                    <div className="markdown"><ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown></div>
                  ) : (
                    <p className="whitespace-pre-wrap leading-6">{message.content}</p>
                  )}
                </div>
                {message.role === "user" && (
                  <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-700 text-sm">You</div>
                )}
              </article>
            ))}
            {loading && (
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-500 text-sm font-bold text-white">S</div>
                <span className="animate-pulse">SmartChat is thinking…</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
            <button onClick={() => setError("")} className="ml-3 underline">Dismiss</button>
          </div>
        )}

        <div className="sticky bottom-0 bg-gradient-to-t from-[#090d18] via-[#090d18] to-transparent pb-5 pt-3">
          <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-700 bg-[#111827] p-2 shadow-2xl shadow-black/20 focus-within:border-indigo-400">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message SmartChat…"
              rows={2}
              disabled={loading}
              className="max-h-40 min-h-14 w-full resize-y bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 disabled:opacity-60"
            />
            <div className="flex items-center justify-between px-2 pb-1">
              <span className="text-xs text-slate-500">Enter to send · Shift + Enter for a new line</span>
              <button type="submit" disabled={!input.trim() || loading} className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40">
                {loading ? "Sending…" : "Send ↑"}
              </button>
            </div>
          </form>
          <p className="mt-2 text-center text-xs text-slate-600">AI can make mistakes. Check important information.</p>
        </div>
      </section>
    </main>
  );
}
