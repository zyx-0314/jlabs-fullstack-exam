import { api } from "./api";
import { LoginForm, LoginResponse, loginResponseSchema, errorResponseSchema } from "./schemas";

export class AuthService {
    static async login(credentials: LoginForm): Promise<LoginResponse> {
        try {
            console.log("🚀 Starting login request...", {
                url: api.defaults.baseURL + "/login",
                credentials: { email: credentials.email, password: "***" }
            });

            const response = await api.post("/login", credentials);

            console.log("✅ Login response received:", {
                status: response.status,
                statusText: response.statusText,
                data: response.data
            });

            const validatedData = loginResponseSchema.parse(response.data);

            console.log("✅ Response validation successful:", validatedData);

            return validatedData;
        } catch (error: unknown) {
            console.error("❌ Login error:", error);

            // Type guard for axios error
            const isAxiosError = (err: unknown): err is {
                response: {
                    status: number;
                    data: { message?: string };
                    statusText: string
                };
                message: string
            } => {
                return err !== null && typeof err === 'object' && 'response' in err && 'message' in err;
            };

            if (isAxiosError(error)) {
                console.error("Error details:", {
                    message: error.message,
                    response: error.response,
                    status: error.response?.status,
                    data: error.response?.data
                });

                try {
                    const errorData = errorResponseSchema.parse(error.response.data);
                    throw new Error(errorData.message);
                } catch (parseError) {
                    console.error("Failed to parse error response:", parseError);
                    throw new Error(error.response.data?.message || "Login failed");
                }
            }

            throw new Error("Unable to connect to server. Please try again.");
        }
    }

    static async logout(): Promise<void> {
        try {
            await api.post("/logout");
        } catch (error) {
            console.warn("Logout request failed:", error);
        }
    }

    static async me(): Promise<LoginResponse["user"]> {
        try {
            const response = await api.get("/me");
            // Define the expected response structure
            interface MeResponse {
                user: LoginResponse["user"];
            }
            const data = response.data as MeResponse;
            return data.user;
        } catch (error) {
            throw new Error("Failed to fetch user information");
        }
    }

    static isTokenValid(): boolean {
        const token = localStorage.getItem("token");
        if (!token) return false;

        try {
            return token.length > 0;
        } catch {
            return false;
        }
    }
}