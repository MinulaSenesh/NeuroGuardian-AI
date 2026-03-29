import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CapacitorHardwareBackButton } from "@/components/CapacitorHardwareBackButton";
import { ThemeProvider } from "@/components/ThemeProvider";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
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
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <CapacitorHardwareBackButton />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
