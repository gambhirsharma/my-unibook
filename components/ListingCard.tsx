import Image from "next/image";
import Link from "next/link";
import { formatPrice, timeAgo } from "@/lib/utils";
import { listingImageUrl } from "@/lib/supabase/images";

export type ListingCardData = {
  slug: string;
  title: string;
  price_cents: number;
  price_type: "fixed" | "negotiable";
  listing_type: "sale" | "donation";
  views: number;
  created_at: string;
  universityName: string | null;
  coverImagePath: string | null;
};

export function ListingCard({ listing }: { listing: ListingCardData }) {
  return (
    <Link
      href={`/listings/${listing.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-brand-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full bg-brand-100">
        {listing.coverImagePath ? (
          <Image
            src={listingImageUrl(listing.coverImagePath)}
            alt={listing.title}
            fill
            className="object-cover transition group-hover:scale-105"
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 100vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-brand-400">
            No image
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        {listing.universityName && (
          <span className="text-xs font-medium text-brand-500">{listing.universityName}</span>
        )}
        <h3 className="font-display text-base font-semibold text-brand-900">{listing.title}</h3>
        <span className="mt-1 text-sm font-semibold text-brand-700">
          {listing.listing_type === "donation" ? (
            "Free (Donation)"
          ) : (
            <>
              {formatPrice(listing.price_cents)}{" "}
              <span className="font-normal text-brand-500">
                ({listing.price_type === "fixed" ? "Fixed" : "Negotiable"})
              </span>
            </>
          )}
        </span>
        <div className="mt-2 flex justify-between text-xs text-brand-500">
          <span>{listing.views} views</span>
          <span>{timeAgo(listing.created_at)}</span>
        </div>
      </div>
    </Link>
  );
}
