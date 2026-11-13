"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/cn";
import type { NavGroup, NavLink, SiteNavigation } from "@/lib/navigation";

type OpenMenu = "resources" | "funding" | null;

export function Header({ navigation }: { navigation: SiteNavigation }) {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const navRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (mobileOpen) {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
      setOpenMenu(null);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    if (!openMenu) return;

    function onPointerDown(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [openMenu]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const navButtonClasses =
    "inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-surface-50 hover:text-navy-900";

  return (
    <header className="sticky top-0 z-50 border-b border-ink-200/90 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div ref={navRef}>
        <Container className="flex h-16 items-center justify-between gap-4 lg:h-20">
          <div className="flex items-center gap-8">
            <Logo />
            <nav aria-label="Main navigation" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                <li>
                  <button
                    type="button"
                    className={navButtonClasses}
                    aria-expanded={openMenu === "resources"}
                    aria-controls="resources-menu"
                    aria-haspopup="true"
                    onClick={() => setOpenMenu(openMenu === "resources" ? null : "resources")}
                  >
                    Resources
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        openMenu === "resources" && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={navButtonClasses}
                    aria-expanded={openMenu === "funding"}
                    aria-controls="funding-menu"
                    aria-haspopup="true"
                    onClick={() => setOpenMenu(openMenu === "funding" ? null : "funding")}
                  >
                    Funding
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        openMenu === "funding" && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </li>
                <li>
                  <Link
                    href="/compliance"
                    className={cn(navButtonClasses, isActive("/compliance") && "text-navy-900")}
                    aria-current={isActive("/compliance") ? "page" : undefined}
                  >
                    Compliance
                  </Link>
                </li>
                <li>
                  <Link
                    href="/library"
                    className={cn(navButtonClasses, isActive("/library") && "text-navy-900")}
                    aria-current={isActive("/library") ? "page" : undefined}
                  >
                    Knowledge Center
                  </Link>
                </li>
                <li>
                  <Link
                    href="/tools"
                    className={cn(navButtonClasses, isActive("/tools") && "text-navy-900")}
                    aria-current={isActive("/tools") ? "page" : undefined}
                  >
                    Tools
                  </Link>
                </li>
                <li>
                  <Link
                    href="/learning-center"
                    className={cn(navButtonClasses, isActive("/learning-center") && "text-navy-900")}
                    aria-current={isActive("/learning-center") ? "page" : undefined}
                  >
                    Learning Center
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className={cn(navButtonClasses, isActive("/about") && "text-navy-900")}
                    aria-current={isActive("/about") ? "page" : undefined}
                  >
                    About
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            {session?.user ? (
              <Link
                href="/dashboard"
                className="inline-flex h-9 items-center rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
              >
                My dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 transition-colors hover:bg-surface-50"
                >
                  Sign in
                </Link>
                <Button href="/register" variant="secondary" size="sm">
                  Create account
                </Button>
              </>
            )}
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-ink-200 text-navy-900 transition-colors hover:bg-surface-50 lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((current) => !current)}
          >
            <span className="sr-only">{mobileOpen ? "Close menu" : "Open menu"}</span>
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </Container>

        {openMenu === "resources" ? (
          <div
            id="resources-menu"
            className="absolute inset-x-0 top-full hidden border-b border-ink-200 bg-white shadow-lift lg:block"
          >
            <Container className="py-7">
              <div className="grid grid-cols-4 gap-8">
                {navigation.resources.map((group: NavGroup) => (
                  <div key={group.title}>
                    <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-ink-600">
                      {group.title}
                    </p>
                    <ul className="mt-3 space-y-0.5">
                      {group.links.map((link: NavLink) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            onClick={() => setOpenMenu(null)}
                            className="block rounded-md px-2 py-1.5 text-sm text-ink-700 transition-colors hover:bg-green-50 hover:text-green-900"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="rounded-xl border border-ink-200 bg-surface-50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-ink-600">
                    Browse
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {navigation.browse.map((link: NavLink) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setOpenMenu(null)}
                          className="text-sm font-medium text-navy-900 underline-offset-4 hover:underline"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Container>
          </div>
        ) : null}

        {openMenu === "funding" ? (
          <div
            id="funding-menu"
            className="absolute inset-x-0 top-full hidden border-b border-ink-200 bg-white shadow-lift lg:block"
          >
            <Container className="py-6">
              <div className="grid grid-cols-3 gap-4">
                {navigation.funding.map((link: NavLink) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpenMenu(null)}
                    className="group rounded-lg border border-transparent p-3 transition-colors hover:border-ink-200 hover:bg-surface-50"
                  >
                    <span className="text-sm font-semibold text-navy-900 group-hover:text-green-800">
                      {link.label}
                    </span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-ink-600">
                      {link.description}
                    </span>
                  </Link>
                ))}
              </div>
            </Container>
          </div>
        ) : null}

        {mobileOpen ? (
          <div id="mobile-navigation" className="border-t border-ink-200 bg-white lg:hidden">
            <Container className="max-h-[calc(100vh-4rem)] overflow-y-auto py-4">
              <details className="group border-b border-ink-100 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-md py-1 text-sm font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">
                  Resources
                  <ChevronDown
                    className="h-4 w-4 text-ink-600 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="mt-2 space-y-4 pb-1">
                  {navigation.resources.map((group) => (
                    <div key={group.title}>
                      <p className="px-1 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-600">
                        {group.title}
                      </p>
                      <ul className="mt-1.5 space-y-0.5">
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              className="block rounded-md px-1 py-1.5 text-sm text-ink-700"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>

              <details className="group border-b border-ink-100 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-md py-1 text-sm font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">
                  Funding
                  <ChevronDown
                    className="h-4 w-4 text-ink-600 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <ul className="mt-2 space-y-0.5 pb-1">
                  {navigation.funding.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <Link
                        href={link.href}
                        className="block rounded-md px-1 py-1.5 text-sm text-ink-700"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>

              <div className="space-y-0.5 border-b border-ink-100 py-3">
                {navigation.browse
                  .filter((link) => link.href !== "/learning-center")
                  .map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="block rounded-md px-1 py-1.5 text-sm font-medium text-ink-700"
                    >
                      {link.label}
                    </Link>
                  ))}
              </div>

              <div className="space-y-0.5 border-b border-ink-100 py-3">
                <Link
                  href="/learning-center"
                  className="block rounded-md px-1 py-1.5 text-sm font-medium text-ink-700"
                >
                  Learning Center
                </Link>
                <Link
                  href="/about"
                  className="block rounded-md px-1 py-1.5 text-sm font-medium text-ink-700"
                >
                  About
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 pb-2">
                {session?.user ? (
                  <Button href="/dashboard" variant="secondary" className="col-span-2">
                    Open my dashboard
                  </Button>
                ) : (
                  <>
                    <Button href="/sign-in" variant="outline">
                      Sign in
                    </Button>
                    <Button href="/register" variant="secondary">
                      Create account
                    </Button>
                  </>
                )}
              </div>
            </Container>
          </div>
        ) : null}
      </div>
    </header>
  );
}
