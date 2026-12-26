import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { ReactQueryClientProvider } from "@/components/providers/query-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const pagsubay = Roboto({
  variable: "--font-pagsubay",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pagsubay",
  description:
    "Earthquake intensity reports and epicenter estimates from the PHIVOLCS historical catalog.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${pagsubay.variable} antialiased`}>
        <ReactQueryClientProvider>
          {children}
          <Toaster />
        </ReactQueryClientProvider>
      </body>
    </html>
  );
}
