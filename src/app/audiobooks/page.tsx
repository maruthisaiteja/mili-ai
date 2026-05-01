"use client";

import { useState, useEffect } from "react";
import { motion as m } from "framer-motion";
import { Headphones, PlayCircle, Lock, ArrowLeft } from "lucide-react";
import Link from "next/link";
import audiobooksData from "@/data/audiobooks.json";

export default function AudiobooksPage() {
  const [unlockedBooks, setUnlockedBooks] = useState<string[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    const saved = localStorage.getItem("mili_unlocked_books");
    if (saved) {
      setUnlockedBooks(JSON.parse(saved));
    }

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handlePurchase = async (bookId: string, amount: number) => {
    setLoadingId(bookId);
    try {
      const response = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      const orderData = await response.json();

      if (orderData.id) {
        if (!(window as any).Razorpay && process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
          alert("Razorpay SDK failed to load. Are you online?");
          setLoadingId(null);
          return;
        }

        // Simulated success check if no keys
        if (orderData.id.startsWith("order_simulated_") && !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
           const newUnlocked = [...unlockedBooks, bookId];
           setUnlockedBooks(newUnlocked);
           localStorage.setItem("mili_unlocked_books", JSON.stringify(newUnlocked));
           alert(`(Simulated) Purchase Successful!`);
           setLoadingId(null);
           return;
        }

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: orderData.amount,
          currency: "INR",
          name: "mili",
          description: `Unlock Audiobook`,
          order_id: orderData.id,
          handler: function (response: any) {
            // Success handler
            const newUnlocked = [...unlockedBooks, bookId];
            setUnlockedBooks(newUnlocked);
            localStorage.setItem("mili_unlocked_books", JSON.stringify(newUnlocked));
            alert("Audiobook Unlocked successfully!");
          },
          prefill: {
            name: "User",
            email: "user@example.com",
            contact: "9999999999"
          },
          theme: {
            color: "#FF4B72"
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (response: any){
          alert("Payment failed: " + response.error.description);
        });
        rzp.open();
      } else {
        alert("Payment initialization failed.");
      }
    } catch (error) {
      console.error(error);
      alert("Error contacting payment server.");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="container" style={{ paddingTop: "2rem", paddingBottom: "4rem", minHeight: "100vh" }}>
      <header className="flex items-center gap-4 mb-8">
        <Link href="/chat" className="btn btn-outline" style={{ padding: "0.5rem" }}><ArrowLeft size={20} /></Link>
        <h1 style={{ fontSize: "2rem", fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.5rem" }} className="text-gradient">
          <Headphones size={28} /> Audiobooks Library
        </h1>
      </header>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {audiobooksData.map((book, idx) => {
          const isUnlocked = unlockedBooks.includes(book.id);
          const isPlaying = playingId === book.id;

          return (
            <m.div 
              key={book.id}
              className="glass-panel"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}
            >
              <div style={{ height: "200px", backgroundImage: `url(${book.cover})`, backgroundSize: "cover", backgroundPosition: "center", position: "relative" }}>
                {!isUnlocked && (
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Lock size={40} color="white" opacity={0.8} />
                  </div>
                )}
              </div>
              
              <div style={{ padding: "1.5rem", flex: 1, display: "flex", flexDirection: "column" }}>
                <h3 style={{ fontSize: "1.2rem", fontWeight: "bold", marginBottom: "0.5rem" }}>{book.title}</h3>
                <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "1.5rem", flex: 1 }}>{book.description}</p>
                
                {isUnlocked ? (
                  <div>
                    {isPlaying ? (
                      <audio controls autoPlay src={book.audioUrl} style={{ width: "100%" }} onEnded={() => setPlayingId(null)} />
                    ) : (
                      <button className="btn btn-primary w-full justify-center" onClick={() => setPlayingId(book.id)}>
                        <PlayCircle size={20} /> Listen Now
                      </button>
                    )}
                  </div>
                ) : (
                  <button 
                    className="btn btn-outline w-full justify-center" 
                    onClick={() => handlePurchase(book.id, book.price)}
                    disabled={loadingId !== null}
                    style={{ borderColor: "gold", color: "gold" }}
                  >
                    <Lock size={16} /> Unlock for ₹{book.price}
                  </button>
                )}
              </div>
            </m.div>
          );
        })}
      </div>
    </div>
  );
}
