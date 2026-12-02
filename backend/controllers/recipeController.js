import { getDB } from "../database/connection.js";
import { ObjectId } from "mongodb";

// Recipe field validation
const validators = {
    name: value =>
        typeof value === "string" && value.trim().length > 0,

    ingredients: value =>
        Array.isArray(value) &&
        value.length > 0 &&
        value.every(item =>
            typeof item === "string" && item.trim()
        ),

    instructions: value =>
        Array.isArray(value) &&
        value.length > 0 &&
        value.every(item =>
            typeof item === "string" && item.trim()
        ),

    prepTimeMinutes: value =>
        Number.isSafeInteger(value) && value >= 0,

    cookTimeMinutes: value =>
        Number.isSafeInteger(value) && value >= 0,

    servings: value =>
        Number.isSafeInteger(value) && value > 0,

    difficulty: value =>
        ["Easy", "Medium", "Hard"].includes(value),

    cuisine: value =>
        typeof value === "string" && value.trim().length > 0
};


// Get all recipes with pagination
export async function getAllRecipes(req, res) {
    try {
        const limit = Number(req.query.limit ?? 30);
        const skip = Number(req.query.skip ?? 0);

        if (
            !Number.isSafeInteger(limit) ||
            !Number.isSafeInteger(skip) ||
            limit < 0 ||
            skip < 0
        ) {
            return res.status(400).json({
                message: "Invalid limit or skip value"
            });
        }

        const db = getDB();
        const collection = db.collection("recipes");

        const total = await collection.countDocuments();

        let query = collection
            .find()
            .sort({ _id: 1 })
            .skip(skip);

        if (limit > 0) {
            query = query.limit(limit);
        }

        const recipes = await query.toArray();

        res.status(200).json({
            recipes: recipes,
            total: total,
            skip: skip,
            limit: recipes.length
        });

    } catch (error) {
        console.error("Error fetching recipes:", error.message);

        res.status(500).json({
            message: "Failed to fetch recipes"
        });
    }
}


// Get single recipe
export async function getRecipeById(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid recipe ID"
            });
        }

        const db = getDB();

        const recipe = await db.collection("recipes").findOne({
            _id: new ObjectId(id)
        });

        if (!recipe) {
            return res.status(404).json({
                message: "Recipe not found"
            });
        }

        res.status(200).json(recipe);

    } catch (error) {
        console.error("Error fetching recipe:", error.message);

        res.status(500).json({
            message: "Failed to fetch recipe"
        });
    }
}


// Create a new recipe
export async function createRecipe(req, res) {
    try {
        const data = req.body || {};
        const newRecipe = {};

        for (const [field, validate] of Object.entries(validators)) {
            if (!validate(data[field])) {
                return res.status(400).json({
                    message: `Invalid or missing ${field}`
                });
            }

            newRecipe[field] = data[field];
        }

        const { userId } = data;

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const db = getDB();

        const user = await db.collection("users").findOne({
            id: userId
        });

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        newRecipe.userId = userId;
        newRecipe.rating = 0;
        newRecipe.reviewCount = 0;

        const result = await db
            .collection("recipes")
            .insertOne(newRecipe);

        res.status(201).json({
            message: "Recipe created successfully",
            recipe: {
                ...newRecipe,
                _id: result.insertedId
            }
        });

    } catch (error) {
        console.error("Error creating recipe:", error.message);

        res.status(500).json({
            message: "Failed to create recipe"
        });
    }
}


// Update an existing recipe
export async function updateRecipe(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid recipe ID"
            });
        }

        const data = req.body || {};
        const updates = {};

        for (const [field, validate] of Object.entries(validators)) {
            if (data[field] !== undefined) {
                if (!validate(data[field])) {
                    return res.status(400).json({
                        message: `Invalid ${field}`
                    });
                }

                updates[field] = data[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided"
            });
        }

        const db = getDB();
        const collection = db.collection("recipes");

        const result = await collection.updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "Recipe not found"
            });
        }

        const updatedRecipe = await collection.findOne({
            _id: new ObjectId(id)
        });

        res.status(200).json({
            message: "Recipe updated successfully",
            recipe: updatedRecipe
        });

    } catch (error) {
        console.error("Error updating recipe:", error.message);

        res.status(500).json({
            message: "Failed to update recipe"
        });
    }
}


// Delete an existing recipe
export async function deleteRecipe(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid recipe ID"
            });
        }

        const db = getDB();

        const result = await db.collection("recipes").deleteOne({
            _id: new ObjectId(id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "Recipe not found"
            });
        }

        res.status(200).json({
            message: "Recipe deleted successfully"
        });

    } catch (error) {
        console.error("Error deleting recipe:", error.message);

        res.status(500).json({
            message: "Failed to delete recipe"
        });
    }
}