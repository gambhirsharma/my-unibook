import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { avatarUrl } from "@/lib/supabase/images";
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

type SellerDisplay = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  seller_type: string;
  bio: string | null;
  created_at: string;
  phone?: string | null;
};

export default async function SellerProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const seller = (
    user
      ? (
          await supabase
            .from("profiles")
            .select("id, username, full_name, avatar_url, seller_type, bio, phone, created_at")
            .eq("username", username)
            .single()
        ).data
      : (
          await supabase
            .from("public_profiles")
            .select("id, username, full_name, avatar_url, seller_type, bio, created_at")
            .eq("username", username)
            .single()
        ).data
  ) as SellerDisplay | null;

  if (!seller) notFound();

  const [{ count: activeCount }, { count: soldCount }, { data: listingsData }] = await Promise.all([
    supabase
      .from("listings")
      .select("id", { count: "exact", head: true })
      .eq("seller_id", seller.id)
      .eq("status", "active"),
    supabase
      .from("listings")
      .select("id", { count: "exact", head: true })
      .eq("seller_id", seller.id)
      .eq("status", "sold"),
    supabase
      .from("listings")
      .select(
        "slug, title, price_cents, price_type, listing_type, views, created_at, listing_images(storage_path, position), universities(name)"
      )
      .eq("seller_id", seller.id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .order("position", { foreignTable: "listing_images", ascending: true }),
  ]);

  const listings = ((listingsData ?? []) as unknown as ListingRow[]).map(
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
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex flex-col items-center gap-4 rounded-lg border border-brand-200 bg-white p-8 sm:flex-row">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-brand-100">
          {seller.avatar_url && (
            <Image
              src={avatarUrl(seller.avatar_url)}
              alt={seller.username}
              fill
              className="object-cover"
            />
          )}
        </div>

        <div className="flex-1 text-center sm:text-left">
          <h1 className="font-display text-2xl font-semibold text-brand-900">
            {seller.full_name || seller.username}
          </h1>
          <p className="text-sm capitalize text-brand-500">{seller.seller_type}</p>
          {seller.bio && <p className="mt-2 text-brand-700">{seller.bio}</p>}
          {user ? (
            <p className="mt-2 text-sm text-brand-700">Phone: {seller.phone || "Not provided"}</p>
          ) : (
            <Link href={`/login?next=/sellers/${username}`} className="mt-2 inline-block text-sm text-brand-600 underline">
              Login to view phone
            </Link>
          )}
        </div>

        <div className="flex gap-6 text-center">
          <div>
            <p className="font-display text-xl font-semibold text-brand-800">{activeCount ?? 0}</p>
            <p className="text-xs text-brand-500">Active listings</p>
          </div>
          <div>
            <p className="font-display text-xl font-semibold text-brand-800">{soldCount ?? 0}</p>
            <p className="text-xs text-brand-500">Sold</p>
          </div>
        </div>
      </div>

      <h2 className="mt-10 font-display text-xl font-semibold text-brand-800">Active Listings</h2>
      {listings.length === 0 ? (
        <p className="mt-4 text-brand-600">No active listings right now.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard key={listing.slug} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
