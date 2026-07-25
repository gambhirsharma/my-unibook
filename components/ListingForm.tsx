"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";

type University = { id: string; name: string };

export function ListingForm({
  universities,
  mode,
}: {
  universities: University[];
  mode: "sale" | "donation";
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const formData = new FormData(e.currentTarget);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("You must be logged in.");

      const title = String(formData.get("title") ?? "").trim();
      if (!title) throw new Error("Title is required.");

      const description = String(formData.get("description") ?? "");
      const universityId = String(formData.get("university_id") ?? "") || null;
      const condition = String(formData.get("condition") ?? "used");
      const priceType = String(formData.get("price_type") ?? "fixed");
      const priceEuros = mode === "donation" ? 0 : Number(formData.get("price") ?? 0);
      const tags = String(formData.get("tags") ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const files = (formData.getAll("images") as File[]).filter((f) => f.size > 0);

      const { data: listing, error: insertError } = await supabase
        .from("listings")
        .insert({
          seller_id: user.id,
          university_id: universityId,
          title,
          slug: slugify(title),
          description,
          price_cents: Math.round(priceEuros * 100),
          price_type: priceType as "fixed" | "negotiable",
          condition: condition as "new" | "used" | "worn_out",
          listing_type: mode,
          tags,
        })
        .select("id, slug")
        .single();

      if (insertError) throw insertError;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const path = `${user.id}/${listing.id}/${i}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from("listing-images")
          .upload(path, file);
        if (uploadError) throw uploadError;

        const { error: imageInsertError } = await supabase.from("listing_images").insert({
          listing_id: listing.id,
          storage_path: path,
          position: i,
        });
        if (imageInsertError) throw imageInsertError;
      }

      router.push(`/listings/${listing.slug}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-brand-800">Title</span>
        <input
          type="text"
          name="title"
          required
          className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-brand-800">Description</span>
        <textarea
          name="description"
          rows={5}
          className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-brand-800">University</span>
        <select
          name="university_id"
          className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
        >
          <option value="">Select a university</option>
          {universities.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-brand-800">Condition</span>
        <select
          name="condition"
          defaultValue="used"
          className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
        >
          <option value="new">New</option>
          <option value="used">Used</option>
          <option value="worn_out">Worn out</option>
        </select>
      </label>

      {mode === "sale" && (
        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-brand-800">Price (€)</span>
            <input
              type="number"
              name="price"
              min={0}
              step="0.01"
              required
              className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-brand-800">Price type</span>
            <select
              name="price_type"
              defaultValue="fixed"
              className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
            >
              <option value="fixed">Fixed</option>
              <option value="negotiable">Negotiable</option>
            </select>
          </label>
        </div>
      )}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-brand-800">Tags (comma-separated)</span>
        <input
          type="text"
          name="tags"
          placeholder="e.g. economics, first year"
          className="rounded-md border border-brand-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-brand-800">Photos</span>
        <input type="file" name="images" accept="image/*" multiple />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 rounded-full bg-brand-700 px-4 py-2 font-medium text-brand-50 hover:bg-brand-800 disabled:opacity-60"
      >
        {submitting ? "Posting..." : mode === "donation" ? "Post Donation" : "Post Listing"}
      </button>
    </form>
  );
}
