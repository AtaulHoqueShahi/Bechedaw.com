
import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import { Toaster } from "sonner";

import "./globals.css";

import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AssistantChat from "@/components/AssistantChat";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com — Community Buy & Sell Marketplace",
    template: "%s | Bechedaw.com",
  },

  description:
    "Buy and sell pre-loved electronics, furniture, vehicles and more in Bangladesh. Verified sellers, moderated listings and secure SSLCOMMERZ payment processing.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${inter.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-[#f5f6f3] font-sans text-slate-900 antialiased">
        <AuthProvider>
          <Navbar />

          <main className="flex-1">
            {children}
          </main>

          <Footer />

          <AssistantChat />

          <Toaster
            richColors
            position="top-right"
            toastOptions={{
              duration: 3500,
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
