import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "My Vision 2027 — Growth Command & AI Vision Studio",
  description:
    "A modern dark-mode personal growth analytics platform combining goal tracking, habits, journaling, statistical insights, and AI vision-board creation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-navy-900 font-sans text-ink-primary antialiased">
        {children}
      </body>
    </html>
  );
}
