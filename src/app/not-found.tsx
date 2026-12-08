import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas text-ink px-4">
      <div className="sketch-box bg-paper p-10 max-w-md w-full text-center space-y-4">
        <p className="font-hand text-3xl text-orange -rotate-2">
          oops! off the canvas
        </p>
        <h1 className="font-display text-6xl font-extrabold">404</h1>
        <p className="text-sm text-muted">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-block sketch-box-sm bg-accent text-white px-6 py-2.5 font-display font-bold text-sm"
          >
            Back to Playground
          </Link>
        </div>
      </div>
    </div>
  );
}
