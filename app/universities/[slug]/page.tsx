import Link from "next/link";
import { notFound } from "next/navigation";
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
  listing_images: { storage_path: string; position: number }[];
};

export default async function UniversityListingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: university } = await supabase
    .from("universities")
    .select("id, name, slug")
    .eq("slug", slug)
    .single();

  if (!university) notFound();

  const { data } = await supabase
    .from("listings")
    .select(
      "slug, title, price_cents, price_type, listing_type, views, created_at, listing_images(storage_path, position)"
    )
    .eq("status", "active")
    .eq("university_id", university.id)
    .order("created_at", { ascending: false })
    .order("position", { foreignTable: "listing_images", ascending: true });

  const listings = ((data ?? []) as unknown as ListingRow[]).map(
    (l): ListingCardData => ({
      slug: l.slug,
      title: l.title,
      price_cents: l.price_cents,
      price_type: l.price_type,
      listing_type: l.listing_type,
      views: l.views,
      created_at: l.created_at,
      universityName: university.name,
      coverImagePath: l.listing_images[0]?.storage_path ?? null,
    })
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <nav className="mb-6 text-sm text-brand-500">
        <Link href="/universities" className="hover:underline">
          Universities
        </Link>{" "}
        / <span className="text-brand-800">{university.name}</span>
      </nav>

      <h1 className="font-display text-3xl font-semibold text-brand-800">{university.name}</h1>

      {listings.length === 0 ? (
        <p className="mt-12 text-center text-brand-600">No listings yet for this university.</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard key={listing.slug} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
