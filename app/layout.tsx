import Navigation from "@/components/Navigation";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Yiri Science - Simulations Scientifiques",
  description: "Plateforme de simulations scientifiques pour les mathématiques, la physique et la chimie.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50">
        <Navigation />
        <main className="flex-1">
          {children}
        </main>
        <div className="w-full flex justify-center items-center py-8">
          <img
            src="/images/logo.png"
            alt="Logo Yiri Science bas de page"
            width={110}
            height={44}
            className="object-contain"
            style={{ maxHeight: 44 }}
          />
        </div>

      </body>
    </html>
  );
}
