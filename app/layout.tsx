import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navigation from "@/components/Navigation";
import { StateFilterProvider } from "@/contexts/StateFilterContext";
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
  title: "Monitoramento Ambiental - INPE",
  description: "Acompanhe alertas de desmatamento, queimadas e dados climáticos da INPE",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-50">
        <StateFilterProvider>
          <Navigation />
          <main className="flex-1 w-full px-3 xs:px-4 md:px-6 py-4 xs:py-6 md:py-8">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </StateFilterProvider>
        <footer className="bg-gray-800 text-white py-4 xs:py-6 md:py-8 mt-6 xs:mt-8 md:mt-12">
          <div className="max-w-7xl mx-auto px-3 xs:px-4 md:px-6 text-center">
            <p className="text-xs xs:text-sm">© 2024 Monitoramento Ambiental - Dados da INPE</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
