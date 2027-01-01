import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backend = process.env.SPRING_BOOT_URL || 'http://127.0.0.1:8080';
const proxy = {
  '/tictactoe-springboot/api/v1': {
    target: backend,
    rewrite: (path) => path.replace(/^\/tictactoe-springboot\/api\/v1/, '/v1'),
  },
  '/ws': { target: backend, ws: true },
};

export default defineConfig({
  plugins: [react()],
  server: { host: 'localhost', port: 5500, strictPort: true, proxy },
  preview: { host: 'localhost', port: 5500, strictPort: true, proxy },
});
