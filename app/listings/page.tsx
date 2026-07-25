import { createClient } from "@/lib/supabase/server";
import { ListingCard, type ListingCardData } from "@/components/ListingCard";
import { SearchFilters } from "@/components/SearchFilters";

export const metadata = { title: "Browse Books" };

type SearchParams = {
  q?: string;
  university?: string;
  condition?: string;
  minPrice?: string;
  maxPrice?: string;
};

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

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const { data: universities } = await supabase
    .from("universities")
    .select("slug, name")
    .order("name");

  const universitiesSelect = params.university
    ? "universities!inner(name, slug)"
    : "universities(name, slug)";

  let query = supabase
    .from("listings")
    .select(
      `slug, title, price_cents, price_type, listing_type, condition, views, created_at,
       listing_images(storage_path, position), ${universitiesSelect}`
    )
    .eq("status", "active");

  if (params.university) query = query.eq("universities.slug", params.university);
  if (params.condition)
    query = query.eq("condition", params.condition as "new" | "used" | "worn_out");
  if (params.q) query = query.ilike("title", `%${params.q}%`);
  if (params.minPrice) query = query.gte("price_cents", Number(params.minPrice) * 100);
  if (params.maxPrice) query = query.lte("price_cents", Number(params.maxPrice) * 100);

  query = query
    .order("created_at", { ascending: false })
    .order("position", { foreignTable: "listing_images", ascending: true });

  const { data } = await query;
  const listings = (data ?? []) as unknown as ListingRow[];

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-brand-800">Browse Books</h1>

      <div className="mt-6">
        <SearchFilters universities={universities ?? []} values={params} />
      </div>

      {listings.length === 0 ? (
        <p className="mt-12 text-center text-brand-600">No listings found. Try different filters.</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((listing) => {
            const cardData: ListingCardData = {
              slug: listing.slug,
              title: listing.title,
              price_cents: listing.price_cents,
              price_type: listing.price_type,
              listing_type: listing.listing_type,
              views: listing.views,
              created_at: listing.created_at,
              universityName: listing.universities?.name ?? null,
              coverImagePath: listing.listing_images[0]?.storage_path ?? null,
            };
            return <ListingCard key={listing.slug} listing={cardData} />;
          })}
        </div>
      )}
    </div>
  );
}
