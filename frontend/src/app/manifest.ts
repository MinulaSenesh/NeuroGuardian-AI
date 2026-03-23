import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NeuroGuardian AI',
    short_name: 'NeuroGuardian',
    description: 'Your privacy-first, intelligent wellness companion.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0D1117',
    theme_color: '#2A6E6E',
    icons: [
      {
        src: '/favicon.ico',
        sizes: '192x192',
        type: 'image/x-icon',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
