import type { Metadata } from "next";
import "./globals.css";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Cofano",
  description: "DeFi risk intelligence for on-chain investors.",
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased font-sans">
      <body className="min-h-full flex flex-col bg-[#0f0f0f]">
        <AppShell modal={modal}>{children}</AppShell>
      </body>
    </html>
  );
}
