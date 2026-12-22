import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/kien-thuc',
        destination: '/blogs',
        permanent: true,
      },
      {
        source: '/kien-thuc/:slug',
        destination: '/blogs/:slug',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
