"use client";

import { motion as m } from "framer-motion";
import { Coins, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function PricingPage() {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handlePurchase = async (tier: string, amount: number, coins: number) => {
    setLoadingId(tier);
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

        // Check if we are simulating (no keys)
        if (orderData.id.startsWith("order_simulated_") && !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
           const currentCoins = parseInt(localStorage.getItem("mili_coins") || "100");
           localStorage.setItem("mili_coins", (currentCoins + coins).toString());
           alert(`(Simulated) Payment Successful! Added ${coins} Credits to your wallet.`);
           router.push("/chat");
           return;
        }

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: orderData.amount,
          currency: "INR",
          name: "mili",
          description: `Purchase ${coins} Credits (${tier} Plan)`,
          order_id: orderData.id,
          handler: function (response: any) {
            // Payment success handler
            const currentCoins = parseInt(localStorage.getItem("mili_coins") || "100");
            localStorage.setItem("mili_coins", (currentCoins + coins).toString());
            router.push(`/success?session_id=${response.razorpay_payment_id}&coins=${coins}`);
          },
          prefill: {
            name: "User Profile",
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
    <div className="container" style={{ paddingTop: "4rem", paddingBottom: "4rem", minHeight: "100vh" }}>
      <div className="text-center mb-12">
        <h1 style={{ fontSize: "3rem", marginBottom: "1rem" }}>Power Up Your <span className="text-gradient">Conversations</span></h1>
        <p style={{ color: "var(--text-muted)", fontSize: "1.2rem" }}>Purchase credits in Indian Rupees (INR) to continue chatting, sending voice notes, and images.</p>
        <p style={{ color: "var(--primary)", marginTop: "0.5rem" }}>Cost: 5 Credits per interaction.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mt-8">
        {/* Tier 1 */}
        <m.div 
          className="glass-panel text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ position: "relative" }}
        >
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}>
            <Coins size={40} color="#cd7f32" />
          </div>
          <h3 style={{ fontSize: "1.5rem" }}>Starter</h3>
          <div style={{ fontSize: "2.5rem", fontWeight: "bold", margin: "1rem 0" }}>₹99</div>
          <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>100 Credits</p>
          
          <button 
            className="btn btn-outline w-full justify-center"
            onClick={() => handlePurchase('Starter', 99, 100)}
            disabled={loadingId !== null}
          >
            {loadingId === 'Starter' ? "Processing..." : "Buy Now"}
          </button>
        </m.div>

        {/* Tier 2 */}
        <m.div 
          className="glass-panel text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ position: "relative", borderColor: "var(--primary)", transform: "scale(1.05)" }}
        >
          <div style={{ position: "absolute", top: "-12px", left: "50%", transform: "translateX(-50%)", background: "var(--gradient-main)", padding: "4px 12px", borderRadius: "12px", fontSize: "0.8rem", fontWeight: "bold" }}>
            MOST POPULAR
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}>
            <Sparkles size={40} color="silver" />
          </div>
          <h3 style={{ fontSize: "1.5rem" }}>Pro</h3>
          <div style={{ fontSize: "2.5rem", fontWeight: "bold", margin: "1rem 0" }}>₹249</div>
          <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>300 Credits + Priority</p>
          
          <button 
            className="btn btn-primary w-full justify-center animate-glow"
            onClick={() => handlePurchase('Pro', 249, 300)}
            disabled={loadingId !== null}
          >
            {loadingId === 'Pro' ? "Processing..." : "Buy Now"}
          </button>
        </m.div>

        {/* Tier 3 */}
        <m.div 
          className="glass-panel text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}>
            <Coins size={40} color="gold" />
          </div>
          <h3 style={{ fontSize: "1.5rem" }}>Ultimate</h3>
          <div style={{ fontSize: "2.5rem", fontWeight: "bold", margin: "1rem 0" }}>₹499</div>
          <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>800 Credits + VIP</p>
          
          <button 
            className="btn btn-outline w-full justify-center"
            onClick={() => handlePurchase('Ultimate', 499, 800)}
            disabled={loadingId !== null}
          >
            {loadingId === 'Ultimate' ? "Processing..." : "Buy Now"}
          </button>
        </m.div>
      </div>

      <div className="text-center mt-8">
        <Link href="/chat" className="btn btn-outline" style={{ marginTop: "2rem" }}>Back to Chat</Link>
      </div>
    </div>
  );
}
