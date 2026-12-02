import type { ReactNode } from "react";
import { revidoFont } from "@revido/kit/next/font";
import { NextKitProvider } from "@revido/kit/next";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={revidoFont.variable}>
      <body className="bg-background text-foreground">
        <NextKitProvider>{children}</NextKitProvider>
      </body>
    </html>
  );
}
