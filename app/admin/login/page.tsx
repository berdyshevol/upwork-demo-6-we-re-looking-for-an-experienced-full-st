export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  return (
    <div className="max-w-md mx-auto card p-6 mt-10 space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Admin sign-in</h1>
        <p className="text-sm text-muted mt-1">
          Demo password is{" "}
          <code className="text-text font-mono">modguard-demo</code> (override
          via <code className="text-text font-mono">ADMIN_PASSWORD</code> env
          var).
        </p>
      </div>
      <form method="post" action="/api/admin/login" className="space-y-3">
        <input
          name="password"
          type="password"
          className="input"
          placeholder="password"
          autoFocus
          required
        />
        {sp.error && (
          <p className="text-sm text-danger">Incorrect password. Try again.</p>
        )}
        <button type="submit" className="btn-primary w-full">
          Sign in
        </button>
      </form>
    </div>
  );
}
