import type { MetadataRoute } from 'next';
import { SITE_META } from '@/lib/i18n';
import { THEME_COLOR } from '@/lib/brand';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_META.en.title,
    short_name: 'PetaByteMind',
    description: SITE_META.en.description,
    start_url: '/',
    display: 'browser',
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
