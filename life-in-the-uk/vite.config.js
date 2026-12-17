import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the same build run from a GitHub Pages subpath and inside the Android app.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { environment: 'node' },
});
