import { connectDB, closeDB } from "./connection.js";

async function seedCollection(db, collectionName) {

    const collection = db.collection(collectionName);

    const count = await collection.countDocuments();

    if (count > 0) {
        console.log(`${collectionName} already exist. Skipped.`);
        return;
    }

    const response = await fetch(
        `https://dummyjson.com/${collectionName}?limit=0`
    );

    if (!response.ok) {
        throw new Error(`Failed to fetch ${collectionName}`);
    }

    const data = await response.json();

    let documents = data[collectionName];

    if (collectionName === "users") {
        documents = documents.map(user => ({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            age: user.age,
            gender: user.gender,
            email: user.email,
            image: user.image
        }));
    }

    const result = await collection.insertMany(documents);

    console.log(
        `${result.insertedCount} ${collectionName} inserted successfully!`
    );
}

async function seedDatabase() {
    try {
        const db = await connectDB();

        const collections = [
            "products",
            "posts",
            "users",
            "recipes"
        ];

        for (const name of collections) {
            await seedCollection(db, name);
        }

        console.log("Database seeding completed!");

    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        await closeDB();
    }
}

seedDatabase();