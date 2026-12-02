export function protectWrites(req, res, next) {

    const writeMethods = [
        "POST", "PUT", "PATCH", "DELETE"
    ];

    if (!writeMethods.includes(req.method)) {
        return next();
    }

    if (process.env.PROTECT_WRITES === "false" &&
        process.env.NODE_ENV !== "production" &&
        !process.env.VERCEL) {
        return next();
    }

    const apiKey = req.get("x-api-key");


    if (!process.env.API_KEY ||
        apiKey !== process.env.API_KEY) {

        return res.status(401).json({
            message: "Unauthorized API request"
        });

    }

    next();
}