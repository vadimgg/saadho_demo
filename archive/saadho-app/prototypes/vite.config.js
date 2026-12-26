import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Photos live in ../assests and are served from the site root,
// so `/my-photo.jpg` works as soon as the file is dropped in that folder.
export default defineConfig({
  plugins: [react()],
  publicDir: '../assests',
  server: { port: 5180 },
});
