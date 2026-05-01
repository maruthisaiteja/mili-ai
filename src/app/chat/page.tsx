"use client";

import { useState, useEffect, useRef } from "react";
import { motion as m } from "framer-motion";
import { Send, Plus, MessageSquare, Image as ImageIcon, Mic, Volume2, Coins, Sparkles, Trash2, LogOut, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { auth, signOut } from "@/lib/firebase";

type Message = { role: string; content: string; image?: string };
type ChatSession = { id: string; title: string; gender: string; role: string; messages: Message[]; updatedAt: number };

export default function ChatMainPage() {
  const router = useRouter();
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [coins, setCoins] = useState(100);
  
  // New Chat Preferences
  const [newGender, setNewGender] = useState("Female");
  const [newRole, setNewRole] = useState("Girlfriend");

  // Active Chat State
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedChats = localStorage.getItem("mili_all_chats");
    if (savedChats) {
      const parsed = JSON.parse(savedChats);
      setChats(parsed);
      if (parsed.length > 0) setActiveChatId(parsed[0].id);
    }
    const savedCoins = localStorage.getItem("mili_coins");
    if (savedCoins) setCoins(parseInt(savedCoins));
  }, []);

  useEffect(() => {
    if (chats.length > 0) localStorage.setItem("mili_all_chats", JSON.stringify(chats));
    else localStorage.removeItem("mili_all_chats");
  }, [chats]);

  useEffect(() => {
    localStorage.setItem("mili_coins", coins.toString());
  }, [coins]);

  const activeChat = chats.find(c => c.id === activeChatId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => setSelectedImage(event.target?.result as string);
    reader.readAsDataURL(file);
  };

  const toggleRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Your browser does not support Voice Input.");
    
    if (isRecording) return; // Wait for it to stop naturally or implement a manual stop
    
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    
    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => setInput(prev => prev + " " + event.results[0][0].transcript);
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
    
    recognition.start();
  };

  const playVoice = (text: string) => {
    if (!window.speechSynthesis) return alert("Your browser does not support Voice Output.");
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    
    // Prioritize high-quality female voices (like Google UK English Female, Microsoft Zira, or any 'Female' voice)
    let preferredVoice = voices.find(v => v.name.includes('Google UK English Female') || v.name.includes('Google US English') || v.name.includes('Zira') || v.name.includes('Female'));
    
    // Fallback if none of the specific names matched, just try to find anything with 'Female' or default to the first en-US voice
    if (!preferredVoice) {
      preferredVoice = voices.find(v => v.name.includes('Female')) || voices.find(v => v.lang.includes('en-US'));
    }
    
    if (preferredVoice) utterance.voice = preferredVoice;
    
    // Slightly adjust pitch to make it sound "cute"
    utterance.pitch = 1.2;
    utterance.rate = 1.05;

    window.speechSynthesis.speak(utterance);
  };

  const createNewChatAndSend = async () => {
    if (!input.trim() && !selectedImage) return;
    if (coins < 5) {
      alert("Out of coins! Please top up your wallet.");
      router.push("/pricing");
      return;
    }

    const newId = Date.now().toString();
    const initialUserMsg: Message = { role: "user", content: input, image: selectedImage || undefined };
    
    const newChatSession: ChatSession = {
      id: newId,
      title: `${newGender} ${newRole}`,
      gender: newGender,
      role: newRole,
      messages: [initialUserMsg],
      updatedAt: Date.now()
    };

    setChats([newChatSession, ...chats]);
    setActiveChatId(newId);
    setInput("");
    setSelectedImage(null);
    setCoins(prev => prev - 5);
    
    await fetchAiResponse(newChatSession, [initialUserMsg]);
  };

  const sendMessageToActiveChat = async () => {
    if (!activeChat || (!input.trim() && !selectedImage)) return;
    if (coins < 5) {
      alert("Out of coins! Please top up your wallet.");
      router.push("/pricing");
      return;
    }

    const newUserMsg: Message = { role: "user", content: input, image: selectedImage || undefined };
    const updatedMessages = [...activeChat.messages, newUserMsg];
    
    const updatedChat = { ...activeChat, messages: updatedMessages, updatedAt: Date.now() };
    setChats(prev => prev.map(c => c.id === activeChat.id ? updatedChat : c).sort((a,b) => b.updatedAt - a.updatedAt));
    setInput("");
    setSelectedImage(null);
    setCoins(prev => prev - 5);

    await fetchAiResponse(updatedChat, updatedMessages);
  };

  const fetchAiResponse = async (chatSession: ChatSession, messages: Message[]) => {
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messages,
          gender: chatSession.gender,
          role: chatSession.role
        }),
      });

      const data = await response.json();
      if (data.text) {
        setChats(prev => prev.map(c => {
          if (c.id === chatSession.id) {
            return { ...c, messages: [...messages, { role: "assistant", content: data.text }], updatedAt: Date.now() };
          }
          return c;
        }));
      } else {
        throw new Error(data.error || "Failed");
      }
    } catch (error) {
      console.error(error);
      alert("Error generating response. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = chats.filter(c => c.id !== id);
    setChats(filtered);
    if (activeChatId === id) setActiveChatId(null);
  };

  const handleSubmit = () => {
    if (activeChatId) sendMessageToActiveChat();
    else createNewChatAndSend();
  };

  return (
    <div className="flex" style={{ height: "100vh", background: "var(--bg-dark)" }}>
      {/* Sidebar */}
      <div className="glass-panel" style={{ width: "300px", borderRadius: 0, borderTop: 0, borderBottom: 0, borderLeft: 0, display: "flex", flexDirection: "column", padding: "1.5rem" }}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-gradient font-bold" style={{ fontSize: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Sparkles size={20} /> mili
          </h2>
          <button className="btn btn-outline" style={{ padding: "0.5rem" }} onClick={handleLogout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>

        <button 
          className="btn btn-primary w-full justify-center mb-6 animate-glow"
          onClick={() => setActiveChatId(null)}
        >
          <Plus size={18} /> New AI Chat
        </button>

        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "0.5rem" }}>Your Companions</p>
          {chats.length === 0 && <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>No previous chats.</p>}
          {chats.map(c => (
            <div 
              key={c.id} 
              onClick={() => setActiveChatId(c.id)}
              style={{
                padding: "0.75rem",
                borderRadius: "12px",
                background: activeChatId === c.id ? "rgba(255, 75, 114, 0.15)" : "transparent",
                border: `1px solid ${activeChatId === c.id ? "var(--primary)" : "transparent"}`,
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transition: "all 0.2s"
              }}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <MessageSquare size={16} color={activeChatId === c.id ? "var(--primary)" : "var(--text-muted)"} />
                <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontSize: "0.95rem" }}>{c.title}</span>
              </div>
              <button onClick={(e) => handleDelete(c.id, e)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <Trash2 size={14} className="hover:text-red-500" />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 flex flex-col gap-2" style={{ borderTop: "1px solid var(--glass-border)" }}>
          <Link href="/audiobooks" className="btn btn-outline w-full flex justify-center items-center gap-2" style={{ borderColor: "var(--primary)", color: "white" }}>
            <Volume2 size={16} /> Audiobooks
          </Link>
          <Link href="/pricing" className="btn btn-outline w-full flex justify-center items-center gap-2" style={{ borderColor: "gold", color: "gold" }}>
            <Coins size={16} /> ₹{coins} Credits
          </Link>
        </div>
      </div>

      {/* Main Chat Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", position: "relative" }}>
        
        {/* Top Bar */}
        <header className="glass-panel" style={{ padding: "1rem 2rem", borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {activeChatId ? (
            <div className="flex items-center gap-3">
              <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--gradient-main)" }}></div>
              <div>
                <h3 style={{ fontSize: "1.1rem", margin: 0, fontWeight: "bold" }}>mili-ai <span style={{ fontSize: "0.85rem", opacity: 0.8, fontWeight: "normal" }}>({activeChat?.role})</span></h3>
                <span style={{ fontSize: "0.8rem", color: "var(--primary)" }}>Online</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4 w-full">
              <h3 style={{ fontSize: "1.1rem", margin: 0, fontWeight: "bold" }}>Create Companion</h3>
              <div className="flex gap-4 ml-auto">
                <div className="flex items-center gap-2">
                  <label style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Gender:</label>
                  <select className="input-field" style={{ padding: "0.4rem", width: "auto" }} value={newGender} onChange={e => setNewGender(e.target.value)}>
                    <option>Female</option>
                    <option>Male</option>
                    <option>Non-Binary</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Role:</label>
                  <select className="input-field" style={{ padding: "0.4rem", width: "auto" }} value={newRole} onChange={e => setNewRole(e.target.value)}>
                    <option>Girlfriend</option>
                    <option>Boyfriend</option>
                    <option>Friend</option>
                    <option>Mentor</option>
                    <option>Therapist</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </header>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "2rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          {activeChatId ? (
            activeChat?.messages.map((msg, idx) => (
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
                  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  position: "relative"
                }}
              >
                {msg.image && (
                  <img src={msg.image} alt="Upload" style={{ maxWidth: "100%", borderRadius: "12px", marginBottom: msg.content ? "1rem" : 0 }} />
                )}
                {msg.content}
                
                {msg.role === "assistant" && (
                  <button onClick={() => playVoice(msg.content)} style={{ position: "absolute", bottom: "-24px", left: "10px", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }} title="Listen">
                    <Volume2 size={16} className="hover:text-[var(--primary)]" />
                  </button>
                )}
              </m.div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center opacity-50">
              <Sparkles size={48} style={{ marginBottom: "1rem" }} />
              <h2 style={{ fontSize: "1.5rem" }}>Say hello to your new companion!</h2>
              <p>Type a message or upload an image below to start a brand new conversation.</p>
              <p style={{ marginTop: "1rem", color: "var(--primary)" }}>Each message costs ₹5 Credits.</p>
            </div>
          )}
          
          {loading && (
            <m.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ alignSelf: "flex-start", background: "var(--glass-bg)", padding: "1rem 1.5rem", borderRadius: "24px", color: "var(--text-muted)" }}
            >
              Typing...
            </m.div>
          )}
          <div ref={messagesEndRef} style={{ height: "30px" }} />
        </div>

        {/* Input Area */}
        <div style={{ padding: "1.5rem", background: "rgba(10,10,11,0.8)", backdropFilter: "blur(10px)" }}>
          
          {selectedImage && (
            <div style={{ display: "inline-block", position: "relative", marginBottom: "1rem" }}>
              <img src={selectedImage} alt="Preview" style={{ height: "80px", borderRadius: "12px", border: "1px solid var(--glass-border)" }} />
              <button onClick={() => setSelectedImage(null)} style={{ position: "absolute", top: -8, right: -8, background: "var(--bg-dark)", borderRadius: "50%", padding: "4px", color: "white", border: "1px solid var(--glass-border)" }}>
                <X size={14} />
              </button>
            </div>
          )}

          <div className="glass-panel" style={{ borderRadius: "24px", display: "flex", gap: "0.5rem", padding: "0.5rem 1rem", alignItems: "center" }}>
            <input type="file" accept="image/*" hidden ref={fileInputRef} onChange={handleImageSelect} />
            <button className="btn btn-outline" style={{ padding: "0.5rem", borderRadius: "50%", border: "none" }} onClick={() => fileInputRef.current?.click()} title="Upload Image">
              <ImageIcon size={20} />
            </button>
            <button className="btn btn-outline" style={{ padding: "0.5rem", borderRadius: "50%", border: "none", color: isRecording ? "var(--primary)" : "white" }} onClick={toggleRecording} title="Voice Input">
              <Mic size={20} className={isRecording ? "animate-pulse" : ""} />
            </button>
            
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder={isRecording ? "Listening..." : "Type your message..."}
              style={{ flex: 1, background: "transparent", border: "none", color: "white", outline: "none", fontSize: "1rem", padding: "0.5rem 0.5rem 0.5rem 1rem" }}
            />
            
            <button 
              onClick={handleSubmit}
              disabled={loading || (!input.trim() && !selectedImage)}
              className="btn btn-primary"
              style={{ padding: "0.75rem", borderRadius: "50%" }}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
        
      </div>
    </div>
  );
}
