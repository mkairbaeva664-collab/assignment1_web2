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
        'Content-Type': 'application/json'
    });

    res.end(JSON.stringify(data));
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

    if (!data.name || typeof data.name !== 'string') {
        return 'Name is required and must be a string';
    }

    if (!data.country || typeof data.country !== 'string') {
        return 'Country is required and must be a string';
    }

    if (!data.category || typeof data.category !== 'string') {
        return 'Category is required and must be a string';
    }

    if (typeof data.price !== 'number' || data.price <= 0) {
        return 'Price must be a positive number';
    }

    if (
        typeof data.rating !== 'number' ||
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
    const url = new URL(req.url, 'http://localhost');
    const pathname = url.pathname;

    await logRequest(req);

    try {
        if (req.method === 'GET' && pathname === '/') {
            const html = await readFile(
                path.join(PUBLIC_DIR, 'index.html'),
                'utf-8'
            );

            res.writeHead(200, {
                'Content-Type': 'text/html; charset=utf-8'
            });

            res.end(html);
            return;
        }

        if (req.method === 'GET' && pathname === '/style.css') {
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

        if (req.method === 'GET' && pathname === '/app.js') {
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

        if (req.method === 'GET' && pathname === '/api/destinations') {
            let destinations = await getAll();

            const category = url.searchParams.get('category');

            if (category) {
                destinations = destinations.filter(
                    destination => destination.category === category
                );
            }

            sendJson(res, 200, destinations);
            return;
        }

        if (
            req.method === 'GET' &&
            pathname.startsWith('/api/destinations/')
        ) {
            const id = pathname.split('/')[3];

            if (!id) {
                sendJson(res, 400, {
                    error: 'Destination ID is required'
                });
                return;
            }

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

        if (req.method === 'POST' && pathname === '/api/destinations') {
            let data;

            try {
                data = await readBody(req);
            } catch (error) {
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

            const newDestination = await create(data);

            sendJson(res, 201, newDestination);
            return;
        }

        sendJson(res, 404, {
            error: 'Not Found'
        });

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
