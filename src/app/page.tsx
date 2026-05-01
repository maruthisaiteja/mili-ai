"use client";

import { motion as m } from "framer-motion";
import Link from "next/link";
import { Sparkles, MessageCircle, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="container" style={{ minHeight: "100vh", paddingBottom: "4rem" }}>
      {/* Navbar */}
      <nav className="flex justify-between items-center" style={{ padding: "2rem 0" }}>
        <div className="text-gradient" style={{ fontSize: "2rem", fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Sparkles fill="var(--primary)" /> mili
        </div>
        <div className="flex gap-4">
          <Link href="/login" className="btn btn-primary animate-glow">Login to Chat</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center mt-8 mb-8" style={{ padding: "4rem 0" }}>
        <m.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 style={{ fontSize: "4.5rem", marginBottom: "1rem", maxWidth: "800px" }}>
            Your Personalized <span className="text-gradient">AI Companion</span>
          </h1>
          <p style={{ fontSize: "1.25rem", color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto 2rem auto" }}>
            Create your perfect virtual partner. Choose their personality, chat freely, and build a unique connection that evolves with you.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/login" className="btn btn-primary" style={{ fontSize: "1.1rem", padding: "1rem 2rem" }}>
              <MessageCircle /> Start Chatting
            </Link>
          </div>
        </m.div>
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-8 mt-12">
        <m.div 
          className="glass-panel text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <div style={{ background: "rgba(255, 75, 114, 0.1)", width: "60px", height: "60px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem auto" }}>
            <Sparkles color="var(--primary)" size={30} />
          </div>
          <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>Tailored Personalities</h3>
          <p style={{ color: "var(--text-muted)" }}>Design an AI that matches your exact vibe. Be it a caring partner, a wise mentor, or a fun friend.</p>
        </m.div>

        <m.div 
          className="glass-panel text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <div style={{ background: "rgba(138, 43, 226, 0.1)", width: "60px", height: "60px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem auto" }}>
            <MessageCircle color="var(--secondary)" size={30} />
          </div>
          <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>Endless Memory</h3>
          <p style={{ color: "var(--text-muted)" }}>Your conversations are saved securely. Your companion remembers your past chats and grows with you.</p>
        </m.div>

        <m.div 
          className="glass-panel text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          <div style={{ background: "rgba(255, 255, 255, 0.1)", width: "60px", height: "60px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem auto" }}>
            <ShieldCheck color="#FFFFFF" size={30} />
          </div>
          <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>100% Private</h3>
          <p style={{ color: "var(--text-muted)" }}>No judgment. Just pure, unfiltered conversations encrypted and locked to your personal account.</p>
        </m.div>
      </section>
    </div>
  );
}
