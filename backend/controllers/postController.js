import { getDB } from "../database/connection.js";
import { ObjectId } from "mongodb";

// Get all posts with pagination
export async function getAllPosts(req, res) {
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
        const collection = db.collection("posts");

        const total = await collection.countDocuments();

        let query = collection
            .find()
            .sort({ _id: 1 })
            .skip(skip);

        if (limit > 0) {
            query = query.limit(limit);
        }

        const posts = await query.toArray();

        res.status(200).json({
            posts: posts,
            total: total,
            skip: skip,
            limit: posts.length
        });

    } catch (error) {
        console.error("Error fetching posts:", error.message);

        res.status(500).json({
            message: "Failed to fetch posts"
        });
    }
}

// Get single post by MongoDB ObjectId
export async function getPostById(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid post ID"
            });
        }

        const db = getDB();

        const post = await db.collection("posts").findOne({
            _id: new ObjectId(id)
        });

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        res.status(200).json(post);

    } catch (error) {
        console.error("Error fetching post:", error.message);

        res.status(500).json({
            message: "Failed to fetch post"
        });
    }
}

// Create a new post
export async function createPost(req, res) {
    try {
        const { title, body, tags, userId } = req.body || {};

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof body !== "string" ||
            !body.trim() ||
            !Array.isArray(tags) ||
            !tags.every(tag =>
                typeof tag === "string" && tag.trim()
            ) ||
            !Number.isSafeInteger(userId) ||
            userId <= 0
        ) {
            return res.status(400).json({
                message: "Invalid or missing post fields"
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

        const newPost = {
            title: title.trim(),
            body: body.trim(),
            tags: tags.map(tag => tag.trim()),
            userId: userId,
            reactions: {
                likes: 0,
                dislikes: 0
            },
            views: 0
        };

        const result = await db
            .collection("posts")
            .insertOne(newPost);

        res.status(201).json({
            message: "Post created successfully",
            post: {
                ...newPost,
                _id: result.insertedId
            }
        });

    } catch (error) {
        console.error("Error creating post:", error.message);

        res.status(500).json({
            message: "Failed to create post"
        });
    }
}
// Update an existing post
export async function updatePost(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid post ID"
            });
        }

        const { title, body, tags } = req.body || {};

        const updates = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    message: "Invalid title"
                });
            }

            updates.title = title.trim();
        }

        if (body !== undefined) {
            if (typeof body !== "string" || !body.trim()) {
                return res.status(400).json({
                    message: "Invalid body"
                });
            }

            updates.body = body.trim();
        }

        if (tags !== undefined) {
            if (
                !Array.isArray(tags) ||
                !tags.every(tag =>
                    typeof tag === "string" && tag.trim()
                )
            ) {
                return res.status(400).json({
                    message: "Invalid tags"
                });
            }

            updates.tags = tags.map(tag => tag.trim());
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided"
            });
        }

        const db = getDB();
        const collection = db.collection("posts");

        const result = await collection.updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const updatedPost = await collection.findOne({
            _id: new ObjectId(id)
        });

        res.status(200).json({
            message: "Post updated successfully",
            post: updatedPost
        });

    } catch (error) {
        console.error("Error updating post:", error.message);

        res.status(500).json({
            message: "Failed to update post"
        });
    }
}
// Delete an existing post
export async function deletePost(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid post ID"
            });
        }

        const db = getDB();

        const result = await db.collection("posts").deleteOne({
            _id: new ObjectId(id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        res.status(200).json({
            message: "Post deleted successfully"
        });

    } catch (error) {
        console.error("Error deleting post:", error.message);

        res.status(500).json({
            message: "Failed to delete post"
        });
    }
}