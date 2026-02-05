import { useState, useEffect, useRef } from "react";

function App() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Neural uplink established. System initialized for February 2026. How can I assist your workflow?"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  /* ===========================
     SMART MARKDOWN RENDERER
     =========================== */
  const renderContent = (text) => {
    // Split by triple backticks (code blocks)
    const blocks = text.split(/```([\s\S]*?)```/g);

    return blocks.map((block, index) => {
      // NORMAL TEXT
      if (index % 2 === 0) {
        const inlineParts = block.split(/(`[^`]+`)/g);

        return inlineParts.map((part, i) => {
          // INLINE CODE
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={`${index}-${i}`}
                className="bg-[#27272A] text-blue-400 px-1.5 py-0.5 rounded mx-1 text-xs font-bold"
              >
                {part.slice(1, -1)}
              </code>
            );
          }

          // NORMAL TEXT
          return (
            <span
              key={`${index}-${i}`}
              className="text-[14px] leading-[1.8] text-[#D4D4D8]"
            >
              {part}
            </span>
          );
        });
      }

      // CODE BLOCK (CONTAINER)
      return (
        <div
          key={index}
          className="my-6 bg-[#09090B] border border-[#27272A] rounded-xl overflow-hidden shadow-2xl"
        >
          <div className="flex items-center justify-between px-4 py-2 bg-[#18181B]/60 border-b border-[#27272A]">
            <span className="text-[9px] uppercase tracking-[0.25em] text-[#52525B] font-black">
              System Output
            </span>
            <button
              onClick={() => navigator.clipboard.writeText(block)}
              className="text-[9px] text-blue-500 hover:text-white uppercase font-bold transition"
            >
              Copy
            </button>
          </div>

          <pre className="p-5 overflow-x-auto">
            <code className="text-[13px] text-blue-300 font-mono leading-relaxed">
              {block.trim()}
            </code>
          </pre>
        </div>
      );
    });
  };

  /* ===========================
     SEND MESSAGE
     =========================== */
  const sendMessage = async () => {
    if (!input.trim()) return;

    const userText = input;
    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText })
      });

      const data = await res.json();
      setMessages((prev) => [...prev, { sender: "bot", text: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Critical Error: `CONNECTION_FAILURE`" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* ===========================
     UI
     =========================== */
  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E4E4E7] flex items-center justify-center p-6 font-mono selection:bg-blue-500/30">
      
      {/* Noise Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>

      <div className="w-full max-w-5xl h-[90vh] flex flex-col bg-[#111113] border border-[#27272A] rounded-2xl shadow-[0_0_60px_-15px_rgba(0,0,0,1)] relative z-10 overflow-hidden">

        {/* HEADER */}
        <header className="px-10 py-6 border-b border-[#27272A] flex justify-between items-center bg-[#111113]/80 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.6)] animate-pulse"></div>
            <h1 className="text-[11px] uppercase tracking-[0.5em] font-black text-[#A1A1AA]">
              Gemini Neural Interface
            </h1>
          </div>
          <div className="text-[10px] font-bold text-[#3F3F46] tracking-tight">
            EST. 2026 // v3.4.2
          </div>
        </header>

        {/* CHAT STREAM */}
        <main className="flex-1 overflow-y-auto px-12 py-12 space-y-10">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${
                m.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] ${
                  m.sender === "user"
                    ? "bg-[#18181B] border border-[#27272A] px-6 py-4 rounded-xl rounded-tr-none"
                    : "w-full border-l-2 border-[#27272A] pl-10"
                }`}
              >
                {renderContent(m.text)}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-4 pl-10">
              <div className="flex space-x-1">
                <div className="w-1 h-1 bg-blue-500 animate-bounce"></div>
                <div className="w-1 h-1 bg-blue-500 animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1 h-1 bg-blue-500 animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#3F3F46]">
                Processing…
              </span>
            </div>
          )}

          <div ref={bottomRef} />
        </main>

        {/* INPUT */}
        <footer className="p-10 bg-[#0A0A0B]/50 border-t border-[#27272A]">
          <div className="relative max-w-4xl mx-auto flex items-center">
            <span className="absolute left-6 text-[#3F3F46] font-bold italic">
              CMD &gt;
            </span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Enter system command…"
              className="w-full bg-[#111113] border border-[#27272A] rounded-xl pl-16 pr-32 py-5 text-sm focus:outline-none focus:border-blue-500/40 focus:ring-1 focus:ring-blue-500/10 transition"
            />
            <button
              onClick={sendMessage}
              className="absolute right-3 bg-white text-black px-6 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-[#D4D4D8] active:scale-95 transition"
            >
              Execute
            </button>
          </div>
        </footer>

      </div>
    </div>
  );
}

export default App;
