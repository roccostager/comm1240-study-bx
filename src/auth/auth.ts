// Import Libraries
import bcrypt from 'bcrypt';
import crypto from 'node:crypto';

// Import modules
import { generateRefreshToken, setRefreshToken } from './token';
import loginSchema from './validation';
import { prisma } from '../../lib/prisma';
import sendVerificationMail from './mailer';

// Type Definitions
import { type Request, type Response } from 'express';

async function register(req: Request, res: Response) {
    try {
        const validation = await loginSchema.parse(req.body);
        const encrypted_password = await bcrypt.hash(validation.password, 10);

        // Determine default username using email prefix
        const prefix = validation.email.split('@')[0];
        if (!prefix) throw new Error('Could not find email prefix');

        const user = await prisma.user.create({
            data: {
                email: validation.email,
                encrypted_password,
                username: prefix,
            },
        });

        const token = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        // Add verification code to db
        await prisma.verification.create({
            data: {
                token: hashedToken,
                user_id: user.id,
            }
        });

        // Send Verification Email
        const verificationLink = `${process.env.CLIENT_URL}/verify/${hashedToken}`;
        await sendVerificationMail(verificationLink, validation.email);

        return res.status(200).json({
            code: 'REGISTER_SUCCESS_UNVERIFIED',
            message: 'User registered. Not yet verified.',
        });
    } catch (caughtError) {
        return res.status(400).json({
            code: 'REGISTER_DENIED',
            message: 'Email or Password incorrect. Please retry!',
        });
    }
}

async function verify(req: Request, res: Response) {
    try {
        const token = req.body.token;
        if (!token) throw new Error();

        // Match Token to Database, get userId
        const match = await prisma.verification.findMany({
            where: {
                token: token,
                used: false,
                expires_at: { gt: new Date() },
            }
        });
        if (match.length !== 1) throw new Error();

        // Create Refresh Token
        const user_id = match[0]!.user_id;
        const refreshToken = await generateRefreshToken(user_id);

        setRefreshToken(res, refreshToken);

        // Need to disable the old verification code
        await prisma.verification.updateMany({
            where: {
                token: token,
                used: false,
                expires_at: { gt: new Date() },
            },
            data: {
                used: true,
            }
        });

        // Get the user
        const user = await prisma.user.update({
            where: {
                id: user_id,
            },
            data: {
                verified: true,
            }
        });
        if (!user) throw new Error();

        return res.status(201).json({
            code: 'VERIFICATION_SUCCESS',
            message: 'Email has been verified',
            username: user.username,
        });
    } catch {
        return res.status(400).json({
            code: 'VERIFY_FAILED',
            message: 'Failed to verify user',
        });
    }
}

async function login(req: Request, res: Response) {
    try {
        // Validate + santize input
        const validation = await loginSchema.parse(req.body);

        // Find user
        const user = await prisma.user.findUnique({
            where: {
                email: validation.email,
            },
        });
        if (!user) throw new Error('User not found');
        if (!user.verified) throw new Error('User is unverified');

        // Compare password
        const match = await bcrypt.compare(validation.password, user.encrypted_password);
        if (!match) throw new Error('Password did not match');

        // Send the user a refresh token
        const refreshToken = await generateRefreshToken(user.id);
        setRefreshToken(res, refreshToken);

        return res.status(200).json({ code: 'AUTHENTICATED', username: user.username });
    } catch (caughtError) {
        return res.status(401).json({
            code: 'LOGIN_DENIED',
            message: 'Email or Password Incorrect',
        });
    }
}

export { register, verify, login };