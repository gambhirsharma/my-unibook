import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ListingCard, type ListingCardData } from "@/components/ListingCard";

type ListingRow = {
  slug: string;
  title: string;
  price_cents: number;
  price_type: "fixed" | "negotiable";
  listing_type: "sale" | "donation";
  views: number;
  created_at: string;
  universities: { name: string } | null;
  listing_images: { storage_path: string; position: number }[];
};

export default async function Home() {
  const supabase = await createClient();

  const [{ data: universities }, { data: latest }] = await Promise.all([
    supabase.from("universities").select("slug, name").order("name"),
    supabase
      .from("listings")
      .select(
        "slug, title, price_cents, price_type, listing_type, views, created_at, listing_images(storage_path, position), universities(name)"
      )
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .order("position", { foreignTable: "listing_images", ascending: true })
      .limit(8),
  ]);

  const listings = ((latest ?? []) as unknown as ListingRow[]).map(
    (l): ListingCardData => ({
      slug: l.slug,
      title: l.title,
      price_cents: l.price_cents,
      price_type: l.price_type,
      listing_type: l.listing_type,
      views: l.views,
      created_at: l.created_at,
      universityName: l.universities?.name ?? null,
      coverImagePath: l.listing_images[0]?.storage_path ?? null,
    })
  );

  return (
    <div>
      <section className="bg-brand-800 text-brand-50">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-20 text-center">
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">
            Buy, Sell &amp; Donate University Books
          </h1>
          <p className="max-w-xl text-brand-100">
            MyUniBook connects students to trade textbooks and lecture notes with
            others at their own university.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/listings"
              className="rounded-full bg-brand-50 px-6 py-3 font-medium text-brand-800 hover:bg-white"
            >
              Browse Books
            </Link>
            <Link
              href="/listings/new"
              className="rounded-full border border-brand-100 px-6 py-3 font-medium text-brand-50 hover:bg-brand-700"
            >
              Sell a Book
            </Link>
            <Link
              href="/donate/new"
              className="rounded-full border border-brand-100 px-6 py-3 font-medium text-brand-50 hover:bg-brand-700"
            >
              Donate a Book
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="font-display text-2xl font-semibold text-brand-800">Universities</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {(universities ?? []).map((u) => (
            <Link
              key={u.slug}
              href={`/universities/${u.slug}`}
              className="rounded-full border border-brand-300 px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-100"
            >
              {u.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-brand-800">Latest Books</h2>
          <Link href="/listings" className="text-sm font-medium text-brand-600 hover:underline">
            View all books
          </Link>
        </div>

        {listings.length === 0 ? (
          <p className="mt-8 text-brand-600">
            No listings yet.{" "}
            <Link href="/listings/new" className="underline">
              Be the first to sell a book
            </Link>
            .
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((listing) => (
              <ListingCard key={listing.slug} listing={listing} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
