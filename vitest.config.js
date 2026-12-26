import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['checks/**/*.test.js', 'src/**/*.test.js'] },
  resolve: {
    // Astro's collections, read from the files themselves
    alias: { 'astro:content': fileURLToPath(new URL('./checks/content/collections.js', import.meta.url)) },
  },
});
