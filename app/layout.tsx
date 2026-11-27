import type { Metadata } from 'next'
import { Lora } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const lora = Lora({ 
  subsets: ["latin"],
  variable: '--font-serif',
  style: ['normal', 'italic']
});

export const metadata: Metadata = {
  title: 'Murk Nature Resort | Your Private Mountain-Top Escape',
  description: 'A secluded private bungalow on a mountain top, about 2 hours from Colombo. Two bedrooms and a dormitory, a natural spring-water pool, a fully equipped kitchen, BBQ and campfire. LKR 25,000 for up to 8 guests.',
  generator: 'v0.app',
  icons: {
    icon: '/brand/icon-32.png',
    apple: '/brand/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${lora.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
