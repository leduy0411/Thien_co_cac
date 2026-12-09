import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Thiên Cơ Các',
    short_name: 'Thiên Cơ Các',
    description: 'Tử Vi, Bát Tự, Gieo Quẻ Kinh Dịch',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'vi',
    background_color: '#0A0F1A',
    theme_color: '#0A0F1A',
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
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
