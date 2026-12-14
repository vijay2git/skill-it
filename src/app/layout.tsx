import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-editorial",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "SKILL-IT — Repositories in. Agent skills out.",
  description: "Transform any GitHub repository into structured, reusable skills for AI coding agents. The Repository Archive.",
  keywords: [
    "AI agent skills",
    "GitHub repository analysis",
    "agent capabilities",
    "code transformation",
    "developer tools",
  ],
  authors: [{ name: "SKILL-IT" }],
  creator: "SKILL-IT",
  publisher: "SKILL-IT",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://skill-it.dev",
    title: "SKILL-IT — Repositories in. Agent skills out.",
    description: "Transform any GitHub repository into structured, reusable skills for AI coding agents.",
    siteName: "SKILL-IT",
  },
  twitter: {
    card: "summary_large_image",
    title: "SKILL-IT — Repositories in. Agent skills out.",
    description: "Transform any GitHub repository into structured, reusable skills for AI coding agents.",
  },
  verification: {
    other: {
      "theme-color": "#11110F",
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#11110F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${ibmPlexMono.variable} h-full antialiased`}
      style={{
        fontFamily: "var(--font-sans)",
      } as React.CSSProperties}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>{children}</body>
    </html>
  );
}