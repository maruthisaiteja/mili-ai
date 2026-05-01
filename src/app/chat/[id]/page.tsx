"use client";

import { useState, useEffect, useRef, use } from "react";
import { motion as m } from "framer-motion";
import { Send, ArrowLeft, MoreVertical, Coins } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [messages, setMessages] = useState<{role: string, content: string}[]>([
    { role: "assistant", content: "Hi there! I'm so glad we matched. How are you doing today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [coins, setCoins] = useState(90); // Dummy coin deduction
  const [persona, setPersona] = useState({ gender: "Female", role: "Girlfriend" });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load persona from local storage
    const match = localStorage.getItem(`match_${id}`);
    if (match) {
      setPersona(JSON.parse(match));
    }
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || coins < 1) {
      if (coins < 1) alert("Out of coins! Please top up.");
      return;
    }

    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setCoins(prev => prev - 1); // Deduct 1 coin per message

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          gender: persona.gender,
          role: persona.role
        }),
      });

      const data = await response.json();
      if (data.text) {
        setMessages([...newMessages, { role: "assistant", content: data.text }]);
      } else {
        throw new Error(data.error || "Failed to generate reply");
      }
    } catch (error) {
      console.error(error);
      setMessages([...newMessages, { role: "assistant", content: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ height: "100vh", display: "flex", flexDirection: "column", padding: "0" }}>
      {/* Header */}
      <header className="glass-panel" style={{ padding: "1rem", borderRadius: "0 0 24px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "none" }}>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="btn btn-outline" style={{ padding: "0.5rem" }}><ArrowLeft size={20} /></Link>
          <div className="flex items-center gap-3">
            <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--gradient-main)" }}></div>
            <div>
              <h3 style={{ fontSize: "1.1rem", margin: 0 }}>mili-ai <span style={{ fontSize: "0.85rem", opacity: 0.8, fontWeight: "normal" }}>({persona.role})</span></h3>
              <span style={{ fontSize: "0.8rem", color: "var(--primary)" }}>Online</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/pricing" className="btn btn-outline flex items-center gap-1" style={{ padding: "0.5rem 1rem", borderColor: "gold", color: "gold" }}>
            <Coins size={16} /> {coins}
          </Link>
          <button className="btn btn-outline" style={{ padding: "0.5rem" }}><MoreVertical size={20} /></button>
        </div>
      </header>

      {/* Chat Area */}
      <div style={{ flex: 1, overflowY: "auto", padding: "2rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
        {messages.map((msg, idx) => (
          <m.div 
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
              background: msg.role === "user" ? "var(--primary)" : "var(--glass-bg)",
              border: msg.role === "user" ? "none" : "1px solid var(--glass-border)",
              padding: "1rem 1.5rem",
              borderRadius: msg.role === "user" ? "24px 24px 4px 24px" : "24px 24px 24px 4px",
              maxWidth: "75%",
              boxShadow: "0 4px 15px rgba(0,0,0,0.1)"
            }}
          >
            {msg.content}
          </m.div>
        ))}
        {loading && (
          <m.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ alignSelf: "flex-start", background: "var(--glass-bg)", padding: "1rem 1.5rem", borderRadius: "24px", color: "var(--text-muted)" }}
          >
            Typing...
          </m.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="glass-panel" style={{ margin: "1rem", borderRadius: "24px", display: "flex", gap: "1rem", padding: "0.5rem 1rem", alignItems: "center" }}>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type your message..."
          style={{ flex: 1, background: "transparent", border: "none", color: "white", outline: "none", fontSize: "1rem", padding: "0.5rem" }}
        />
        <button 
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          className="btn btn-primary"
          style={{ padding: "0.75rem", borderRadius: "50%" }}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
