import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LoginResponse } from "./schemas";

interface User {
    id: number;
    first_name: string;
    middle_name?: string | null;
    last_name: string;
    email: string;
    role: string;
    email_verified: boolean;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
}

interface AuthActions {
    login: (data: LoginResponse) => void;
    logout: () => void;
    clearError: () => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    initializeAuth: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
    persist(
        (set, get) => ({
            // Initial state
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            // Actions
            login: (data: LoginResponse) => {
                const { user } = data;

                set({
                    user,
                    isAuthenticated: true,
                    error: null,
                    isLoading: false,
                });
            },

            logout: () => {
                set({
                    user: null,
                    isAuthenticated: false,
                    error: null,
                    isLoading: false,
                });
            },

            clearError: () => {
                set({ error: null });
            },

            setLoading: (loading: boolean) => {
                set({ isLoading: loading });
            },

            setError: (error: string | null) => {
                set({ error, isLoading: false });
            },

            initializeAuth: () => {
                // For session-based auth, we can check if user data exists
                const state = get();
                if (state.user) {
                    set({
                        isAuthenticated: true,
                    });
                }
            },
        }),
        {
            name: "auth-storage",
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);