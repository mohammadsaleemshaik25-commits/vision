"use client";

import { useState } from "react";
import { X, Cloud, HardDrive, LogOut, CheckCircle2, ShieldCheck } from "lucide-react";
import { StudioCapabilities, UserSession } from "@/types/vision";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  capabilities: StudioCapabilities;
  user: UserSession | null;
  onAuthChange: (user: UserSession | null) => void;
}

export function AuthModal({
  isOpen,
  onClose,
  capabilities,
  user,
  onAuthChange,
}: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName || email.split("@")[0] },
          },
        });
        if (signUpError) throw signUpError;
        if (data.user && data.session) {
          onAuthChange({
            id: data.user.id,
            email: data.user.email || email,
            displayName: displayName || email.split("@")[0],
            mode: "supabase",
          });
          onClose();
        } else {
          setMessage("Account created. Please confirm your email address.");
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        if (data.user) {
          onAuthChange({
            id: data.user.id,
            email: data.user.email || email,
            displayName:
              (data.user.user_metadata?.display_name as string) ||
              (data.user.email || email).split("@")[0],
            mode: "supabase",
          });
          onClose();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    if (supabase && user?.mode === "supabase") {
      await supabase.auth.signOut();
    }
    onAuthChange(null);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md rounded-2xl border border-navy-600 bg-navy-750 p-7 shadow-elevated">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-lg p-1.5 text-ink-secondary transition-colors hover:bg-navy-700 hover:text-ink-primary"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cyan/15 text-brand-cyan ring-1 ring-brand-cyan/30">
            {capabilities.supabaseConfigured ? (
              <Cloud className="h-5 w-5" strokeWidth={1.7} />
            ) : (
              <HardDrive className="h-5 w-5" strokeWidth={1.7} />
            )}
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-primary">
              {user ? "Your Account" : "Cloud Sync & Storage"}
            </h2>
            <p className="text-xs text-ink-secondary">
              {capabilities.supabaseConfigured
                ? "Supabase Auth & Postgres connected"
                : "Running privately in Local Studio Mode"}
            </p>
          </div>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="dark-subcard p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-status-success">
                <CheckCircle2 className="h-4 w-4" />
                Signed in ({user.mode === "supabase" ? "Supabase Cloud" : "Local"})
              </div>
              <p className="mt-2 font-medium text-ink-primary">{user.displayName}</p>
              <p className="text-sm text-ink-secondary">{user.email}</p>
            </div>
            <button onClick={handleSignOut} className="btn-secondary w-full">
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        ) : capabilities.supabaseConfigured ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex rounded-xl border border-navy-600 bg-navy-800 p-1">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-all ${
                  mode === "signin"
                    ? "bg-brand-blue text-white"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-all ${
                  mode === "signup"
                    ? "bg-brand-blue text-white"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                Create account
              </button>
            </div>

            {mode === "signup" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Name
                </label>
                <input
                  type="text"
                  className="input-dark"
                  placeholder="How should we greet you?"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Email
              </label>
              <input
                type="email"
                required
                className="input-dark"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                className="input-dark"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="rounded-xl border border-status-danger/40 bg-status-danger/10 px-3 py-2 text-xs text-status-danger">
                {error}
              </p>
            )}
            {message && (
              <p className="rounded-xl border border-status-success/40 bg-status-success/10 px-3 py-2 text-xs text-status-success">
                {message}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading
                ? "Please wait…"
                : mode === "signin"
                ? "Sign in"
                : "Create Account"}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-brand-cyan/30 bg-brand-cyan/10 p-4 text-xs text-ink-secondary">
              <div className="mb-1 flex items-center gap-2 font-semibold text-ink-primary">
                <ShieldCheck className="h-4 w-4 text-brand-cyan" />
                Local Studio Mode active
              </div>
              <p className="leading-relaxed">
                All goals, guided answers, metrics, habits, journal entries, and saved vision images persist safely on this browser.
              </p>
            </div>

            <div className="dark-subcard p-4 text-xs leading-relaxed text-ink-secondary">
              <p className="mb-2 font-semibold text-ink-primary">
                Connect Supabase & Live AI Image Generation
              </p>
              <ol className="list-decimal space-y-1 pl-4">
                <li>
                  Run <code className="rounded bg-navy-900 px-1 py-0.5 text-brand-cyan">supabase/schema.sql</code> in Supabase SQL Editor.
                </li>
                <li>
                  Copy <code className="rounded bg-navy-900 px-1 py-0.5 text-brand-cyan">.env.example</code> to{" "}
                  <code className="rounded bg-navy-900 px-1 py-0.5 text-brand-cyan">.env.local</code>.
                </li>
                <li>
                  Add your Supabase URL/key and <code className="rounded bg-navy-900 px-1 py-0.5 text-brand-cyan">GEMINI_API_KEY</code> or{" "}
                  <code className="rounded bg-navy-900 px-1 py-0.5 text-brand-cyan">OPENAI_API_KEY</code>.
                </li>
              </ol>
            </div>

            <button onClick={onClose} className="btn-primary w-full">
              Continue in Local Mode
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
