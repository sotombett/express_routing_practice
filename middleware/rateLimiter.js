function createRateLimiter(options = {}) {
  const windowMs = options.windowMs || 15 * 60 * 1000;
  const maxRequests = options.maxRequests || 100;
  const requestCounts = new Map();

  return function rateLimiter(req, res, next) {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const record = requestCounts.get(ip);

    if (!record || now - record.startTime > windowMs) {
      requestCounts.set(ip, { count: 1, startTime: now });
    } else {
      record.count += 1;
    }

    const current = requestCounts.get(ip);
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - current.count));

    if (current.count > maxRequests) {
      return res.status(429).json({
        error: 'Слишком много запросов',
        message: 'Пожалуйста, попробуйте позже'
      });
    }

    next();
  };
}

module.exports = createRateLimiter;
