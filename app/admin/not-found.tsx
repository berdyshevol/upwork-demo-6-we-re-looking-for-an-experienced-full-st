import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="card p-6 max-w-md mx-auto mt-10 text-center space-y-2">
      <h1 className="text-lg font-semibold">Post not found</h1>
      <p className="text-sm text-muted">
        This post may have been removed from the in-memory store, or the URL is
        wrong.
      </p>
      <Link href="/admin" className="btn-primary inline-flex">
        Back to queue
      </Link>
    </div>
  );
}
