import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  redirects: async () => [{ source: '/links', destination: '/', permanent: false }],
};

export default nextConfig;
