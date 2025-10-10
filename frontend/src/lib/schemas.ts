import { z } from "zod";

// Login form validation schema
export const loginSchema = z.object({
    email: z
        .string()
        .min(1, "Email is required")
        .email("Please enter a valid email address"),
    password: z
        .string()
        .min(1, "Password is required")
        .min(6, "Password must be at least 6 characters"),
});

// Login response schema
export const loginResponseSchema = z.object({
    message: z.string(),
    user: z.object({
        id: z.number(),
        first_name: z.string(),
        middle_name: z.string().nullable().optional(),
        last_name: z.string(),
        email: z.string().email(),
        role: z.string(),
        email_verified: z.boolean(),
    }),
});

// Error response schema
export const errorResponseSchema = z.object({
    message: z.string(),
    errors: z.record(z.string(), z.array(z.string())).optional(),
});

// Type exports
export type LoginForm = z.infer<typeof loginSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;