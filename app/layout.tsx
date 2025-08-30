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
  title: {
    default: "Solana DevFaucet",
    template: "%s · Solana DevFaucet",
  },
  description:
    "Premium Solana Devnet faucet — get SOL instantly for testing. Rate-limited and developer-friendly.",
  keywords: ["Solana", "faucet", "devnet", "airdrop", "SOL", "developer"],
  authors: [
    {
      name: "Solana-Verse",
      url: "https://github.com/solana-verse",
    },
  ],
  creator: "Solana-Verse",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  openGraph: {
    title: "Solana DevFaucet",
    description:
      "Premium Solana Devnet faucet — get SOL instantly for testing. Rate-limited and developer-friendly.",
    url: "https://example.com/",
    siteName: "Solana DevFaucet",
    images: [
      {
        url: "/globe.svg",
        width: 1200,
        height: 630,
        alt: "Solana DevFaucet",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Solana DevFaucet",
    description: "Premium Solana Devnet faucet — get SOL instantly for testing.",
    images: ["/globe.svg"],
    creator: "@solana",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/globe.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
