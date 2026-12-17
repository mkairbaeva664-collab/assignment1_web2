
import { appendFile } from 'node:fs/promises';

const LOG_FILE = new URL('../logs/server.log', import.meta.url);

export async function logRequest(req) {
    const timestamp = new Date().toISOString();

    const message = `${timestamp} | ${req.method} | ${req.url}\n`;

    try {
        await appendFile(LOG_FILE, message);
    } catch (error) {
        console.error('Failed to write log:', error.message);
    }
}
