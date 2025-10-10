"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/lib/store";
import { AuthService } from "@/lib/auth";
import { loginSchema, LoginForm } from "@/lib/schemas";
import { ZodError } from "zod";

export default function LoginPage() {
    const router = useRouter();
    const { login, isLoading, error, setLoading, setError, clearError, isAuthenticated } = useAuthStore();

    const [formData, setFormData] = useState<LoginForm>({
        email: "",
        password: "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [validationErrors, setValidationErrors] = useState<Partial<LoginForm>>({});

    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            router.push("/dashboard");
        }
    }, [isAuthenticated, router]);

    const handleInputChange = (field: keyof LoginForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({
            ...prev,
            [field]: e.target.value
        }));

        if (selectedUser) {
            setSelectedUser(null);
        }

        if (validationErrors[field]) {
            setValidationErrors(prev => ({
                ...prev,
                [field]: undefined
            }));
        }

        if (error) {
            clearError();
        }
    };

    const handleAutoFill = (email: string, password: string, userName: string) => {
        setFormData({ email, password });
        setSelectedUser(userName);
        clearError();
        setValidationErrors({});
    }; const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setValidationErrors({});
        clearError();

        try {
            const validatedData = loginSchema.parse(formData);

            setLoading(true);

            const response = await AuthService.login(validatedData);

            login(response);

            router.push("/dashboard");

        } catch (error) {
            if (error instanceof ZodError) {
                const fieldErrors: Partial<LoginForm> = {};
                error.issues.forEach((issue) => {
                    if (issue.path[0]) {
                        fieldErrors[issue.path[0] as keyof LoginForm] = issue.message;
                    }
                });
                setValidationErrors(fieldErrors);
            } else if (error instanceof Error) {
                setError(error.message);
            } else {
                setError("An unexpected error occurred");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center bg-slate-50 dark:bg-slate-900 p-4 min-h-screen">
            <div className="w-full max-w-md">
                {/* Back to Home */}
                <div className="mb-8">
                    <Link
                        href="/"
                        className="inline-flex items-center text-slate-600 hover:text-indigo-600 dark:text-slate-400 transition-colors"
                    >
                        <ArrowLeft className="mr-2 w-4 h-4" />
                        Back to Home
                    </Link>
                </div>

                <Card className="shadow-lg border-slate-200 dark:border-slate-700">
                    <CardHeader className="text-center">
                        <CardTitle className="font-bold text-slate-900 dark:text-white text-2xl">
                            Welcome Back
                        </CardTitle>
                        <CardDescription className="text-slate-600 dark:text-slate-400">
                            Sign in to access IP Geolocation Tracker
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && (
                                <div className="bg-red-50 dark:bg-red-900/20 p-3 border border-red-200 dark:border-red-800 rounded-lg">
                                    <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-slate-700 dark:text-slate-300">
                                    Email Address
                                </Label>
                                <div className="relative">
                                    <Mail className="top-3 left-3 absolute w-4 h-4 text-slate-400" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="admin@example.com"
                                        value={formData.email}
                                        onChange={handleInputChange("email")}
                                        className="pl-10 border-slate-300 dark:border-slate-600"
                                        required
                                    />
                                </div>
                                {validationErrors.email && (
                                    <p className="text-red-500 text-sm">{validationErrors.email}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-slate-700 dark:text-slate-300">
                                    Password
                                </Label>
                                <div className="relative">
                                    <Lock className="top-3 left-3 absolute w-4 h-4 text-slate-400" />
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleInputChange("password")}
                                        className="pr-10 pl-10 border-slate-300 dark:border-slate-600"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="top-3 right-3 absolute text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                                {validationErrors.password && (
                                    <p className="text-red-500 text-sm">{validationErrors.password}</p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-700 w-full text-white"
                                disabled={isLoading}
                            >
                                {isLoading ? "Signing in..." : "Sign In"}
                            </Button>
                        </form>

                        <div className="mt-6">
                            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg">
                                <p className="mb-4 font-medium text-slate-700 dark:text-slate-300 text-sm text-center">
                                    Quick Login - Demo Users
                                </p>
                                <div className="space-y-3">
                                    {/* Admin User */}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className={`w-full text-left justify-start border-indigo-200 hover:border-indigo-300 hover:bg-indigo-50 dark:border-indigo-800 dark:hover:border-indigo-700 dark:hover:bg-indigo-900/20 ${mounted && selectedUser === "System Admin" ? "ring-2 ring-indigo-500 bg-indigo-50 dark:bg-indigo-900/30" : ""
                                            }`}
                                        onClick={() => handleAutoFill("admin@example.com", "password123", "System Admin")}
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="flex justify-center items-center bg-indigo-100 dark:bg-indigo-900 rounded-full w-8 h-8">
                                                <span className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">A</span>
                                            </div>
                                            <div className="text-left">
                                                <p className="font-medium text-slate-900 dark:text-white text-sm">System Admin</p>
                                                <p className="text-slate-500 dark:text-slate-400 text-xs">admin@example.com</p>
                                            </div>
                                        </div>
                                    </Button>

                                    {/* John Doe */}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className={`w-full text-left justify-start border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50 dark:border-emerald-800 dark:hover:border-emerald-700 dark:hover:bg-emerald-900/20 ${mounted && selectedUser === "John Doe" ? "ring-2 ring-emerald-500 bg-emerald-50 dark:bg-emerald-900/30" : ""
                                            }`}
                                        onClick={() => handleAutoFill("john@example.com", "password123", "John Doe")}
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="flex justify-center items-center bg-emerald-100 dark:bg-emerald-900 rounded-full w-8 h-8">
                                                <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">J</span>
                                            </div>
                                            <div className="text-left">
                                                <p className="font-medium text-slate-900 dark:text-white text-sm">John Doe</p>
                                                <p className="text-slate-500 dark:text-slate-400 text-xs">john@example.com • Client</p>
                                            </div>
                                        </div>
                                    </Button>

                                    {/* Jane Smith */}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className={`w-full text-left justify-start border-purple-200 hover:border-purple-300 hover:bg-purple-50 dark:border-purple-800 dark:hover:border-purple-700 dark:hover:bg-purple-900/20 ${mounted && selectedUser === "Jane Smith" ? "ring-2 ring-purple-500 bg-purple-50 dark:bg-purple-900/30" : ""
                                            }`}
                                        onClick={() => handleAutoFill("jane@example.com", "password123", "Jane Smith")}
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="flex justify-center items-center bg-purple-100 dark:bg-purple-900 rounded-full w-8 h-8">
                                                <span className="font-bold text-purple-600 dark:text-purple-400 text-sm">J</span>
                                            </div>
                                            <div className="text-left">
                                                <p className="font-medium text-slate-900 dark:text-white text-sm">Jane Smith</p>
                                                <p className="text-slate-500 dark:text-slate-400 text-xs">jane@example.com • Client</p>
                                            </div>
                                        </div>
                                    </Button>
                                </div>
                                <p className="mt-3 text-slate-500 dark:text-slate-400 text-xs text-center">
                                    Click any button above to auto-fill credentials
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 text-center">
                            <p className="text-slate-500 dark:text-slate-400 text-sm">
                                This is a demo application for JLabs Full Stack Engineer Exam
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}