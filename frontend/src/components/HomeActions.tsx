
"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import AuthModal from "@/components/AuthModal";

export default function HomeActions() {
  const router = useRouter();

  const { isAuthenticated, isLoading } = useAuth();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const openAuthModal = useCallback(() => {
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const handleUploadClick = () => {
    // Wait until the initial authentication check finishes.
    if (isLoading) return;

    // Already authenticated: open personal dashboard.
    if (isAuthenticated) {
      router.push("/dashboard");
      return;
    }

    // Not authenticated: show sign in / sign up modal.
    openAuthModal();
  };

  return (
    <>
      {/* Upload Documents Button */}
      <button
        id="explore"
        type="button"
        onClick={handleUploadClick}
        disabled={isLoading}
        className="upload-glow-button group relative mt-16 flex items-center justify-center gap-4 overflow-hidden rounded-full px-10 py-5 text-base font-semibold tracking-wide text-white transition duration-300 hover:scale-[1.04] active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
      >
        <span className="upload-button-shine" />

        <svg
          className="relative z-10 h-6 w-6 transition-transform duration-300 group-hover:-translate-y-1"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 16V4" />
          <path d="m7 9 5-5 5 5" />
          <path d="M20 16.5v2A2.5 2.5 0 0 1 17.5 21h-11A2.5 2.5 0 0 1 4 18.5v-2" />
        </svg>

        <span className="relative z-10">
          {isLoading
            ? "Checking Session..."
            : "Upload Your Documents"}
        </span>

        <span className="relative z-10 text-xl transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </button>

   
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
      />
    </>
  );
}
