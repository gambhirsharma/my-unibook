import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { avatarUrl, listingImageUrl } from "@/lib/supabase/images";
import { formatPrice } from "@/lib/utils";
import {
  updateProfile,
  markListingSold,
  markListingActive,
  deleteListing,
} from "./actions";

export const metadata = { title: "My Profile" };

type OwnListing = {
  id: string;
  slug: string;
  title: string;
  status: "active" | "sold" | "removed";
  price_cents: number;
  listing_type: "sale" | "donation";
  listing_images: { storage_path: string; position: number }[];
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/profile");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, full_name, phone, address, avatar_url, seller_type, bio")
    .eq("id", user.id)
    .single();

  const { data: listingsData } = await supabase
    .from("listings")
    .select("id, slug, title, status, price_cents, listing_type, listing_images(storage_path, position)")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false });

  const listings = (listingsData ?? []) as unknown as OwnListing[];

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-brand-800">My Profile</h1>

      <div className="mt-8 flex flex-col gap-8 md:flex-row">
        <form
          action={updateProfile}
          encType="multipart/form-data"
          className="flex flex-1 flex-col gap-4 rounded-lg border border-brand-200 bg-white p-6"
        >
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 overflow-hidden rounded-full bg-brand-100">
              {profile?.avatar_url && (
                <Image
                  src={avatarUrl(profile.avatar_url)}
                  alt={profile.username}
                  fill
                  className="object-cover"
                />
              )}
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium text-brand-800">Avatar</span>
              <input type="file" name="avatar" accept="image/*" />
            </label>
          </div>

          <p className="text-sm text-brand-500">
            Public profile: <span className="font-medium">/sellers/{profile?.username}</span>
          </p>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-brand-800">Full name</span>
            <input
              type="text"
              name="full_name"
              defaultValue={profile?.full_name ?? ""}
              className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-brand-800">Seller type</span>
            <select
              name="seller_type"
              defaultValue={profile?.seller_type ?? "individual"}
              className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
            >
              <option value="individual">Individual</option>
              <option value="store">Store</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-brand-800">Phone</span>
            <input
              type="tel"
              name="phone"
              defaultValue={profile?.phone ?? ""}
              className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-brand-800">Address</span>
            <input
              type="text"
              name="address"
              defaultValue={profile?.address ?? ""}
              className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-brand-800">Bio</span>
            <textarea
              name="bio"
              rows={3}
              defaultValue={profile?.bio ?? ""}
              className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
            />
          </label>

          <button
            type="submit"
            className="mt-2 rounded-full bg-brand-700 px-4 py-2 font-medium text-brand-50 hover:bg-brand-800"
          >
            Save Profile
          </button>
        </form>

        <div className="flex-1">
          <h2 className="font-display text-xl font-semibold text-brand-800">My Listings</h2>

          {listings.length === 0 ? (
            <p className="mt-4 text-brand-600">
              You haven&apos;t posted anything yet.{" "}
              <Link href="/listings/new" className="underline">
                Sell a book
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {listings.map((listing) => (
                <li
                  key={listing.id}
                  className="flex items-center gap-3 rounded-lg border border-brand-200 bg-white p-3"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-brand-100">
                    {listing.listing_images[0] && (
                      <Image
                        src={listingImageUrl(listing.listing_images[0].storage_path)}
                        alt={listing.title}
                        fill
                        className="object-cover"
                      />
                    )}
                  </div>

                  <div className="flex-1">
                    <Link href={`/listings/${listing.slug}`} className="font-medium text-brand-900 hover:underline">
                      {listing.title}
                    </Link>
                    <p className="text-xs text-brand-500">
                      {listing.listing_type === "donation" ? "Free" : formatPrice(listing.price_cents)} ·{" "}
                      <span className="capitalize">{listing.status}</span>
                    </p>
                  </div>

                  <div className="flex gap-2">
                    {listing.status === "active" ? (
                      <form action={markListingSold}>
                        <input type="hidden" name="id" value={listing.id} />
                        <button className="rounded-md border border-brand-300 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50">
                          Mark Sold
                        </button>
                      </form>
                    ) : (
                      <form action={markListingActive}>
                        <input type="hidden" name="id" value={listing.id} />
                        <button className="rounded-md border border-brand-300 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50">
                          Reactivate
                        </button>
                      </form>
                    )}
                    <form action={deleteListing}>
                      <input type="hidden" name="id" value={listing.id} />
                      <button className="rounded-md border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50">
                        Delete
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
