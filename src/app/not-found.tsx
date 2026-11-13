import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-50">
      <header className="border-b border-ink-200 bg-white">
        <Container className="flex h-16 items-center">
          <Logo />
        </Container>
      </header>

      <main className="flex flex-1 items-center py-16">
        <Container className="max-w-xl">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-50 text-navy-800 ring-1 ring-inset ring-navy-100">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-green-800">
            Error 404
          </p>
          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-[-0.025em] text-navy-900 sm:text-4xl">
            That page is not here
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
            The link may be outdated, or the page may not have been published yet. The resource
            library and the glossary are good places to continue.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/resources"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-800"
            >
              Browse resources
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg border border-ink-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:border-navy-800"
            >
              Go to the homepage
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/search" className="font-medium text-ink-600 underline-offset-4 hover:underline">
              Search the library
            </Link>
            <Link href="/glossary" className="font-medium text-ink-600 underline-offset-4 hover:underline">
              Nonprofit glossary
            </Link>
            <Link href="/contact" className="font-medium text-ink-600 underline-offset-4 hover:underline">
              Contact us
            </Link>
          </div>
        </Container>
      </main>
    </div>
  );
}
