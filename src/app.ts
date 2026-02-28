#!/usr/bin/env node

// Import Auth Functions
import { register, verify, login } from './auth/auth';
import { access, refresh, me } from './auth/security';

// Import Rate Limits
import {
    loginLimiter, strictLoginLimiter,
    registerLimiter, strictRegisterLimiter,
    verifyLimiter, strictVerifyLimiter,
    refreshLimiter, strictRefreshLimiter,
} from './auth/limits'

// Import Express
import express from 'express';
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());

// Use Cookies
import cookieParser from 'cookie-parser';
app.use(cookieParser());

// Cross-origin Resource Sharing (CORS)
import cors from 'cors';
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));

/* Public Endpoints */
// No middleware

app.get('/', (req, res) => {
    return res.status(200).json({ message: 'hello, world!' });
})

// Authentication Endpoints
app.get('/auth/refresh', refreshLimiter, strictRefreshLimiter, refresh);  // refreshLimiter, strictRefreshLimiter

app.post('/auth/register', registerLimiter, strictRegisterLimiter, register);
app.post('/auth/login', loginLimiter, strictLoginLimiter, login);
app.post('/auth/verify', verifyLimiter, strictVerifyLimiter, verify);

/* Authenticated-only Endpoints */
app.use(access);  // All endpoints after, authenticated-only

app.get('/me', me);
app.get('/secret', (req, res) => {
    return res.status(200).json({ message: 'If you see this secret, things are working!' });
});

// App Listen
app.listen(PORT, error => {
    if (error) throw error;
    console.log(`Server is listening on port ${PORT}`);
})