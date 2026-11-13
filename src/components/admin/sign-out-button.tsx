"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function signOut() {
    setPending(true);
    setError(false);
    const result = await authClient.signOut();
    if (result.error) {
      setError(true);
      setPending(false);
      return;
    }
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-navy-100/80 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-60"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        {pending ? "Signing out…" : compact ? "Sign out" : "Sign out"}
      </button>
      {error ? (
        <p role="alert" className="mt-1 px-2 text-[11px] text-red-300">
          Could not sign out. Try again.
        </p>
      ) : null}
    </div>
  );
}
