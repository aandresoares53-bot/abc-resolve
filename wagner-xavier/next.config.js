/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' }
    ]
  },
  experimental: {
    // Cliente do Turso (libSQL) tem binário nativo: não empacotar no bundle.
    serverComponentsExternalPackages: ['@libsql/client', '@prisma/adapter-libsql', 'libsql'],
  },
}

module.exports = nextConfig
