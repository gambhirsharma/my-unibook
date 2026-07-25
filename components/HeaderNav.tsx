"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type University = { slug: string; name: string };

export function HeaderNav({
  universities,
  username,
}: {
  universities: University[];
  username: string | null;
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unisOpen, setUnisOpen] = useState(false);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="border-b border-brand-200 bg-brand-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-2xl font-semibold text-brand-800">
          MyUniBook
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/" className="text-sm font-medium text-brand-800 hover:text-brand-600">
            Home
          </Link>
          <Link href="/donate/new" className="text-sm font-medium text-brand-800 hover:text-brand-600">
            Donate Book
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setUnisOpen(true)}
            onMouseLeave={() => setUnisOpen(false)}
          >
            <button className="text-sm font-medium text-brand-800 hover:text-brand-600">
              Universities
            </button>
            {unisOpen && (
              <div className="absolute left-0 top-full z-20 min-w-[220px] rounded-md border border-brand-200 bg-white py-2 shadow-lg">
                {universities.map((u) => (
                  <Link
                    key={u.slug}
                    href={`/universities/${u.slug}`}
                    className="block px-4 py-2 text-sm text-brand-800 hover:bg-brand-50"
                  >
                    {u.name}
                  </Link>
                ))}
                <Link
                  href="/universities"
                  className="block px-4 py-2 text-sm font-medium text-brand-600 hover:bg-brand-50"
                >
                  View all
                </Link>
              </div>
            )}
          </div>

          <Link href="/about" className="text-sm font-medium text-brand-800 hover:text-brand-600">
            About Us
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/listings/new"
            className="rounded-full bg-brand-700 px-4 py-2 text-sm font-medium text-brand-50 hover:bg-brand-800"
          >
            Sell Book
          </Link>
          {username ? (
            <>
              <Link
                href="/profile"
                className="text-sm font-medium text-brand-800 hover:text-brand-600"
              >
                {username}
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-brand-600 hover:text-brand-800"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-brand-800 hover:text-brand-600">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-brand-700 px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-100"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden"
          aria-label="Toggle menu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span className="block h-0.5 w-6 bg-brand-800" />
          <span className="mt-1.5 block h-0.5 w-6 bg-brand-800" />
          <span className="mt-1.5 block h-0.5 w-6 bg-brand-800" />
        </button>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-brand-200 px-6 py-4 md:hidden">
          <Link href="/" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-brand-800">
            Home
          </Link>
          <Link href="/donate/new" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-brand-800">
            Donate Book
          </Link>
          <Link href="/universities" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-brand-800">
            Universities
          </Link>
          <Link href="/about" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-brand-800">
            About Us
          </Link>
          <Link href="/listings/new" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-brand-800">
            Sell Book
          </Link>
          {username ? (
            <>
              <Link href="/profile" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-brand-800">
                {username}
              </Link>
              <button onClick={handleLogout} className="py-2 text-left text-sm font-medium text-brand-600">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-brand-800">
                Login
              </Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-brand-800">
                Register
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
