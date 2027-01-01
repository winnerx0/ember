"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "~/lib/supabase";
import { ThemeToggle } from "~/components/ThemeToggle";
import { Spinner } from "~/components/ui/spinner";
import { FcGoogle } from "react-icons/fc";
import Image from "next/image";
import { User } from "@supabase/supabase-js";

export default function AuthContent() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/app";

  useEffect(() => {
    // Check for existing session and handle OAuth callback
    const checkSession = async () => {
      // Check if there's a hash in the URL (OAuth callback)
      if (window.location.hash.includes("access_token")) {
        // Exchange the hash for a session
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (session && !error) {
          setUser(session.user);

          // Clear the hash and redirect to target
          window.history.replaceState(null, "", redirectTo);
          window.location.href = redirectTo;
          return;
        }
      } else {
        // Check for existing session
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session) {
          setUser(session.user);
        }
      }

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

  const handleGoogleSignIn = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth?redirectTo=${encodeURIComponent(redirectTo)}`,
      },
    });

    if (error) {
      console.error("Error signing in:", error.message);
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
              href="/app"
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
              <h1 className="text-3xl font-bold tracking-tight">Sign in to continue</h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">Save your ERD projects and return to your schema anytime.</p>
            </div>
            <button
              onClick={handleGoogleSignIn}
              className="flex w-full items-center justify-center gap-3 rounded-lg border px-4 py-3.5 text-sm font-semibold transition-opacity hover:opacity-90"
              style={{ background: "var(--primary)", borderColor: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              <FcGoogle size={20} /> Continue with Google
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}
