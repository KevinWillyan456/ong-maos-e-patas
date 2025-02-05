import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  devIndicators: {
    appIsrStatus: false
  },
  images: {
    remotePatterns: [
      {
        hostname: 'i.ibb.co'
      }
    ]
  }
}

export default nextConfig
