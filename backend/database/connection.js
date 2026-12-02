import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

const client = new MongoClient(uri);

let db;

export async function connectDB() {
    try {
        await client.connect();

        db = client.db(process.env.DB_NAME);

        await db.command({ ping: 1 });

        console.log("MongoDB connected successfully!");

        return db;
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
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
    console.log("MongoDB connection closed.");
}