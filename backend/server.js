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

app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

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

if (!process.env.VERCEL) {
    startServer();
}

export default app;