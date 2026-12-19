import { Fraunces, Instrument_Sans } from 'next/font/google';

// Self-hosted at build time by next/font: no runtime requests to Google.
export const displayFont = Fraunces({
  subsets: ['latin'],
  axes: ['opsz', 'SOFT'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
  fallback: ['Iowan Old Style', 'Palatino Linotype', 'Georgia', 'serif'],
});

export const uiFont = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
  fallback: ['system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
});
