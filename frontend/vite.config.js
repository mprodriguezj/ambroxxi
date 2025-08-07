import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo_2.png'],
      manifest: {
        name: 'Ambroxxi',
        short_name: 'Ambroxxi',
        description: 'AI-powered meal planning and wellness assistant',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'logo_1.png',
            sizes: '500x500',
            type: 'image/png',
          }
        ],
      },
    }),
  ],
});
