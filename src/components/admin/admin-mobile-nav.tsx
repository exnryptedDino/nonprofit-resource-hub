"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import type { Role } from "@/lib/permissions";
import { AdminNav } from "@/components/admin/admin-nav";

export function AdminMobileNav({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="admin-mobile-menu"
        className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white"
      >
        {open ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Menu className="h-4 w-4" aria-hidden="true" />
        )}
        Menu
      </button>
      {open ? (
        <div
          id="admin-mobile-menu"
          className="mt-3 max-h-[70vh] overflow-y-auto rounded-xl border border-white/10 bg-navy-950 p-3"
        >
          <AdminNav role={role} onNavigate={() => setOpen(false)} />
        </div>
      ) : null}
    </div>
  );
}
