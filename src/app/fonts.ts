import { Changa, IBM_Plex_Sans_Arabic, JetBrains_Mono, Press_Start_2P, Silkscreen } from 'next/font/google';

const pressStart = Press_Start_2P({ weight: '400', subsets: ['latin'], variable: '--font-press-start' });
const silkscreen = Silkscreen({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-silkscreen',
});
// Bold Arabic face for headings, buttons, navigation and short labels. Any replacement must list the Arabic script in its
// joining rules (GSUB). Handjet does not, so its letters came apart in Safari while Chrome still joined them.
const changa = Changa({
  weight: ['700', '800'],
  subsets: ['arabic', 'latin'],
  variable: '--font-changa',
  display: 'swap',
  preload: true,
});
const plexArabic = IBM_Plex_Sans_Arabic({
  weight: ['400', '500', '700'],
  subsets: ['arabic', 'latin'],
  variable: '--font-plex-arabic',
});
// Only the dossier page sets code, so the homepage does not preload it.
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', preload: false });

export const fontVariables = [pressStart, silkscreen, changa, plexArabic, jetbrains].map((f) => f.variable).join(' ');
