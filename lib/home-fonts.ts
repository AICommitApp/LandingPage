import { Archivo, Inter, JetBrains_Mono } from 'next/font/google';

// Fonts for the home page only. next/font downloads them at build time and
// serves them from our own origin, so visitors never contact Google.
// Archivo keeps its width axis: headings are set expanded via `font-stretch`.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-archivo',
});

// Inter and JetBrains Mono only set the IDE demo and code, so they don't
// compete with the headline for the first request slots.
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
  preload: false,
});

export const homeFontVariables = `${archivo.variable} ${inter.variable} ${jetbrainsMono.variable}`;
