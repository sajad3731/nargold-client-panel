"use client";

/**
 * Auth Guard Component
 * Protects routes that require authentication
 *
 * Features:
 * - Shows loading state while checking auth
 * - Redirects to login (with current locale) if not authenticated
 * - Renders children if authenticated
 */
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuthStore } from "@/lib/auth";

import { AuthLoadingFallback } from "./auth-loading-fallback";

interface AuthGuardProps {
  children: React.ReactNode;
  /** Path to redirect to when not authenticated (without locale). If not set, uses current locale + /signin */
  loginPath?: string;
}

export function AuthGuard({ children, loginPath }: AuthGuardProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isInitialized = useAuthStore((s) => s.isInitialized);

  const signinPath = loginPath ?? `/signin`;

  useEffect(() => {
    // Wait for initialization
    if (!isInitialized) return;

    // Redirect to login if not authenticated
    if (!isAuthenticated && !isLoading) {
      router.replace(signinPath);
    }
  }, [isAuthenticated, isLoading, isInitialized, router, signinPath]);

  // Show loading while checking auth
  if (!isInitialized || isLoading) {
    return <AuthLoadingFallback />;
  }

  // Don't render anything if not authenticated (redirect will happen)
  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}

/**
 * Guest Guard Component
 * Protects auth routes from authenticated users
 * Redirects to dashboard if already authenticated
 */
interface GuestGuardProps {
  children: React.ReactNode;
  /** Path to redirect to when authenticated */
  dashboardPath?: string;
}

export function GuestGuard({ children }: GuestGuardProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isInitialized = useAuthStore((s) => s.isInitialized);

  useEffect(() => {
    // Wait for initialization
    if (!isInitialized) return;

    // Redirect once authenticated. A flow may set `postAuthRedirect` (e.g.
    // sign-up wants the verification onboarding); honor it instead of the
    // default dashboard, then clear it so it can't leak into a later visit.
    if (isAuthenticated && !isLoading) {
      const { postAuthRedirect, setPostAuthRedirect } = useAuthStore.getState();
      if (postAuthRedirect) {
        setPostAuthRedirect(null);
        router.replace(postAuthRedirect);
      } else {
        router.replace("/");
      }
    }
  }, [isAuthenticated, isLoading, isInitialized, router]);

  // Show loading while checking auth
  if (!isInitialized || isLoading) {
    return <AuthLoadingFallback />;
  }

  // Don't render anything if authenticated (redirect will happen)
  if (isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
