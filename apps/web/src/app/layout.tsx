import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RuntimeConfigScript } from '../config/runtime-config-script';
import { displayFont, uiFont } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Barakah Budget',
  description:
    'Mindful, halal-conscious budgeting: see where your money goes and how long your savings carry you.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${uiFont.variable}`}>
      <head>
        <RuntimeConfigScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
