import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Markify — Senior Marketing Talent',
  description: 'Connect senior marketing professionals with the brands that need them.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#080810] text-white antialiased">
        {children}
      </body>
    </html>
  )
}
