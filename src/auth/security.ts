// Import libraries
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';

// Import modules
import { prisma } from '../../lib/prisma';

// Type Definitions
import { type Request, type Response, type NextFunction } from 'express';
import { generateRefreshToken, setRefreshToken } from './token';

// Environment Variables
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('CRITICAL: no JWT secret environment variable found.');

// Middleware function to authorise
function access(req: Request, res: Response, next: NextFunction) {
    try {
        // Retrieve access token
        const authorisationHeader = req.header('Authorization');  // AMERICAN SPELLING
        if (!authorisationHeader || !authorisationHeader.startsWith('Bearer ')) throw new Error('Authorisation header not found or invalid');
        const accessToken = authorisationHeader.split(' ')[1];
        if (!accessToken) throw new Error('No access token found')

        // jwt.verify the access token
        const decoded = jwt.verify(accessToken, JWT_SECRET!, {
            algorithms: ['HS256'],
            issuer: 'Storybloks',
        })  // (will throw error if verify fails)

        const userId = decoded['sub'];
        if (!userId) throw new Error('No property .sub in payload');
        if (typeof userId !== 'string') throw new Error('User Id is not string');
        req.userId = userId;  // Attach user id to request object

        next();  // go to next middleware (probably the request API endpoint)
    } catch (caughtError) {
        res.header({
            'WWW-Authenticate': 'Bearer realm="api", error="invalid_token", error_description="expired"',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
        });
        return res.status(401).json({
            code: 'ACCESS_TOKEN_EXPIRED',
            message: 'Request new access token and retry.',
        });  // Access token denied, not continuing to next
    }
}

// Refresh Function
async function refresh(req: Request, res: Response) {
    try {
        // Extract refresh token from header
        const refreshToken = req.cookies.RefreshToken;
        if (!refreshToken) {
            throw new Error('No refresh token found: user is unauthenticated');
        }

        // Compare refresh token with hashed refresh token in db
        const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
        const match = await prisma.session.findFirst({
            where: {
                hashed_refresh_token: hashedRefreshToken,
                is_revoked: false,  // make sure refresh token is still valid
                expires_at: { gt: new Date() },
            }
        });
        if (!match) throw new Error('No valid refresh token found in db: user is unauthenticated');

        // Get the user
        const user = await prisma.user.findUnique({
            where: {
                id: match.user_id,
            }
        });
        if (!user) throw new Error('User was not found');

        // Generate a new jwt access token
        const payload = {
            sub: user.id,
        };
        const accessToken = jwt.sign(payload, JWT_SECRET!, {
            algorithm: 'HS256',
            expiresIn: '30m',
            issuer: 'Storybloks',
        });

        // Send the user a refresh token
        const newRefreshToken = await generateRefreshToken(user.id, hashedRefreshToken);
        setRefreshToken(res, newRefreshToken);

        // Responding with successful refresh and access token
        return res.status(200).json({ 'AccessToken': accessToken });
    } catch (caughtError) {
        if (caughtError instanceof Error && caughtError.message === 'REUSE_DETECTED') {
            // Someone tried to use a revoked token!
            // Get user id and revoke all their tokens!!!!
        }
        res.header({
            'WWW-Authenticate': 'Bearer realm="api", error="invalid_token", error_description="refresh_token_expired"',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
        })
        res.clearCookie('RefreshToken');
        return res.status(401).json({
            code: 'SESSION_EXPIRED',
            message: 'Refresh token expired. Redirect to login.',
        });
    }
}

// Retreives Basic User Information
async function me(req: Request, res: Response) {
    try {
        const userId = req.userId;
        if (!userId) throw Error('Not Authenticated');

        const user = await prisma.user.findUnique({
            where: {
                id: userId,
            },
        });

        return res.status(200).json({
            username: user?.username,
        });
    } catch (caughtError) {
        return res.status(401).json({
            code: 'UNAUTHORIZED',
            message: 'Unauthorized.',
        });
    }
}

export { access, refresh, me };