import { existsSync } from 'node:fs';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

// Add the PDF at this path and rebuild: the CV tab then offers a download. Until then it offers a request button.
const CV_PATH = '/cv/mohammed-falah-cv.pdf';
const cvUrl = existsSync(new URL(`./public${CV_PATH}`, import.meta.url)) ? CV_PATH : '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: { NEXT_PUBLIC_CV_URL: cvUrl },
  async redirects() {
    return [
      // Arabic-first browsers land on /ar; everyone else on /en. Non-permanent so the choice stays negotiable.
      {
        source: '/',
        has: [{ type: 'header', key: 'accept-language', value: '^ar.*' }],
        destination: '/ar',
        permanent: false,
      },
      { source: '/', destination: '/en', permanent: false },
      // Short addresses that follow the browser's language, like the homepage.
      ...['/m11f20', '/info'].flatMap((path) => [
        {
          source: path,
          has: [{ type: 'header', key: 'accept-language', value: '^ar.*' }],
          destination: `/ar${path}`,
          permanent: false,
        },
        { source: path, destination: `/en${path}`, permanent: false },
      ]),
      { source: '/:lang(en|ar)/links', destination: '/:lang/m11f20', permanent: true },
      // The engineer dossier used to live at /ide.
      { source: '/ide', destination: '/en/about', permanent: true },
      { source: '/:lang(en|ar)/ide', destination: '/:lang/about', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;

// Exposes D1/KV/rate-limit bindings to `next dev` through Miniflare.
initOpenNextCloudflareForDev();
