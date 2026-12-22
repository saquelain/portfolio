import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  // Relative paths, so the build works at a domain root and in a subfolder
  // such as username.github.io/portfolio/.
  base: './',
  plugins: [react(), tailwindcss()],
  // The built page goes to the repo root, which is what GitHub Pages serves.
  // Never empty the root: the demos live there too.
  build: {target: 'es2020', outDir: '..', emptyOutDir: false, assetsDir: 'build'},
});
