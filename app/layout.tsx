import type { Metadata } from "next";
import { Outfit, Noto_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";


import HeaderWrapper from "@/components/layout/header-wrapper";
import { ClerkProvider } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import Footer from "@/components/layout/footer";
const playfairDisplayHeading = Playfair_Display({subsets:['latin'],variable:'--font-heading'});

const notoSans = Noto_Sans({subsets:['latin'],variable:'--font-sans'});

const outfitFont = Outfit({
  subsets: ["latin"],
  weight: ["100","200","300","400","500","600","700","800","900"],
});

export const metadata: Metadata = {
  title: "Connectra",
  description: "Connect with your friends and peers",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={cn("h-full", "antialiased", outfitFont.className, "font-sans", notoSans.variable, playfairDisplayHeading.variable)}
      >
        <body className="min-h-full flex flex-col">
          <HeaderWrapper />
          <main className="flex-1">
            {children}
            <Footer />
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}