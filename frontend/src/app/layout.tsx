import type { Metadata } from "next";
import "./globals.css";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
}

export const metadata: Metadata = {
  title: "NeuroGuardian AI",
  description: "Your privacy-first wellness companion",
  manifest: "/manifest.json",
  themeColor: "#2A6E6E",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NeuroGuardian",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
