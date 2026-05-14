import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/shared/Providers";
import { AIAdvisorWidget } from "@/components/shared/AIAdvisorWidget";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "CareerAI â€” Your AI-Powered Career Platform",
  description: "Find your next role guided by AI. Job matching, career reels, and a personal career advisor â€” all in one platform.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors">
        <Providers>{children}</Providers>
        <AIAdvisorWidget />
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
