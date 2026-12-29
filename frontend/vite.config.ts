import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@store': path.resolve(__dirname, './src/store'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@lib': path.resolve(__dirname, './src/lib'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@assets': path.resolve(__dirname, './src/assets'),
      '@styles': path.resolve(__dirname, './src/styles'),
      '@images': path.resolve(__dirname, './src/images'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Function-based manualChunks prevents Rollup from hoisting React into vendor-charts
        // and eagerly downloading recharts (441 KB) on the public landing page.
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom)[\\/]/.test(id)) {
            return 'vendor-react'
          }
          if (/[\\/]node_modules[\\/](recharts|d3-[^\\/]+|victory-vendor)[\\/]/.test(id)) {
            return 'vendor-charts'
          }
          if (/[\\/]node_modules[\\/](lottie-react|lottie-web)[\\/]/.test(id)) {
            return 'vendor-lottie'
          }
          if (/[\\/]node_modules[\\/](framer-motion|gsap)[\\/]/.test(id)) {
            return 'vendor-motion'
          }
        },
      },
    },
  },
})
