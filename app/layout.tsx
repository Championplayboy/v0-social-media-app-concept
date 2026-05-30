import React from "react"
import type { Metadata, Viewport } from 'next'
import { Oswald, Inter } from 'next/font/google'

import './globals.css'

const _oswald = Oswald({ subsets: ['latin'], variable: '--font-oswald' })
const _inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Championbandwagon - Share Your Moments',
  description: 'The simplest social media reel platform. Share photos and videos with the world. No signup, no restrictions, just pure content sharing.',
  generator: 'v0.app',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Championbandwagon',
  },
  formatDetection: {
    telephone: false,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#000000',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                function removeBadge() {
                  var selectors = [
                    '[class*="v0-badge"]',
                    '[data-v0-badge]',
                    '#v0-badge-container',
                    'nextjs-portal'
                  ];
                  selectors.forEach(function(sel) {
                    document.querySelectorAll(sel).forEach(function(el) {
                      el.style.cssText = 'display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;width:0!important;height:0!important;';
                    });
                  });
                  // Also search by text content
                  document.querySelectorAll('*').forEach(function(el) {
                    if (el.children.length === 0 && el.textContent && el.textContent.includes('Built with v0')) {
                      var parent = el.parentElement;
                      while (parent && parent !== document.body) {
                        parent.style.cssText = 'display:none!important;';
                        parent = parent.parentElement;
                      }
                    }
                  });
                }
                removeBadge();
                var observer = new MutationObserver(removeBadge);
                observer.observe(document.body, { childList: true, subtree: true });
                document.addEventListener('DOMContentLoaded', removeBadge);
                window.addEventListener('load', removeBadge);
              })();
            `,
          }}
        />
      </body>
    </html>
  )
}
