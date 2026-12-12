import { Poppins, Playfair_Display } from 'next/font/google';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-playfair',
});

export const metadata = {
  title: "Raka's Kitchen | Artisan Dining & Smart QR Ordering",
  description: 'Warm Artisan Dining Experience — Scan, Order, Track & Pay Seamlessly',
  icons: {
    icon: '/logo.jpg',
    shortcut: '/logo.jpg',
    apple: '/logo.jpg',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} ${playfair.variable}`}>
      <body className="font-sans bg-[#E6E2D7] text-[#3F1D0E] antialiased overflow-x-hidden selection:bg-[#A2663C] selection:text-[#E6E2D7]">
        {children}
      </body>
    </html>
  );
}