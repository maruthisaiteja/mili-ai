"use client";

import { motion as m } from "framer-motion";
import { auth, googleProvider, signInWithPopup } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sparkles, LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      // Wait for auth init
      await signInWithPopup(auth, googleProvider);
      router.push("/chat");
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container flex items-center justify-center" style={{ minHeight: "100vh" }}>
      <m.div 
        className="glass-panel text-center flex-col flex items-center"
        style={{ maxWidth: "400px", width: "100%" }}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Sparkles size={48} color="var(--primary)" style={{ marginBottom: "1.5rem" }} />
        <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Welcome Back</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>Log in to access your AI companions and chats.</p>
        
        <button 
          onClick={handleGoogleLogin} 
          disabled={loading}
          className="btn btn-outline w-full justify-center"
          style={{ padding: "1rem" }}
        >
          <LogIn size={20} />
          {loading ? "Authenticating..." : "Continue with Google"}
        </button>
      </m.div>
    </div>
  );
}
