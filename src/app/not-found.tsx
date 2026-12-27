import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas text-ink px-6">
      <div className="max-w-sm w-full space-y-5">
        <p className="text-xs text-muted">404</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-none">
          Page not found.
        </h1>
        <p className="text-sm text-muted leading-relaxed">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] bg-ink text-canvas px-6 text-sm font-medium hover:opacity-80 transition-opacity"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
