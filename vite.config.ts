import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Lightweight local-dev middleware for /studio/ (Path B).
 * Writes validated JSON directly back to src/data/home.json and src/data/tour.json
 * when running on localhost, keeping Vite HMR instant and zero-backend.
 */
function studioLocalSavePlugin(): Plugin {
  const allowedTargets: Record<string, string> = {
    home: path.resolve(__dirname, 'src/data/home.json'),
    tour: path.resolve(__dirname, 'src/data/tour.json'),
  };

  return {
    name: 'common-unity-studio-local-save',
    configureServer(server) {
      server.middlewares.use('/api/studio/save', (req, res) => {
        if (req.method === 'GET') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, mode: 'local-dev' }));
          return;
        }

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, message: 'Use POST to save data.' }));
          return;
        }

        let body = '';
        req.on('data', (chunk) => {
          body += chunk.toString();
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body) as { target?: string; data?: unknown };
            const targetPath = parsed.target ? allowedTargets[parsed.target] : undefined;
            if (!targetPath || !parsed.data || typeof parsed.data !== 'object') {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: false, message: 'Provide target ("home" or "tour") and valid JSON data.' }));
              return;
            }

            fs.writeFileSync(targetPath, `${JSON.stringify(parsed.data, null, 2)}\n`, 'utf8');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, target: parsed.target, savedAt: new Date().toISOString() }));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: false,
                message: err instanceof Error ? err.message : 'Unable to save JSON file.',
              }),
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), studioLocalSavePlugin()],
  server: {
    port: 5173,
    strictPort: false,
  },
});
