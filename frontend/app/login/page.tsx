"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/theme-toggle";
import { api } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";

function formatTimeRemaining(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, setAuthenticatedUser } = useAuth();

  const [employeeCode, setEmployeeCode] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [lockoutTime, setLockoutTime] = useState<number | null>(null);
  const [retryAfter, setRetryAfter] = useState<number | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAlreadyLoggedIn, setIsAlreadyLoggedIn] = useState(false);

  useEffect(() => { router.prefetch("/products"); }, [router]);

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        setSuccess(true);
        setIsAlreadyLoggedIn(true);
        setTimeout(() => { router.push("/products"); }, 1500);
      } else {
        setIsCheckingAuth(false);
      }
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (lockoutTime !== null && lockoutTime > 0) {
      const t = setInterval(() => {
        setLockoutTime((prev) => {
          if (prev === null || prev <= 1) { setError(null); return null; }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(t);
    }
  }, [lockoutTime]);

  useEffect(() => {
    if (retryAfter !== null && retryAfter > 0) {
      const t = setInterval(() => {
        setRetryAfter((prev) => {
          if (prev === null || prev <= 1) return null;
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(t);
    }
  }, [retryAfter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeCode.trim() || !password.trim()) {
      setError("Please enter your employee code and password");
      return;
    }
    if ((lockoutTime !== null && lockoutTime > 0) || (retryAfter !== null && retryAfter > 0)) return;

    setIsLoading(true);
    setError(null);
    try {
      const { user: authenticatedUser } = await api.login(employeeCode.trim(), password);
      setAuthenticatedUser(authenticatedUser);
      setSuccess(true);
      setPassword("");
      setTimeout(() => { router.replace("/products"); router.refresh(); }, 900);
    } catch (err: unknown) {
      setSuccess(false);
      setPassword("");
      const msg = err instanceof Error ? err.message : "Login failed";
      setError(msg);
      // Parse retry/lockout from error message if backend returns them
      const detail = msg.toLowerCase();
      const lockedMatch = detail.match(/locked[^0-9]*(\d+)/);
      const retryMatch = detail.match(/retry[^0-9]*(\d+)/);
      if (lockedMatch) setLockoutTime(parseInt(lockedMatch[1]));
      else if (retryMatch) setRetryAfter(parseInt(retryMatch[1]));
    } finally {
      setIsLoading(false);
    }
  };

  const isDisabled =
    isLoading ||
    success ||
    (lockoutTime !== null && lockoutTime > 0) ||
    (retryAfter !== null && retryAfter > 0);
  const isLocked = lockoutTime !== null && lockoutTime > 0;

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-3 md:p-6 relative">
      <div className="absolute right-4 top-4 z-50 md:right-8 md:top-8">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={
          isCheckingAuth && !isAlreadyLoggedIn
            ? { opacity: 0, y: 20 }
            : isAlreadyLoggedIn
              ? { opacity: [0, 1, 1, 0], y: [20, 0, 0, 0], transition: { duration: 1.5, times: [0, 0.2, 0.75, 1], ease: "easeOut" } }
              : success
                ? { opacity: 0, transition: { delay: 1, duration: 0.7, ease: "easeOut" } }
                : { opacity: 1, y: 0 }
        }
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <Card className={`transition-all duration-300 ${isLocked ? "shadow-[0_0_20px_oklch(0.60_0.21_18_/_0.3)]" : "shadow-xl"}`}>
          <CardHeader className="space-y-3 py-6 text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="flex justify-center mb-2"
            >
              <div className={`rounded-full border p-4 backdrop-blur-md transition-all duration-500 ${
                isLocked
                  ? "bg-red-400/10 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                  : "bg-primary/5 border-primary/20"
              }`}>
                <span className="text-4xl" role="img" aria-label="Convenience store">🏪</span>
              </div>
            </motion.div>
            <CardTitle className="text-3xl font-bold">Konbini Inventory</CardTitle>
            <p className="text-sm text-muted-foreground">Back-office admin dashboard</p>
          </CardHeader>

          <CardContent className="px-6 pb-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="employee-code">Employee Code</Label>
                <Input
                  id="employee-code"
                  placeholder="e.g. KT001"
                  value={employeeCode}
                  onChange={(e) => setEmployeeCode(e.target.value)}
                  disabled={isDisabled}
                  autoFocus
                  autoComplete="username"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <motion.div
                  animate={
                    error && !success
                      ? { x: [0, -10, 10, -10, 10, 0], transition: { duration: 0.4 } }
                      : {}
                  }
                  className="relative"
                >
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isDisabled}
                    autoComplete="current-password"
                    aria-invalid={!!error}
                    className={`h-11 pr-10 ${success ? "border-green-500" : error ? "border-red-500" : ""}`}
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isDisabled}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </motion.div>
              </div>

              <Button
                type="submit"
                className="h-11 w-full text-base font-semibold"
                disabled={isDisabled}
              >
                {isLoading
                  ? "Signing in..."
                  : success
                    ? "Welcome!"
                    : isLocked
                      ? `Locked (${formatTimeRemaining(lockoutTime!)})`
                      : retryAfter !== null && retryAfter > 0
                        ? `Wait (${formatTimeRemaining(retryAfter)})`
                        : "Sign in"}
              </Button>

              <AnimatePresence mode="wait">
                {error && !success && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive text-sm"
                    role="alert"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{error}</p>
                  </motion.div>
                )}
                {success && (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-2 rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-green-700 dark:text-green-400 text-sm"
                    role="status"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Authentication successful! Redirecting...</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-6 text-center text-xs text-muted-foreground"
            >
              Authorized personnel only
            </motion.p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
