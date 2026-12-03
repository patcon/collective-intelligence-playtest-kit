import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Every app reads `.env` files from the repo root, so one `.env.production` (VITE_LANDING_URL) covers them all.
  envDir: fileURLToPath(new URL('../..', import.meta.url)),
  plugins: [react({ compiler: true }), tailwindcss()],
});
