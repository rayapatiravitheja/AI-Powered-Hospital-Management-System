const DEFAULT_WINDOW_MS = 15 * 60 * 1000;

const createRateLimiter = ({ windowMs = DEFAULT_WINDOW_MS, max = 100, keySelector } = {}) => {
    const requests = new Map();

    return (req, res, next) => {
        const key = keySelector ? keySelector(req) : (req.ip || req.connection?.remoteAddress || 'unknown');
        const now = Date.now();
        const current = requests.get(key);

        if (!current || current.resetAt <= now) {
            requests.set(key, { count: 1, resetAt: now + windowMs });
            return next();
        }

        if (current.count >= max) {
            const retryAfterSeconds = Math.ceil((current.resetAt - now) / 1000);
            res.set('Retry-After', String(retryAfterSeconds));
            return res.status(429).json({ message: 'Too many requests. Please try again later.' });
        }

        current.count += 1;
        requests.set(key, current);
        return next();
    };
};

const sanitizePayload = (value) => {
    if (Array.isArray(value)) {
        return value.map(sanitizePayload);
    }

    if (value && typeof value === 'object') {
        return Object.keys(value).reduce((acc, key) => {
            if (key.startsWith('$') || key.includes('.')) {
                return acc;
            }
            acc[key] = sanitizePayload(value[key]);
            return acc;
        }, {});
    }

    if (typeof value === 'string') {
        return value
            .replace(/<script.*?>.*?<\/script>/gi, '')
            .replace(/javascript:/gi, '');
    }

    return value;
};

const sanitizeRequest = (req, _res, next) => {
    if (req.body && typeof req.body === 'object') {
        req.body = sanitizePayload(req.body);
    }

    if (req.query && typeof req.query === 'object') {
        req.query = sanitizePayload(req.query);
    }

    if (req.params && typeof req.params === 'object') {
        req.params = sanitizePayload(req.params);
    }

    next();
};

const globalRateLimiter = createRateLimiter({ windowMs: DEFAULT_WINDOW_MS, max: 250 });
const authRateLimiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 8 });

module.exports = {
    createRateLimiter,
    sanitizeRequest,
    globalRateLimiter,
    authRateLimiter
};
