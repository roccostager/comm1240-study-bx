import { Request } from 'express';

// Optional userId property for all express Request objects
declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}