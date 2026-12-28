import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VarRisse",
  description: "2D Sosyal Sohbet Dünyası",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" style={{ height: '100%' }}>
      <head>
        <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
        <meta name="theme-color" content="#0d0118" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body style={{ height: '100%' }}>{children}</body>
    </html>
  );
}
