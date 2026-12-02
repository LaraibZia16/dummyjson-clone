export function notFound(req, res) {
    res.status(404).json({
        message: "Route not found"
    });
}

export function errorHandler(err, req, res, next) {
    console.error(err.message);

    if (res.headersSent) {
        return next(err);
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON body"
        });
    }

    res.status(500).json({
        message: "Internal server error"
    });
}