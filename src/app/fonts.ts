import { Handjet, IBM_Plex_Sans_Arabic, JetBrains_Mono, Press_Start_2P, Silkscreen } from 'next/font/google';

const pressStart = Press_Start_2P({ weight: '400', subsets: ['latin'], variable: '--font-press-start' });
const silkscreen = Silkscreen({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-silkscreen',
});
// Arabic pixel face: headings, buttons, navigation and short labels.
const handjet = Handjet({
  weight: ['600', '700', '800'],
  subsets: ['arabic', 'latin'],
  variable: '--font-handjet',
  display: 'swap',
  preload: true,
});
const plexArabic = IBM_Plex_Sans_Arabic({
  weight: ['400', '500', '700'],
  subsets: ['arabic', 'latin'],
  variable: '--font-plex-arabic',
});
// Only the IDE sets code, so the homepage does not preload it.
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', preload: false });

export const fontVariables = [pressStart, silkscreen, handjet, plexArabic, jetbrains].map((f) => f.variable).join(' ');
