import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from "@/components/Navbar";
import { AppSidebar } from "@/components/Sidebar";
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VedaAI",
  description: "VedaAI",
  icons: {
    icon: "/veda.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={inter.variable}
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

          <main className="min-h-screen w-full p-3 shadow-[inset_0_0_32px_rgba(28,20,16,0.06)]">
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