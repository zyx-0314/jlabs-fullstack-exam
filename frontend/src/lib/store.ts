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
    token: string | null;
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
    validateAuth: () => Promise<boolean>;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            login: (data: LoginResponse) => {
                const { user, token } = data;

                set({
                    user,
                    token,
                    isAuthenticated: true,
                    error: null,
                    isLoading: false,
                });
            },

            logout: () => {
                if (typeof window !== 'undefined') {
                    localStorage.removeItem('auth-storage');
                }
                set({
                    user: null,
                    token: null,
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
                const state = get();
                if (state.user && state.token) {
                    console.log('Auth store has user and token, setting as authenticated');
                    set({
                        isAuthenticated: true,
                    });
                } else {
                    set({
                        isAuthenticated: false,
                    });
                }
            },

            validateAuth: async () => {
                const state = get();
                if (!state.user || !state.token) {
                    set({ isAuthenticated: false });
                    return false;
                }

                try {
                    const { authApi } = await import('./api');
                    await authApi.checkAuth();
                    set({ isAuthenticated: true });
                    return true;
                } catch (error) {
                    console.log('Auth validation failed, clearing state', error);
                    set({
                        user: null,
                        token: null,
                        isAuthenticated: false,
                    });
                    return false;
                }
            },
        }),
        {
            name: "auth-storage",
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);