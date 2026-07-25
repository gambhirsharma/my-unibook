import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatPrice, timeAgo } from "@/lib/utils";
import { ListingGallery } from "@/components/ListingGallery";
import { ListingCard, type ListingCardData } from "@/components/ListingCard";
import { avatarUrl } from "@/lib/supabase/images";

type ListingDetail = {
  id: string;
  seller_id: string;
  title: string;
  slug: string;
  description: string | null;
  price_cents: number;
  price_type: "fixed" | "negotiable";
  condition: "new" | "used" | "worn_out";
  listing_type: "sale" | "donation";
  views: number;
  created_at: string;
  universities: { name: string; slug: string } | null;
  listing_images: { storage_path: string; position: number }[];
};

const CONDITION_LABEL: Record<string, string> = {
  new: "New",
  used: "Used",
  worn_out: "Worn out",
};

type SellerDisplay = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  seller_type: string;
  phone?: string | null;
};

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("listings")
    .select(
      "id, seller_id, title, slug, description, price_cents, price_type, condition, listing_type, views, created_at, universities(name, slug), listing_images(storage_path, position)"
    )
    .eq("slug", slug)
    .order("position", { foreignTable: "listing_images", ascending: true })
    .single();

  const listing = data as unknown as ListingDetail | null;
  if (!listing) notFound();

  const isOwner = user?.id === listing.seller_id;
  if (!isOwner) {
    await supabase.rpc("increment_listing_views", { listing_slug: slug });
  }

  const seller = (
    user
      ? (
          await supabase
            .from("profiles")
            .select("id, username, full_name, avatar_url, seller_type, phone")
            .eq("id", listing.seller_id)
            .single()
        ).data
      : (
          await supabase
            .from("public_profiles")
            .select("id, username, full_name, avatar_url, seller_type")
            .eq("id", listing.seller_id)
            .single()
        ).data
  ) as SellerDisplay | null;

  const [{ count: activeCount }, { count: soldCount }] = await Promise.all([
    supabase
      .from("listings")
      .select("id", { count: "exact", head: true })
      .eq("seller_id", listing.seller_id)
      .eq("status", "active"),
    supabase
      .from("listings")
      .select("id", { count: "exact", head: true })
      .eq("seller_id", listing.seller_id)
      .eq("status", "sold"),
  ]);

  let similar: ListingCardData[] = [];
  if (listing.universities) {
    const { data: similarData } = await supabase
      .from("listings")
      .select(
        "slug, title, price_cents, price_type, listing_type, views, created_at, listing_images(storage_path, position), universities!inner(name, slug)"
      )
      .eq("status", "active")
      .eq("universities.slug", listing.universities.slug)
      .neq("slug", slug)
      .order("created_at", { ascending: false })
      .order("position", { foreignTable: "listing_images", ascending: true })
      .limit(4);

    similar = ((similarData ?? []) as unknown as (ListingDetail & {
      universities: { name: string } | null;
    })[]).map((l) => ({
      slug: l.slug,
      title: l.title,
      price_cents: l.price_cents,
      price_type: l.price_type,
      listing_type: l.listing_type,
      views: l.views,
      created_at: l.created_at,
      universityName: l.universities?.name ?? null,
      coverImagePath: l.listing_images[0]?.storage_path ?? null,
    }));
  }

  const images = listing.listing_images
    .sort((a, b) => a.position - b.position)
    .map((i) => i.storage_path);

  const loginNext = `/listings/${slug}`;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <nav className="mb-6 text-sm text-brand-500">
        <Link href="/" className="hover:underline">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/listings" className="hover:underline">
          Books
        </Link>{" "}
        / <span className="text-brand-800">{listing.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ListingGallery images={images} title={listing.title} />

          <div className="mt-8">
            {listing.universities && (
              <Link
                href={`/universities/${listing.universities.slug}`}
                className="text-sm font-medium text-brand-500 hover:underline"
              >
                {listing.universities.name}
              </Link>
            )}
            <h1 className="mt-1 font-display text-3xl font-semibold text-brand-900">
              {listing.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-brand-500">
              <span>Posted: {timeAgo(listing.created_at)}</span>
              <span>Views: {listing.views}</span>
            </div>

            <p className="mt-4 text-2xl font-semibold text-brand-800">
              {listing.listing_type === "donation" ? (
                "Free (Donation)"
              ) : (
                <>
                  {formatPrice(listing.price_cents)}{" "}
                  <span className="text-base font-normal text-brand-500">
                    ({listing.price_type === "fixed" ? "Fixed" : "Negotiable"})
                  </span>
                </>
              )}
            </p>
            <p className="mt-1 text-sm text-brand-700">
              Condition: <span className="font-medium">{CONDITION_LABEL[listing.condition]}</span>
            </p>

            {listing.description && (
              <div className="mt-6">
                <h2 className="font-display text-lg font-semibold text-brand-800">Description</h2>
                <p className="mt-2 whitespace-pre-wrap text-brand-700">{listing.description}</p>
              </div>
            )}

            {isOwner && (
              <p className="mt-6 rounded-md bg-brand-100 px-4 py-3 text-sm text-brand-800">
                This is your listing.{" "}
                <Link href="/profile" className="font-medium underline">
                  Manage it from your profile
                </Link>
                .
              </p>
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="rounded-lg border border-brand-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-full bg-brand-100">
                {seller?.avatar_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl(seller.avatar_url)}
                    alt={seller.username}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div>
                <Link
                  href={`/sellers/${seller?.username}`}
                  className="font-display font-semibold text-brand-900 hover:underline"
                >
                  {seller?.full_name || seller?.username}
                </Link>
                <p className="text-xs capitalize text-brand-500">{seller?.seller_type ?? "individual"}</p>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-2 text-center text-sm">
              <div className="rounded-md bg-brand-50 py-2">
                <dt className="text-xs text-brand-500">Active listings</dt>
                <dd className="font-semibold text-brand-800">{activeCount ?? 0}</dd>
              </div>
              <div className="rounded-md bg-brand-50 py-2">
                <dt className="text-xs text-brand-500">Sold</dt>
                <dd className="font-semibold text-brand-800">{soldCount ?? 0}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-col gap-2 text-sm">
              {user && seller ? (
                <p className="text-brand-700">
                  Phone: <span className="font-medium">{seller.phone || "Not provided"}</span>
                </p>
              ) : (
                <Link
                  href={`/login?next=${encodeURIComponent(loginNext)}`}
                  className="text-brand-600 underline"
                >
                  Login to view phone number
                </Link>
              )}

              {!isOwner && !user && (
                <Link
                  href={`/login?next=${encodeURIComponent(loginNext)}`}
                  className="rounded-full bg-brand-700 px-4 py-2 text-center font-medium text-brand-50 hover:bg-brand-800"
                >
                  Login to Contact Seller
                </Link>
              )}
            </div>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <div className="mt-16">
          <h2 className="font-display text-2xl font-semibold text-brand-800">Similar Ads</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((l) => (
              <ListingCard key={l.slug} listing={l} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
