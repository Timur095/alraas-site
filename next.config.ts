import type { NextConfig } from 'next'
// Static export: the build is plain files, so the site runs on the current hosting next to the existing send.php
const config: NextConfig = { output: 'export', trailingSlash: true, images: { unoptimized: true }, reactStrictMode: true, poweredByHeader: false, experimental: { globalNotFound: true } }
export default config
