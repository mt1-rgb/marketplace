import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import fs from 'fs';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(),
      {
        name: 'copy-icons-svg',
        closeBundle() {
          // Only run in Node context
          if (typeof process !== 'undefined' && process.versions && process.versions.node) {
            const src = path.resolve(__dirname, 'assets/icons.svg');
            const dest = path.resolve(__dirname, '../assets/icons.svg');
            if (fs.existsSync(src)) {
              fs.copyFileSync(src, dest);
            }
          }
        }
      }
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {

      host: true,              // 🔥 important
      port: 3000,
      strictPort: true,
      hmr: {
        host: 'plugins.localhost'
      }

    },


    build: {
      outDir: path.resolve(__dirname, '../assets'),
      emptyOutDir: false,
      rollupOptions: {
        output: {
          entryFileNames: 'js/[name].js',
          chunkFileNames: 'js/[name].js',
          assetFileNames: ({ name }) => {
            if (name && name.endsWith('.css')) {
              return 'css/[name].css';
            }
            return name ? `assets/${name}` : 'assets/[name]';
          },
        },
      },
    },
  };
});
