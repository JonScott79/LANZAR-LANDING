/*
    vite.config.ts

    Vite bundler configuration for LANZAR Mothership.

    Responsibilities

    - React Fast Refresh and JSX transformation
    - Clean chunk splitting for Three.js / R3F / GSAP vendor code
*/

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// =====================================
// Build Configuration
// =====================================

export default defineConfig({
  plugins: [react()],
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
