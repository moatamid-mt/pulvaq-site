import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-[1280px] flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-medium text-neutral-500">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-neutral-900">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-neutral-600">
        The link you are trying to reach is unavailable or has been moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center justify-center rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
      >
        Back to Home
      </Link>
    </main>
  );
}