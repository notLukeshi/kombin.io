import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/components/providers";
import { GlobalBackground } from "@/components/style/GlobalBackground";
import { AuthProvider } from "@/components/auth-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Konbin.io Inventory",
  description: "Japanese convenience store back-office inventory management.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <Providers>
          <AuthProvider>
            <Toaster />
            <div className="h-full relative">
              <GlobalBackground />
              {children}
            </div>
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}
