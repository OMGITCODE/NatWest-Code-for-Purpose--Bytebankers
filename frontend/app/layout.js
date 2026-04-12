import './globals.css'

export const metadata = {
  title: 'ByteBanker — Talk to Data',
  description: 'NatWest Hackathon 2026',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
