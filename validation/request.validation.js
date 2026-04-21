import { z } from 'zod';

export const SignupPostRequestBodySchema = z.object({
    firstname: z.string(),
    lastname: z.string().optional(),
    email: z.string().email(),
    password: z.string().min(3),
})

export const loginPostRequestBodySchema = z.object({ 
    email: z.string().email(),
    password: z.string().min(3)

})

export const shortenUrlSchema = z.object({
    url: z.string().url("Invalid URL format")
});

export const shortenPostRequestBodySchema = z.object({
    url: z.string().url(),
    code: z.string().optional()
});