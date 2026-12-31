import type React from "react"
import type { Metadata, Viewport } from "next"
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google"
import localFont from "next/font/local"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { AuthProvider } from "@/components/auth/AuthProvider"
import { MerchGlobal } from "@/components/merch/MerchGlobal"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

/** Used by the Studio poster templates */
const fraunces = localFont({
  src: [
    { path: "./fonts/Fraunces_700Bold.ttf", weight: "700", style: "normal" },
    { path: "./fonts/Fraunces_400Regular_Italic.ttf", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "CBU SDA PCM | Public Campus Ministries at the Copperbelt University",
  description:
    "The Copperbelt University SDA Public Campus Ministries. Worship, Bible study, fellowship and service for every student in Kitwe.",
}

export const viewport: Viewport = {
  themeColor: "#0f2d6e",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased ${jakarta.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}>
        <AuthProvider>
          <MerchGlobal>
            <Suspense fallback={null}>{children}</Suspense>
          </MerchGlobal>
          <Toaster richColors position="top-center" />
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
