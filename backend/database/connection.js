
import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

let db;
let connectionPromise;

export async function connectDB() {
    if (db) {
        return db;
    }

    if (!connectionPromise) {
        connectionPromise = (async () => {
            await client.connect();

            const database = client.db(process.env.DB_NAME);

            await database.command({ ping: 1 });

            db = database;

            console.log("MongoDB connected successfully!");

            return db;
        })().catch(error => {
            connectionPromise = undefined;

            console.error("MongoDB connection failed:", error.message);

            throw error;
        });
    }

    return connectionPromise;
}

export function getDB() {
    if (!db) {
        throw new Error("Database is not connected");
    }

    return db;
}

export async function closeDB() {
    await client.close();

    db = undefined;
    connectionPromise = undefined;

    console.log("MongoDB connection closed.");
}
