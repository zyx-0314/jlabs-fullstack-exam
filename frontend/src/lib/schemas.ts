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
    token: z.string(),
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

// Search history schema
export const searchHistorySchema = z.object({
    id: z.number(),
    user_id: z.number(),
    ip_address: z.string(),
    country: z.string().nullable(),
    region: z.string().nullable(),
    city: z.string().nullable(),
    lat: z.number().nullable(),
    lon: z.number().nullable(),
    isp: z.string().nullable(),
    timezone: z.string().nullable(),
    created_at: z.string(),
    updated_at: z.string(),
    user: z.object({
        id: z.number(),
        first_name: z.string(),
        last_name: z.string(),
        email: z.string(),
    }).optional(),
});

// Search history list response schema
export const searchHistoryListResponseSchema = z.object({
    message: z.string(),
    data: z.array(searchHistorySchema),
    meta: z.object({
        current_page: z.number(),
        per_page: z.number(),
        total: z.number(),
        last_page: z.number(),
        from: z.number().nullable(),
        to: z.number().nullable(),
    }),
});

// Search history stats schema
export const searchHistoryStatsSchema = z.object({
    message: z.string(),
    data: z.object({
        total_searches: z.number(),
        unique_ips: z.number(),
        top_countries: z.array(z.object({
            country: z.string(),
            count: z.number(),
        })),
        recent_searches: z.array(z.object({
            ip_address: z.string(),
            country: z.string().nullable(),
            city: z.string().nullable(),
            created_at: z.string(),
        })),
    }),
});

// Type exports
export type LoginForm = z.infer<typeof loginSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
export type SearchHistory = z.infer<typeof searchHistorySchema>;
export type SearchHistoryListResponse = z.infer<typeof searchHistoryListResponseSchema>;
export type SearchHistoryStats = z.infer<typeof searchHistoryStatsSchema>;