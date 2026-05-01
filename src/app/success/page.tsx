"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Sparkles, CheckCircle } from "lucide-react";
import { motion as m } from "framer-motion";

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("Processing Payment...");

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    const coinsToAdd = parseInt(searchParams.get("coins") || "0");

    if (sessionId && coinsToAdd > 0) {
      // In a real app, you would securely verify the session_id with your backend before granting coins.
      // Here we assume success and update local storage.
      const currentCoins = parseInt(localStorage.getItem("mili_coins") || "100");
      localStorage.setItem("mili_coins", (currentCoins + coinsToAdd).toString());
      
      setStatus(`Payment Successful! Added ₹${coinsToAdd} Credits to your wallet.`);
      
      setTimeout(() => {
        router.push("/chat");
      }, 3000);
    } else {
      setStatus("Invalid session or payment failed.");
      setTimeout(() => {
        router.push("/pricing");
      }, 3000);
    }
  }, [searchParams, router]);

  return (
    <div className="container flex items-center justify-center" style={{ minHeight: "100vh" }}>
      <m.div 
        className="glass-panel text-center flex-col flex items-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ padding: "3rem", maxWidth: "400px" }}
      >
        {status.includes("Successful") ? (
          <CheckCircle size={64} color="var(--primary)" style={{ marginBottom: "1rem" }} />
        ) : (
          <Sparkles size={64} className="animate-pulse" color="gold" style={{ marginBottom: "1rem" }} />
        )}
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>{status}</h2>
        <p style={{ color: "var(--text-muted)" }}>Redirecting you shortly...</p>
      </m.div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
