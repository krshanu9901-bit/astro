import { defineConfig } from 'vite';
import { handleApiRequest } from './api.js';

export default defineConfig({
  plugins: [{
    name: 'nakshatra-api',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!request.url?.startsWith('/api/')) return next();
        void handleApiRequest(request, response).catch((error) => {
          console.error('API request failed:', error);
          if (!response.headersSent) {
            response.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
          }
          if (!response.writableEnded) response.end(JSON.stringify({ error: 'The request could not be completed.' }));
        });
      });
    },
  }],
  server: {
    host: '0.0.0.0',
  },
});
