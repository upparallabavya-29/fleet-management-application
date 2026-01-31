const rateLimitMap = new Map();

const rateLimiter = (req, res, next) => {
    const ip = req.ip;
    const currentTime = Date.now();
    const WINDOW_SIZE_IN_MS = 60 * 1000; // 1 minute
    const MAX_REQUESTS = 3;

    if (!rateLimitMap.has(ip)) {
        rateLimitMap.set(ip, []);
    }

    const timestamps = rateLimitMap.get(ip);

    // Filter out timestamps older than the window (1 minute)
    const recentTimestamps = timestamps.filter(timestamp => currentTime - timestamp < WINDOW_SIZE_IN_MS);
    rateLimitMap.set(ip, recentTimestamps);

    if (recentTimestamps.length >= MAX_REQUESTS) {
        return res.status(429).json({ message: 'Too many requests, please try again later.' });
    }

    recentTimestamps.push(currentTime);
    rateLimitMap.set(ip, recentTimestamps);

    next();
};

module.exports = rateLimiter;
