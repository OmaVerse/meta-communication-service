import AuthProvider from "@/provider/session-provider";
import type { Metadata } from "next";
import { Toaster } from "sonner";
import {
  alumniSans,
  caveat,
  darkerGrotesque,
  hind,
  montserrat,
  roboto,
  rozhaOne,
} from "./font";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s - ScrapUncle",
    default: "ScrapUncle",
  },
  description: "A Communication Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`antialiased dark ${alumniSans.className} ${montserrat.className} ${hind.className} ${caveat.className} ${rozhaOne.className} ${darkerGrotesque.className} ${roboto.className}`}
      >
        <AuthProvider>{children}</AuthProvider>
        <Toaster
          richColors
          toastOptions={{
            classNames: {
              toast: "h-10",
            },
          }}
        />
      </body>
    </html>
  );
}
