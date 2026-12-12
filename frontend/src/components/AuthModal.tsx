
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type AuthMode = "signin" | "signup";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({
  isOpen,
  onClose,
}: AuthModalProps) {
  const router = useRouter();
  const { refreshAuth } = useAuth();

  const [mode, setMode] = useState<AuthMode>("signin");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const closeModal = () => {
    if (loading) return;

    onClose();
    setError("");
    setPassword("");
    setConfirmPassword("");
  };

  // Handle Escape key and body scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) {
        closeModal();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, loading]);

  // Reset modal when opened
  useEffect(() => {
    if (isOpen) {
      setMode("signin");
      setError("");
      setPassword("");
      setConfirmPassword("");
    }
  }, [isOpen]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");

    if (!API_URL) {
      setError("API configuration is missing");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const endpoint =
        mode === "signin"
          ? "/auth/login"
          : "/auth/register";

      const payload =
        mode === "signin"
          ? {
              email: normalizedEmail,
              password,
            }
          : {
              email: normalizedEmail,
              password,
              confirmPassword,
            };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Authentication failed"
        );
      }

   const authenticatedUser = await refreshAuth();

if (!authenticatedUser) {
  throw new Error(
    "Login successful, but session verification failed. Please try again."
  );
}

setPassword("");
setConfirmPassword("");

onClose();
router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to authenticate"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="auth-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div className="auth-modal-border relative my-auto w-full max-w-4xl rounded-[30px] p-[1px]">
        <div className="auth-modal-surface relative overflow-hidden rounded-[29px]">

          {/* Close button */}
          <button
            type="button"
            onClick={closeModal}
            disabled={loading}
            aria-label="Close modal"
            className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/70 transition hover:rotate-90 hover:bg-white/15 hover:text-white disabled:opacity-50"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          </button>

          <div className="grid min-h-[500px] md:grid-cols-2">

            {/* Left: Authentication form */}
            <div className="relative flex flex-col justify-center px-7 py-14 sm:px-12 md:px-14">

              <div className="mb-9">
                <p className="text-xs font-semibold tracking-[0.25em] text-purple-400">
                  VIRALLENS
                </p>

                <h2 className="mt-3 text-xl font-semibold tracking-tight text-white sm:text-3xl">
                  {mode === "signin"
                    ? "Welcome back."
                    : "Create account."}
                </h2>

                <p className="mt-2 text-xs leading-6 text-white/50">
                  {mode === "signin"
                    ? "Sign in to access your intelligent document workspace."
                    : "Create your account and start building your document workspace."}
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                {/* Email */}
                <div>
                  <label
                    htmlFor="auth-email"
                    className="mb-2 block text-xs text-white/75"
                  >
                    Email Address
                  </label>

                  <div className="auth-input-wrapper">
                    <svg
                      className="h-5 w-5 shrink-0 text-purple-300/70"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>

                    <input
                      id="auth-email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      required
                      className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-2 block text-xs text-white/75"
                  >
                    Password
                  </label>

                  <div className="auth-input-wrapper">
                    <svg
                      className="h-5 w-5 shrink-0 text-purple-300/70"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    >
                      <rect x="4" y="10" width="16" height="11" rx="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>

                    <input
                      id="auth-password"
                      type="password"
                      placeholder="Enter your password"
                      autoComplete={
                        mode === "signin"
                          ? "current-password"
                          : "new-password"
                      }
                      minLength={8}
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      required
                      className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
                    />
                  </div>
                </div>

                {/* Confirm password */}
                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="auth-confirm-password"
                      className="mb-2 block text-xs text-white/75"
                    >
                      Confirm Password
                    </label>

                    <div className="auth-input-wrapper">
                      <svg
                        className="h-5 w-5 shrink-0 text-purple-300/70"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      >
                        <path d="m5 12 4 4L19 6" />
                        <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" />
                      </svg>

                      <input
                        id="auth-confirm-password"
                        type="password"
                        placeholder="Re-enter your password"
                        autoComplete="new-password"
                        minLength={8}
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        required
                        className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
                      />
                    </div>
                  </div>
                )}

                {/* Error */}
                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300"
                  >
                    {error}
                  </p>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="auth-submit-button w-full rounded-full px-6 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Please wait..."
                    : mode === "signin"
                      ? "Sign In"
                      : "Create Account"}

                  {!loading && (
                    <span className="ml-2">→</span>
                  )}
                </button>
              </form>

              <p className="mt-7 text-center text-xs text-white/35">
                Secure authentication · Your documents stay private
              </p>
            </div>

            {/* Right: Welcome / Create account panel */}
            <div className="auth-modal-aside relative hidden flex-col justify-between overflow-hidden p-12 md:flex">

              <div className="auth-aside-glow" />

              <div className="relative z-10">
                <span className="inline-flex rounded-full border border-white/20 bg-white/[0.08] px-4 py-1 text-[8px] tracking-[0.2em] text-purple-100">
                  AI DOCUMENT INTELLIGENCE
                </span>

                <h3 className="mt-6 text-2xl font-bold leading-tight">
                  Your knowledge.

                  Your documents.
                  <br />

                  <span className="auth-gradient-text">
                    One conversation.
                  </span>
                </h3>

                <p className="mt-4 max-w-sm text-xs leading-5 text-white/60">
                  Upload your PDFs, ask questions in natural language,
                  and explore answers grounded in your own documents
                  with relevant source citations.
                </p>
              </div>

              <div className="relative z-10 rounded-2xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-xl">

                {mode === "signin" ? (
                  <>
                    <p className="text-xs text-white/60">
                      New to Virallens?
                    </p>

                    <h4 className="mt-1 text-xl">
                      Create your account
                    </h4>

                    <p className="mt-1 text-xs leading-6 text-white/50">
                      Get started with your own intelligent document workspace.
                    </p>

                    <button
                      type="button"
                      onClick={() => switchMode("signup")}
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-purple-500 px-5 py-4 text-sm font-semibold text-white transition hover:border-purple-300/60 hover:bg-white/[0.14]"
                    >
                      Create Account
                      <span>→</span>
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-white/60">
                      Already have an account?
                    </p>

                    <h4 className="mt-2 text-2xl font-semibold">
                      Welcome back
                    </h4>

                    <p className="mt-2 text-sm leading-6 text-white/50">
                      Sign in to continue to your document workspace.
                    </p>

                    <button
                      type="button"
                      onClick={() => switchMode("signin")}
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.08] px-5 py-4 text-sm font-semibold text-white transition hover:border-purple-300/60 hover:bg-white/[0.14]"
                    >
                      Sign In
                      <span>→</span>
                    </button>
                  </>
                )}

              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
