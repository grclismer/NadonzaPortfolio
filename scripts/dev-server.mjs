import http from 'node:http';
import { createServer, loadEnv } from 'vite';
import contactHandler from '../api/contact.js';

for (const [key, value] of Object.entries(loadEnv('development', process.cwd(), ''))) {
    if (process.env[key] === undefined) {
        process.env[key] = value;
    }
}

let vite;
const server = http.createServer((req, res) => {
    const requestPath = new URL(req.url || '/', 'http://localhost').pathname;
    if (requestPath === '/api/contact') {
        contactHandler(req, res).catch(error => {
            console.error('Unhandled local contact API error.', { name: error.name });
            if (res.headersSent) {
                res.destroy();
                return;
            }
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ success: false, message: 'The contact service encountered an error.' }));
        });
        return;
    }

    vite.middlewares(req, res, error => {
        if (error) {
            console.error('Local frontend request failed.', { name: error.name });
            if (!res.headersSent) {
                res.statusCode = 500;
                res.end('The development server encountered an error.');
            }
            return;
        }
        if (!res.writableEnded) {
            res.statusCode = 404;
            res.end('Not Found');
        }
    });
});

try {
    vite = await createServer({
        appType: 'spa',
        server: {
            middlewareMode: true,
            hmr: { server }
        }
    });

    const port = Number.parseInt(process.env.PORT || '', 10) || 5173;
    await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, '127.0.0.1', resolve);
    });
    console.log(`Local portfolio server ready at http://127.0.0.1:${port}/`);
} catch (error) {
    console.error('Could not start the local portfolio server.', error);
    await vite?.close();
    process.exitCode = 1;
}

server.once('close', () => {
    void vite.close();
});
