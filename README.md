 # Travel Destination Explorer

A lightweight web server and frontend page built with vanilla **Node.js** using only built-in `node:*` modules (no Express or third-party web frameworks) to browse, filter, and add travel destinations.

## Project Structure

```text
travel-destination-explorer/
├── server.js             # Entry point: creates the HTTP server and starts listening
├── package.json          # Project metadata, ES modules ("type": "module"), and npm scripts
├── README.md             # Project documentation
├── modules/
│   ├── router.js         # Manual routing, request body parsing/validation, and error handling
│   ├── storage.js        # Asynchronous JSON file reading, writing, and lookup helpers
│   └── logger.js         # Request logging to console and logs/requests.log
├── data/
│   └── destinations.json # Travel destination dataset
├── public/
│   ├── index.html        # UI for viewing destinations, filtering, and adding entries
│   ├── style.css         # Page styling
│   └── app.js            # Client-side logic (fetch, filtering, form submission without reload)
└── logs/
    └── requests.log      # Request log file (created automatically)
```

## Setup and Run

1. Make sure **Node.js** (LTS) and **Git** are installed.
2. Start the server from the project root:

```bash
npm start
```

For development mode with automatic file watching:

```bash
npm run dev
```

By default, the server listens on `http://localhost:3000` (or the port specified in the `PORT` environment variable).

## API Endpoints

* `GET /` — serves `public/index.html` (`200`).
* `GET /style.css` — serves the stylesheet (`200`).
* `GET /app.js` — serves the client-side script (`200`).
* `GET /api/destinations` — returns a JSON array of all destinations (`200`).
* `GET /api/destinations?category=<value>` — filters destinations by category (case-insensitive, returns `200` with an empty array if nothing matches).
* `GET /api/destinations/:id` — returns a single destination object by `id` (`200`), or a JSON error (`404`) if not found.
* `POST /api/destinations` — reads the JSON request body, validates fields, generates `id` on the server (`randomUUID()`), and saves the new record to `data/destinations.json` (`201` on success, `400` on invalid JSON or validation error).

## Error Handling and Logging

* Validation errors and invalid JSON return `400` with a consistent JSON error object (`{"error": "..."}`).
* Unknown `/api/*` paths return JSON `404`; unknown non-API paths return an HTML `404` response.
* Unsupported HTTP methods on known routes return `405 Method Not Allowed` with an `Allow` header.
* Unexpected errors are caught and return `500` (`{"error": "Internal Server Error"}`) without exposing stack traces to the client.
* Once a response finishes (`finish`), each request is logged to the terminal and appended to `logs/requests.log` with timestamp, method, URL, status code, and duration in milliseconds.