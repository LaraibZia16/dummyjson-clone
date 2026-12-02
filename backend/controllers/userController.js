import { getDB } from "../database/connection.js";
import { ObjectId } from "mongodb";

// Get all users with pagination
export async function getAllUsers(req, res) {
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
        const collection = db.collection("users");

        const total = await collection.countDocuments();

        let query = collection
            .find()
            .sort({ _id: 1 })
            .skip(skip);

        if (limit > 0) {
            query = query.limit(limit);
        }

        const users = await query.toArray();

        res.status(200).json({
            users: users,
            total: total,
            skip: skip,
            limit: users.length
        });

    } catch (error) {
        console.error("Error fetching users:", error.message);

        res.status(500).json({
            message: "Failed to fetch users"
        });
    }
}

// Get single user by MongoDB ObjectId
export async function getUserById(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const db = getDB();

        const user = await db.collection("users").findOne({
            _id: new ObjectId(id)
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user);

    } catch (error) {
        console.error("Error fetching user:", error.message);

        res.status(500).json({
            message: "Failed to fetch user"
        });
    }
}
// Create a new user
export async function createUser(req, res) {
    try {
        const {
            firstName,
            lastName,
            age,
            gender,
            email,
            image
        } = req.body || {};

        if (
            typeof firstName !== "string" ||
            !firstName.trim() ||
            typeof lastName !== "string" ||
            !lastName.trim() ||
            !Number.isSafeInteger(age) ||
            age <= 0 ||
            typeof gender !== "string" ||
            !["male", "female"].includes(gender) ||
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            (image !== undefined && typeof image !== "string")
        ) {
            return res.status(400).json({
                message: "Invalid or missing user fields"
            });
        }

        const db = getDB();
        const collection = db.collection("users");

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await collection.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const newUser = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            age: age,
            gender: gender,
            email: normalizedEmail,
            image: image ? image.trim() : ""
        };

        const result = await collection.insertOne(newUser);

        res.status(201).json({
            message: "User created successfully",
            user: {
                ...newUser,
                _id: result.insertedId
            }
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }
        console.error("Error creating user:", error.message);

        res.status(500).json({
            message: "Failed to create user"
        });
    }
}
// Update an existing user
export async function updateUser(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const {
            firstName,
            lastName,
            age,
            gender,
            email,
            image
        } = req.body || {};

        const updates = {};

        if (firstName !== undefined) {
            if (
                typeof firstName !== "string" ||
                !firstName.trim()
            ) {
                return res.status(400).json({
                    message: "Invalid first name"
                });
            }

            updates.firstName = firstName.trim();
        }

        if (lastName !== undefined) {
            if (
                typeof lastName !== "string" ||
                !lastName.trim()
            ) {
                return res.status(400).json({
                    message: "Invalid last name"
                });
            }

            updates.lastName = lastName.trim();
        }

        if (age !== undefined) {
            if (!Number.isSafeInteger(age) || age <= 0) {
                return res.status(400).json({
                    message: "Invalid age"
                });
            }

            updates.age = age;
        }

        if (gender !== undefined) {
            if (!["male", "female"].includes(gender)) {
                return res.status(400).json({
                    message: "Invalid gender"
                });
            }

            updates.gender = gender;
        }

        if (email !== undefined) {
            if (
                typeof email !== "string" ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            ) {
                return res.status(400).json({
                    message: "Invalid email"
                });
            }

            updates.email = email.trim().toLowerCase();
        }

        if (image !== undefined) {
            if (typeof image !== "string") {
                return res.status(400).json({
                    message: "Invalid image"
                });
            }

            updates.image = image.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided"
            });
        }

        const db = getDB();
        const collection = db.collection("users");
        const userId = new ObjectId(id);

        const existingUser = await collection.findOne({
            _id: userId
        });

        if (!existingUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (updates.email !== undefined) {
            const duplicateEmail = await collection.findOne({
                email: updates.email,
                _id: { $ne: userId }
            });

            if (duplicateEmail) {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }
        }

        const result = await collection.updateOne(
            { _id: userId },
            { $set: updates }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const updatedUser = await collection.findOne({
            _id: userId
        });

        res.status(200).json({
            message: "User updated successfully",
            user: updatedUser
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }
        console.error("Error updating user:", error.message);

        res.status(500).json({
            message: "Failed to update user"
        });
    }
}
// Delete an existing user
export async function deleteUser(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const db = getDB();
        const collection = db.collection("users");

        const user = await collection.findOne({
            _id: new ObjectId(id)
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (Number.isSafeInteger(user.id)) {
            const relatedPost = await db.collection("posts").findOne({
                userId: user.id
            });

            const relatedRecipe = await db.collection("recipes").findOne({
                userId: user.id
            });

            if (relatedPost || relatedRecipe) {
                return res.status(409).json({
                    message: "User has related posts or recipes"
                });
            }
        }

        const result = await collection.deleteOne({
            _id: new ObjectId(id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        console.error("Error deleting user:", error.message);

        res.status(500).json({
            message: "Failed to delete user"
        });
    }
}