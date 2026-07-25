import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Universities" };

export default async function UniversitiesPage() {
  const supabase = await createClient();
  const { data: universities } = await supabase
    .from("universities")
    .select("slug, name, listings(count)")
    .order("name");

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Universities</h1>
      <p className="mt-2 text-brand-600">Browse books listed by students at your university.</p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {(universities ?? []).map((u) => (
          <Link
            key={u.slug}
            href={`/universities/${u.slug}`}
            className="rounded-lg border border-brand-200 bg-white p-5 hover:shadow-md"
          >
            <h2 className="font-display text-lg font-semibold text-brand-900">{u.name}</h2>
            <p className="mt-1 text-sm text-brand-500">
              {(u.listings as unknown as { count: number }[])[0]?.count ?? 0} listings
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
