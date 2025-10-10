"use client";

import Link from "next/link";
import { useAuthStore } from "@/lib/store";
import { useEffect, useState } from "react";
import { AuthService } from "@/lib/auth";
import { useRouter, usePathname } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User, Settings, LogOut, LayoutDashboard } from "lucide-react";
import { LoginResponse } from "@/lib/schemas";

type UserType = LoginResponse["user"];

export default function AppHeader() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await AuthService.logout();
      logout();
      router.push("/");
    } catch (error) {
      console.error("Logout failed:", error);
      logout();
      router.push("/");
    }
  };

  const getUserInitials = (user: UserType) => {
    if (!user?.first_name || !user?.last_name) return "U";
    return `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase();
  };

  const getUserDisplayName = (user: UserType) => {
    if (!user?.first_name || !user?.last_name) return "User";
    return `${user.first_name} ${user.last_name}`;
  };

  const [ipInfo, setIpInfo] = useState<{
    ip?: string;
    city?: string;
    region?: string;
    country_name?: string;
  } | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    let mounted = true;

    (async () => {
      try {
        const { api } = await import('@/lib/api');
        const resp = await api.get('/me/ip');
        if (!mounted) return;
        const data = (resp as any).data?.data;
        if (data) {
          setIpInfo({
            ip: data.ip,
            city: data.geolocation?.city,
            region: data.geolocation?.region,
            country_name: data.geolocation?.country,
          });
          return;
        }
      } catch (err) {
        console.warn('Server-side /me/ip failed, falling back to client-side lookup', err);
      }

      try {
        const res = await fetch('https://ipapi.co/json/');
        if (!mounted) return;
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        if (!mounted) return;
        setIpInfo({ ip: data.ip, city: data.city, region: data.region, country_name: data.country_name });
      } catch (err) {
        console.error('Failed to fetch client IP/geolocation (client fallback):', err);
      }
    })();

    return () => { mounted = false };
  }, [isAuthenticated]);

  return (
    <nav className="bg-white dark:bg-slate-800 shadow-sm border-slate-200 dark:border-slate-700 border-b">
      <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex flex-col">
              <Link href="/" className="font-bold text-slate-700 hover:text-indigo-600 dark:text-slate-300 text-xl transition-colors">
                JLabs IP Tracker
              </Link>
              {isAuthenticated && ipInfo?.ip && (
                <span className="text-slate-500 dark:text-slate-400 text-xs">
                  Your IP: <span className="font-mono">{ipInfo.ip}</span>
                  {ipInfo.city || ipInfo.region || ipInfo.country_name ? (
                    <span>{` — ${[ipInfo.city, ipInfo.region, ipInfo.country_name].filter(Boolean).join(', ')}`}</span>
                  ) : null}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative p-0 rounded-full w-8 h-8">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src="" alt={getUserDisplayName(user)} />
                      <AvatarFallback className="bg-indigo-600 font-medium text-white text-sm">
                        {getUserInitials(user)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="font-medium text-sm leading-none">{getUserDisplayName(user)}</p>
                      <p className="text-muted-foreground text-xs leading-none">
                        {user.email}
                      </p>
                      <p className="text-muted-foreground text-xs capitalize leading-none">
                        {user.role}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="cursor-pointer">
                      <LayoutDashboard className="mr-2 w-4 h-4" />
                      <span>Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600 cursor-pointer">
                    <LogOut className="mr-2 w-4 h-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                href="/login"
                className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg font-medium text-white transition-colors"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}