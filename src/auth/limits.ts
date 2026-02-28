/* Rate Limits for Sensitive Endpoints */

// Import Libraries
import { rateLimit } from 'express-rate-limit';

// Login Limiters
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,  // 15min
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
});
const strictLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    skipSuccessfulRequests: true,  // Target bad logins
    standardHeaders: true,
    legacyHeaders: false,
});

// Register Limiter
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,  // 1 hour
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
});
const strictRegisterLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,  // 1 hour
    max: 4,
    skipSuccessfulRequests: true,  // Only 2 fails, since it's pretty much guaranteed malicious user
    standardHeaders: true,
    legacyHeaders: false,
});

// Verify Limiter
const verifyLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,  // 1 hour
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
});
const strictVerifyLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,  // 1 hour
    max: 4,
    skipSuccessfulRequests: true,  // Only 2 fails, since it's pretty much guaranteed malicious user
    standardHeaders: true,
    legacyHeaders: false,
});

// Refresh Limiter
const refreshLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,  // 1 hour
    max: 100,  // Limit of 100 req per hour
    standardHeaders: true,
    legacyHeaders: false,
});
const strictRefreshLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,  // 1 hour
    max: 5,  // Only 5 fails per hour
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
});

export {
    loginLimiter, strictLoginLimiter,
    registerLimiter, strictRegisterLimiter,
    verifyLimiter, strictVerifyLimiter,
    refreshLimiter, strictRefreshLimiter,
};