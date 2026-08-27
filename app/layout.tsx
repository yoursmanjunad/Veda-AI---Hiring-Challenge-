import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from "@/components/Navbar";
import { AppSidebar } from "@/components/Sidebar";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VedaAI",
  description: "VedaAI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen bg-[#F7F7F7] antialiased">
        <SidebarProvider
          style={
            {
              "--sidebar-width": "304px",
              "--sidebar-width-icon": "64px",
            } as React.CSSProperties
          }
        >
          <AppSidebar />

          <main className="min-h-screen w-full p-3">
            <Navbar />

            <section className="mt-3">
              {children}
            </section>
          </main>
        </SidebarProvider>
      </body>
    </html>
  );
}