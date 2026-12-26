/*
    vite.config.ts

    Vite bundler configuration for LANZAR Mothership.

    Responsibilities

    - React Fast Refresh and JSX transformation
    - Clean chunk splitting for Three.js / R3F vendor code
*/

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// =====================================
// Build Configuration
// =====================================

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'legacy-dir-index-rewrite',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === '/about' || req.url === '/about/') {
            req.url = '/about/index.html';
          }
          next();
        });
      }
    }
  ],
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei'],
          gsap: ['gsap']
        }
      }
    }
  }
});
