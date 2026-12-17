import http from 'node:http';
import { router } from './modules/router.js';

const server = http.createServer(router);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});