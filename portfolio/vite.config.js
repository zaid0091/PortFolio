import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all envs regardless of the VITE_ prefix.
  const env = loadEnv(mode, process.cwd(), '');
  Object.assign(process.env, env);

  return {
    plugins: [
      tailwindcss(),
      react(),
      {
        name: 'api-server-middleware',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url && (req.url === '/api/chat' || req.url.startsWith('/api/chat?'))) {
              try {
                let bodyText = '';
                req.on('data', (chunk) => {
                  bodyText += chunk;
                });

                req.on('end', async () => {
                  try {
                    req.body = bodyText ? JSON.parse(bodyText) : {};
                  } catch (err) {
                    req.body = {};
                  }

                  try {
                    const module = await server.ssrLoadModule('./api/chat.js');
                    const handler = module.default;

                    // Decorate response object with Vercel helpers status() and json()
                    res.status = (statusCode) => {
                      res.statusCode = statusCode;
                      return res;
                    };
                    res.json = (data) => {
                      res.setHeader('Content-Type', 'application/json');
                      res.end(JSON.stringify(data));
                      return res;
                    };

                    await handler(req, res);
                  } catch (handlerErr) {
                    console.error('Error executing local API handler:', handlerErr);
                    res.statusCode = 500;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ error: 'Local API server error: ' + (handlerErr.message || handlerErr) }));
                  }
                });
              } catch (err) {
                console.error('Error parsing request body in local API server:', err);
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Malformed request body' }));
              }
              return;
            }
            next();
          });
        }
      }
    ],
    server: {
      port: 3000,
      strictPort: true,
    },
  };
})


