import Link from "next/link";
import { login } from "./actions";

export const metadata = { title: "Login" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Login</h1>

      {error && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      <form action={login} className="flex flex-col gap-4">
        <input type="hidden" name="next" value={next ?? "/"} />

        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-brand-800">Email</span>
          <input
            type="email"
            name="email"
            required
            className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-brand-800">Password</span>
          <input
            type="password"
            name="password"
            required
            className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
          />
        </label>

        <button
          type="submit"
          className="mt-2 rounded-full bg-brand-700 px-4 py-2 font-medium text-brand-50 hover:bg-brand-800"
        >
          Login
        </button>
      </form>

      <p className="text-sm text-brand-700">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-brand-800 underline">
          Sign up now
        </Link>
      </p>
    </div>
  );
}
