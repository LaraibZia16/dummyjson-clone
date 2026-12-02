import { getDB } from "../database/connection.js";
import { ObjectId } from "mongodb";

export async function getAllProducts(req, res) {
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

        const collection = db.collection("products");

        const total = await collection.countDocuments();

        let query = collection
            .find()
            .sort({ _id: 1 })
            .skip(skip);

        if (limit > 0) {
            query = query.limit(limit);
        }

        const products = await query.toArray();

        res.status(200).json({
            products: products,
            total: total,
            skip: skip,
            limit: products.length
        });

    } catch (error) {
        console.error("Error fetching products:", error.message);

        res.status(500).json({
            message: "Failed to fetch products"
        });
    }
}

export async function getProductById(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const db = getDB();

        const product = await db
            .collection("products")
            .findOne({ _id: new ObjectId(id) });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(product);

    } catch (error) {
        console.error("Error fetching product:", error.message);

        res.status(500).json({
            message: "Failed to fetch product"
        });
    }
}
export async function createProduct(req, res) {
    try {
        const { title, price, category, stock } = req.body || {};

        // Input validation
        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof price !== "number" ||
            !Number.isFinite(price) ||
            price < 0 ||
            typeof category !== "string" ||
            !category.trim() ||
            !Number.isInteger(stock) ||
            stock < 0
        ) {
            return res.status(400).json({
                message: "Invalid or missing product fields"
            });
        }

        const db = getDB();

        const newProduct = {
            title: title.trim(),
            price,
            category: category.trim(),
            stock
        };

        const result = await db
            .collection("products")
            .insertOne(newProduct);

        res.status(201).json({
            message: "Product created successfully",
            product: {
                ...newProduct,
                _id: result.insertedId
            }
        });

    } catch (error) {
        console.error("Error creating product:", error.message);

        res.status(500).json({
            message: "Failed to create product"
        });
    }
}
export async function updateProduct(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const { title, price, category, stock } = req.body || {};

        const updates = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    message: "Invalid title"
                });
            }

            updates.title = title.trim();
        }

        if (price !== undefined) {
            if (
                typeof price !== "number" ||
                !Number.isFinite(price) ||
                price < 0
            ) {
                return res.status(400).json({
                    message: "Invalid price"
                });
            }

            updates.price = price;
        }

        if (category !== undefined) {
            if (typeof category !== "string" || !category.trim()) {
                return res.status(400).json({
                    message: "Invalid category"
                });
            }

            updates.category = category.trim();
        }

        if (stock !== undefined) {
            if (!Number.isInteger(stock) || stock < 0) {
                return res.status(400).json({
                    message: "Invalid stock"
                });
            }

            updates.stock = stock;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided"
            });
        }

        const db = getDB();

        const collection = db.collection("products");

        const result = await collection.updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const updatedProduct = await collection.findOne({
            _id: new ObjectId(id)
        });

        res.status(200).json({
            message: "Product updated successfully",
            product: updatedProduct
        });

    } catch (error) {
        console.error("Error updating product:", error.message);

        res.status(500).json({
            message: "Failed to update product"
        });
    }
}
export async function deleteProduct(req, res) {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const db = getDB();

        const result = await db
            .collection("products")
            .deleteOne({
                _id: new ObjectId(id)
            });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully",
            id: id
        });

    } catch (error) {
        console.error("Error deleting product:", error.message);

        res.status(500).json({
            message: "Failed to delete product"
        });
    }
}