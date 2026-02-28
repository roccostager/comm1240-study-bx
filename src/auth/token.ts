// Import Libraries
import { prisma } from '../../lib/prisma';
import crypto from 'node:crypto';

// Type Definitions
import { type Response } from 'express';

async function generateRefreshToken(userId: (string | null), oldRefreshToken: (string | undefined) = undefined) {
    if (!userId) throw new Error('No authentication found');

    const refreshToken = crypto.randomBytes(32).toString('hex');
    const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

    if (oldRefreshToken) {  // Need to refresh token rotation
        await prisma.$transaction(async (tx) => {
            const newEntry = await tx.session.create({
                data: {
                    user_id: userId,
                    hashed_refresh_token: hashedRefreshToken,
                }
            })
            if (!newEntry) throw new Error('Failed Create');

            const result = await tx.session.updateMany({
                where: {
                    user_id: userId,
                    hashed_refresh_token: oldRefreshToken,  // oldRefreshToken passed in hashed
                    is_revoked: false,
                },
                data: {
                    is_revoked: true,
                    replaced_by_id: newEntry.id,
                },
            });
            if (result.count === 0) throw new Error('REUSE_DETECTED');
        });
    } else {  // No existing token, just create token
        await prisma.session.create({
            data: {
                user_id: userId,
                hashed_refresh_token: hashedRefreshToken,
            }
        });
    }

    return refreshToken;
}

function setRefreshToken(res: Response, refreshToken: string) {
    res.cookie('RefreshToken', refreshToken, {  // Set cookie
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/auth/refresh',
        maxAge: 30 * 24 * 60 * 60 * 1000,
    });
}

export { generateRefreshToken, setRefreshToken };