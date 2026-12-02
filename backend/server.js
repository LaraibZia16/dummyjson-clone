import "dotenv/config";
import express from "express";
import { connectDB } from "./database/connection.js";
import productRoutes from "./routes/productRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import recipeRoutes from "./routes/recipeRoutes.js";
import path from "path";
import { fileURLToPath } from "url";
import {
    notFound,
    errorHandler
} from "./middleware/errorHandler.js";
import { protectWrites } from "./middleware/writeProtection.js";

const app = express();

// Resolve project directories
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const frontendPath = path.join(__dirname, "../frontend");

// Configure EJS template engine
app.set("view engine", "ejs");

app.set("views", path.join(frontendPath, "views"));

// Serve frontend static files
app.use(express.static(
    path.join(frontendPath, "public")
));

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Home route
// Frontend page routes
app.get("/", (req, res) => {
    res.render("pages/home", {
        title: "Home"
    });
});

app.get("/about", (req, res) => {
    res.render("pages/about", {
        title: "About"
    });
});

app.get("/docs", (req, res) => {
    res.render("pages/docs", {
        title: "Documentation"
    });
});

app.get("/docs/products", (req, res) => {
    res.render("pages/products", {
        title: "Products"
    });
});

app.get("/docs/posts", (req, res) => {
    res.render("pages/posts", {
        title: "Posts"
    });
});

app.get("/docs/users", (req, res) => {
    res.render("pages/users", {
        title: "Users"
    });
});

app.get("/docs/recipes", (req, res) => {
    res.render("pages/recipes", {
        title: "Recipes"
    });
});

app.use("/api", protectWrites);

// API routes
app.use("/api/products", productRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/recipes", recipeRoutes);

// Global error handling
app.use(notFound);
app.use(errorHandler);

// Start server
async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server could not start.");
        process.exit(1);
    }
}

startServer();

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
