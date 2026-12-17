import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const DATA_FILE = new URL('../data/destinations.json', import.meta.url);

async function readData() {
    try {
        const data = await readFile(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === "ENOENT") {
            await writeFile(DATA_FILE, '[]');
            return [];
        }

        throw error;
    }
}

async function saveData(data) {
    await writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function getAll() {
    return await readData();
}

export async function getById(id) {
    const destinations = await readData();

    return destinations.find(destinations => destinations.id === id);
}

export async function create(data) {
    const destinations = await readData();

    const newDestination = {
        ...data,
        id: randomUUID()
    };

    destinations.push(newDestination);

    await saveData(destinations);

    return newDestination;
}