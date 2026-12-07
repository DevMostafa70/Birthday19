import { readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const localAssets = Object.fromEntries(
  ['images', 'audio'].map((folder) => {
    try {
      const entries = readdirSync(
        new URL(`./public/assets/${folder}/`, import.meta.url),
        { withFileTypes: true }
      );

      return [
        folder,
        entries
          .filter((entry) => entry.isFile())
          .map((entry) => entry.name)
      ];
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      return [folder, []];
    }
  })
);

export default defineConfig({
base: '/Birthday19/',
  plugins: [tailwindcss()],

  define: {
    __LOCAL_ASSETS__: JSON.stringify(localAssets),
  },

  server: {
    host: '127.0.0.1',
    port: 3000,
    strictPort: true,
  },
});