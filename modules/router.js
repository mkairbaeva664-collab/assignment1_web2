import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getAll, getById, create } from './storage.js';
import { logRequest } from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, '../public');

function sendJson(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8'
    });

    res.end(JSON.stringify(data));
}

function sendHtml(res, statusCode, html) {
    res.writeHead(statusCode, {
        'Content-Type': 'text/html; charset=utf-8'
    });

    res.end(html);
}

async function readBody(req) {
    let body = '';

    for await (const chunk of req) {
        body += chunk;
    }

    return JSON.parse(body);
}

function validateDestination(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Request body must be a JSON object';
    }

    if (typeof data.name !== 'string' || data.name.trim() === '') {
        return 'Name is required and must be a non-empty string';
    }

    if (typeof data.country !== 'string' || data.country.trim() === '') {
        return 'Country is required and must be a non-empty string';
    }

    if (typeof data.category !== 'string' || data.category.trim() === '') {
        return 'Category is required and must be a non-empty string';
    }

    if (typeof data.price !== 'number' || !Number.isFinite(data.price) || data.price <= 0) {
        return 'Price must be a positive number';
    }

    if (
        typeof data.rating !== 'number' ||
        !Number.isFinite(data.rating) ||
        data.rating < 0 ||
        data.rating > 5
    ) {
        return 'Rating must be a number between 0 and 5';
    }

    if (typeof data.popular !== 'boolean') {
        return 'Popular must be true or false';
    }

    return null;
}

export async function router(req, res) {
    try {
        logRequest(req, res);

        const url = new URL(req.url, 'http://localhost');
        const pathname = url.pathname;

        if (pathname === '/') {
            if (req.method !== 'GET') {
                res.writeHead(405, { 
                    'Allow': 'GET', 
                    'Content-Type': 'text/html; charset=utf-8' 
                });

                res.end('<h1>405 Method Not Allowed</h1>');
                return;
            }

            const html = await readFile(
                path.join(PUBLIC_DIR, 'index.html'),
                'utf-8'
            );

            sendHtml(res, 200, html);
            return;
        }

        if (pathname === '/style.css') {
            if (req.method !== 'GET') {
                res.writeHead(405, { Allow: 'GET' });
                res.end('405 Method Not Allowed');
                return;
            }

            const css = await readFile(
                path.join(PUBLIC_DIR, 'style.css'),
                'utf-8'
            );

            res.writeHead(200, {
                'Content-Type': 'text/css; charset=utf-8'
            });

            res.end(css);
            return;
        }

        if (pathname === '/app.js') {
            if (req.method !== 'GET') {
                res.writeHead(405, {
                    'Allow': 'GET',
                    'Content-Type': 'text/html; charset=utf-8'
                });

                res.end('<h1>405 Method Not Allowed</h1>');
                return;
            }

            const js = await readFile(
                path.join(PUBLIC_DIR, 'app.js'),
                'utf-8'
            );

            res.writeHead(200, {
                'Content-Type': 'application/javascript; charset=utf-8'
            });

            res.end(js);
            return;
        }

        if (pathname === '/api/destinations') {
            if (req.method === 'GET') {
                let destinations = await getAll();

                const category = url.searchParams.get('category');

                if (category) {
                    destinations = destinations.filter(
                        destination =>
                            destination.category.toLowerCase() === category.toLowerCase()
                    );
                }

                sendJson(res, 200, destinations);
                return;
            }

            if (req.method === 'POST') {
                let data;

                try {
                    data = await readBody(req);
                } catch {
                    sendJson(res, 400, {
                        error: 'Invalid JSON'
                    });
                    return;
                }

                const validationError = validateDestination(data);

                if (validationError) {
                    sendJson(res, 400, {
                        error: validationError
                    });
                    return;
                }

                const newDestination = await create({
                    name: data.name.trim(),
                    country: data.country.trim(),
                    category: data.category.trim(),
                    price: data.price,
                    rating: data.rating,
                    popular: data.popular
                });

                sendJson(res, 201, newDestination);
                return;
            }

            res.writeHead(405, {
                Allow: 'GET, POST',
                'Content-Type': 'application/json; charset=utf-8'
            });

            res.end(JSON.stringify({
                error: 'Method Not Allowed'
            }));
            return;
        }

        const destinationMatch = pathname.match(/^\/api\/destinations\/([^/]+)$/);

        if (destinationMatch) {
            if (req.method !== 'GET') {
                res.writeHead(405, {
                    Allow: 'GET',
                    'Content-Type': 'application/json; charset=utf-8'
                });

                res.end(JSON.stringify({
                    error: 'Method Not Allowed'
                }));
                return;
            }

            const id = destinationMatch[1];
            const destination = await getById(id);

            if (!destination) {
                sendJson(res, 404, {
                    error: `Destination with id ${id} not found`
                });
                return;
            }

            sendJson(res, 200, destination);
            return;
        }

        if (pathname.startsWith('/api/')) {
            sendJson(res, 404, {
                error: 'API route not found'
            });
            return;
        }

        sendHtml(res, 404, '<h1>404 Page Not Found</h1>');

    } catch (error) {
        console.error('Server error:', error);

        if (!res.headersSent) {
            sendJson(res, 500, {
                error: 'Internal Server Error'
            });
        } else {
            res.end();
        }
    }
}
