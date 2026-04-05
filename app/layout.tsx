import React from "react"
import type { Metadata } from 'next'
import { Oswald, Inter } from 'next/font/google'

import './globals.css'

const _oswald = Oswald({ subsets: ['latin'], variable: '--font-oswald' })
const _inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Green Friday Jeraniushow Spotonlinestates',
  description: 'Jermaine Raines - Professional Baseball Player | Mega Super Baseball Free Boosters Team | $4.3M/Year Outfield Catcher',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
