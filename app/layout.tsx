import Navigation from "@/components/Navigation";
import type { Metadata } from "next";
import { Fira_Code, Fira_Sans } from "next/font/google";
import "./globals.css";

const firaSans = Fira_Sans({
  variable: "--font-fira-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
      className={`${firaSans.variable} ${firaCode.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50">
        <Navigation />
        <main className="flex-1">
          {children}
        </main>
        {/* <div className="w-full flex justify-center items-center py-8">
          <img
            src="/images/logo.png"
            alt="Logo Yiri Science bas de page"
            width={110}
            height={44}
            className="object-contain"
            style={{ maxHeight: 44 }}
          />
        </div> */}

      </body>
    </html>
  );
}
