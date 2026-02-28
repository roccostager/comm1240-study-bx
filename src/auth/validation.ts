import * as z from 'zod';

const loginSchema = z.object({
    email: z.email().transform(value => {
        const normalized = value.trim().toLowerCase();  // Normalize email input

        // Normalize gmail emails
        const [local, domain] = normalized.split('@');
        if (domain === "gmail.com" || domain === "googlemail.com") {
            return `${local!.replace(/\./g, '').split('+')[0]}@gmail.com`;
        }
        return normalized;
    }),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
});

export default loginSchema;