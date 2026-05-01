import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "mili | Dating & AI Companionship",
  description: "Find your perfect match. Swipe, chat, and build meaningful connections with people or customize your perfect mili-ai.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
