"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "~/lib/supabase";
import { ThemeToggle } from "~/components/ThemeToggle";
import { Spinner } from "~/components/ui/spinner";
import { FcGoogle } from "react-icons/fc";
import Image from "next/image";
import { User } from "@supabase/supabase-js";

export default function AuthContent() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const searchParams = useSearchParams();
  const requestedPath = searchParams.get("redirectTo");
  const redirectTo = requestedPath && (requestedPath === "/app" || requestedPath.startsWith("/app/")) && !requestedPath.includes("\\")
    ? requestedPath
    : "/app";

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      const isCallback = new URLSearchParams(window.location.search).has("code") ||
        window.location.hash.includes("access_token");
      if (session && !error && isCallback) {
        window.location.replace(redirectTo);
        return;
      }
      if (error) setErrorMessage("Unable to complete sign-in. Please try again.");
      setUser(session?.user ?? null);
      setLoading(false);
    };

    checkSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, [redirectTo]);

  const handlePasswordAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");
    setMessage("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/auth?redirectTo=${encodeURIComponent(redirectTo)}`,
          },
        });
        if (error) throw error;
        if (data.session) {
          window.location.assign(redirectTo);
        } else {
          setMessage("If this email can be registered, check your inbox for a confirmation link.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        window.location.assign(redirectTo);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth?redirectTo=${encodeURIComponent(redirectTo)}`,
      },
    });

    if (error) {
      setErrorMessage(error.message);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--background)" }}
      >
        <Spinner size="lg" />
      </div>
    );
  }

  // If user is already signed in, show the app directly
  if (user) {
    return (
      <div
        className="min-h-screen flex flex-col"
        style={{ background: "var(--background)", color: "var(--foreground)" }}
      >
        {/* Header */}
        <header
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo.jpg"
              alt="Ember Logo"
              width={32}
              height={32}
              className="rounded-lg object-cover"
            />
            <span className="font-bold text-lg">Ember</span>
          </Link>
          <ThemeToggle />
        </header>

        {/* Main content */}
        <main className="flex-1 flex flex-col items-center justify-center px-4">
          <div
            className="w-full max-w-sm rounded-2xl border p-8 text-center"
            style={{ background: "var(--card)", borderColor: "var(--border)" }}
          >
            {/* User info */}
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4"
              style={{
                background: "var(--primary)",
                color: "var(--primary-foreground)",
              }}
            >
              {user.user_metadata?.avatar_url ? (
                <Image
                  src={user.user_metadata.avatar_url}
                  width={1000}
                  height={1000}
                  priority
                  alt="Profile"
                  className="w-20 h-20 rounded-full"
                />
              ) : (
                user.email?.[0]?.toUpperCase() || "?"
              )}
            </div>

            <h1 className="text-xl font-bold mb-2">
              Welcome, {user.user_metadata?.full_name || "User"}!
            </h1>
            <p
              className="text-sm mb-6"
              style={{ color: "var(--muted-foreground)" }}
            >
              {user.email}
            </p>

            <Link
              href={redirectTo}
              className="block w-full py-3 rounded-xl font-medium transition-all hover:opacity-90 mb-3"
              style={{
                background: "var(--primary)",
                color: "var(--primary-foreground)",
              }}
            >
              Go to App →
            </Link>

            <button
              onClick={handleSignOut}
              className="w-full py-3 rounded-xl font-medium transition-all hover:opacity-80"
              style={{
                borderColor: "var(--border)",
                border: "1px solid",
                color: "var(--foreground)",
              }}
            >
              Sign Out
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Show sign in page
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b"
        style={{ borderColor: "var(--border)" }}
      >
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logo.jpg"
            alt="Ember Logo"
            width={32}
            height={32}
            className="rounded-lg object-cover"
          />
          <span className="font-bold text-lg">Ember</span>
        </Link>
        <ThemeToggle />
      </header>

      {/* Main content */}
      <main className="flex flex-1 items-stretch justify-center px-4 py-8 sm:px-8 sm:py-12">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-[0_28px_90px_-48px_rgba(40,25,16,.42)] md:grid-cols-[1.1fr_.9fr]">
          <section aria-hidden="true" className="relative hidden min-h-[520px] flex-col justify-between overflow-hidden bg-black p-7 text-[#fff7ef] sm:p-10 md:flex md:p-12">
            <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full border border-[#ff8a60]/20" />
            <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#ff8a60]/20" />
            <div className="relative"><span className="text-[11px] font-semibold uppercase tracking-[.22em] text-[#ff9b75]">Ember / Schema studio</span>
              <h1 className="mt-12 max-w-md text-5xl font-black leading-[.92] tracking-[-.06em] sm:text-6xl">Give your<br/><span className="text-[#ff9b75]">data shape.</span></h1>
              <p className="mt-6 max-w-sm text-sm leading-6 text-[#d0c0b5]">A thoughtful workspace for mapping PostgreSQL tables, relationships, and the ideas behind them.</p>
            </div>
            <div className="relative mt-12 flex items-center gap-3 border-t border-white/15 pt-5 text-xs text-[#d0c0b5]"><span className="h-2 w-2 rounded-full bg-[#ff9b75]"/>Your next schema starts here</div>
          </section>
          <section className="flex flex-col justify-center px-5 py-6 sm:px-10 sm:py-10 md:px-12 md:py-12">
            <div className="mb-6 sm:mb-8"><div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent sm:mb-7 sm:h-12 sm:w-12"><Image src="/logo.jpg" alt="" width={34} height={34} className="rounded-lg object-cover" /></div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[.18em] text-primary">Welcome to Ember</p>
              <h1 className="text-3xl font-bold tracking-tight">{mode === "signin" ? "Sign in to continue" : "Create your account"}</h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">Save your ERD projects and return to your schema anytime.</p>
            </div>
            <form onSubmit={handlePasswordAuth} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label htmlFor="full-name" className="mb-1.5 block text-sm font-medium">Name</label>
                  <input id="full-name" autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} required maxLength={100} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm" />
                </div>
              )}
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
                <input id="email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm" />
              </div>
              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
                <input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={event => setPassword(event.target.value)} required minLength={mode === "signup" ? 6 : undefined} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm" />
              </div>
              {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
              {message && <p role="status" className="text-sm text-foreground">{message}</p>}
              <button disabled={submitting} type="submit" className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
                {submitting ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
              </button>
            </form>
            <p className="my-4 text-center text-sm text-muted-foreground">
              {mode === "signin" ? "New to Ember?" : "Already have an account?"}{" "}
              <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); setErrorMessage(""); }} className="font-semibold text-primary underline underline-offset-4">
                {mode === "signin" ? "Create account" : "Sign in"}
              </button>
            </p>
            <div className="mb-4 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
            <button
              onClick={handleGoogleSignIn}
              className="flex w-full items-center justify-center gap-3 rounded-lg border px-4 py-3.5 text-sm font-semibold transition-opacity hover:opacity-90"
              style={{ background: "var(--card)", borderColor: "var(--border)", color: "var(--foreground)" }}
            >
              <FcGoogle size={20} /> Continue with Google
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}
