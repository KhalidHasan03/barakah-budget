import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RuntimeConfigScript } from '../config/runtime-config-script';
import './globals.css';

export const metadata: Metadata = {
  title: 'Barakah Budget',
  description: 'Mindful budgeting guided by Islamic values.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <RuntimeConfigScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
