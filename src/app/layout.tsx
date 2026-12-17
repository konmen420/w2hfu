import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: {
    default: "ResumeFolio - Turn your resume into a portfolio",
    template: "%s | ResumeFolio",
  },
  description: "Upload your PDF resume and instantly transform your experience, skills and projects into a polished portfolio website.",
  keywords: ["resume", "portfolio", "PDF", "career", "developer", "job search"],
  authors: [{ name: "ResumeFolio" }],
  creator: "ResumeFolio",
  publisher: "ResumeFolio",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://resumefolio.dev",
    siteName: "ResumeFolio",
    title: "ResumeFolio - Turn your resume into a portfolio",
    description: "Upload your PDF resume and instantly transform your experience, skills and projects into a polished portfolio website.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "ResumeFolio - Resume to Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ResumeFolio - Turn your resume into a portfolio",
    description: "Upload your PDF resume and instantly transform your experience, skills and projects into a polished portfolio website.",
    images: ["/og-image.png"],
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}