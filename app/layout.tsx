import Navigation from "@/components/Navigation";
import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const kalam = localFont({
  variable: "--font-pencil",
  display: "swap",
  src: [
    {
      path: "../public/fonts/kalam/Kalam-Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../public/fonts/kalam/Kalam-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/kalam/Kalam-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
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
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${kalam.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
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
