import Link from "next/link";
import { register } from "./actions";

export const metadata = { title: "Register" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Create Your Account</h1>

      {error && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      <form action={register} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-brand-800">Full name</span>
          <input
            type="text"
            name="fullName"
            required
            className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
          />
        </label>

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
            minLength={6}
            className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
          />
        </label>

        <button
          type="submit"
          className="mt-2 rounded-full bg-brand-700 px-4 py-2 font-medium text-brand-50 hover:bg-brand-800"
        >
          Register
        </button>
      </form>

      <p className="text-sm text-brand-700">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand-800 underline">
          Login
        </Link>
      </p>
    </div>
  );
}
