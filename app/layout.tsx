import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { FrostlinkProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FROSTLINK — The Winter Emergency Response Network",
  description:
    "When winter strikes, no one gets left behind. Intelligent winter emergency coordination connecting citizens, coordinators, volunteers, and shelters with the Forgotten People Protocol.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#07111F] text-[#F5F8FC]">
        <FrostlinkProvider>
          <AppShell>{children}</AppShell>
        </FrostlinkProvider>
      </body>
    </html>
  );
}
