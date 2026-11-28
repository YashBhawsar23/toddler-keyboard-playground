import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Little Keys — Toddler Keyboard Playground',
    short_name: 'Little Keys',
    description:
      'A colorful, safe, interactive digital toy playground for toddlers aged 1–2 years.',
    start_url: '/',
    display: 'fullscreen',
    orientation: 'landscape',
    background_color: '#FFF8EB',
    theme_color: '#FFE9C9',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
