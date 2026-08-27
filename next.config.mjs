/** @type {import('next').NextConfig} */
const nextConfig = {
  // GitHub Pages serves files, not a Node server. `export` writes the whole
  // site to out/ as plain HTML. Everything dynamic here happens in the browser
  // against Firebase, so nothing is lost.
  output: 'export',

  // Emits out/reserve/index.html rather than out/reserve.html, which is the
  // form static hosts resolve unambiguously.
  trailingSlash: true,

  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    // There is no server to optimise on demand, so ship the files as they are.
    unoptimized: true,
  },
}

export default nextConfig
