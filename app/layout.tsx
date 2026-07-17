import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Sweep J — Electronic / Selector',
  description: 'Official site of Sweep J. Music, tour dates, and booking.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-obsidian text-ice antialiased font-sans">{children}</body>
    </html>
  );
}
