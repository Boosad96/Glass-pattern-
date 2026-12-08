import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://glasspattern.pages.dev',
  trailingSlash: 'always',
  integrations: [react()],
  output: 'static',
  outDir: process.env.BUILD_OUT_DIR || './dist',
  vite: { build: { chunkSizeWarningLimit: 650 } },
  server: { host: '0.0.0.0', port: 3000 },
});
