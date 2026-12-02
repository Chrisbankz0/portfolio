import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Two pages: the main site and the shared project detail page.
export default defineConfig({
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        project: resolve(__dirname, 'project.html'),
      },
    },
  },
});
