import type { Metadata, Viewport } from "next";
import { Archivo, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { CoachProvider } from "@/components/ui/CoachMode";
import { ToastProvider } from "@/components/ui/Toast";

const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Eden1 Coaching Hub", template: "%s | Eden1 Coaching" },
  description: "Strategies, compos, match notes, anti-strats and VOD reviews for the team, by Eden1.",
};

export const viewport: Viewport = { themeColor: "#15171A", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <ToastProvider>
          <CoachProvider>
            <Navbar />
            {children}
          </CoachProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
