/**
 * Centralized Error Handling Middleware for HQMS Backend
 */
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message || 'Internal Server Error';

    // Log to console for dev / audit
    if (process.env.NODE_ENV !== 'test') {
        console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);
    }

    // Mongoose Bad ObjectId (CastError)
    if (err.name === 'CastError') {
        const message = `Resource not found with id of ${err.value}`;
        return res.status(404).json({ success: false, error: message });
    }

    // Mongoose Duplicate Key Error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0] || 'field';
        const message = `Duplicate value entered for ${field}. Please use another value.`;
        return res.status(400).json({ success: false, error: message });
    }

    // Mongoose Validation Error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        return res.status(400).json({ success: false, error: message });
    }

    // JWT Errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({ success: false, error: 'Invalid authentication token' });
    }

    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, error: 'Authentication token expired' });
    }

    res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || 'Server Error'
    });
};

module.exports = errorHandler;
