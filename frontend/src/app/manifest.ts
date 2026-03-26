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
        src: '/api/manifest-icon?size=192&v=3',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/api/manifest-icon?size=512&v=3',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
