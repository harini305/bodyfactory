export default {
  images: { unoptimized: true },
  devIndicators: false,
  poweredByHeader: false,
  // Photos are kept by the browser for a year. Give a photo a new file name when it changes.
  headers: async () => [{ source: '/img/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }],
};
