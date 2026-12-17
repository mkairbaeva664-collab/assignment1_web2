import { appendFile, mkdir } from 'node:fs/promises';

const LOG_DIR = new URL('../logs/', import.meta.url);
const LOG_FILE = new URL('../logs/requests.log', import.meta.url);

export function logRequest(req, res) {
    const startTime = Date.now();

    res.on('finish', async () => {
        const timestamp = new Date().toISOString();
        const duration = Date.now() - startTime;

        const message = `${timestamp} | ${req.method} | ${req.url} | ${res.statusCode} | ${duration} ms\n`;

        console.log(message.trim());

        try {
            await mkdir(LOG_DIR, { recursive: true });
            await appendFile(LOG_FILE, message, 'utf-8');
        } catch (error) {
            console.error('Failed to write request log:', error.message);
        }
    });
}
